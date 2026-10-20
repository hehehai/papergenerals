/**
 * Quotas and send limits counted in D1 (`usage_counters`, schema/usage.ts):
 * daily upload allowances, email cooldowns and hourly / daily email caps.
 *
 * `consumeUsage` adds one use to several counters at once — all of them or,
 * if any would go over its cap, none (one upsert statement; the table's
 * CHECK constraint fails it as a whole). Two requests at the same moment
 * cannot both take the last unit: D1 runs statements one after another.
 *
 * Workers Rate Limiting bindings can't do this: they only have 10 / 60 s
 * windows and count per Cloudflare location.
 */
import { getEnvValue } from "@papergenerals/common/runtime-env";
import { sql } from "drizzle-orm";
import type { DbType } from "./index";

/** How long a counter runs before it starts from zero again. */
export type UsagePeriod =
  /** A China calendar day (UTC+8), like the AI polish quota. */
  | "day"
  /** A clock hour. */
  | "hour"
  /** A window that starts with the first use and lasts this many seconds (e.g. a 60 s cooldown with `maxCount: 1`). */
  | { seconds: number };

export interface UsageRule<Tag extends string = string> {
  /** What is counted, e.g. `upload:guest:<id>` (hash personal data first: `hashSubject`). */
  key: string;
  period: UsagePeriod;
  maxCount: number;
  /** Default: no byte cap. */
  maxBytes?: number;
  /** Returned when this rule is the one that blocks. */
  tag: Tag;
}

export interface UsageAmount {
  count?: number;
  bytes?: number;
}

export type UsageResult<Tag extends string = string> =
  | { ok: true }
  | {
      ok: false;
      /** The first rule (in the order given) that is full. */
      tag: Tag;
      /** Seconds until that counter starts again. */
      retryAfter: number;
    };

const CHINA_OFFSET_MS = 8 * 60 * 60_000;
const HOUR_MS = 60 * 60_000;
const DAY_MS = 24 * HOUR_MS;
/** SQLite integers are 64-bit; JS numbers are exact up to 2^53. */
const NO_CAP = Number.MAX_SAFE_INTEGER;
/** Rows whose period ended longer ago than this are deleted now and then. */
const KEEP_EXPIRED_MS = 7 * DAY_MS;
const CLEANUP_CHANCE = 0.01;

/** The period's id (part of the row's key) and when it ends. */
export function periodOf(period: UsagePeriod, now: number) {
  if (period === "day") {
    const local = now + CHINA_OFFSET_MS;
    const start = local - (((local % DAY_MS) + DAY_MS) % DAY_MS);
    return {
      id: `d:${new Date(start).toISOString().slice(0, 10)}`,
      expiresAt: start + DAY_MS - CHINA_OFFSET_MS,
    };
  }
  if (period === "hour") {
    const start = now - (now % HOUR_MS);
    return {
      id: `h:${new Date(start).toISOString().slice(0, 13)}`,
      expiresAt: start + HOUR_MS,
    };
  }
  return { id: `r:${period.seconds}`, expiresAt: now + period.seconds * 1000 };
}

function isCapViolation(error: unknown) {
  for (let e = error, depth = 0; e && depth < 5; depth++) {
    const message = e instanceof Error ? e.message : String(e);
    if (message.includes("CHECK constraint failed")) return true;
    e = (e as { cause?: unknown }).cause;
  }
  return false;
}

interface CounterRow {
  key: string;
  period: string;
  count: number;
  bytes: number;
  expires_at: number;
}

async function readCounters(
  db: DbType,
  rows: { key: string; period: string }[]
) {
  const found = await db.all<CounterRow>(sql`
    select key, period, count, bytes, expires_at from usage_counters
    where ${sql.join(
      rows.map((r) => sql`(key = ${r.key} and period = ${r.period})`),
      sql` or `
    )}`);
  return new Map(found.map((r) => [`${r.key}\n${r.period}`, r]));
}

/**
 * Use `amount` (default one item, no bytes) of every rule's allowance, or
 * none if any rule would go over. A window that is over starts again.
 */
export async function consumeUsage<Tag extends string>(
  db: DbType,
  rules: readonly UsageRule<Tag>[],
  amount: UsageAmount = {},
  now = Date.now()
): Promise<UsageResult<Tag>> {
  if (!rules.length) return { ok: true };
  const count = amount.count ?? 1,
    bytes = amount.bytes ?? 0;
  const rows = rules.map((rule) => {
    const { id, expiresAt } = periodOf(rule.period, now);
    return { rule, key: rule.key, period: id, expiresAt };
  });
  const values = rows.map(
    (r) =>
      sql`(${r.key}, ${r.period}, ${count}, ${bytes}, ${r.rule.maxCount}, ${r.rule.maxBytes ?? NO_CAP}, ${r.expiresAt}, ${now})`
  );
  try {
    await db.run(sql`
      insert into usage_counters
        (key, period, count, bytes, cap_count, cap_bytes, expires_at, updated_at)
      values ${sql.join(values, sql`, `)}
      on conflict (key, period) do update set
        count = case when usage_counters.expires_at <= excluded.updated_at
          then excluded.count else usage_counters.count + excluded.count end,
        bytes = case when usage_counters.expires_at <= excluded.updated_at
          then excluded.bytes else usage_counters.bytes + excluded.bytes end,
        expires_at = case when usage_counters.expires_at <= excluded.updated_at
          then excluded.expires_at else usage_counters.expires_at end,
        cap_count = excluded.cap_count,
        cap_bytes = excluded.cap_bytes,
        updated_at = excluded.updated_at`);
  } catch (error) {
    if (!isCapViolation(error)) throw error;
    // Which one is full? (Read after the failed statement; if a refund freed
    // it in between, the first rule is reported.)
    const current = await readCounters(db, rows);
    const blocked =
      rows.find((r) => {
        const row = current.get(`${r.key}\n${r.period}`);
        const live = row && row.expires_at > now;
        const used = live ? row.count : 0,
          usedBytes = live ? row.bytes : 0;
        return (
          used + count > r.rule.maxCount ||
          usedBytes + bytes > (r.rule.maxBytes ?? NO_CAP)
        );
      }) ?? rows[0]!;
    const row = current.get(`${blocked.key}\n${blocked.period}`);
    const until =
      row && row.expires_at > now ? row.expires_at : blocked.expiresAt;
    return {
      ok: false,
      tag: blocked.rule.tag,
      retryAfter: Math.max(1, Math.ceil((until - now) / 1000)),
    };
  }
  if (Math.random() < CLEANUP_CHANCE)
    await db
      .run(
        sql`delete from usage_counters where expires_at < ${now - KEEP_EXPIRED_MS}`
      )
      .catch((error: unknown) => {
        console.warn("[usage] cleanup failed", error);
      });
  return { ok: true };
}

/**
 * Give back what `consumeUsage` took (the work failed afterwards, e.g. the
 * file couldn't be stored). Only within the same periods; never below zero.
 */
export async function refundUsage(
  db: DbType,
  rules: readonly UsageRule[],
  amount: UsageAmount = {},
  now = Date.now()
) {
  const count = amount.count ?? 1,
    bytes = amount.bytes ?? 0;
  for (const rule of rules) {
    const { id } = periodOf(rule.period, now);
    await db.run(sql`
      update usage_counters
      set count = max(0, count - ${count}), bytes = max(0, bytes - ${bytes})
      where key = ${rule.key} and period = ${id} and expires_at > ${now}`);
  }
}

/** What is used of each rule now (for "n left today"). */
export async function readUsage(
  db: DbType,
  rules: readonly UsageRule[],
  now = Date.now()
) {
  const rows = rules.map((rule) => ({
    key: rule.key,
    period: periodOf(rule.period, now).id,
  }));
  const current = await readCounters(db, rows);
  return rows.map((r) => {
    const row = current.get(`${r.key}\n${r.period}`);
    return row && row.expires_at > now
      ? { count: row.count, bytes: row.bytes }
      : { count: 0, bytes: 0 };
  });
}

/**
 * An IP as counted: IPv4 as is, IPv6 by its /64 network (one connection
 * usually gets a whole /64, so single addresses would be free to rotate).
 */
export function ipSubject(ip: string) {
  const value = ip.trim().toLowerCase();
  if (!value.includes(":")) return value;
  const [head = "", tail] = value.split("::");
  const left = head ? head.split(":") : [];
  const right = tail ? tail.split(":") : [];
  const groups =
    tail === undefined
      ? left
      : [
          ...left,
          ...Array(Math.max(0, 8 - left.length - right.length)).fill("0"),
          ...right,
        ];
  return `${groups
    .slice(0, 4)
    .map((g) => g.replace(/^0+(?=.)/, ""))
    .join(":")}::/64`;
}

/**
 * A personal value (IP, email address) as stored in counters and logs: a
 * keyed SHA-256, so the table holds no addresses but the same input always
 * gives the same key. 24 hex characters (96 bits) is plenty for counting.
 */
export async function hashSubject(value: string) {
  const pepper = getEnvValue("BETTER_AUTH_SECRET");
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(`pg-usage\n${pepper}\n${value}`)
  );
  return Array.from(new Uint8Array(digest).subarray(0, 12), (b) =>
    b.toString(16).padStart(2, "0")
  ).join("");
}
