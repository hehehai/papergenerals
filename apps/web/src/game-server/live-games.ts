/**
 * 「正在对局」 (观战 W3, docs/方案-观战.md §12): what a room writes to the
 * public list of games being played (D1 `live_games`), and when — the
 * plain rules, no Durable Object, no database (GameRoom applies them,
 * room-records.ts writes).
 *
 * Listed: public rooms (`settings.listed`) that let spectators in
 * (`allowSpectators`) while a game is on, and after a game while a seat is
 * free for a spectator (W2 「坐下来下一盘」) and somebody is still there.
 *
 * Writes are throttled — D1 writes cost, and a move is every few seconds:
 * - listing and removal: right away;
 * - key moments (players, spectator count, free seat): at most one write
 *   every LIVE_KEY_GAP_MS (the rest waits for the room alarm);
 * - the position: at most one write every LIVE_POSITION_GAP_MS — never on
 *   every move. The next move after that gap writes it (with the save it
 *   makes anyway); only when no move comes does the alarm write it, a
 *   grace period later (LIVE_POSITION_GRACE_MS, C1 decision 3A: one alarm
 *   less per 30 s of play, docs/评估-成本.md §7.3);
 * - nothing changed: a refresh every LIVE_REFRESH_MS, so the list can drop
 *   rows whose room died without saying so (LIVE_STALE_MS).
 * A write that has to wait is left to the room alarm (one per 30 s at most
 * while moves keep coming), never to a timer (timers keep the object awake).
 */
import {
  type AvatarConfig,
  avatarOf,
  type Side,
  type Variant,
} from "@papergenerals/game";
import type { RoomData } from "./room-data";
import { timeControlLabel } from "./room-data";

/** The position is written at most this often while a game is on. */
export const LIVE_POSITION_GAP_MS = 30_000;
/**
 * A changed position the moves did not write yet waits this much longer
 * for the alarm (the thumbnail is then at most ~60 s behind in a long
 * think, ~30 s while moves keep coming).
 */
export const LIVE_POSITION_GRACE_MS = 30_000;
/** Key moments (players, spectators, free seat): at most this often. */
export const LIVE_KEY_GAP_MS = 5_000;
/**
 * A listed room re-writes its row this often even when nothing changed (a
 * long think in an untimed game). Timed games usually have an earlier
 * alarm anyway (the clock), so this rarely costs an extra alarm write.
 */
export const LIVE_REFRESH_MS = 10 * 60_000;
/**
 * The list hides rows not written for this long (a room that died without
 * removing its row): two missed refreshes.
 */
export const LIVE_STALE_MS = 2 * LIVE_REFRESH_MS + 5 * 60_000;

/**
 * A game being played is listed only while it made progress this recently:
 * its last move, or its start when nobody has moved yet. A game nobody moves
 * in (a player who walked away, an untimed game left open) is left out and
 * its row removed; the next move lists it again. Ended rows are not affected.
 */
export const LIVE_ACTIVE_WINDOW_MS = 2 * 60 * 60_000;

/** When a room's game last made progress (ms): its last move, else its start. */
export const progressAt = (d: RoomData): number =>
  d.turnSince ?? d.startedAt ?? d.createdAt;

/** Did a game last make progress within LIVE_ACTIVE_WINDOW_MS of `now`? */
export const hasRecentProgress = (at: number, now: number) =>
  now - at <= LIVE_ACTIVE_WINDOW_MS;

/** What the room last wrote (stored in RoomData.live). */
export interface LiveRecord {
  /** Key fields of the row written (null: not listed). */
  key: string | null;
  /** The position written. */
  pos: string | null;
  /** When it was written (ms). */
  at: number;
  /** A write waiting for the room alarm (ms). */
  due?: number;
}

/** The row of a listed game (D1 `live_games`, without code / updated_at). */
export interface LiveRow {
  variant: Variant;
  status: "playing" | "ended";
  players: Record<Side, { name: string; avatar: AvatarConfig } | null>;
  board: string;
  lastMove: string;
  ply: number;
  turn: Side;
  timeControl: string | null;
  spectators: number;
  vacant: boolean;
  startedAt: number;
}

/** What only the live room knows (its game, who is here). */
export interface LiveView {
  /** `boardText` of the position now. */
  board: string;
  /** `lastMoveText` of the last move, "" none. */
  lastMove: string;
  ply: number;
  turn: Side;
  spectators: number;
  /** Seats a spectator may take now (W2 `vacant`). */
  vacant: number;
  /** Anyone connected (players or spectators). */
  someoneHere: boolean;
}

/** The room's row in 「正在对局」, or null when it is not listed. */
export function liveRow(
  d: RoomData,
  view: LiveView,
  now = Date.now()
): LiveRow | null {
  if (d.settings.listed === false || d.settings.allowSpectators === false)
    return null;
  const { r, b } = d.seats;
  let status: LiveRow["status"];
  if (d.status === "playing" && r && b) {
    // Nothing moved for a long time: not listed (see LIVE_ACTIVE_WINDOW_MS).
    if (!hasRecentProgress(progressAt(d), now)) return null;
    status = "playing";
  } else if (
    d.status === "ended" &&
    view.vacant > 0 &&
    view.someoneHere &&
    !d.idleVoided
  )
    // (A game voided for lack of moves is not listed: nothing to sit down for.)
    status = "ended";
  else return null;
  const player = (s: RoomData["seats"]["r"]) =>
    s && { name: s.name, avatar: avatarOf(s) };
  return {
    variant: d.settings.variant,
    status,
    players: { r: player(r), b: player(b) },
    board: view.board,
    lastMove: view.lastMove,
    ply: view.ply,
    turn: view.turn,
    timeControl: timeControlLabel(d.settings.timeControl),
    spectators: view.spectators,
    vacant: status === "ended",
    startedAt: d.startedAt ?? d.createdAt,
  };
}

/** The key fields (written within LIVE_KEY_GAP_MS) and the position of a row. */
export function liveKeys(row: LiveRow) {
  const { board, lastMove, ply, turn, ...key } = row;
  return {
    key: JSON.stringify(key),
    pos: `${board}|${lastMove}|${ply}|${turn}`,
  };
}

export type LivePlan =
  | { kind: "none" }
  | { kind: "write" }
  | { kind: "remove" }
  | { kind: "wait"; due: number };

/**
 * What to do now: write the row, remove it, nothing, or wait until `due`
 * (the room alarm comes back then).
 */
export function planLive(
  rec: LiveRecord | undefined,
  row: LiveRow | null,
  now: number
): LivePlan {
  const listed = !!rec?.key;
  if (!row) return listed ? { kind: "remove" } : { kind: "none" };
  if (!listed) return { kind: "write" };
  const { key, pos } = liveKeys(row);
  const since = now - rec.at;
  if (key !== rec.key)
    return since >= LIVE_KEY_GAP_MS
      ? { kind: "write" }
      : { kind: "wait", due: rec.at + LIVE_KEY_GAP_MS };
  if (pos !== rec.pos)
    return since >= LIVE_POSITION_GAP_MS
      ? { kind: "write" }
      : {
          kind: "wait",
          due: rec.at + LIVE_POSITION_GAP_MS + LIVE_POSITION_GRACE_MS,
        };
  return since >= LIVE_REFRESH_MS
    ? { kind: "write" }
    : { kind: "wait", due: rec.at + LIVE_REFRESH_MS };
}

/** The record after writing `row` at `now`: the next write is a refresh. */
export function written(row: LiveRow, now: number): LiveRecord {
  return { ...liveKeys(row), at: now, due: now + LIVE_REFRESH_MS };
}

/** The record after removing the row. */
export const removed = (now: number): LiveRecord => ({
  key: null,
  pos: null,
  at: now,
});
