/**
 * Game clocks (rooms and 人机): who is to move, what a running clock shows,
 * settling a turn, the total thinking time, and the 「m:ss」 text. Plain
 * functions of the numbers the room state / the 人机 save keep.
 */
import type { Side } from "@papergenerals/game";

/**
 * Side to move after `plies` half-moves (red / white moves first, unless a
 * game from a position started with `first`).
 */
export const sideToMove = (plies: number, first: Side = "r"): Side =>
  plies % 2 === 0 ? first : first === "r" ? "b" : "r";

/**
 * What a running clock shows at `now`: its time at the start of the turn
 * minus the time since (`offset` = server clock − this device's), ≥ 0.
 */
export function runningClock(
  base: number,
  startedAt: number,
  now: number,
  offset = 0
): number {
  return Math.max(0, base - (now + offset - startedAt));
}

/** ms until a clock ticking down shows the next second (≥ 1). */
export function msToNextSecond(left: number): number {
  return Math.max(1, Math.ceil(left % 1000 || 1000));
}

/** The clocks with the running turn's time taken off up to `now`. */
export function settleClocks(
  clocks: Record<Side, number>,
  turn: Side,
  startedAt: number,
  now: number
): Record<Side, number> {
  return { ...clocks, [turn]: runningClock(clocks[turn], startedAt, now) };
}

/**
 * Exact thinking time of a timed game from its settled clocks: what each
 * side started with plus its increments, minus what it has left. Null for
 * untimed games (and when nothing was used).
 */
export function thinkingTime(
  tc: { initialMs: number; incrementMs: number } | null | undefined,
  clocks: Record<Side, number> | null | undefined,
  plies: number
): number | null {
  if (!tc || !clocks) return null;
  const used = (side: Side) =>
    tc.initialMs +
    (side === "r" ? Math.ceil(plies / 2) : Math.floor(plies / 2)) *
      tc.incrementMs -
    clocks[side];
  const total = used("r") + used("b");
  return total > 0 ? total : null;
}

/** 「m:ss」, rounding up (a clock shows 0:00 only at zero); ∞ untimed. */
export function formatClock(ms: number | null) {
  if (ms === null) return "∞";
  const total = Math.ceil(ms / 1000);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}
