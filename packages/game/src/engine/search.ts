/** Search scores, limits and seeded randomness common to all three engines. */
export const MATE = 10000;
/** Scores beyond this are mates (MATE - plies to mate). */
export const MATE_BOUND = MATE - 256;
/** Winning / losing by perpetual check (not a mate, not ply-adjusted). */
export const PERPETUAL = 8000;

export interface SearchLimits {
  /** Time budget in ms (default: unlimited when maxDepth/maxNodes is set). */
  timeMs?: number;
  maxDepth?: number;
  maxNodes?: number;
  /** Seed for the root noise / random choices. */
  seed?: number;
  /** Random noise (± centipawns) added to each root move's score. */
  rootNoise?: number;
  /** Draw score from the root side's view (negative = avoid draws). */
  drawScore?: number;
  onIteration?: (info: SearchInfo) => void;
}

export interface SearchInfo {
  /** Best move code (0 when there is no legal move). */
  move: number;
  score: number;
  depth: number;
  nodes: number;
  pv: number[];
  timeMs: number;
}

export const now: () => number =
  typeof performance !== "undefined" && performance.now
    ? () => performance.now()
    : () => Date.now();

export function mulberry32(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
