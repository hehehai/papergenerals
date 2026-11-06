/**
 * 每日一题 (/puzzles, docs/内容页开发.md §10): the puzzle library's data.
 * The files (`chess.json`, `xiangqi.json`) are written by
 * scripts/puzzles.ts and checked by content/__tests__/puzzles.test.ts:
 * every position legal, every move legal, the goal reached, one answer.
 * Pages never import them directly — the server picks today's puzzles
 * (daily.ts) and 「再来一题」 loads a file on demand (library.ts).
 */
import type { Move, Variant } from "@papergenerals/game";
import { cmv, xmv } from "../coords";

/** ★ mate in one, ★★ win a piece, ★★★ mate in two. */
export type PuzzleLevel = 1 | 2 | 3;
export const PUZZLE_LEVELS: readonly PuzzleLevel[] = [1, 2, 3];

/** One puzzle as stored: moves in UCI (chess) / ICCS (xiangqi), space-separated. */
export interface StoredPuzzle {
  /** `c-<lichess id>` / `x-0042`. */
  id: string;
  level: PuzzleLevel;
  fen: string;
  /** The solver's moves and the answers between them. */
  moves: string;
  /** Chess: the lichess puzzle it comes from (lichess.org/training/<ref>). */
  ref?: string;
  /** Chess: the lichess rating, for the order inside a level. */
  rating?: number;
}

export interface PuzzleFile {
  variant: Variant;
  /** Where the puzzles come from (printed on the page). */
  source: string;
  puzzles: StoredPuzzle[];
}

/** A puzzle ready to play. */
export interface DailyPuzzle {
  id: string;
  variant: "chess" | "xiangqi";
  level: PuzzleLevel;
  fen: string;
  solution: Move[];
  ref?: string;
}

export function readPuzzle(
  variant: "chess" | "xiangqi",
  p: StoredPuzzle
): DailyPuzzle {
  const parse = variant === "chess" ? cmv : xmv;
  return {
    id: p.id,
    variant,
    level: p.level,
    fen: p.fen,
    solution: p.moves.split(" ").map(parse),
    ...(p.ref && { ref: p.ref }),
  };
}

/** How many moves the solver plays. */
export const solverMoves = (p: { solution: readonly Move[] }) =>
  Math.ceil(p.solution.length / 2);
