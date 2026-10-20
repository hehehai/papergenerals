/**
 * A room's stored record and the plain rules on it (no Durable Object, no
 * database): a fresh room, who sits where, starting a game and a rematch,
 * clocks running out, the next alarm, whether the room belongs in the
 * public list. GameRoom (game-room.ts) applies them.
 */
import {
  type ChatLine,
  type Clocks,
  type EndReason,
  type GameResult,
  type Move,
  other,
  type PieceSetDesigns,
  ROOM_POLL_TIMEOUT_MS,
  type RoomSettings,
  type RoomState,
  type Side,
} from "@papergenerals/game";
import type { Identity } from "./identity";

export type Seat = Identity;

export interface RoomData {
  code: string;
  hostId: string | null;
  /** `variant` (棋种) lives here; rooms stored before variants get xiangqi on load. */
  settings: RoomSettings;
  status: RoomState["status"];
  seats: Record<Side, Seat | null>;
  moves: Move[];
  clocks: Clocks | null;
  result: GameResult | null;
  reason: EndReason | null;
  designs: Record<Side, PieceSetDesigns | null>;
  drawOffer: Side | null;
  rematch: Record<Side, boolean>;
  round: number;
  startedAt: number | null;
  chat: ChatLine[];
  /** When a seated player disconnected mid-game: deadline to come back. */
  awayDeadline: Record<Side, number | null>;
  createdAt: number;
  /** Non-playing rooms are forgotten at this time if nobody is connected. */
  expiresAt?: number;
  /** Whether this room currently has a row in the public room list (D1). */
  inDirectory?: boolean;
}

export const RECONNECT_GRACE_MS = 90_000;
export const CHAT_HISTORY = 30;
/** Empty rooms are forgotten after a day. */
export const ROOM_TTL_MS = 24 * 60 * 60_000;
/**
 * While polling clients exist, the room alarm re-checks them this often
 * (alarm-driven, not a timer: timers keep a Durable Object out of hibernation
 * and bill duration the whole time).
 */
export const POLL_SWEEP_MS = 30_000;

export function freshRoom(
  code: string,
  settings: RoomSettings,
  hostId: string,
  now = Date.now()
): RoomData {
  return {
    code,
    hostId,
    settings,
    status: "waiting",
    seats: { r: null, b: null },
    moves: [],
    clocks: null,
    result: null,
    reason: null,
    designs: { r: null, b: null },
    drawOffer: null,
    rematch: { r: false, b: false },
    round: 1,
    startedAt: null,
    chat: [],
    awayDeadline: { r: null, b: null },
    createdAt: now,
    expiresAt: now + ROOM_TTL_MS,
  };
}

/** The side a player sits on, or null (spectator / not here). */
export function sideOf(d: RoomData | null, id: string): Side | null {
  if (!d) return null;
  if (d.seats.r?.id === id) return "r";
  if (d.seats.b?.id === id) return "b";
  return null;
}

/**
 * The free seat a newcomer takes while the room waits (null: none). The
 * host gets the side they asked for (`random`: `coin()`); a guest who comes
 * first keeps the host's side free.
 */
export function seatFor(
  d: RoomData,
  id: string,
  coin: () => Side = () => (Math.random() < 0.5 ? "r" : "b")
): Side | null {
  if (d.status !== "waiting") return null; // spectator
  let side: Side | null = null;
  if (id === d.hostId) {
    const pref = d.settings.hostSide;
    side = pref === "random" ? coin() : pref;
    if (d.seats[side]) side = d.seats[other(side)] ? null : other(side);
  } else if (!d.seats.r && !d.seats.b) {
    // The host has not arrived yet: keep their preferred side free.
    const hostPref = d.settings.hostSide === "b" ? "b" : "r";
    side = other(hostPref);
  } else if (!d.seats.r) side = "r";
  else if (!d.seats.b) side = "b";
  return side;
}

/** Both seated: the game starts (moves, result, offers, clocks reset). */
export function startGame(d: RoomData, now = Date.now()) {
  d.moves = [];
  d.status = "playing";
  d.startedAt = now;
  d.result = null;
  d.reason = null;
  d.drawOffer = null;
  d.rematch = { r: false, b: false };
  d.awayDeadline = { r: null, b: null };
  const tc = d.settings.timeControl;
  d.clocks = tc ? { r: tc.initialMs, b: tc.initialMs, since: now } : null;
}

/** Both want a rematch: swap sides (and sets), next round. */
export function startRematch(d: RoomData, now = Date.now()) {
  d.seats = { r: d.seats.b, b: d.seats.r };
  d.designs = { r: d.designs.b, b: d.designs.r };
  d.round += 1;
  startGame(d, now);
}

/** The side to move has run out of time (`turn` to move), else null. */
export function flaggedSide(
  clocks: Clocks | null | undefined,
  turn: Side,
  now: number
): Side | null {
  if (!clocks || clocks.since === null) return null;
  return clocks[turn] - (now - clocks.since) <= 0 ? turn : null;
}

/**
 * When the room's one alarm must fire next: the running clock's flag and
 * reconnect deadlines while playing, else the idle TTL; and the poller
 * sweep while polling clients exist (`oldestPoll`: their oldest lastSeen).
 */
export function nextAlarmAt(
  d: RoomData,
  turn: Side,
  oldestPoll: number | null,
  now = Date.now()
): number | null {
  const times: number[] = [];
  if (d.status === "playing") {
    if (d.clocks?.since != null)
      times.push(d.clocks.since + d.clocks[turn] + 50);
    for (const t of Object.values(d.awayDeadline)) if (t) times.push(t + 50);
  } else times.push(d.expiresAt ?? now + ROOM_TTL_MS);
  if (oldestPoll !== null)
    times.push(
      Math.max(oldestPoll + ROOM_POLL_TIMEOUT_MS + 500, now + POLL_SWEEP_MS)
    );
  return times.length ? Math.min(...times) : null;
}

/**
 * The public room list (D1 `open_rooms`): a room is listed only while it is
 * waiting with exactly one seated player and `settings.listed`. Returns the
 * host and the open side when it should be listed.
 */
export function directoryEntry(
  d: RoomData,
  forceRemove = false
): { host: Seat; openSide: Side } | null {
  const host = d.seats.r ?? d.seats.b;
  const openSide: Side | null = d.seats.r
    ? d.seats.b
      ? null
      : "b"
    : d.seats.b
      ? "r"
      : null;
  const want =
    !forceRemove &&
    d.status === "waiting" &&
    d.settings.listed !== false &&
    !!host &&
    !!openSide;
  return want && host && openSide ? { host, openSide } : null;
}

/** 「5+3」 of a time control (the room list's column), null untimed. */
export const timeControlLabel = (tc: RoomSettings["timeControl"]) =>
  tc ? `${tc.initialMs / 60_000}+${tc.incrementMs / 1000}` : null;

/** Chat throttle per player: at most one line a second and 20 a minute. */
export const CHAT_MIN_INTERVAL_MS = 1_000;
export const CHAT_PER_MINUTE = 20;

/** Simple per-player chat throttle (no Rate Limiting binding needed). */
export class ChatThrottle {
  /** Recent chat timestamps per player (reset by hibernation). */
  private times = new Map<string, number[]>();

  allow(id: string, now = Date.now()) {
    const recent = (this.times.get(id) ?? []).filter((t) => now - t < 60_000);
    const last = recent[recent.length - 1];
    if (
      (last !== undefined && now - last < CHAT_MIN_INTERVAL_MS) ||
      recent.length >= CHAT_PER_MINUTE
    ) {
      this.times.set(id, recent);
      return false;
    }
    recent.push(now);
    this.times.set(id, recent);
    return true;
  }
}
