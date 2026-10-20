import {
  integer,
  primaryKey,
  sqliteTable,
  text,
} from "drizzle-orm/sqlite-core";

/**
 * 内容安全 (docs/内容安全.md): the moderators' own words, on top of the
 * built-in lists in @papergenerals/common/moderation. `kind` block: masked
 * (or, category `spam`, the whole line refused); allow: a word that must
 * not count (误伤). Edited in /panel/moderation; Workers read the whole
 * table at most once a minute (packages/db/src/moderation.ts).
 */
export const moderationWords = sqliteTable(
  "moderation_words",
  {
    /** As typed (normalized: folded, one space between words). */
    word: text("word").notNull(),
    kind: text("kind", { enum: ["block", "allow"] }).notNull(),
    /** Block words: profanity / insult / sexual / harm / spam / custom. */
    category: text("category").default("custom").notNull(),
    note: text("note"),
    /** The admin who added it (no foreign key: the row outlives the account). */
    createdBy: text("created_by"),
    createdAt: integer("created_at").notNull(),
  },
  (table) => [primaryKey({ columns: [table.kind, table.word] })]
);

export type ModerationWord = typeof moderationWords.$inferSelect;
