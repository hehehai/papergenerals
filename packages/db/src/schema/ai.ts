import { index, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { user } from "./auth";
import { CURRENT_TIMESTAMP_MS, timestampMs } from "./helpers";

export const AI_GENERATION_STATUSES = ["succeeded", "failed"] as const;

/** One AI line-art polish request (also used for daily quota counting). */
export const aiGenerations = sqliteTable(
  "ai_generations",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    kind: text("kind").default("polish").notNull(),
    model: text("model").notNull(),
    pieceType: text("piece_type"),
    style: text("style"),
    hint: text("hint"),
    sourceKey: text("source_key"),
    resultKey: text("result_key"),
    status: text("status", { enum: AI_GENERATION_STATUSES }).notNull(),
    error: text("error"),
    /** Quota units consumed (fine quality costs more). */
    cost: integer("cost").default(1).notNull(),
    createdAt: timestampMs("created_at")
      .default(CURRENT_TIMESTAMP_MS)
      .notNull(),
  },
  (table) => [
    index("ai_generations_user_created_idx").on(table.userId, table.createdAt),
  ]
);

export type AiGeneration = typeof aiGenerations.$inferSelect;
