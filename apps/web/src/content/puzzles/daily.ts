/**
 * Which puzzle is today's (每日一题): the same for everyone, worked out
 * from the date alone (UTC: the puzzles change at 00:00 UTC, 08:00 in
 * Beijing). The day of the week picks the level — easy on school days,
 * harder at the weekend — and each level walks through its puzzles in the
 * library's order, so a puzzle comes back only after all the others of its
 * level have had their day.
 */
import type { PuzzleLevel, StoredPuzzle } from "./types";

/** Level by UTC day of the week (Sunday first): ★ Mon Wed Fri, ★★ Tue Thu, ★★★ Sat Sun. */
export const WEEK_LEVELS: readonly PuzzleLevel[] = [3, 1, 2, 1, 2, 1, 3];

/** The first day (a Sunday): day 0 of the count. */
export const DAILY_EPOCH = "2026-11-01";

const DAY_MS = 86_400_000;

/** `YYYY-MM-DD` of a moment, in UTC. */
export const utcDay = (at: Date | number = Date.now()) =>
  new Date(at).toISOString().slice(0, 10);

/** Days from DAILY_EPOCH to `day` (`YYYY-MM-DD`). */
export function dayNumber(day: string): number {
  return Math.round(
    (Date.parse(`${day}T00:00:00Z`) - Date.parse(`${DAILY_EPOCH}T00:00:00Z`)) /
      DAY_MS
  );
}

export const isDay = (s: unknown): s is string =>
  typeof s === "string" &&
  /^\d{4}-\d{2}-\d{2}$/.test(s) &&
  utcDay(Date.parse(`${s}T00:00:00Z`) || 0) === s;

/** The level of a day. */
export const dayLevel = (day: string): PuzzleLevel =>
  WEEK_LEVELS[new Date(`${day}T00:00:00Z`).getUTCDay()]!;

/** How many days of this level came before `day` since the epoch. */
export function levelTurn(day: string): number {
  const n = dayNumber(day);
  const level = dayLevel(day);
  // DAILY_EPOCH is a Sunday: day d is weekday d mod 7.
  const perWeek = WEEK_LEVELS.filter((l) => l === level).length;
  const weeks = Math.floor(n / 7);
  const rest = n - weeks * 7;
  let before = weeks * perWeek;
  for (let d = 0; d < rest; d++) if (WEEK_LEVELS[d] === level) before++;
  return before;
}

/** The puzzle of `day` from a variant's library (its file order). */
export function dailyPuzzle(
  puzzles: readonly StoredPuzzle[],
  day: string
): StoredPuzzle {
  const level = dayLevel(day);
  const pool = puzzles.filter((p) => p.level === level);
  const turn = levelTurn(day);
  return pool[((turn % pool.length) + pool.length) % pool.length]!;
}
