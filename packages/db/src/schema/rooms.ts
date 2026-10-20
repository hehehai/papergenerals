import { index, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { VARIANTS } from "@papergenerals/game/variant";
import { CURRENT_TIMESTAMP_MS, timestampMs } from "./helpers";

/**
 * Public room directory (房间列表): rooms waiting for an opponent. Written only
 * by the GameRoom Durable Object when a room starts / stops waiting.
 */
export const openRooms = sqliteTable(
  "open_rooms",
  {
    code: text("code").primaryKey(),
    /** 棋种 of the room; rows written before variants are xiangqi. */
    variant: text("variant", { enum: VARIANTS }).default("xiangqi").notNull(),
    hostName: text("host_name").notNull(),
    hostImage: text("host_image"),
    /** The host's 手绘组合头像 config (JSON), always set by the room. */
    hostAvatar: text("host_avatar"),
    /** The side still free for the joining player: "r" | "b". */
    openSide: text("open_side", { enum: ["r", "b"] }).notNull(),
    /** e.g. "10+5", or null for no clock. */
    timeControl: text("time_control"),
    allowCustomPieces: integer("allow_custom_pieces", { mode: "boolean" })
      .default(true)
      .notNull(),
    createdAt: timestampMs("created_at")
      .default(CURRENT_TIMESTAMP_MS)
      .notNull(),
    updatedAt: timestampMs("updated_at")
      .default(CURRENT_TIMESTAMP_MS)
      .notNull(),
  },
  (table) => [index("open_rooms_updated_idx").on(table.updatedAt)]
);

export type OpenRoom = typeof openRooms.$inferSelect;

/**
 * 「正在对局」 (观战 W3): public games being played that spectators may join
 * (`settings.listed` and `allowSpectators`), plus finished ones with a free
 * seat (「有空座，可以坐下来」). Written only by the GameRoom Durable Object,
 * throttled (game-server/live-games.ts): the position at most every 30 s,
 * key moments (start, players, spectator count, free seat) at most every
 * 5 s, removed when the game ends / the room empties. No ids: names and
 * avatar configs only.
 */
export const liveGames = sqliteTable(
  "live_games",
  {
    code: text("code").primaryKey(),
    variant: text("variant", { enum: VARIANTS }).notNull(),
    /** "playing", or "ended" with a free seat. */
    status: text("status", { enum: ["playing", "ended"] }).notNull(),
    redName: text("red_name"),
    /** 手绘组合头像 config (JSON). */
    redAvatar: text("red_avatar"),
    blackName: text("black_name"),
    blackAvatar: text("black_avatar"),
    /** The position (`boardText`, packages/game live-games.ts). */
    board: text("board").notNull(),
    /** The last move (`lastMoveText`), "" none. */
    lastMove: text("last_move").default("").notNull(),
    ply: integer("ply").default(0).notNull(),
    turn: text("turn", { enum: ["r", "b"] })
      .default("r")
      .notNull(),
    /** e.g. "10+5", or null for no clock. */
    timeControl: text("time_control"),
    spectators: integer("spectators").default(0).notNull(),
    vacant: integer("vacant", { mode: "boolean" }).default(false).notNull(),
    startedAt: timestampMs("started_at").notNull(),
    updatedAt: timestampMs("updated_at")
      .default(CURRENT_TIMESTAMP_MS)
      .notNull(),
  },
  (table) => [index("live_games_updated_idx").on(table.updatedAt)]
);

export type LiveGameRow = typeof liveGames.$inferSelect;
