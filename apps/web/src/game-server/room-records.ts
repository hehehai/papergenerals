/**
 * What a room writes to D1: finished games (战绩), its row in the public
 * room list (`open_rooms`, while it waits for an opponent) and in
 * 「正在对局」 (`live_games`, when live-games.ts says so).
 */
import { createDb, eq } from "@papergenerals/db";
import { games } from "@papergenerals/db/schema/game";
import { liveGames, openRooms } from "@papergenerals/db/schema/rooms";
import {
  avatarOf,
  type EndReason,
  encodeStoredMoves,
  type GameResult,
  serializeAvatar,
} from "@papergenerals/game";
import type { LiveRow } from "./live-games";
import { directoryEntry, type RoomData, timeControlLabel } from "./room-data";

/** Persist the finished game when a registered player took part. */
export async function recordGame(
  db: D1Database,
  d: RoomData,
  result: GameResult,
  reason: EndReason,
  now: number
) {
  const red = d.seats.r;
  const black = d.seats.b;
  if (!red || !black) return;
  if ((red.guest && black.guest) || d.moves.length === 0) return;
  await createDb(db)
    .insert(games)
    .values({
      id: crypto.randomUUID(),
      variant: d.settings.variant,
      roomCode: d.code,
      round: d.round,
      redUserId: red.guest ? null : red.id,
      blackUserId: black.guest ? null : black.id,
      redName: red.name,
      blackName: black.name,
      result,
      reason,
      moves: encodeStoredMoves(d.moves),
      plyCount: d.moves.length,
      startedAt: new Date(d.startedAt ?? now),
      endedAt: new Date(now),
    });
}

/**
 * Keep the public room list in sync (see `directoryEntry`). Writes only when
 * the listed state changes (cheap: ~2 D1 writes per room); remembers it in
 * `d.inDirectory`.
 */
export async function syncOpenRoom(
  db: D1Database,
  d: RoomData,
  forceRemove = false
) {
  const entry = directoryEntry(d, forceRemove);
  const want = entry !== null;
  if (want === !!d.inDirectory) return;
  try {
    const orm = createDb(db);
    if (entry) {
      const { host, openSide } = entry;
      const values = {
        variant: d.settings.variant,
        hostName: host.name,
        hostImage: host.image,
        hostAvatar: serializeAvatar(avatarOf(host)),
        openSide,
        timeControl: timeControlLabel(d.settings.timeControl),
        allowCustomPieces: d.settings.allowCustomPieces,
        updatedAt: new Date(),
      };
      await orm
        .insert(openRooms)
        .values({ code: d.code, ...values })
        .onConflictDoUpdate({ target: openRooms.code, set: values });
    } else {
      await orm.delete(openRooms).where(eq(openRooms.code, d.code));
    }
    d.inDirectory = want;
  } catch (error) {
    console.error("room directory sync failed", error);
  }
}

/** Write (insert or replace) the room's 「正在对局」 row. Throws on failure. */
export async function writeLiveGame(
  db: D1Database,
  code: string,
  row: LiveRow
) {
  const { r, b } = row.players;
  const values = {
    variant: row.variant,
    status: row.status,
    redName: r?.name ?? null,
    redAvatar: r ? serializeAvatar(r.avatar) : null,
    blackName: b?.name ?? null,
    blackAvatar: b ? serializeAvatar(b.avatar) : null,
    board: row.board,
    lastMove: row.lastMove,
    ply: row.ply,
    turn: row.turn,
    timeControl: row.timeControl,
    spectators: row.spectators,
    vacant: row.vacant,
    startedAt: new Date(row.startedAt),
    updatedAt: new Date(),
  };
  await createDb(db)
    .insert(liveGames)
    .values({ code, ...values })
    .onConflictDoUpdate({ target: liveGames.code, set: values });
}

/** Remove the room's 「正在对局」 row. Throws on failure. */
export async function removeLiveGame(db: D1Database, code: string) {
  await createDb(db).delete(liveGames).where(eq(liveGames.code, code));
}
