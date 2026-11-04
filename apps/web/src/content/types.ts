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
}

/** Sizes of the exported diagrams (CSS px; the files are twice as large). */
export const FIGURE_SIZE: Record<Variant, { width: number; height: number }> = {
  chess: { width: 480, height: 480 },
  xiangqi: { width: 440, height: 512 },
};

/** Where a diagram's picture is (`/images/content/ma-hou-pao-zh.webp`). */
export const figureSrc = (id: string, locale: "zh" | "en") =>
  `/images/content/${id}-${locale}.webp`;
