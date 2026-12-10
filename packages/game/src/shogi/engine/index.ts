/**
 * Built-in Shogi engine (Apache-2.0, written for Paper Generals — no GPL code).
 * Shares difficulty levels (`novice`, `normal`, `expert`, `master`) and search
 * result shape with chess/engine and xiangqi/engine.
 */
import type { Move } from "../../board";
import {
  ENGINE_LEVELS,
  type EngineSearchOptions,
  type EngineSearchResult,
} from "../../engine/levels";
import { ShogiEnginePosition, toRulesMove } from "./board";
import { shogiBookMove } from "./book";
import {
  mulberry32,
  SHOGI_MATE,
  SHOGI_MATE_BOUND,
  type ShogiSearchInfo,
  ShogiSearcher,
} from "./search";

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

let shared: ShogiSearcher | null = null;
function sharedSearcher() {
  shared ??= new ShogiSearcher();
  return shared;
}

function finish(info: ShogiSearchInfo): EngineSearchResult {
  const mateIn =
    Math.abs(info.score) >= SHOGI_MATE_BOUND
      ? Math.sign(info.score) *
        Math.ceil((SHOGI_MATE - Math.abs(info.score)) / 2)
      : null;
  return {
    move: info.move ? toRulesMove(info.move) : null,
    score: info.score,
    depth: info.depth,
    nodes: info.nodes,
    pv: info.pv.map(toRulesMove),
    timeMs: Math.round(info.timeMs),
    mateIn,
    book: false,
  };
}

export function shogiSearchBestMove(
  position: ShogiEnginePosition,
  options: EngineSearchOptions = {},
  searcher: ShogiSearcher = sharedSearcher()
): EngineSearchResult {
  const level = ENGINE_LEVELS[options.level ?? "normal"];
  const seed = options.seed ?? Math.floor(Math.random() * 2 ** 31);
  const pos = position.clone();

  if (options.book ?? options.level !== "novice") {
    const m = shogiBookMove(pos, mulberry32(seed));
    if (m) {
      return {
        ...finish({
          move: m,
          score: 0,
          depth: 0,
          nodes: 0,
          pv: [m],
          timeMs: 0,
        }),
        book: true,
      };
    }
  }

  if (options.level === "novice" && options.timeMs === undefined) {
    return noviceMove(pos, searcher, seed, options.depth);
  }

  const deterministic =
    options.nodes !== undefined || options.depth !== undefined;
  const noise = options.noise ?? (pos.ply < level.noisePlies ? level.noise : 0);
  const info = searcher.search(pos, {
    timeMs: options.timeMs ?? (deterministic ? undefined : level.timeMs),
    maxDepth: options.depth ?? level.maxDepth,
    maxNodes: options.nodes,
    seed,
    rootNoise: noise,
    drawScore: -15,
  });
  return finish(info);
}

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

function noviceMove(
  pos: ShogiEnginePosition,
  searcher: ShogiSearcher,
  seed: number,
  depthOverride?: number
): EngineSearchResult {
  const rng = mulberry32(seed);
  const t0 = Date.now();
  const depth = depthOverride ?? (rng() < 0.65 ? 1 : 2);
  const scored = searcher.scoreRootMoves(pos, depth);
  if (!scored.length) {
    return finish({
      move: 0,
      score: -SHOGI_MATE,
      depth: 0,
      nodes: 0,
      pv: [],
      timeMs: 0,
    });
  }
  scored.sort((a, b) => b.score - a.score);
  const top = scored[0]!;
  let pick = top;
  if (!(top.score >= SHOGI_MATE_BOUND && rng() < 0.85)) {
    const pool = scored.filter((s) => s.score >= top.score - 180);
    const weights = pool.map(
      (s) => Math.exp((s.score - top.score) / 60) * (0.5 + rng())
    );
    let r = rng() * weights.reduce((a, b) => a + b, 0);
    for (let i = 0; i < pool.length; i++) {
      r -= weights[i]!;
      if (r <= 0) {
        pick = pool[i]!;
        break;
      }
    }
  }
  return finish({
    move: pick.move,
    score: pick.score,
    depth,
    nodes: searcher.nodes,
    pv: [pick.move],
    timeMs: Date.now() - t0,
  });
}
