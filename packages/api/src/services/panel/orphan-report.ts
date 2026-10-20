/**
 * 孤儿文件报告 (orphan files, cleanup plan A — docs/评估-成本.md §6): the
 * whole bucket's user files in one report, READ ONLY — nothing is deleted.
 *
 * Plan A (user's choice, 2026-10-20): files named by an account's set, a
 * feedback or a user row are kept for good; any other file whose last use
 * is older than 180 days could go. "Last use" is `uploads.last_seen_at`
 * (uploading the same picture again touches it, at most once a day) or,
 * without a log, when R2 stored it. Step 2 of plan A — rooms touching the
 * pictures of the sets that play in them — is not built yet, so guests'
 * pictures still in use count as old here once 180 days have passed (the
 * report says so: `roomRenewal: false`). The first files reach 180 days on
 * 2027-04-18 (the site went live 2026-10-20).
 */
import type { DbType } from "@papergenerals/db";
import {
  classifyObjects,
  emptyGroups,
  type GroupTotal,
  loadReferences,
  STORAGE_PREFIXES,
  type StorageGroup,
  type StorageObject,
  type StoragePrefix,
} from "./storage-report";

/** Plan A: not used for this long → a candidate. */
export const ORPHAN_DAYS = 180;
/** Candidates listed by name (the totals count them all). */
const LISTED = 500;

export interface OrphanReport {
  generatedAt: number;
  olderThanDays: number;
  /** Objects looked at; `truncated`: stopped at `maxObjects`. */
  scanned: number;
  truncated: boolean;
  /** Every file by prefix and group. */
  byPrefix: Record<StoragePrefix, Record<StorageGroup, GroupTotal>>;
  totals: Record<StorageGroup, GroupTotal>;
  /** What a cleanup with this rule would remove. */
  candidates: GroupTotal & { byGroup: Record<StorageGroup, GroupTotal> };
  /** The oldest candidates first (at most 500). */
  listed: {
    key: string;
    size: number;
    uploaded: number;
    lastSeenAt: number | null;
    group: StorageGroup;
  }[];
  /** The account-set scan stopped at its row limit: "referenced" may be undercounted. */
  setsTruncated: boolean;
  /** Rooms renew the pictures they show (plan A step 2) — not yet. */
  roomRenewal: false;
}

/** The part of R2Bucket the report uses. */
export interface ListBucket {
  list(options: { prefix: string; cursor?: string; limit: number }): Promise<{
    objects: { key: string; size: number; uploaded: Date }[];
    truncated: boolean;
    cursor?: string;
  }>;
}

export async function orphanReport(
  db: DbType,
  bucket: ListBucket,
  {
    olderThanDays = ORPHAN_DAYS,
    maxObjects = 200_000,
  }: { olderThanDays?: number; maxObjects?: number } = {},
  now = Date.now()
): Promise<OrphanReport> {
  const before = now - olderThanDays * 24 * 60 * 60_000;
  const { refs, setsTruncated } = await loadReferences(db);
  const byPrefix = Object.fromEntries(
    STORAGE_PREFIXES.map((p) => [p, emptyGroups()])
  ) as OrphanReport["byPrefix"];
  const totals = emptyGroups();
  const candidates = { files: 0, bytes: 0, byGroup: emptyGroups() };
  const listed: OrphanReport["listed"] = [];
  let scanned = 0;
  let truncated = false;

  for (const prefix of STORAGE_PREFIXES) {
    let cursor: string | undefined;
    do {
      if (scanned >= maxObjects) {
        truncated = true;
        break;
      }
      const page = await bucket.list({ prefix, cursor, limit: 1000 });
      const objects: StorageObject[] = page.objects.map((o) => ({
        key: o.key,
        size: o.size,
        uploaded: o.uploaded.getTime(),
      }));
      scanned += objects.length;
      for (const o of await classifyObjects(db, objects, refs, before)) {
        for (const t of [byPrefix[prefix][o.group], totals[o.group]]) {
          t.files++;
          t.bytes += o.size;
        }
        if (!o.candidate) continue;
        candidates.files++;
        candidates.bytes += o.size;
        candidates.byGroup[o.group].files++;
        candidates.byGroup[o.group].bytes += o.size;
        listed.push({
          key: o.key,
          size: o.size,
          uploaded: o.uploaded,
          lastSeenAt: o.lastSeenAt,
          group: o.group,
        });
      }
      // keep the oldest LISTED (by last use)
      if (listed.length > 2 * LISTED) {
        listed.sort(byLastUse);
        listed.length = LISTED;
      }
      cursor = page.truncated ? page.cursor : undefined;
    } while (cursor);
  }
  listed.sort(byLastUse);
  return {
    generatedAt: now,
    olderThanDays,
    scanned,
    truncated,
    byPrefix,
    totals,
    candidates,
    listed: listed.slice(0, LISTED),
    setsTruncated,
    roomRenewal: false,
  };
}

const lastUse = (o: { lastSeenAt: number | null; uploaded: number }) =>
  o.lastSeenAt || o.uploaded;
const byLastUse = (
  a: { lastSeenAt: number | null; uploaded: number },
  b: { lastSeenAt: number | null; uploaded: number }
) => lastUse(a) - lastUse(b);
