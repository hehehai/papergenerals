/**
 * Computer players (人机), one engine per variant (all Apache-2.0, written for
 * Paper Generals — no GPL code): xiangqi/engine and chess/engine. Pages call `engineSearch(variant, moves,
 * options)` in a Web Worker (apps/web/src/game/engine.worker.ts).
 *
 * The xiangqi engine (xiangqi/engine) is re-exported under its historical
 * names for tests and scripts:
 *
 *   const pos = EnginePosition.fromMoves(game.moves);
 *   const { move, score, depth } = searchBestMove(pos, { level: "normal" });
 */
import type { Move } from "../board";
import type { Variant } from "../variant";
import { chessEngineSearch } from "../chess/engine/index";
import { shogiEngineSearch } from "../shogi/engine/index";
import { EnginePosition, searchBestMove } from "../xiangqi/engine/index";
import type { EngineSearchOptions, EngineSearchResult } from "./levels";

export * from "./levels";
export * from "../xiangqi/engine/index";
export * from "../chess/engine/index";
export * from "../shogi/engine/index";

/**
 * Best move for the side to move after `moves` (from the initial position,
 * or from `fen` — lessons start from their own positions — so repetition
 * rules see the history). Throws for an illegal move list or a variant
 * without an engine.
 */
export function engineSearch(
  variant: Variant,
  moves: readonly Move[],
  options: EngineSearchOptions = {},
  fen?: string
): EngineSearchResult {
  switch (variant) {
    case "xiangqi":
      return searchBestMove(EnginePosition.fromMoves(moves, fen), options);
    case "chess":
      return chessEngineSearch(moves, options, fen);
    case "shogi":
      return shogiEngineSearch(moves, options, fen);
    default:
      throw new Error(`No engine for variant: ${variant}`);
  }
}
