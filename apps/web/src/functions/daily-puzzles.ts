/**
 * Today's 每日一题 (one xiangqi, one chess puzzle) for /puzzles. A server
 * function, so the puzzle libraries and chess.js stay on the server: the
 * page gets two small puzzles with their answers. The day is UTC
 * (content/puzzles/daily.ts); a `day` can be asked for (tests, a page left
 * open past midnight).
 */
import { createServerFn } from "@tanstack/react-start";
import { isDay, utcDay } from "@/content/puzzles/daily";
import { type DailyPuzzles, dailyPuzzlesOf } from "@/content/puzzles/today";

export type { DailyPuzzles };

export const getDailyPuzzles = createServerFn({ method: "GET" })
  .validator((data: { day?: string } | undefined) => ({
    day: isDay(data?.day) ? data.day : undefined,
  }))
  .handler(async ({ data }): Promise<DailyPuzzles> =>
    dailyPuzzlesOf(data.day ?? utcDay())
  );
