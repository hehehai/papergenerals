/**
 * Every user file written to R2 goes through `storeUpload`: daily quotas
 * (UPLOAD_LIMITS: per account, per guest and per IP, bytes too, and a
 * site-wide total), the upload log (`uploads` table, for cleaning up unused
 * files later) and content dedup (an object that is already stored is not
 * written again and costs no quota).
 *
 * The per-minute burst guard (Workers Rate Limiting) is checked by the
 * procedures before the file is read: `uploadBurstGuard`.
 */
import { UPLOAD_LIMITS, type FileAllowance } from "@papergenerals/common";
import { getBinding } from "@papergenerals/common/runtime-env";
import { type DbType, sql } from "@papergenerals/db";
import { type UploadKind, uploads } from "@papergenerals/db/schema/usage";
import {
  consumeUsage,
  hashSubject,
  ipSubject,
  refundUsage,
  type UsageRule,
} from "@papergenerals/db/usage";
import { appError } from "./errors";
import { allowRate } from "./rate-limit";

export type UploadTag = "guest" | "user" | "site";

export interface Uploader {
  /** Signed-in account. */
  userId?: string | null;
  /** A guest's device id (game/guest.ts), when not signed in. */
  guestId?: string | null;
  ip: string;
}

/** A previously stored file is "seen" again at most this often (fewer writes). */
const TOUCH_EVERY_MS = 24 * 60 * 60_000;

const rule = (
  key: string,
  allowance: FileAllowance,
  tag: UploadTag
): UsageRule<UploadTag> => ({
  key,
  period: "day",
  maxCount: allowance.files,
  maxBytes: allowance.bytes,
  tag,
});

/**
 * The daily allowances one upload draws from. Accounts: their own and their
 * IP's; guests: their device id's, their IP's guests' (a new device id on
 * the same IP doesn't start from zero) and their IP's; everyone: the site's.
 */
export async function uploadRules(
  who: Uploader,
  kind: UploadKind
): Promise<UsageRule<UploadTag>[]> {
  const ip = await hashSubject(`ip:${ipSubject(who.ip)}`);
  const rules: UsageRule<UploadTag>[] = [];
  if (who.userId) {
    if (kind === "feedback")
      rules.push(
        rule(`upload:feedback:${who.userId}`, UPLOAD_LIMITS.feedback, "user")
      );
    rules.push(rule(`upload:user:${who.userId}`, UPLOAD_LIMITS.user, "user"));
    rules.push(rule(`upload:ip:${ip}`, UPLOAD_LIMITS.ip, "user"));
  } else {
    // Old pages (before guest ids were sent) count as one guest per IP.
    const guest = who.guestId ? `g:${who.guestId}` : `ip:${ip}`;
    rules.push(rule(`upload:guest:${guest}`, UPLOAD_LIMITS.guest, "guest"));
    rules.push(
      rule(`upload:guest-ip:${ip}`, UPLOAD_LIMITS.guestIp, "guest"),
      rule(`upload:ip:${ip}`, UPLOAD_LIMITS.ip, "guest")
    );
  }
  rules.push(rule("upload:site", UPLOAD_LIMITS.site, "site"));
  return rules;
}

const QUOTA_ERRORS = {
  guest: [
    "upload_quota_guest",
    "今天上传的图太多啦，明天再来～登录后每天能传更多",
  ],
  user: ["upload_quota_user", "今天上传的图太多啦，明天再来～"],
  site: ["upload_quota_site", "今天全站的上传名额用完啦，明天再来～"],
} as const;

export function uploadQuotaError(tag: UploadTag, retryAfter: number) {
  const [code, message] = QUOTA_ERRORS[tag];
  return appError("TOO_MANY_REQUESTS", code, message, { retryAfter });
}

/** Per-minute burst guard (RL_WORKSHOP): accounts by id, guests by IP. */
export async function uploadBurstGuard(scope: string, who: Uploader) {
  const subject = who.userId ? `u:${who.userId}` : `ip:${ipSubject(who.ip)}`;
  if (!(await allowRate("RL_WORKSHOP", `${scope}:${subject}`)))
    throw appError(
      "TOO_MANY_REQUESTS",
      "upload_rate_limited",
      "传得太快啦，歇一分钟再试",
      { retryAfter: 60 }
    );
}

export interface StoreUpload {
  db: DbType;
  who: Uploader;
  kind: UploadKind;
  /** R2 key. Content-addressed keys (`custom/<sha256>.png`) dedup for free. */
  key: string;
  body: Uint8Array;
  contentType: string;
  cacheControl?: string;
  /** Admin uploads: logged, not counted. */
  unmetered?: boolean;
  /** Skip the "already stored?" check (keys that are new by construction). */
  fresh?: boolean;
}

/** Store a user's file in R2 (see the top of this file). */
export async function storeUpload(options: StoreUpload) {
  const { db, who, kind, key, body } = options;
  const bucket = getBinding<R2Bucket>("R2");
  const now = Date.now();
  if (!options.fresh && (await bucket.head(key))) {
    await db
      .run(
        sql`update uploads set last_seen_at = ${now}
          where key = ${key} and last_seen_at < ${now - TOUCH_EVERY_MS}`
      )
      .catch((error: unknown) => console.warn("[upload] touch failed", error));
    return { stored: false };
  }

  const rules = options.unmetered ? [] : await uploadRules(who, kind);
  const amount = { count: 1, bytes: body.byteLength };
  const used = await consumeUsage(db, rules, amount, now);
  if (!used.ok) {
    if (used.tag === "site")
      console.error(
        `[upload] ALERT site-wide daily upload cap reached (${UPLOAD_LIMITS.site.files} files / ${UPLOAD_LIMITS.site.bytes} bytes)`
      );
    else
      console.warn(`[upload] ${kind} quota (${used.tag}) reached`, {
        user: who.userId ?? undefined,
        guest: who.guestId ?? undefined,
      });
    throw uploadQuotaError(used.tag, used.retryAfter);
  }

  try {
    await bucket.put(key, body, {
      httpMetadata: {
        contentType: options.contentType,
        ...(options.cacheControl ? { cacheControl: options.cacheControl } : {}),
      },
    });
  } catch (error) {
    await refundUsage(db, rules, amount, now).catch(() => {});
    throw error;
  }

  await db
    .insert(uploads)
    .values({
      key,
      kind,
      userId: who.userId ?? null,
      guestId: who.userId ? null : (who.guestId ?? null),
      ipHash: await hashSubject(`ip:${ipSubject(who.ip)}`),
      bytes: body.byteLength,
      createdAt: now,
      lastSeenAt: now,
    })
    .onConflictDoUpdate({ target: uploads.key, set: { lastSeenAt: now } })
    .catch((error: unknown) => console.warn("[upload] log failed", error));
  return { stored: true };
}
