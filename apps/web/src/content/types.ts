/**
 * Content pages (rules, checkmates, famous games: docs/内容页开发.md): the
 * data behind their diagrams and 「试一试」 puzzles. Logic only — the words
 * are in each page's dictionary. Positions written here (FEN, SAN) are
 * checked by src/content/__tests__ against our rules engine: every move
 * legal, a game's end as recorded, every puzzle with exactly one answer.
 */
import type { Move, Side, Variant } from "@papergenerals/game";
import type { BoardMark } from "@/game/board-scene";

/**
 * A diagram: a position with marks, drawn by the 2D board and exported to
 * `public/images/content/<id>-<zh|en>.webp` (scripts/content-diagrams.mjs).
 */
export interface Figure {
  /** File name and anchor (`ma-hou-pao`, `opera-game-final`). */
  id: string;
  variant: Variant;
  /** The position (the variant's FEN; side to move included). */
  fen: string;
  marks?: BoardMark[];
  /** The move just played (drawn as the pencil trail). */
  lastMove?: Move;
  /** Seen from this side (default Red / White at the bottom). */
  orientation?: Side;
}

/**
 * 「试一试」: from `fen`, the side to move plays `solution[0]`, the other
 * side answers `solution[1]`, and so on; the last move wins (checkmate, or
 * in xiangqi leaves the other side without a move). Tests prove that the
 * first move is the only one that wins that fast.
 */
export interface Puzzle {
  id: string;
  variant: Variant;
  fen: string;
  solution: Move[];
  /** Other first moves that win as fast (one-move puzzles with two mates). */
  alsoWins?: Move[];
  /** Wins within this many of the solver's moves against any defence (default: the solution's). */
  mateIn?: number;
}

/** Sizes of the exported diagrams (CSS px, also their widest on a page; the files are 1.75 × as large). */
export const FIGURE_SIZE: Record<Variant, { width: number; height: number }> = {
  chess: { width: 600, height: 600 },
  xiangqi: { width: 550, height: 640 },
  // Compile stub for Shogi (Step 1B/Phase 3 diagrams)
  shogi: { width: 600, height: 640 },
};

/**
 * Where a diagram's picture is: xiangqi boards differ by language (file
 * numbers 九…一 / 9…1, the river's words), one per language
 * (`/images/content/ma-hou-pao-zh.webp`); chess boards are the same in both
 * (`/images/content/chess-start.webp`).
 */
export const figureSrc = (
  id: string,
  variant: Variant,
  locale: "zh" | "en" | "ja"
) =>
  variant === "chess"
    ? `/images/content/${id}.webp`
    : `/images/content/${id}-${locale === "zh" ? "zh" : "en"}.webp`;

/**
 * What a diagram draws, as one string: its picture is up to date while
 * src/content/diagrams.json holds the hash of this (tests).
 */
export const figureKey = (f: Figure) =>
  JSON.stringify([
    f.variant,
    f.fen,
    f.orientation ?? "r",
    f.lastMove ?? null,
    f.marks ?? [],
  ]);
