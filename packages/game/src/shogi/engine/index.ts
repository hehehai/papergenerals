/**
 * Built-in Shogi engine (Apache-2.0, written for Paper Generals — no GPL code).
 * Shares difficulty levels (`novice`, `normal`, `expert`, `master`) and search
 * result shape with chess/engine and xiangqi/engine.
 */
import type { Move } from "../../board";
import { createBestMove } from "../../engine/best-move";
import type {
  EngineSearchOptions,
  EngineSearchResult,
} from "../../engine/levels";
import { ShogiEnginePosition, toRulesMove } from "./board";
import { shogiBookMove } from "./book";
import { ShogiSearcher } from "./search";

export {
  ShogiEnginePosition,
  fromRulesMove as shogiFromRulesMove,
  shogiPerft,
  toRulesMove as shogiToRulesMove,
} from "./board";
export { SHOGI_BOOK_LINES, shogiOpeningBook } from "./book";
export { evaluateShogiPosition } from "./eval";
export {
  SHOGI_MATE,
  SHOGI_MATE_BOUND,
  SHOGI_PERPETUAL,
  ShogiSearcher,
  type ShogiSearchInfo,
  type ShogiSearchLimits,
} from "./search";

export const shogiSearchBestMove = /* @__PURE__ */ createBestMove<
  ShogiEnginePosition,
  ShogiSearcher
>(ShogiSearcher, shogiBookMove, toRulesMove, {
  shallowChance: 0.65,
  mateChance: 0.85,
  margin: 180,
  temperature: 60,
});

export function shogiEngineSearch(
  moves: readonly Move[],
  options: EngineSearchOptions = {},
  sfen?: string
): EngineSearchResult {
  return shogiSearchBestMove(
    ShogiEnginePosition.fromMoves(moves, sfen),
    options
  );
}
