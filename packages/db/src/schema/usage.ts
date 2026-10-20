import { sql } from "drizzle-orm";
import {
  check,
  index,
  integer,
  primaryKey,
  sqliteTable,
  text,
} from "drizzle-orm/sqlite-core";

/**
 * Counters for quotas and send limits (packages/db/src/usage.ts): one row per
 * subject and period, e.g. `upload:guest:<id>` × `d:2026-10-20` or
 * `email:to:<hash>` × `cool`. A use adds to `count` / `bytes` with an upsert
 * that also writes the current caps; the CHECK constraint makes a use that
 * would go over a cap fail as a whole (several counters in one statement:
 * all or none), so concurrent requests can never pass a cap together.
 *
 * Rows expire (`expires_at`): a window that is over starts from zero again,
 * and old rows are deleted now and then.
 */
export const usageCounters = sqliteTable(
  "usage_counters",
  {
    key: text("key").notNull(),
    period: text("period").notNull(),
    count: integer("count").default(0).notNull(),
    bytes: integer("bytes").default(0).notNull(),
    capCount: integer("cap_count").notNull(),
    capBytes: integer("cap_bytes").notNull(),
    /** When this window is over (ms since epoch). */
    expiresAt: integer("expires_at").notNull(),
    updatedAt: integer("updated_at").notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.key, table.period] }),
    index("usage_counters_expires_idx").on(table.expiresAt),
    check(
      "usage_counters_cap",
      sql`${table.count} <= ${table.capCount} and ${table.bytes} <= ${table.capBytes}`
    ),
  ]
);

export const UPLOAD_KINDS = [
  "workshop",
  "workshop_source",
  "feedback",
  "admin",
] as const;
export type UploadKind = (typeof UPLOAD_KINDS)[number];

/**
 * Files written to R2 by users (one row per object, the first time it is
 * stored), for cleaning up unused files later: who uploaded it, how big it
 * is and when it was last uploaded again (a set saved again touches its
 * pictures; at most once a day per file).
 */
export const uploads = sqliteTable(
  "uploads",
  {
    /** R2 key, e.g. `custom/<sha256>.png`. */
    key: text("key").primaryKey(),
    kind: text("kind", { enum: UPLOAD_KINDS }).notNull(),
    /** The account that uploaded it first (not a foreign key: kept after the account goes, for the cleanup). */
    userId: text("user_id"),
    /** A guest's device id, when a guest uploaded it first. */
    guestId: text("guest_id"),
    /** Hash of the uploader's IP (usage.ts `hashSubject`), never the IP. */
    ipHash: text("ip_hash"),
    bytes: integer("bytes").notNull(),
    createdAt: integer("created_at").notNull(),
    lastSeenAt: integer("last_seen_at").notNull(),
  },
  (table) => [
    index("uploads_created_idx").on(table.createdAt),
    index("uploads_user_idx").on(table.userId),
  ]
);

export type UsageCounter = typeof usageCounters.$inferSelect;
export type Upload = typeof uploads.$inferSelect;
