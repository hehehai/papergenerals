/**
 * Computer players (人机), one engine per variant (all MIT, written for
 * Paper Generals — no GPL code). Pages call `engineSearch(variant, moves,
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
import { EnginePosition, searchBestMove } from "../xiangqi/engine/index";
import type { EngineSearchOptions, EngineSearchResult } from "./levels";

export * from "./levels";
export * from "../xiangqi/engine/index";

/**
 * Best move for the side to move after `moves` (from the initial position,
 * so repetition rules see the history). Throws for an illegal move list or
 * a variant without an engine.
 */
export function engineSearch(
  variant: Variant,
  moves: readonly Move[],
  options: EngineSearchOptions = {}
): EngineSearchResult {
  switch (variant) {
    case "xiangqi":
      return searchBestMove(EnginePosition.fromMoves(moves), options);
    default:
      throw new Error(`No engine for variant: ${variant}`);
  }
}
