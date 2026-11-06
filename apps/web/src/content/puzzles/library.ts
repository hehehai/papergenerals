/**
 * 每日一题 on the page: the puzzle as the page shows it (with its answer
 * in both languages), and the libraries loaded on demand for 「再来一题」
 * (each JSON file is its own small chunk; the page never bundles them).
 */
import { answerText } from "./answer";
import {
  type DailyPuzzle,
  type PuzzleFile,
  type PuzzleLevel,
  readPuzzle,
  type StoredPuzzle,
} from "./types";

/** A puzzle as sent to the page (plain data: it crosses the server function). */
export interface PuzzleView {
  id: string;
  variant: "chess" | "xiangqi";
  level: PuzzleLevel;
  fen: string;
  /** Stored moves (UCI / ICCS), read back with `viewPuzzle`. */
  moves: string;
  ref?: string;
  answer: { zh: string; en: string };
}

export function puzzleView(
  variant: "chess" | "xiangqi",
  s: StoredPuzzle
): PuzzleView {
  const p = readPuzzle(variant, s);
  return {
    id: s.id,
    variant,
    level: s.level,
    fen: s.fen,
    moves: s.moves,
    ...(s.ref && { ref: s.ref }),
    answer: { zh: answerText(p, "zh"), en: answerText(p, "en") },
  };
}

/** The playable puzzle of a view. */
export const viewPuzzle = (v: PuzzleView): DailyPuzzle =>
  readPuzzle(v.variant, {
    id: v.id,
    level: v.level,
    fen: v.fen,
    moves: v.moves,
    ref: v.ref,
  });

const cache: Partial<Record<"chess" | "xiangqi", Promise<PuzzleFile>>> = {};

/** A variant's whole library (loaded once, on demand). */
export function loadLibrary(variant: "chess" | "xiangqi"): Promise<PuzzleFile> {
  cache[variant] ??= (
    variant === "chess" ? import("./chess.json") : import("./xiangqi.json")
  ).then((m) => m.default as PuzzleFile);
  return cache[variant];
}

/**
 * Another puzzle of `level` (「再来一题」): one not solved yet if there is
 * one, never the one on the board.
 */
export async function nextPuzzle(
  variant: "chess" | "xiangqi",
  level: PuzzleLevel,
  done: ReadonlySet<string>,
  current: string,
  random: () => number = Math.random
): Promise<PuzzleView> {
  const file = await loadLibrary(variant);
  const pool = file.puzzles.filter((p) => p.level === level);
  const fresh = pool.filter((p) => !done.has(p.id) && p.id !== current);
  const from = fresh.length ? fresh : pool.filter((p) => p.id !== current);
  return puzzleView(variant, from[Math.floor(random() * from.length)]!);
}
