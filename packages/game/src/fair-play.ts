/**
 * Ending rules and 「计不计入胜率」 (G1 phase 3, docs/方案-离开与结束对局.md
 * §3.B / §3.E): pure functions, used by the room (when a game ends) and by
 * the migration that fills in older games (packages/db 0007).
 */
import type { Side } from "./board";
import type { EndReason, GameResult } from "./game";

// ---------------------------------------------------------------- 作废 (B3 / B4)

/** Reasons of a game that did not count at all (stored as result "draw"). */
export const VOID_REASONS = [
  "aborted",
  "both_left",
] as const satisfies readonly EndReason[];

export const isVoidReason = (reason: EndReason | null | undefined) =>
  reason === "aborted" || reason === "both_left";

/**
 * B3: a game that ends before both players made a move (fewer plies than
 * this) is void — 「取消对局」, a player leaving, the first clock running out.
 */
export const ABORT_BEFORE_PLY = 2;

/** May a player still call the game off (「取消对局」 instead of 「认输」)? */
export const canAbort = (ply: number) => ply < ABORT_BEFORE_PLY;

/**
 * How a game ending now is recorded: before both moved (B3) whatever ended
 * it makes it void (`aborted`); otherwise as it ended.
 */
export function finalOutcome(
  result: GameResult,
  reason: EndReason,
  ply: number
): { result: GameResult; reason: EndReason } {
  if (isVoidReason(reason)) return { result: "draw", reason };
  if (canAbort(ply)) return { result: "draw", reason: "aborted" };
  return { result, reason };
}

// ---------------------------------------------------------------- 长考上限 (B5)

/**
 * B5: in an untimed game, the side to move that stays this long without
 * moving (while connected) can be ended by the other player (「对手不走棋」).
 */
export const STALL_END_AFTER_MS = 10 * 60_000;

// ---------------------------------------------------------------- 计入胜率 (E)

/**
 * Why a game does not count (for the winner; `void` and `guest`: for both).
 * Order = priority when several apply (the first is stored and shown).
 */
export const UNCOUNTED_REASONS = [
  "void",
  "guest",
  "left",
  "stalled",
  "short",
  "same_network",
  "same_device",
  "pair_limit",
] as const;
export type UncountedReason = (typeof UNCOUNTED_REASONS)[number];

/** 「太短」: a win counts only once both sides made this many moves. */
export const SHORT_GAME_MOVES = 10;
/** The red (first) side's moves are ceil(ply / 2): short up to 18 plies. */
export const isShortGame = (ply: number) =>
  Math.ceil(ply / 2) < SHORT_GAME_MOVES;

/** 「同一个对手 24 小时内只有前 3 盘的胜场计入」 (by games, not by wins). */
export const PAIR_GAMES_PER_DAY = 3;
export const PAIR_WINDOW_MS = 24 * 60 * 60_000;

export interface CountingInput {
  result: GameResult;
  reason: EndReason;
  ply: number;
  /** Which seats were guests (a game between two guests is never stored). */
  guest: Record<Side, boolean>;
  /** The two were on the same network (IP / IPv6 /64) during the game. */
  sameNetwork: boolean;
  /** One account's browser was used by the other account too. */
  sameDevice: boolean;
  /** Games of the same two accounts that ended in the 24 h before (void ones left out). */
  pairGamesBefore: number;
}

export interface Counting {
  /** Does this game count for that side's win rate. */
  counted: Record<Side, boolean>;
  /** Why not (null: both count). */
  reason: UncountedReason | null;
}

/**
 * 「计不计入胜率」: the loser's loss always counts (leaving does not save a
 * game you are losing); the winner's win does not count when it came too
 * easily (the opponent left / stalled, a short game, the same network or
 * browser, the same two accounts again and again). A game against a guest
 * is listed apart and counts for neither; a void game for neither.
 * Draws count for both.
 */
export function countingFor(input: CountingInput): Counting {
  const none = { r: false, b: false };
  if (isVoidReason(input.reason)) return { counted: none, reason: "void" };
  if (input.guest.r || input.guest.b) return { counted: none, reason: "guest" };
  if (input.result === "draw")
    return { counted: { r: true, b: true }, reason: null };
  const why = winnerUncounted(input);
  if (!why) return { counted: { r: true, b: true }, reason: null };
  const winner: Side = input.result;
  return {
    counted: { r: winner !== "r", b: winner !== "b" },
    reason: why,
  };
}

function winnerUncounted(input: CountingInput): UncountedReason | null {
  if (input.reason === "abandon") return "left";
  if (input.reason === "stalled") return "stalled";
  if (isShortGame(input.ply)) return "short";
  if (input.sameNetwork) return "same_network";
  if (input.sameDevice) return "same_device";
  if (input.pairGamesBefore >= PAIR_GAMES_PER_DAY) return "pair_limit";
  return null;
}

// ---------------------------------------------------------------- same network

/**
 * The network part of an address: IPv4 as is, IPv6 its /64 (one home or
 * phone gets a whole /64 and changes the rest). "" when unknown.
 */
export function networkOf(ip: string | null | undefined): string {
  if (!ip) return "";
  if (!ip.includes(":")) return ip;
  const [head = "", tail] = ip.toLowerCase().split("::");
  const left = head ? head.split(":") : [];
  const right = tail ? tail.split(":") : [];
  const groups =
    tail === undefined
      ? left
      : [
          ...left,
          ...Array(Math.max(0, 8 - left.length - right.length)).fill("0"),
          ...right,
        ];
  return groups
    .slice(0, 4)
    .map((g) => g.replace(/^0+(?=.)/, ""))
    .join(":");
}

export const sameNetwork = (
  a: string | null | undefined,
  b: string | null | undefined
) => {
  const x = networkOf(a);
  return x !== "" && x === networkOf(b);
};
