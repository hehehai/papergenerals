import { index, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { user } from "./auth";
import { CURRENT_TIMESTAMP_MS, timestampMs } from "./helpers";

/**
 * `pending` is written before the model is called and counts towards the
 * quotas for 3 minutes (see packages/api/src/routers/app/ai.ts); it then
 * becomes `succeeded` or `failed`. The column is plain text: no migration.
 */
export const AI_GENERATION_STATUSES = [
  "pending",
  "succeeded",
  "failed",
] as const;

/**
 * One AI line-art polish request (also used for daily quota counting): one
 * row per polish, which draws the red side's and the black side's picture.
 */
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
    /** R2 key of the red side's picture; the black one is `<id>-b.<ext>`. */
    resultKey: text("result_key"),
    status: text("status", { enum: AI_GENERATION_STATUSES }).notNull(),
    error: text("error"),
    /**
     * Pictures drawn (2 = red + black; 1 for rows from before). The user's
     * daily quota counts rows; the site-wide cap sums this.
     */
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
