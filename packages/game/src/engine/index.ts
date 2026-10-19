/**
 * Built-in xiangqi engine (MIT, written for Paper Generals — no GPL code).
 *
 *   const pos = EnginePosition.fromMoves(game.moves);
 *   const { move, score, depth } = searchBestMove(pos, { level: "normal" });
 */
import type { Move } from "../rules";
import { EnginePosition, toRulesMove } from "./board";
import { bookMove } from "./book";
import {
  MATE,
  MATE_BOUND,
  mulberry32,
  Searcher,
  type SearchInfo,
} from "./search";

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

export type EngineLevel = "novice" | "normal" | "expert" | "master";

/** `label` / `blurb` are Chinese, for scripts (selfplay); pages use the `ai-game` dictionary. */
export interface EngineLevelConfig {
  label: string;
  blurb: string;
  /** Time budget per move (ms). */
  timeMs: number;
  maxDepth: number;
  /** ± centipawns of root noise (opening variety / weaker play). */
  noise: number;
  /** Apply the noise only during the first N plies of the game. */
  noisePlies: number;
}

export const ENGINE_LEVELS: Record<EngineLevel, EngineLevelConfig> = {
  novice: {
    label: "新手",
    blurb: "刚学会走棋，常常看漏",
    timeMs: 300,
    maxDepth: 2,
    noise: 0,
    noisePlies: 0,
  },
  normal: {
    label: "普通",
    blurb: "想四步，偶尔犯迷糊",
    timeMs: 500,
    maxDepth: 4,
    noise: 14,
    noisePlies: 999,
  },
  expert: {
    label: "高手",
    blurb: "深思两秒，招招算计",
    timeMs: 2000,
    maxDepth: 64,
    noise: 8,
    noisePlies: 12,
  },
  master: {
    label: "大师",
    blurb: "每步想五秒，小心了",
    timeMs: 5000,
    maxDepth: 64,
    noise: 4,
    noisePlies: 8,
  },
};

export const ENGINE_LEVEL_ORDER: readonly EngineLevel[] = [
  "novice",
  "normal",
  "expert",
  "master",
];

export interface EngineSearchOptions {
  level?: EngineLevel;
  /** Override the level's time budget. */
  timeMs?: number;
  /** Override the level's depth limit. */
  depth?: number;
  /** Node limit (deterministic searches for tests). */
  nodes?: number;
  /** Seed for random choices (default: random). */
  seed?: number;
  /** Override the root noise. */
  noise?: number;
  /** Use the small opening book (default: on, except for 新手). */
  book?: boolean;
}

export interface EngineSearchResult {
  /** null when the side to move has no legal move (it has lost). */
  move: Move | null;
  /** Centipawns from the side to move's view; ±(ENGINE_MATE - n) = mate in n plies. */
  score: number;
  depth: number;
  nodes: number;
  pv: Move[];
  timeMs: number;
  /** Mate distance in moves (positive = we mate), if the score is a mate. */
  mateIn: number | null;
  /** The move came from the opening book. */
  book: boolean;
}

let shared: Searcher | null = null;
/** One searcher (and transposition table) reused between calls. */
function sharedSearcher() {
  shared ??= new Searcher();
  return shared;
}

function finish(info: SearchInfo): EngineSearchResult {
  const mateIn =
    Math.abs(info.score) >= MATE_BOUND
      ? Math.sign(info.score) * Math.ceil((MATE - Math.abs(info.score)) / 2)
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

/**
 * Pick a move for the side to move. The position is restored afterwards.
 * With `nodes` / `depth` and a fixed `seed` the result is deterministic.
 */
export function searchBestMove(
  position: EnginePosition,
  options: EngineSearchOptions = {},
  searcher: Searcher = sharedSearcher()
): EngineSearchResult {
  const level = ENGINE_LEVELS[options.level ?? "normal"];
  const seed = options.seed ?? Math.floor(Math.random() * 2 ** 31);
  const pos = position.clone();
  if (options.book ?? options.level !== "novice") {
    const m = bookMove(pos, mulberry32(seed));
    if (m)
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
  if (options.level === "novice" && options.timeMs === undefined)
    return noviceMove(pos, searcher, seed, options.depth);
  const deterministic =
    options.nodes !== undefined || options.depth !== undefined;
  const noise = options.noise ?? (pos.ply < level.noisePlies ? level.noise : 0);
  const info = searcher.search(pos, {
    timeMs: options.timeMs ?? (deterministic ? undefined : level.timeMs),
    maxDepth: options.depth ?? level.maxDepth,
    maxNodes: options.nodes,
    seed,
    rootNoise: noise,
    // Mildly avoid draws: an even repetition counts as slightly bad.
    drawScore: -15,
  });
  return finish(info);
}

/**
 * 新手: score every move 1–2 plies deep (with captures resolved), then pick
 * at random among the reasonable ones. It never drops a piece it can see
 * hanging, but misses deeper tactics.
 */
function noviceMove(
  pos: EnginePosition,
  searcher: Searcher,
  seed: number,
  depthOverride?: number
): EngineSearchResult {
  const rng = mulberry32(seed);
  const t0 = Date.now();
  const depth = depthOverride ?? (rng() < 0.6 ? 1 : 2);
  const scored = searcher.scoreRootMoves(pos, depth);
  if (!scored.length)
    return finish({
      move: 0,
      score: -MATE,
      depth: 0,
      nodes: 0,
      pv: [],
      timeMs: 0,
    });
  scored.sort((a, b) => b.score - a.score);
  const top = scored[0]!;
  let pick = top;
  if (!(top.score >= MATE_BOUND && rng() < 0.8)) {
    const pool = scored.filter((s) => s.score >= top.score - 160);
    const weights = pool.map(
      (s) => Math.exp((s.score - top.score) / 55) * (0.5 + rng())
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
