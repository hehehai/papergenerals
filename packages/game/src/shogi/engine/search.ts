/**
 * Shogi Alpha-Beta PVS search (Apache-2.0, original for Paper Generals):
 * iterative deepening, transposition table, move ordering (TT move, MVV-LVA,
 * promotions, killers, history, smart drops), null-move pruning, LMR, check
 * extension, and capture/promotion quiescence search.
 */
import { MAX_SHOGI_MOVES, type ShogiEnginePosition } from "./board";
import {
  EMPTY,
  isDropCode,
  isPromoCode,
  moveDropType,
  moveFrom,
  moveTo,
  pieceType,
} from "./constants";
import { BOARD_VALUE, evaluateShogiPosition, HAND_VALUE } from "./eval";

export const SHOGI_MATE = 10000;
export const SHOGI_MATE_BOUND = SHOGI_MATE - 256;
export const SHOGI_PERPETUAL = 8000;
const INF = 32000;
const MAX_PLY = 64;
const MOVE_LIMIT = 256;

const EXACT = 1;
const LOWER = 2;
const UPPER = 3;

export interface ShogiSearchLimits {
  timeMs?: number;
  maxDepth?: number;
  maxNodes?: number;
  seed?: number;
  rootNoise?: number;
  drawScore?: number;
  onIteration?: (info: ShogiSearchInfo) => void;
}

export interface ShogiSearchInfo {
  move: number;
  score: number;
  depth: number;
  nodes: number;
  pv: number[];
  timeMs: number;
}

const now: () => number =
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

export class ShogiSearcher {
  private mask: number;
  private ttKey: Int32Array;
  private ttMove: Uint16Array;
  private ttScore: Int16Array;
  private ttDepth: Int8Array;
  private ttFlag: Uint8Array;
  // History indexed by [side (0..1) * 16384 + (move & 0x3fff)]
  private history = new Int32Array(32768);
  private killers = new Int32Array(MAX_PLY * 2);
  private moves = new Int32Array(MAX_PLY * MAX_SHOGI_MOVES);
  private order = new Int32Array(MAX_PLY * MAX_SHOGI_MOVES);
  private pvTable = new Int32Array(MAX_PLY * MAX_PLY);
  private pvLen = new Int32Array(MAX_PLY);

  private pos!: ShogiEnginePosition;
  private deadline = Infinity;
  private maxNodes = Infinity;
  private stopped = false;
  private draw = 0;
  private rootSide = 0;
  nodes = 0;

  constructor(ttBits = 19) {
    const size = 1 << ttBits;
    this.mask = size - 1;
    this.ttKey = new Int32Array(size);
    this.ttMove = new Uint16Array(size);
    this.ttScore = new Int16Array(size);
    this.ttDepth = new Int8Array(size);
    this.ttFlag = new Uint8Array(size);
  }

  clear(): void {
    this.ttKey.fill(0);
    this.ttMove.fill(0);
    this.ttFlag.fill(0);
    this.history.fill(0);
    this.killers.fill(0);
  }

  search(
    pos: ShogiEnginePosition,
    limits: ShogiSearchLimits = {}
  ): ShogiSearchInfo {
    const t0 = now();
    this.pos = pos;
    this.nodes = 0;
    this.stopped = false;
    this.rootSide = pos.side;
    this.draw = limits.drawScore ?? 0;

    const unlimited =
      limits.maxDepth !== undefined || limits.maxNodes !== undefined;
    this.deadline = t0 + (limits.timeMs ?? (unlimited ? Infinity : 1000));
    this.maxNodes = limits.maxNodes ?? Infinity;
    const maxDepth = Math.min(limits.maxDepth ?? 32, MAX_PLY - 8);
    this.killers.fill(0);
    for (let i = 0; i < this.history.length; i++) this.history[i]! >>= 3;

    // Generate legal root moves once
    const rawEnd = pos.generateMoves(this.moves, 0, false);
    const rootMoves: number[] = [];
    for (let i = 0; i < rawEnd; i++) {
      const m = this.moves[i]!;
      if (pos.makeMove(m)) {
        rootMoves.push(m);
        pos.unmakeMove();
      }
    }

    if (rootMoves.length === 0) {
      return {
        move: 0,
        score: -SHOGI_MATE,
        depth: 0,
        nodes: 0,
        pv: [],
        timeMs: now() - t0,
      };
    }

    const rng = mulberry32(limits.seed ?? 1);
    const rootNoise = limits.rootNoise ?? 0;
    const noiseMap = new Map<number, number>();
    if (rootNoise > 0) {
      for (const m of rootMoves) {
        noiseMap.set(m, Math.round((rng() * 2 - 1) * rootNoise));
      }
    }

    let bestMove = rootMoves[0]!;
    let bestScore = -INF;
    let bestPv: number[] = [bestMove];
    let completedDepth = 0;

    for (let depth = 1; depth <= maxDepth; depth++) {
      let alpha = -INF;
      const beta = INF;
      let iterBestMove = rootMoves[0]!;
      let iterBestScore = -INF;
      let iterPv: number[] = [iterBestMove];

      // Order root moves: previous bestMove first, then captures/promotions
      rootMoves.sort((a, b) => {
        if (a === bestMove) return -1;
        if (b === bestMove) return 1;
        return this.scoreMove(b, 0, 0) - this.scoreMove(a, 0, 0);
      });

      for (let i = 0; i < rootMoves.length; i++) {
        const m = rootMoves[i]!;
        if (!pos.makeMove(m)) continue;
        this.pvLen[1] = 0;
        let score: number;
        if (i === 0) {
          score = -this.negamax(depth - 1, -beta, -alpha, 1, true);
        } else {
          score = -this.negamax(depth - 1, -alpha - 1, -alpha, 1, true);
          if (!this.stopped && score > alpha) {
            score = -this.negamax(depth - 1, -beta, -alpha, 1, true);
          }
        }
        pos.unmakeMove();

        if (this.stopped) break;

        const noisyScore =
          Math.abs(score) >= SHOGI_MATE_BOUND
            ? score
            : score + (noiseMap.get(m) ?? 0);

        if (noisyScore > iterBestScore) {
          iterBestScore = noisyScore;
          iterBestMove = m;
          const pv = [m];
          const childLen = this.pvLen[1]!;
          for (let k = 0; k < childLen; k++)
            pv.push(this.pvTable[MAX_PLY + k]!);
          iterPv = pv;
          if (noisyScore > alpha) alpha = noisyScore;
        }
      }

      if (this.stopped) break;
      bestMove = iterBestMove;
      bestScore = iterBestScore;
      bestPv = iterPv;
      completedDepth = depth;
      limits.onIteration?.({
        move: bestMove,
        score: bestScore,
        depth: completedDepth,
        nodes: this.nodes,
        pv: bestPv,
        timeMs: now() - t0,
      });

      // Found forced mate: no need to search deeper
      if (Math.abs(bestScore) >= SHOGI_MATE_BOUND) break;
      // Single legal move: return immediately after depth 1
      if (rootMoves.length === 1) break;
    }

    return {
      move: bestMove,
      score: bestScore,
      depth: completedDepth,
      nodes: this.nodes,
      pv: bestPv,
      timeMs: now() - t0,
    };
  }

  /** Score every legal root move at `depth` (for novice randomized selection). */
  scoreRootMoves(
    pos: ShogiEnginePosition,
    depth: number
  ): { move: number; score: number }[] {
    this.pos = pos;
    this.nodes = 0;
    this.stopped = false;
    this.rootSide = pos.side;
    this.draw = 0;
    this.deadline = now() + 500;
    this.maxNodes = 60_000;

    const rawEnd = pos.generateMoves(this.moves, 0, false);
    const results: { move: number; score: number }[] = [];
    for (let i = 0; i < rawEnd; i++) {
      const m = this.moves[i]!;
      if (!pos.makeMove(m)) continue;
      const score = -this.negamax(Math.max(0, depth - 1), -INF, INF, 1, false);
      pos.unmakeMove();
      results.push({ move: m, score });
      if (this.stopped) break;
    }
    return results;
  }

  private checkTime(): boolean {
    if (this.stopped) return true;
    if ((this.nodes & 1023) === 0) {
      if (this.nodes >= this.maxNodes || now() >= this.deadline) {
        this.stopped = true;
        return true;
      }
    }
    return false;
  }

  private negamax(
    depth: number,
    alpha: number,
    beta: number,
    ply: number,
    allowNull: boolean
  ): number {
    this.pvLen[ply] = 0;
    if (this.checkTime()) return 0;
    this.nodes++;

    const pos = this.pos;

    // 1. Repetition & move limit checks
    const rep = pos.repetitionStatus();
    if (rep !== 0) {
      if (rep === 2) return SHOGI_PERPETUAL;
      if (rep === -2) return -SHOGI_PERPETUAL;
      return pos.side === this.rootSide ? this.draw : -this.draw;
    }
    if (pos.ply >= MOVE_LIMIT) {
      return pos.side === this.rootSide ? this.draw : -this.draw;
    }

    const inCheck = pos.inCheck(pos.side);
    if (inCheck && ply < MAX_PLY - 4) depth++;

    if (depth <= 0 || ply >= MAX_PLY - 2) {
      return this.quiesce(alpha, beta, ply);
    }

    // 2. Transposition Table probe
    const ttIdx = pos.keyLo & this.mask;
    let ttMove = 0;
    if (this.ttFlag[ttIdx] !== 0 && this.ttKey[ttIdx] === pos.keyHi) {
      ttMove = this.ttMove[ttIdx]!;
      if (this.ttDepth[ttIdx]! >= depth && alpha + 1 === beta) {
        let ttVal = this.ttScore[ttIdx]!;
        if (ttVal >= SHOGI_MATE_BOUND) ttVal -= ply;
        else if (ttVal <= -SHOGI_MATE_BOUND) ttVal += ply;
        const flag = this.ttFlag[ttIdx]!;
        if (flag === EXACT) return ttVal;
        if (flag === LOWER && ttVal >= beta) return ttVal;
        if (flag === UPPER && ttVal <= alpha) return ttVal;
      }
    }

    // 3. Null-move pruning (not in check, depth >= 3)
    if (allowNull && !inCheck && depth >= 3 && alpha + 1 === beta) {
      pos.makeNullMove();
      const r = depth >= 6 ? 3 : 2;
      const nullScore = -this.negamax(
        depth - 1 - r,
        -beta,
        -beta + 1,
        ply + 1,
        false
      );
      pos.unmakeNullMove();
      if (this.stopped) return 0;
      if (nullScore >= beta && nullScore < SHOGI_MATE_BOUND) return beta;
    }

    // 4. Move generation & ordering
    const base = ply * MAX_SHOGI_MOVES;
    const end = pos.generateMoves(this.moves, base, false);
    for (let i = base; i < end; i++) {
      this.order[i] = this.scoreMove(this.moves[i]!, ttMove, ply);
    }

    const origAlpha = alpha;
    let bestScore = -INF;
    let bestMove = 0;
    let legalCount = 0;

    for (let i = base; i < end; i++) {
      // Selection sort: pick highest-scored move remaining
      let bestIdx = i;
      let bestOrd = this.order[i]!;
      for (let j = i + 1; j < end; j++) {
        if (this.order[j]! > bestOrd) {
          bestOrd = this.order[j]!;
          bestIdx = j;
        }
      }
      if (bestIdx !== i) {
        const tmpM = this.moves[i]!;
        this.moves[i] = this.moves[bestIdx]!;
        this.moves[bestIdx] = tmpM;
        this.order[bestIdx] = this.order[i]!;
        this.order[i] = bestOrd;
      }

      const m = this.moves[i]!;
      const isCapture = !isDropCode(m) && pos.board[moveTo(m)] !== EMPTY;
      const isPromo = isPromoCode(m);

      if (!pos.makeMove(m)) continue;
      legalCount++;

      let score: number;
      if (legalCount === 1) {
        score = -this.negamax(depth - 1, -beta, -alpha, ply + 1, true);
      } else {
        // Late Move Reductions (LMR) for quiet moves & quiet drops
        let reduction = 0;
        if (
          depth >= 3 &&
          legalCount >= 5 &&
          !inCheck &&
          !isCapture &&
          !isPromo &&
          !pos.inCheck(pos.side)
        ) {
          reduction = legalCount >= 16 ? 2 : 1;
        }
        score = -this.negamax(
          depth - 1 - reduction,
          -alpha - 1,
          -alpha,
          ply + 1,
          true
        );
        if (!this.stopped && reduction > 0 && score > alpha) {
          score = -this.negamax(depth - 1, -alpha - 1, -alpha, ply + 1, true);
        }
        if (!this.stopped && score > alpha && score < beta) {
          score = -this.negamax(depth - 1, -beta, -alpha, ply + 1, true);
        }
      }

      pos.unmakeMove();
      if (this.stopped) return 0;

      if (score > bestScore) {
        bestScore = score;
        bestMove = m;
        if (score > alpha) {
          alpha = score;
          // Update PV
          const pvBase = ply * MAX_PLY;
          const childPvBase = (ply + 1) * MAX_PLY;
          const childLen = this.pvLen[ply + 1]!;
          this.pvTable[pvBase] = m;
          for (let k = 0; k < childLen; k++) {
            this.pvTable[pvBase + 1 + k] = this.pvTable[childPvBase + k]!;
          }
          this.pvLen[ply] = childLen + 1;

          if (alpha >= beta) {
            if (!isCapture && !isPromo) {
              const kIdx = ply * 2;
              if (this.killers[kIdx] !== m) {
                this.killers[kIdx + 1] = this.killers[kIdx]!;
                this.killers[kIdx] = m;
              }
              const hIdx = (pos.side << 14) | (m & 0x3fff);
              this.history[hIdx] = Math.min(
                100_000,
                this.history[hIdx]! + depth * depth
              );
            }
            break;
          }
        }
      }
    }

    if (legalCount === 0) {
      // No legal moves: checkmate or stalemate (both lose in Shogi)
      return -SHOGI_MATE + ply;
    }

    // Store in TT
    let storeScore = bestScore;
    if (storeScore >= SHOGI_MATE_BOUND) storeScore += ply;
    else if (storeScore <= -SHOGI_MATE_BOUND) storeScore -= ply;

    this.ttKey[ttIdx] = pos.keyHi;
    this.ttMove[ttIdx] = bestMove & 0xffff;
    this.ttScore[ttIdx] = storeScore;
    this.ttDepth[ttIdx] = depth;
    this.ttFlag[ttIdx] =
      bestScore <= origAlpha ? UPPER : bestScore >= beta ? LOWER : EXACT;

    return bestScore;
  }

  private quiesce(alpha: number, beta: number, ply: number): number {
    if (this.checkTime()) return 0;
    this.nodes++;

    const standPat = evaluateShogiPosition(this.pos);
    if (ply >= MAX_PLY - 1) return standPat;
    if (standPat >= beta) return beta;
    if (standPat > alpha) alpha = standPat;

    const pos = this.pos;
    const base = ply * MAX_SHOGI_MOVES;
    const end = pos.generateMoves(this.moves, base, true);
    for (let i = base; i < end; i++) {
      this.order[i] = this.scoreMove(this.moves[i]!, 0, ply);
    }

    for (let i = base; i < end; i++) {
      let bestIdx = i;
      let bestOrd = this.order[i]!;
      for (let j = i + 1; j < end; j++) {
        if (this.order[j]! > bestOrd) {
          bestOrd = this.order[j]!;
          bestIdx = j;
        }
      }
      if (bestIdx !== i) {
        const tmpM = this.moves[i]!;
        this.moves[i] = this.moves[bestIdx]!;
        this.moves[bestIdx] = tmpM;
        this.order[bestIdx] = this.order[i]!;
        this.order[i] = bestOrd;
      }

      const m = this.moves[i]!;
      if (!pos.makeMove(m)) continue;
      const score = -this.quiesce(-beta, -alpha, ply + 1);
      pos.unmakeMove();
      if (this.stopped) return 0;

      if (score >= beta) return beta;
      if (score > alpha) alpha = score;
    }

    return alpha;
  }

  private scoreMove(move: number, ttMove: number, ply: number): number {
    if (move === ttMove) return 2_000_000;
    const pos = this.pos;
    if (isDropCode(move)) {
      const ht = moveDropType(move);
      const to = moveTo(move);
      // Slightly prefer dropping near enemy king or using valuable tactical pieces
      const enemyK = pos.kingSq[pos.side ^ 1]!;
      let bonus = 0;
      if (enemyK >= 0) {
        const dist =
          Math.abs((to % 9) - (enemyK % 9)) +
          Math.abs(((to / 9) | 0) - ((enemyK / 9) | 0));
        if (dist <= 2) bonus = 6000;
        else if (dist <= 3) bonus = 2500;
      }
      const kIdx = ply * 2;
      if (move === this.killers[kIdx] || move === this.killers[kIdx + 1]) {
        bonus += 200_000;
      }
      return (
        bonus +
        HAND_VALUE[ht]! +
        (this.history[(pos.side << 14) | (move & 0x3fff)]! >> 2)
      );
    }

    const to = moveTo(move);
    const victim = pos.board[to]!;
    let score = 0;
    if (victim !== EMPTY) {
      const attacker = pos.board[moveFrom(move)]!;
      const vVal = BOARD_VALUE[pieceType(victim)]!;
      const aVal = BOARD_VALUE[pieceType(attacker)]!;
      score += 1_000_000 + vVal * 10 - aVal;
    }
    if (isPromoCode(move)) {
      score += 500_000;
    }
    if (score > 0) return score;

    const kIdx = ply * 2;
    if (move === this.killers[kIdx]) return 250_000;
    if (move === this.killers[kIdx + 1]) return 240_000;
    return this.history[(pos.side << 14) | (move & 0x3fff)]!;
  }
}
