/**
 * What a room writes to D1: finished games (战绩), its row in the public
 * room list (`open_rooms`, while it waits for an opponent) and in
 * 「正在对局」 (`live_games`, when live-games.ts says so).
 */
import { createDb, eq, sql } from "@papergenerals/db";
import { games } from "@papergenerals/db/schema/game";
import { liveGames, openRooms } from "@papergenerals/db/schema/rooms";
import {
  avatarOf,
  type Counting,
  type EndReason,
  isVoidReason,
  PAIR_WINDOW_MS,
  encodeStoredMoves,
  type GameResult,
  serializeAvatar,
} from "@papergenerals/game";
import type { LiveRow } from "./live-games";
import {
  directoryEntry,
  type PairFacts,
  type RoomData,
  roomCounting,
  timeControlLabel,
} from "./room-data";

/**
 * Persist the finished game when a registered player took part, with its
 * 「计不计入胜率」 (G1 phase 3, §3.E): one read of what D1 already knows
 * about the pair (their games in the last 24 hours; whether one account's
 * browser was used by the other before) and the one insert. Returns the
 * counting (null: not stored — two guests, no move).
 */
export async function recordGame(
  db: D1Database,
  d: RoomData,
  result: GameResult,
  reason: EndReason,
  now: number
): Promise<Counting | null> {
  const red = d.seats.r;
  const black = d.seats.b;
  if (!red || !black) return null;
  if ((red.guest && black.guest) || d.moves.length === 0) return null;
  const orm = createDb(db);
  const facts =
    red.guest || black.guest || isVoidReason(reason)
      ? NO_FACTS
      : await pairFacts(orm, red.id, black.id, d.devices ?? {}, now);
  const counting = roomCounting(d, result, reason, facts);
  await orm.insert(games).values({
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
    redCounted: counting.counted.r,
    blackCounted: counting.counted.b,
    uncountedReason: counting.reason,
    sameNetwork: !!d.sameNet,
    sameDevice: facts.sameDevice,
    redDevice: d.devices?.r ?? null,
    blackDevice: d.devices?.b ?? null,
  });
  return counting;
}

const NO_FACTS: PairFacts = { pairGamesBefore: 0, sameDevice: false };

/**
 * What D1 knows about two accounts (one query): their games in the 24 hours
 * before `now` (void ones left out), and whether either account played
 * from the other one's browser before (or both use one now).
 */
export async function pairFacts(
  orm: ReturnType<typeof createDb>,
  redId: string,
  blackId: string,
  devices: Partial<Record<"r" | "b", string>>,
  now: number
): Promise<PairFacts> {
  const rd = devices.r ?? "";
  const bd = devices.b ?? "";
  const since = now - PAIR_WINDOW_MS;
  const pair = sql`(${games.redUserId} = ${redId} and ${games.blackUserId} = ${blackId}) or (${games.redUserId} = ${blackId} and ${games.blackUserId} = ${redId})`;
  const usedBy = (user: string, device: string) =>
    sql`(${games.redUserId} = ${user} and ${games.redDevice} = ${device}) or (${games.blackUserId} = ${user} and ${games.blackDevice} = ${device})`;
  const row = await orm
    .select({
      pair: sql<number>`(select count(*) from ${games} where (${pair}) and ${games.endedAt} >= ${since} and ${games.endedAt} <= ${now} and coalesce(${games.uncountedReason}, '') <> 'void')`,
      device: sql<number>`(select count(*) from (select 1 from ${games} where ${rd} <> '' and ${bd} <> '' and ((${usedBy(redId, bd)}) or (${usedBy(blackId, rd)})) limit 1))`,
    })
    .from(sql`(select 1)`)
    .get();
  return {
    pairGamesBefore: Number(row?.pair ?? 0),
    sameDevice: (rd !== "" && rd === bd) || Number(row?.device ?? 0) > 0,
  };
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
