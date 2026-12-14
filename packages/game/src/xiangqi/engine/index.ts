/**
 * Built-in xiangqi engine (Apache-2.0, written for Paper Generals — no GPL code).
 * Levels, options and results are shared by every variant's engine
 * (../../engine/levels.ts).
 *
 *   const pos = EnginePosition.fromMoves(game.moves);
 *   const { move, score, depth } = searchBestMove(pos, { level: "normal" });
 */
import { createBestMove } from "../../engine/best-move";
import { type EnginePosition, toRulesMove } from "./board";
import { bookMove } from "./book";
import { Searcher } from "./search";

export {
  EnginePosition,
  enginePerft,
  fromRulesMove,
  toRulesMove,
} from "./board";
export { BOOK_LINES, openingBook, parseIccs } from "./book";
export { evaluatePosition } from "./eval";
export {
  MATE as ENGINE_MATE,
  MATE_BOUND as ENGINE_MATE_BOUND,
  PERPETUAL as ENGINE_PERPETUAL,
  Searcher as EngineSearcher,
  type SearchInfo as EngineSearchInfo,
  type SearchLimits as EngineSearchLimits,
} from "./search";

export const searchBestMove = /* @__PURE__ */ createBestMove<
  EnginePosition,
  Searcher
>(Searcher, bookMove, toRulesMove);
