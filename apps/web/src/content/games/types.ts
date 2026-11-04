/**
 * A famous game (`/games/<variant>/<slug>`): the moves, where they come
 * from, and the positions the page draws or asks about. The story and the
 * notes are in the page's dictionary (`game-<slug>`).
 */
import type { Move, Variant } from "@papergenerals/game";
import type { BoardMark } from "@/game/board-scene";

export interface GameFigure {
  id: string;
  /** Number of plies played (0 = the start). */
  ply: number;
  /** The position after `ply` (checked against the moves by the tests). */
  fen: string;
  marks?: BoardMark[];
}

export interface GamePuzzle {
  id: string;
  ply: number;
  fen: string;
  /** The game's next moves from `ply` (the player's, the answer, …). */
  solution: Move[];
}

export interface FamousGame {
  slug: string;
  variant: Variant;
  /** Chess: the PGN, tags first (Event, Site, Date, White, Black, Result). */
  pgn: string;
  /** Every ply as our rules write it (chess SAN), checked by the tests. */
  san: string[];
  result: "1-0" | "0-1" | "1/2-1/2";
  /** How it ended on the board ("resign": it did not). */
  end: "checkmate" | "resign" | "draw";
  /** Where the moves and facts were checked (at least two). */
  sources: { name: string; url: string }[];
  figures: GameFigure[];
  puzzles: GamePuzzle[];
}
