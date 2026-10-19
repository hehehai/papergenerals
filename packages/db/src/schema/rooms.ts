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
