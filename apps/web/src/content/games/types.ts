/**
 * A famous game (`/games/<variant>/<slug>`, docs/内容页开发.md §6): the
 * moves, where they come from, and the positions the page draws or asks
 * about. The story and the notes are in the page's dictionary
 * (`game-<slug>-page`); the one-line summary on /games in `games-page`.
 *
 * Chess games are a PGN (with the SAN chess.js writes for it, checked by
 * the tests); xiangqi games only their moves in ICCS (`h2e2`) — the page
 * writes 炮二平五 / C2.5 from them with our own rules (labels.ts), so no
 * notation is ever copied by hand.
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
  /**
   * Other first moves that win just as fast (a second checkmate, like
   * 18.O-O-O# next to 18.Kd2#): the board takes them too, the tests check
   * these are all of them. Only for one-move puzzles.
   */
  alsoWins?: Move[];
  /**
   * The puzzle wins in this many of the solver's moves against any defence
   * (default: as many as the solution has). Longer when the solution goes
   * past the end of the game with the other side's natural answer (the
   * board plays it; the tests check the first move is still the only win).
   */
  mateIn?: number;
}

/** Where a section of the page shows its diagrams and puzzles. */
export interface GamePlace {
  /** Diagram ids, at the end of the section. */
  figures?: string[];
  /** Puzzle ids, after the first `puzzlesAfter` paragraphs (before the text gives the answer away). */
  puzzles?: string[];
  puzzlesAfter?: number;
}

interface GameBase {
  slug: string;
  variant: Variant;
  /** The group on /games: 初学可看 / 稍难. */
  level: "beginner" | "harder";
  result: "1-0" | "0-1" | "1/2-1/2";
  /**
   * How it ended on the board: checkmate, 困毙 (xiangqi: no legal move,
   * a loss), or a resignation (the game is not over on the board).
   */
  end: "checkmate" | "stalemate" | "resign";
  /** Where the moves and facts were checked (at least two). */
  sources: { name: string; url: string }[];
  /** The players (structured data `about`; Wikipedia when there is one). */
  people: { name: string; sameAs?: string }[];
  figures: GameFigure[];
  puzzles: GamePuzzle[];
  /** Section id (dictionary `sections[].id`) → what it shows. */
  places: Record<string, GamePlace>;
  /** The diagram on the game's card on /games. */
  cover: string;
}

export interface ChessFamousGame extends GameBase {
  variant: "chess";
  /** The PGN, tags first (Event, Site, Date, White, Black, Result). */
  pgn: string;
  /**
   * Odds games: the position the game starts from (the PGN's [FEN] tag,
   * checked by the tests) and its diagram (the replay's picture).
   */
  start?: { fen: string; figure: string };
  /** Every ply as chess.js writes it (SAN), checked by the tests. */
  san: string[];
}

export interface XiangqiFamousGame extends GameBase {
  variant: "xiangqi";
  /** Every ply in ICCS (`h2e2 h9g7 …`), from the initial position. */
  moves: string;
  /** Tags like a PGN's (Event, Site, Date, Red, Black, Result): shown nowhere, kept with the moves. */
  tags: Record<string, string>;
}

export type FamousGame = ChessFamousGame | XiangqiFamousGame;
