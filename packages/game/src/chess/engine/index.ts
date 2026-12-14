/**
 * Built-in chess engine (Apache-2.0, written for Paper Generals — no Stockfish or
 * other GPL code). Same design and levels as the xiangqi engine; its own
 * 0x88 move generator (board.ts), evaluation (eval.ts), search (search.ts)
 * and a small opening book (book.ts).
 *
 *   const pos = ChessEnginePosition.fromMoves(game.moves);
 *   const { move, score, depth } = chessSearchBestMove(pos, { level: "normal" });
 */
import type { Move } from "../../board";
import { createBestMove } from "../../engine/best-move";
import type {
  EngineSearchOptions,
  EngineSearchResult,
} from "../../engine/levels";
import { ChessEnginePosition, toRulesMove } from "./board";
import { chessBookMove } from "./book";
import { Searcher } from "./search";

export {
  chessPerft,
  ChessEnginePosition,
  parseUci,
  toRulesMove as chessToRulesMove,
  uciOf,
} from "./board";
export { CHESS_BOOK_LINES, chessOpeningBook } from "./book";
export { evaluatePosition as chessEvaluate } from "./eval";
export { Searcher as ChessSearcher } from "./search";

export const chessSearchBestMove = /* @__PURE__ */ createBestMove<
  ChessEnginePosition,
  Searcher
>(Searcher, chessBookMove, toRulesMove);

/**
 * Best move for the side to move after `moves` (from the initial position,
 * so repetitions see the history). Throws for an illegal move list.
 */
export function chessEngineSearch(
  moves: readonly Move[],
  options: EngineSearchOptions = {},
  fen?: string
): EngineSearchResult {
  return chessSearchBestMove(
    ChessEnginePosition.fromMoves(moves, fen),
    options
  );
}
