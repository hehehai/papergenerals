import type { PieceSetDesigns } from "@papergenerals/game/design";
import type { StoredMove } from "@papergenerals/game/stored-moves";
import { VARIANTS } from "@papergenerals/game/variant";
import { relations, sql } from "drizzle-orm";
import { index, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { user } from "./auth";
import { CURRENT_TIMESTAMP_MS, jsonText, timestampMs } from "./helpers";

export const GAME_RESULTS = ["r", "b", "draw"] as const;

/**
 * A finished game. Moves are stored compactly as [fx, fy, tx, ty], plus the
 * promotion piece for promoting chess moves ([fx, fy, tx, ty, "Q"]; see
 * stored-moves.ts in the game package).
 */
export const games = sqliteTable(
  "games",
  {
    id: text("id").primaryKey(),
    /** 棋种; games recorded before variants are xiangqi. */
    variant: text("variant", { enum: VARIANTS }).default("xiangqi").notNull(),
    roomCode: text("room_code").notNull(),
    round: integer("round").default(1).notNull(),
    redUserId: text("red_user_id").references(() => user.id, {
      onDelete: "set null",
    }),
    blackUserId: text("black_user_id").references(() => user.id, {
      onDelete: "set null",
    }),
    redName: text("red_name").notNull(),
    blackName: text("black_name").notNull(),
    result: text("result", { enum: GAME_RESULTS }).notNull(),
    reason: text("reason").notNull(),
    moves: jsonText<StoredMove[]>("moves")
      .default(sql`'[]'`)
      .notNull(),
    plyCount: integer("ply_count").default(0).notNull(),
    startedAt: timestampMs("started_at").notNull(),
    endedAt: timestampMs("ended_at").default(CURRENT_TIMESTAMP_MS).notNull(),
  },
  (table) => [
    index("games_red_user_idx").on(table.redUserId),
    index("games_black_user_idx").on(table.blackUserId),
    index("games_ended_at_idx").on(table.endedAt),
  ]
);

export const PIECE_SET_STATUSES = ["draft", "approved", "rejected"] as const;

/** A user's custom piece set (vector strokes per piece type). */
export const pieceSets = sqliteTable(
  "piece_sets",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    name: text("name", { length: 40 }).notNull(),
    designs: jsonText<PieceSetDesigns>("designs")
      .default(sql`'{}'`)
      .notNull(),
    isActive: integer("is_active", { mode: "boolean" })
      .default(false)
      .notNull(),
    status: text("status", { enum: PIECE_SET_STATUSES })
      .default("draft")
      .notNull(),
    createdAt: timestampMs("created_at")
      .default(CURRENT_TIMESTAMP_MS)
      .notNull(),
    updatedAt: timestampMs("updated_at")
      .default(CURRENT_TIMESTAMP_MS)
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [index("piece_sets_user_idx").on(table.userId)]
);

export const pieceSetsRelations = relations(pieceSets, ({ one }) => ({
  user: one(user, { fields: [pieceSets.userId], references: [user.id] }),
}));

export type Game = typeof games.$inferSelect;
export type PieceSet = typeof pieceSets.$inferSelect;
