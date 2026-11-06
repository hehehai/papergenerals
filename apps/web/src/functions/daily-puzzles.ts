/**
 * Today's 每日一题 (one xiangqi, one chess puzzle) for /puzzles. A server
 * function, so the puzzle libraries and chess.js stay on the server: the
 * page gets two small puzzles with their answers. The day is UTC
 * (content/puzzles/daily.ts); a `day` can be asked for (tests, a page left
 * open past midnight).
 */
import { createServerFn } from "@tanstack/react-start";
import { dailyPuzzle, isDay, utcDay } from "@/content/puzzles/daily";
import type { PuzzleView } from "@/content/puzzles/library";

export interface DailyPuzzles {
  day: string;
  xiangqi: PuzzleView;
  chess: PuzzleView;
}

export const getDailyPuzzles = createServerFn({ method: "GET" })
  .validator((data: { day?: string } | undefined) => ({
    day: isDay(data?.day) ? data.day : undefined,
  }))
  .handler(async ({ data }): Promise<DailyPuzzles> => {
    const day = data.day ?? utcDay();
    const [{ puzzleView }, chess, xiangqi] = await Promise.all([
      import("@/content/puzzles/library"),
      import("@/content/puzzles/chess.json"),
      import("@/content/puzzles/xiangqi.json"),
    ]);
    return {
      day,
      xiangqi: puzzleView(
        "xiangqi",
        dailyPuzzle(xiangqi.default.puzzles as never, day)
      ),
      chess: puzzleView(
        "chess",
        dailyPuzzle(chess.default.puzzles as never, day)
      ),
    };
  });
