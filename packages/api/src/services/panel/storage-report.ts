/**
 * Which user files in R2 are still used? A report for admins
 * (`panel.storage.report`): it lists objects and sorts them into groups,
 * and NEVER deletes anything. See docs/部署指南.md「限额与限流」 and the
 * cleanup options in the S1 handoff.
 *
 * What the server can know:
 * - Account sets (`piece_sets.designs`) name their pictures
 *   (`/media/custom/<sha256>.png`, `/media/ai/<user>/<id>.<ext>`) and their
 *   collage originals (by sha256, stored under `workshop-private/<user>/`).
 * - Feedback rows name their screenshots; user rows their admin-uploaded image.
 * - A guest's sets live in their browser only: the server can't tell
 *   whether a guest still uses a picture. The `uploads` log has who uploaded
 *   it and when it was last uploaded again (`last_seen_at`; re-saving a set
 *   touches its pictures, at most once a day).
 */
import { type DbType, inArray, isNull, sql } from "@papergenerals/db";
import { user } from "@papergenerals/db/schema/auth";
import { feedbacks } from "@papergenerals/db/schema/feedback";
import { pieceSets } from "@papergenerals/db/schema/game";
import { uploads } from "@papergenerals/db/schema/usage";
import { getBinding } from "@papergenerals/common/runtime-env";

export const STORAGE_PREFIXES = [
  "custom/",
  "workshop-private/",
  "ai/",
  "feedback/",
  "uploads/",
] as const;
export type StoragePrefix = (typeof STORAGE_PREFIXES)[number];

export type StorageGroup =
  /** Named by an account's set, a feedback or a user row. */
  | "referenced"
  /** Uploaded by a guest, not named by any account: maybe still in a guest's browser. */
  | "guest_only"
  /** Uploaded by an account (or AI), not named anywhere any more. */
  | "unreferenced"
  /** Not named anywhere, and no upload log (stored before the log existed). */
  | "unknown";

export interface StorageObject {
  key: string;
  size: number;
  uploaded: number;
}

export interface UploadLog {
  key: string;
  userId: string | null;
  guestId: string | null;
  lastSeenAt: number;
}

/** Everything in the database that names a file, as R2 keys. */
export interface References {
  keys: Set<string>;
  /** sha256s of collage originals, per account: `workshop-private/<user>/<sha>.png`. */
  sources: Set<string>;
}

const HASH = /[a-f0-9]{64}/g;
const MEDIA_URL =
  /\/media\/((?:custom|ai|feedback|uploads)\/[A-Za-z0-9_./-]+)/g;

/** The R2 keys named in a piece set's JSON (pictures and collage sources). */
export function referencesInDesigns(
  userId: string,
  json: string,
  into: References
) {
  for (const m of json.matchAll(MEDIA_URL)) into.keys.add(m[1]!);
  for (const m of json.matchAll(HASH))
    into.sources.add(`workshop-private/${userId}/${m[0]}.png`);
}

export function classify(
  object: StorageObject,
  refs: References,
  log: UploadLog | undefined
): StorageGroup {
  if (refs.keys.has(object.key) || refs.sources.has(object.key))
    return "referenced";
  if (!log) return "unknown";
  return log.userId ? "unreferenced" : "guest_only";
}

export interface GroupTotal {
  files: number;
  bytes: number;
}

export interface StorageReport {
  prefix: StoragePrefix;
  /** Pass back for the next page; null when this was the last. */
  cursor: string | null;
  /** Objects looked at in this page. */
  scanned: number;
  groups: Record<StorageGroup, GroupTotal>;
  /**
   * Files a cleanup could remove: not referenced, older than `olderThanDays`
   * and (if logged) not uploaded again since then. At most 200 listed.
   */
  candidates: (StorageObject & {
    group: StorageGroup;
    lastSeenAt: number | null;
  })[];
  /** The account-set scan stopped at its row limit: "referenced" may be undercounted. */
  setsTruncated: boolean;
}

/** Account sets read for references (an admin tool; raise if it's hit). */
const MAX_SETS = 20_000;

export async function loadReferences(db: DbType) {
  const refs: References = { keys: new Set(), sources: new Set() };
  const sets = await db
    .select({ userId: pieceSets.userId, designs: pieceSets.designs })
    .from(pieceSets)
    .limit(MAX_SETS + 1);
  for (const s of sets.slice(0, MAX_SETS))
    referencesInDesigns(s.userId, JSON.stringify(s.designs), refs);
  const notes = await db
    .select({ snapshots: feedbacks.snapshots })
    .from(feedbacks)
    .where(isNull(feedbacks.deletedAt));
  for (const n of notes)
    for (const m of JSON.stringify(n.snapshots ?? []).matchAll(MEDIA_URL))
      refs.keys.add(m[1]!);
  const images = await db
    .select({ image: user.image })
    .from(user)
    .where(sql`${user.image} like '/media/%'`);
  for (const u of images)
    for (const m of (u.image ?? "").matchAll(MEDIA_URL)) refs.keys.add(m[1]!);
  return { refs, setsTruncated: sets.length > MAX_SETS };
}

/** The upload log rows of these keys (D1: 100 bound values a statement). */
async function uploadLogs(db: DbType, keys: string[]) {
  const logs = new Map<string, UploadLog>();
  for (let i = 0; i < keys.length; i += 90) {
    const rows = await db
      .select({
        key: uploads.key,
        userId: uploads.userId,
        guestId: uploads.guestId,
        lastSeenAt: uploads.lastSeenAt,
      })
      .from(uploads)
      .where(inArray(uploads.key, keys.slice(i, i + 90)));
    for (const r of rows) logs.set(r.key, r);
  }
  return logs;
}

/** AI pictures are logged in ai_generations, not uploads: count as accounts'. */
const aiLog = (key: string): UploadLog | undefined => {
  const owner = /^ai\/([^/]+)\//.exec(key)?.[1];
  return owner
    ? { key, userId: owner, guestId: null, lastSeenAt: 0 }
    : undefined;
};

export interface ClassifiedObject extends StorageObject {
  group: StorageGroup;
  /** `uploads.last_seen_at` (null: no log). */
  lastSeenAt: number | null;
  /** A cleanup could remove it: not referenced, not seen since `before`. */
  candidate: boolean;
}

/** Sort one page of objects into groups; candidates: last seen before `before`. */
export async function classifyObjects(
  db: DbType,
  objects: StorageObject[],
  refs: References,
  before: number
): Promise<ClassifiedObject[]> {
  const logs = await uploadLogs(
    db,
    objects.map((o) => o.key)
  );
  return objects.map((object) => {
    const logged = logs.get(object.key);
    const log = logged ?? aiLog(object.key);
    const group = classify(object, refs, log);
    const lastSeen = log?.lastSeenAt || object.uploaded;
    return {
      ...object,
      group,
      lastSeenAt: logged?.lastSeenAt ?? null,
      candidate: group !== "referenced" && lastSeen < before,
    };
  });
}

export const emptyGroups = (): Record<StorageGroup, GroupTotal> => ({
  referenced: { files: 0, bytes: 0 },
  guest_only: { files: 0, bytes: 0 },
  unreferenced: { files: 0, bytes: 0 },
  unknown: { files: 0, bytes: 0 },
});

export async function storageReport(
  db: DbType,
  input: { prefix: StoragePrefix; cursor?: string; olderThanDays: number },
  now = Date.now()
): Promise<StorageReport> {
  const bucket = getBinding<R2Bucket>("R2");
  const page = await bucket.list({
    prefix: input.prefix,
    cursor: input.cursor,
    limit: 1000,
  });
  const objects: StorageObject[] = page.objects.map((o) => ({
    key: o.key,
    size: o.size,
    uploaded: o.uploaded.getTime(),
  }));
  const { refs, setsTruncated } = await loadReferences(db);
  const before = now - input.olderThanDays * 24 * 60 * 60_000;
  const groups = emptyGroups();
  const candidates: StorageReport["candidates"] = [];
  for (const o of await classifyObjects(db, objects, refs, before)) {
    groups[o.group].files++;
    groups[o.group].bytes += o.size;
    if (o.candidate && candidates.length < 200) {
      const { candidate: _, ...rest } = o;
      candidates.push(rest);
    }
  }
  return {
    prefix: input.prefix,
    cursor: page.truncated ? page.cursor : null,
    scanned: objects.length,
    groups,
    candidates,
    setsTruncated,
  };
}
