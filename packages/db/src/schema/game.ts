import type { PieceSetDesigns } from "@papergenerals/game/design";
import { relations, sql } from "drizzle-orm";
import {
  index,
  integer,
  real,
  sqliteTable,
  text,
} from "drizzle-orm/sqlite-core";
import { user } from "./auth";
import { CURRENT_TIMESTAMP_MS, jsonText, timestampMs } from "./helpers";

/** Glicko-2 rating per user (one ladder for now). */
export const userRatings = sqliteTable(
  "user_ratings",
  {
    userId: text("user_id")
      .primaryKey()
      .references(() => user.id, { onDelete: "cascade" }),
    rating: real("rating").default(1500).notNull(),
    rd: real("rd").default(350).notNull(),
    volatility: real("volatility").default(0.06).notNull(),
    games: integer("games").default(0).notNull(),
    wins: integer("wins").default(0).notNull(),
    losses: integer("losses").default(0).notNull(),
    draws: integer("draws").default(0).notNull(),
    updatedAt: timestampMs("updated_at")
      .default(CURRENT_TIMESTAMP_MS)
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [index("user_ratings_rating_idx").on(table.rating)]
);

export const GAME_MODES = ["friendly", "ranked"] as const;
export const GAME_RESULTS = ["r", "b", "draw"] as const;

/** A finished game. Moves are stored compactly as [fx, fy, tx, ty]. */
export const games = sqliteTable(
  "games",
  {
    id: text("id").primaryKey(),
    roomCode: text("room_code").notNull(),
    round: integer("round").default(1).notNull(),
    mode: text("mode", { enum: GAME_MODES }).notNull(),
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
    moves: jsonText<[number, number, number, number][]>("moves")
      .default(sql`'[]'`)
      .notNull(),
    plyCount: integer("ply_count").default(0).notNull(),
    redRatingBefore: real("red_rating_before"),
    redRatingAfter: real("red_rating_after"),
    blackRatingBefore: real("black_rating_before"),
    blackRatingAfter: real("black_rating_after"),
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

export const userRatingsRelations = relations(userRatings, ({ one }) => ({
  user: one(user, { fields: [userRatings.userId], references: [user.id] }),
}));

export const pieceSetsRelations = relations(pieceSets, ({ one }) => ({
  user: one(user, { fields: [pieceSets.userId], references: [user.id] }),
}));

export type UserRating = typeof userRatings.$inferSelect;
export type Game = typeof games.$inferSelect;
export type PieceSet = typeof pieceSets.$inferSelect;
