/**
 * A room's stored record and the plain rules on it (no Durable Object, no
 * database): a fresh room, who sits where, starting a game and a rematch,
 * clocks running out, the next alarm, whether the room belongs in the
 * public list. GameRoom (game-room.ts) applies them.
 */
import {
  type AwayInfo,
  AWAY_END_AFTER_MS,
  type ChatChannel,
  type ChatLine,
  type Clocks,
  type Counting,
  countingFor,
  type EndReason,
  type GameResult,
  type Move,
  other,
  type PieceSetDesigns,
  RECONNECT_GRACE_MS,
  ROOM_POLL_TIMEOUT_MS,
  STALL_END_AFTER_MS,
  type RoomSettings,
  type RoomState,
  type Side,
} from "@papergenerals/game";
import type { Identity } from "./identity";
import type { LiveRecord } from "./live-games";
import { newKeySalt } from "./person-key";
import type { Ban } from "./room-access";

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
  /**
   * Its row in 「正在对局」 (D1 `live_games`): what was written when, and
   * a write waiting for the alarm (live-games.ts). Absent in older rooms.
   */
  live?: LiveRecord;
  /**
   * Secret salt of the per-room person keys (room-access.ts `personKey`);
   * rooms stored before it get one when they wake up.
   */
  keySalt?: string;
  /** Kicked / cooling-down people (room-access.ts); absent in older rooms. */
  bans?: Ban[];
  /**
   * People this room listed in their PlayerRooms (「每人最多 3 个房间」):
   * id → the IP listed for them ("" none), so the room can remove both
   * entries when their last connection goes. Absent in older rooms.
   */
  present?: Record<string, string>;
  /**
   * When a seated player left after the game ended (「坐下来下一盘」: their
   * seat is vacant SEAT_FREE_AFTER_MS later, if they are not back). Absent
   * in older rooms.
   */
  leftAt?: Partial<Record<Side, number>>;
  /** Last time the room told everyone that a seat became vacant. */
  vacancyToldAt?: number;
  /**
   * Someone new took a seat after the last game: the next game keeps the
   * sides (a rematch between the same two swaps them).
   */
  newPair?: boolean;
  /**
   * While playing: when the side to move started thinking (B5 长考上限;
   * since G1 phase 3, absent in older rooms → `startedAt`).
   */
  turnSince?: number;
  /**
   * The two players were on the same network at some point of this game
   * (E 防刷胜率: only this conclusion is kept, the addresses are in
   * `present` anyway). Reset when a game starts.
   */
  sameNet?: boolean;
  /**
   * Each player's browser this game (an HMAC of its local guest id, never
   * sent to anyone; written to the game record to spot one browser used
   * by two accounts). Reset when a game starts.
   */
  devices?: Partial<Record<Side, string>>;
  /** The last game's 「计不计入胜率」 (told to its players). */
  counted?: Counting;
  /**
   * The last game was voided by the idle rule (IDLE_VOID_AFTER_MS): not
   * listed in 「正在对局」. Cleared when the next game starts.
   */
  idleVoided?: boolean;
}

/** Chat lines kept per channel (「对局」 and 「观众席」). */
export const CHAT_HISTORY = 30;
/**
 * After a game, a player gone this long leaves their seat to the
 * spectators (「坐下来下一盘」); a reload is much quicker than this.
 */
export const SEAT_FREE_AFTER_MS = 15_000;
/** Empty rooms are forgotten after a day. */
export const ROOM_TTL_MS = 24 * 60 * 60_000;
/**
 * While polling clients exist, the room alarm re-checks them this often
 * (alarm-driven, not a timer: timers keep a Durable Object out of hibernation
 * and bill duration the whole time).
 */
const POLL_SWEEP_MS = 30_000;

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
    keySalt: newKeySalt(),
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

// ---------------------------------------------------------------- leaving a live game (G1)

/**
 * A seated player left the live game at `at` (their last connection went;
 * for a polling client, when it stopped polling): the seat waits
 * RECONNECT_GRACE_MS, then the game ends. Keeps an earlier deadline.
 */
export function markAway(d: RoomData, side: Side, at: number) {
  if (d.status !== "playing") return;
  d.awayDeadline[side] ??= at + RECONNECT_GRACE_MS;
}

/** Players away from the live game and their countdowns (RoomState.away). */
export function awayInfo(d: RoomData): Partial<Record<Side, AwayInfo>> {
  const away: Partial<Record<Side, AwayInfo>> = {};
  if (d.status !== "playing") return away;
  for (const side of ["r", "b"] as const) {
    const until = d.awayDeadline[side];
    if (!until) continue;
    const since = until - RECONNECT_GRACE_MS;
    away[side] = { since, until, endFrom: since + AWAY_END_AFTER_MS };
  }
  return away;
}

/**
 * May the player on `side` end the live game now? 「不等了，结束对局」: the
 * other one has been away for AWAY_END_AFTER_MS (and the asker is not away
 * themselves) → `abandon`; B5: an untimed game where the other one, to
 * move and connected, has not moved for STALL_END_AFTER_MS → `stalled`.
 * Returns the side that loses and why, or null.
 */
export function endableBy(
  d: RoomData,
  side: Side,
  turn: Side,
  now = Date.now()
): { loser: Side; reason: "abandon" | "stalled" } | null {
  if (d.status !== "playing" || d.awayDeadline[side]) return null;
  const foe = other(side);
  const info = awayInfo(d)[foe];
  if (info)
    return now >= info.endFrom ? { loser: foe, reason: "abandon" } : null;
  const from = stallFrom(d);
  return from !== null && turn === foe && now >= from
    ? { loser: foe, reason: "stalled" }
    : null;
}

/** Untimed games: from when the side to move can be ended for not moving (B5). */
export function stallFrom(d: RoomData): number | null {
  if (d.status !== "playing" || d.settings.timeControl) return null;
  const since = d.turnSince ?? d.startedAt;
  return since === null || since === undefined
    ? null
    : since + STALL_END_AFTER_MS;
}

/**
 * An untimed game where nobody has moved for this long (since the last move,
 * or since the start) is void (「作废」, counted for no one). Needs nobody's
 * press, unlike 「不等了」 (STALL_END_AFTER_MS), so a game nobody plays any
 * more ends and leaves 「正在对局」.
 */
export const IDLE_VOID_AFTER_MS = 24 * 60 * 60_000;

/** When an untimed game becomes void for lack of moves (null: not such a game). */
export function idleVoidAt(d: RoomData): number | null {
  if (d.status !== "playing" || d.settings.timeControl) return null;
  const since = d.turnSince ?? d.startedAt;
  return since === null || since === undefined
    ? null
    : since + IDLE_VOID_AFTER_MS;
}

/** What the deadlines decide now (see `deadlineOutcome`). */
export type DeadlineOutcome =
  | { kind: "timeout"; side: Side }
  | { kind: "end"; result: GameResult; reason: EndReason }
  | { kind: "idle" }
  | null;

/**
 * Clock flags and leave deadlines, in a fixed order (G1 phase 3, races
 * included — docs/方案-离开与结束对局.md §8.3):
 *
 * 0. An untimed game idle for IDLE_VOID_AFTER_MS is void (`idle`), first.
 *
 * 1. The earliest passed leave deadline decides: if the other player was
 *    not away at that moment, the one who left loses (`abandon`). If both
 *    were away then: both deadlines passed → void (`both_left`); else
 *    nothing yet — the other one coming back wins, not coming back voids.
 * 2. Else a fallen flag (`flagged`): a timeout — unless both players are
 *    away now (then nothing is decided until one comes back).
 *
 * Who was away when: `awayDeadline` (the latest leave of each).
 */
export function deadlineOutcome(
  d: RoomData,
  flagged: Side | null,
  now = Date.now()
): DeadlineOutcome {
  if (d.status !== "playing") return null;
  const idle = idleVoidAt(d);
  if (idle !== null && now >= idle) return { kind: "idle" };
  const dl = d.awayDeadline;
  const passed = (["r", "b"] as const)
    .filter((s) => dl[s] !== null && dl[s]! <= now)
    .sort((a, b) => dl[a]! - dl[b]!);
  const first = passed[0];
  if (first) {
    const at = dl[first]!;
    const foe = other(first);
    const foeUntil = dl[foe];
    const foeAway = foeUntil !== null && foeUntil - RECONNECT_GRACE_MS <= at;
    if (!foeAway) return { kind: "end", result: foe, reason: "abandon" };
    if (foeUntil! <= now)
      return { kind: "end", result: "draw", reason: "both_left" };
    return null;
  }
  if (flagged && !(dl.r && dl.b)) return { kind: "timeout", side: flagged };
  return null;
}

// ---------------------------------------------------------------- chat channels

/** A line's channel (lines without one are 「对局」). */
export const chatChannel = (line: ChatLine): ChatChannel =>
  line.channel === "audience" ? "audience" : "game";

/**
 * May this person see the line: the 「观众席」 is hidden from the players
 * while their game is on (docs/方案-观战.md §5.4).
 */
export const chatVisible = (
  line: ChatLine,
  seated: boolean,
  status: RoomData["status"]
) => !(seated && status === "playing" && line.channel === "audience");

/** The chat with a new line, CHAT_HISTORY lines kept per channel. */
export function appendChat(chat: readonly ChatLine[], line: ChatLine) {
  const all = [...chat, line];
  const keep = new Set<ChatLine>();
  for (const channel of ["game", "audience"] as const)
    for (const l of all
      .filter((x) => chatChannel(x) === channel)
      .slice(-CHAT_HISTORY))
      keep.add(l);
  return all.filter((l) => keep.has(l));
}

// ---------------------------------------------------------------- 坐下来下一盘

/**
 * Seats a spectator may take now: while waiting, the free ones; after a
 * game, those whose player is gone (not `here`) for SEAT_FREE_AFTER_MS, or
 * empty. Never during a game.
 */
export function vacantSeats(
  d: RoomData,
  here: (id: string) => boolean,
  now = Date.now()
): Side[] {
  if (d.status === "playing") return [];
  return (["r", "b"] as const).filter((side) => {
    const seat = d.seats[side];
    if (!seat) return true;
    if (d.status !== "ended" || here(seat.id)) return false;
    const left = d.leftAt?.[side];
    return left !== undefined && now - left >= SEAT_FREE_AFTER_MS;
  });
}

/**
 * A spectator sits down after a game (「坐下来下一盘」): they take `side`
 * and want to play; the other player is asked again (like a rematch offer).
 */
export function sitDown(d: RoomData, side: Side, seat: Seat) {
  d.seats[side] = seat;
  d.designs[side] = null;
  if (d.leftAt) delete d.leftAt[side];
  d.rematch = { r: false, b: false };
  d.rematch[side] = true;
  d.newPair = true;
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
  d.turnSince = now;
  delete d.sameNet;
  delete d.devices;
  delete d.counted;
  delete d.leftAt;
  delete d.vacancyToldAt;
  delete d.idleVoided;
  const tc = d.settings.timeControl;
  d.clocks = tc ? { r: tc.initialMs, b: tc.initialMs, since: now } : null;
}

/**
 * Both want another game: next round. The same two swap sides (and sets);
 * after someone new sat down the sides stay.
 */
export function startRematch(d: RoomData, now = Date.now()) {
  if (!d.newPair) {
    d.seats = { r: d.seats.b, b: d.seats.r };
    d.designs = { r: d.designs.b, b: d.designs.r };
  }
  delete d.newPair;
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
    const bothAway = !!d.awayDeadline.r && !!d.awayDeadline.b;
    // (Both away: a fallen flag waits for one of them — deadlineOutcome.)
    if (d.clocks?.since != null && !bothAway)
      times.push(d.clocks.since + d.clocks[turn] + 50);
    // A passed deadline still here is waiting for the other one to come
    // back (or leave for good): only the future ones matter.
    for (const t of Object.values(d.awayDeadline))
      if (t && t + 50 > now) times.push(t + 50);
  } else {
    times.push(d.expiresAt ?? now + ROOM_TTL_MS);
    // A seat becomes vacant: tell the spectators.
    for (const t of Object.values(d.leftAt ?? {}))
      if (t + SEAT_FREE_AFTER_MS > now) times.push(t + SEAT_FREE_AFTER_MS + 50);
  }
  // Untimed, nobody moving: the idle rule (deadlineOutcome).
  const idle = idleVoidAt(d);
  if (d.status === "playing" && idle !== null && idle > now)
    times.push(idle + 50);
  // 「正在对局」: a throttled write (or refresh) of the room's row.
  if (d.live?.due) times.push(d.live.due);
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

// ---------------------------------------------------------------- 计不计入胜率 (E)

/** What the database knows about the two accounts (room-records.ts `pairFacts`). */
export interface PairFacts {
  /** Their games in the 24 hours before this one (void ones left out). */
  pairGamesBefore: number;
  /** One account's browser was used by the other (or both use one now). */
  sameDevice: boolean;
}

/** 「计不计入胜率」 of the game that just ended in this room (countingFor). */
export function roomCounting(
  d: RoomData,
  result: GameResult,
  reason: EndReason,
  facts: PairFacts
): Counting {
  return countingFor({
    result,
    reason,
    ply: d.moves.length,
    guest: { r: !!d.seats.r?.guest, b: !!d.seats.b?.guest },
    sameNetwork: !!d.sameNet,
    sameDevice: facts.sameDevice,
    pairGamesBefore: facts.pairGamesBefore,
  });
}
