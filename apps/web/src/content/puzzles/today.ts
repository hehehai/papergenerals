/**
 * The two puzzles of a day (每日一题) as the pages get them — /puzzles and
 * the embed widget (/embed/puzzle) — with their answers in both languages.
 * Server only (functions/daily-puzzles.ts): the libraries and chess.js stay
 * off the pages.
 */
import { dailyPuzzle } from "./daily";
import type { PuzzleView } from "./library";

export interface DailyPuzzles {
  day: string;
  xiangqi: PuzzleView;
  chess: PuzzleView;
}

export async function dailyPuzzlesOf(day: string): Promise<DailyPuzzles> {
  const [{ puzzleView }, chess, xiangqi] = await Promise.all([
    import("./library"),
    import("./chess.json"),
    import("./xiangqi.json"),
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
}
