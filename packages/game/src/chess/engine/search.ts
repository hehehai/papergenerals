/**
 * Chess alpha-beta search, the same design as the xiangqi engine
 * (xiangqi/engine/search.ts): iterative deepening PVS with a transposition
 * table, move ordering (TT move, MVV-LVA + promotions, killers, history),
 * null-move pruning, late-move reductions, futility pruning, check
 * extension and a capture / queen-promotion quiescence search. Draws:
 * stalemate, a repeated position, the fifty-move rule and insufficient
 * material all score as a draw.
 */
import { type ChessEnginePosition, MAX_MOVES } from "./board";
import { KING, PAWN, promoOf, specialOf, SPECIAL_EP, toOf } from "./constants";
import { VALUE_MG } from "./eval";

export const MATE = 10000;
/** Scores beyond this are mates (MATE - plies to mate). */
export const MATE_BOUND = MATE - 256;
const INF = 32000;
const MAX_PLY = 100;
/** Plies without capture or pawn move before the game is drawn (fifty moves). */
const QUIET_LIMIT = 100;

const EXACT = 1;
const LOWER = 2;
const UPPER = 3;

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

export class Searcher {
  private mask: number;
  private ttKey: Int32Array;
  private ttMove: Int32Array;
  private ttScore: Int16Array;
  private ttDepth: Int8Array;
  private ttFlag: Uint8Array;
  /** History by from | to << 7. */
  private history = new Int32Array(1 << 14);
  private killers = new Int32Array(MAX_PLY * 2);
  private moves = new Int32Array(MAX_PLY * MAX_MOVES);
  private order = new Int32Array(MAX_PLY * MAX_MOVES);
  private pvTable = new Int32Array(MAX_PLY * MAX_PLY);
  private pvLen = new Int32Array(MAX_PLY);
  private pos!: ChessEnginePosition;
  private deadline = Infinity;
  private maxNodes = Infinity;
  private stopped = false;
  private draw = 0;
  private rootSide = 0;
  nodes = 0;

  constructor(ttBits = 20) {
    const size = 1 << ttBits;
    this.mask = size - 1;
    this.ttKey = new Int32Array(size);
    this.ttMove = new Int32Array(size);
    this.ttScore = new Int16Array(size);
    this.ttDepth = new Int8Array(size);
    this.ttFlag = new Uint8Array(size);
  }

  clear() {
    this.ttKey.fill(0);
    this.ttMove.fill(0);
    this.ttFlag.fill(0);
    this.history.fill(0);
    this.killers.fill(0);
  }

  // -------------------------------------------------------------- root

  search(pos: ChessEnginePosition, limits: SearchLimits = {}): SearchInfo {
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
    const maxDepth = Math.min(limits.maxDepth ?? 64, MAX_PLY - 10);
    this.killers.fill(0);
    for (let i = 0; i < this.history.length; i++) this.history[i]! >>= 3;

    const rootMoves = pos.legalMoves();
    const result: SearchInfo = {
      move: rootMoves[0] ?? 0,
      score: pos.checked || !rootMoves.length ? -MATE : 0,
      depth: 0,
      nodes: 0,
      pv: rootMoves.length ? [rootMoves[0]!] : [],
      timeMs: 0,
    };
    if (rootMoves.length <= 1) {
      if (rootMoves.length === 1) result.score = pos.evaluate();
      result.timeMs = now() - t0;
      return result;
    }

    const rng = mulberry32(limits.seed ?? 1);
    const noiseAmp = limits.rootNoise ?? 0;
    const noise = rootMoves.map(() =>
      noiseAmp ? Math.round((rng() * 2 - 1) * noiseAmp) : 0
    );
    // Initial order: captures first (cheap MVV-LVA), then the rest.
    const keyed = rootMoves.map((m, i) => ({
      m,
      n: noise[i]!,
      k: this.scoreMove(m, 0, 0),
    }));
    keyed.sort((a, b) => b.k - a.k);
    const order = keyed.map(({ m, n }) => ({ m, n }));

    for (let depth = 1; depth <= maxDepth; depth++) {
      let alpha = -INF;
      const beta = INF;
      let best = -INF;
      let bestIdx = -1;
      for (let i = 0; i < order.length; i++) {
        const { m } = order[i]!;
        // Root noise shifts the window around a normal alpha; mate scores
        // (and the first move, searched with an open window) stay exact.
        const n = Math.abs(alpha) < MATE_BOUND - 500 ? order[i]!.n : 0;
        pos.make(m);
        const noisy = (v: number) => (Math.abs(v) >= MATE_BOUND ? v : v + n);
        let s: number;
        if (i === 0)
          s = noisy(-this.negamax(depth - 1, -beta + n, -alpha + n, 1, true));
        else {
          s = noisy(
            -this.negamax(depth - 1, -alpha + n - 1, -alpha + n, 1, true)
          );
          if (s > alpha && !this.stopped)
            s = noisy(-this.negamax(depth - 1, -beta + n, -alpha + n, 1, true));
        }
        pos.unmake();
        if (this.stopped) break;
        if (s > best) {
          best = s;
          bestIdx = i;
          if (s > alpha) {
            alpha = s;
            this.pvTable[0] = m;
            const len = this.pvLen[1]!;
            for (let j = 1; j < len; j++)
              this.pvTable[j] = this.pvTable[MAX_PLY + j]!;
            this.pvLen[0] = Math.max(len, 1);
          }
        }
      }
      if (bestIdx >= 0 && (!this.stopped || bestIdx > 0 || depth === 1)) {
        // A move found during an aborted iteration is still a proven lower
        // bound better than the previous best.
        const entry = order.splice(bestIdx, 1)[0]!;
        order.unshift(entry);
        result.move = entry.m;
        result.score = best;
        result.depth = this.stopped ? depth - 1 : depth;
        result.pv = Array.from(this.pvTable.subarray(0, this.pvLen[0]!));
      }
      if (this.stopped) break;
      result.nodes = this.nodes;
      result.timeMs = now() - t0;
      limits.onIteration?.({ ...result });
      // Proven mate: no need to look deeper.
      if (Math.abs(best) >= MATE_BOUND && depth > MATE - Math.abs(best) + 1)
        break;
      // Not enough time left for another iteration.
      if (limits.timeMs !== undefined && now() - t0 > limits.timeMs * 0.55)
        break;
    }
    result.nodes = this.nodes;
    result.timeMs = now() - t0;
    return result;
  }

  /**
   * Exact score of every root move at a fixed shallow depth (for the weak
   * levels that pick among several decent moves).
   */
  scoreRootMoves(
    pos: ChessEnginePosition,
    depth: number
  ): { move: number; score: number }[] {
    this.pos = pos;
    this.nodes = 0;
    this.stopped = false;
    this.rootSide = pos.side;
    this.draw = 0;
    this.deadline = Infinity;
    this.maxNodes = Infinity;
    const out: { move: number; score: number }[] = [];
    for (const m of pos.legalMoves()) {
      pos.make(m);
      const s = -this.negamax(depth - 1, -INF, INF, 1, true);
      pos.unmake();
      out.push({ move: m, score: s });
    }
    return out;
  }

  // -------------------------------------------------------------- helpers

  private checkLimits() {
    if (this.nodes >= this.maxNodes || now() >= this.deadline)
      this.stopped = true;
  }

  private drawValue(): number {
    return this.pos.side === this.rootSide ? this.draw : -this.draw;
  }

  /** Ordering key for a move in the current position (before making it). */
  private scoreMove(m: number, ttMove: number, ply: number): number {
    if (m === ttMove) return 1 << 30;
    const b = this.pos.board;
    const victim = specialOf(m) === SPECIAL_EP ? PAWN : b[toOf(m)]! & 7;
    const promo = promoOf(m);
    if (victim || promo) {
      // Under-promotions last of all.
      if (promo && promo !== 5) return -(1 << 20) + promo;
      const attacker = b[m & 127]! & 7;
      return (
        (1 << 28) +
        (VALUE_MG[victim]! + (promo ? VALUE_MG[promo]! : 0)) * 16 -
        (attacker === KING ? 0 : VALUE_MG[attacker]!)
      );
    }
    if (m === this.killers[ply * 2]) return (1 << 27) + 2;
    if (m === this.killers[ply * 2 + 1]) return (1 << 27) + 1;
    return Math.min(this.history[m & 0x3fff]!, (1 << 27) - 1);
  }

  /** Swap the best remaining move into slot i and return it. */
  private pick(base: number, i: number, n: number): number {
    const mv = this.moves;
    const sc = this.order;
    let bi = i;
    let bs = sc[base + i]!;
    for (let j = i + 1; j < n; j++)
      if (sc[base + j]! > bs) {
        bs = sc[base + j]!;
        bi = j;
      }
    if (bi !== i) {
      const tm = mv[base + i]!;
      mv[base + i] = mv[base + bi]!;
      mv[base + bi] = tm;
      sc[base + bi] = sc[base + i]!;
      sc[base + i] = bs;
    }
    return mv[base + i]!;
  }

  private ttStore(
    depth: number,
    flag: number,
    score: number,
    move: number,
    ply: number
  ) {
    const i = this.pos.keyLo & this.mask;
    if (
      this.ttKey[i] === this.pos.keyHi &&
      this.ttDepth[i]! > depth &&
      flag !== EXACT
    )
      return;
    if (score >= MATE_BOUND) score += ply;
    else if (score <= -MATE_BOUND) score -= ply;
    this.ttKey[i] = this.pos.keyHi;
    this.ttMove[i] = move;
    this.ttScore[i] = score;
    this.ttDepth[i] = depth;
    this.ttFlag[i] = flag;
  }

  private updatePv(ply: number, m: number) {
    const base = ply * MAX_PLY;
    this.pvTable[base + ply] = m;
    const len = this.pvLen[ply + 1]!;
    for (let j = ply + 1; j < len; j++)
      this.pvTable[base + j] = this.pvTable[(ply + 1) * MAX_PLY + j]!;
    this.pvLen[ply] = Math.max(len, ply + 1);
  }

  // -------------------------------------------------------------- negamax

  private negamax(
    depth: number,
    alpha: number,
    beta: number,
    ply: number,
    nullOk: boolean
  ): number {
    const pos = this.pos;
    this.pvLen[ply] = ply;

    if (
      pos.repeated() ||
      pos.quiet[pos.ply]! >= QUIET_LIMIT ||
      pos.insufficientMaterial()
    )
      return this.drawValue();
    // Mate distance pruning.
    if (-MATE + ply >= beta) return beta;
    if (MATE - ply - 1 <= alpha) return alpha;

    const inCheck = pos.checked;
    if (inCheck) depth++;
    if (depth <= 0) return this.qsearch(alpha, beta, ply);
    if (ply >= MAX_PLY - 2) return pos.evaluate();

    this.nodes++;
    if ((this.nodes & 1023) === 0) this.checkLimits();
    if (this.stopped) return 0;

    const pvNode = beta - alpha > 1;
    const origAlpha = alpha;
    const ti = pos.keyLo & this.mask;
    let ttMove = 0;
    if (this.ttKey[ti] === pos.keyHi && this.ttFlag[ti]) {
      ttMove = this.ttMove[ti]!;
      if (!pvNode && this.ttDepth[ti]! >= depth) {
        let s = this.ttScore[ti]!;
        if (s >= MATE_BOUND) s -= ply;
        else if (s <= -MATE_BOUND) s += ply;
        const f = this.ttFlag[ti];
        if (
          f === EXACT ||
          (f === LOWER && s >= beta) ||
          (f === UPPER && s <= alpha)
        )
          return s;
      }
    }

    const staticEval = inCheck ? -INF : pos.evaluate();
    const quietBeta = Math.abs(beta) < MATE_BOUND;

    // Reverse futility: far above beta at shallow depth.
    if (
      !pvNode &&
      !inCheck &&
      depth <= 3 &&
      quietBeta &&
      staticEval - 110 * depth >= beta
    )
      return staticEval;

    // Null move (not in check, not in bare endgames where zugzwang matters).
    if (
      !pvNode &&
      !inCheck &&
      nullOk &&
      depth >= 3 &&
      quietBeta &&
      staticEval >= beta &&
      pos.hasPieces(pos.side)
    ) {
      const r = depth >= 6 ? 3 : 2;
      pos.makeNull();
      const s = -this.negamax(depth - 1 - r, -beta, -beta + 1, ply + 1, false);
      pos.unmakeNull();
      if (this.stopped) return 0;
      if (s >= beta) return s >= MATE_BOUND ? beta : s;
    }

    const base = ply * MAX_MOVES;
    const n = pos.generate(this.moves, base, false);
    for (let i = 0; i < n; i++)
      this.order[base + i] = this.scoreMove(this.moves[base + i]!, ttMove, ply);

    const futile =
      !pvNode &&
      !inCheck &&
      depth <= 2 &&
      quietBeta &&
      staticEval + 140 * depth <= alpha;

    let best = -INF;
    let bestMove = 0;
    let legal = 0;
    for (let i = 0; i < n; i++) {
      const m = this.pick(base, i, n);
      const quiet =
        pos.board[toOf(m)] === 0 && !promoOf(m) && specialOf(m) !== SPECIAL_EP;
      if (!pos.make(m)) continue;
      legal++;
      const givesCheck = pos.checked;
      if (futile && quiet && !givesCheck && legal > 1) {
        pos.unmake();
        continue;
      }
      let s: number;
      if (legal === 1)
        s = -this.negamax(depth - 1, -beta, -alpha, ply + 1, true);
      else {
        let r = 0;
        if (
          depth >= 3 &&
          legal > 3 &&
          quiet &&
          !inCheck &&
          !givesCheck &&
          m !== this.killers[ply * 2] &&
          m !== this.killers[ply * 2 + 1]
        )
          r = legal > 12 && depth >= 5 && !pvNode ? 2 : 1;
        s = -this.negamax(depth - 1 - r, -alpha - 1, -alpha, ply + 1, true);
        if (s > alpha && r > 0 && !this.stopped)
          s = -this.negamax(depth - 1, -alpha - 1, -alpha, ply + 1, true);
        if (s > alpha && s < beta && !this.stopped)
          s = -this.negamax(depth - 1, -beta, -alpha, ply + 1, true);
      }
      pos.unmake();
      if (this.stopped) return 0;
      if (s > best) {
        best = s;
        bestMove = m;
        if (s > alpha) {
          alpha = s;
          this.updatePv(ply, m);
          if (s >= beta) {
            if (quiet) {
              if (this.killers[ply * 2] !== m) {
                this.killers[ply * 2 + 1] = this.killers[ply * 2]!;
                this.killers[ply * 2] = m;
              }
              this.history[m & 0x3fff]! += depth * depth;
            }
            break;
          }
        }
      }
    }
    // No legal move: checkmate, or stalemate (a draw).
    if (legal === 0) return inCheck ? -MATE + ply : this.drawValue();
    if (best === -INF) best = alpha; // everything was futility-pruned
    this.ttStore(
      depth,
      best >= beta ? LOWER : best > origAlpha ? EXACT : UPPER,
      best,
      bestMove,
      ply
    );
    return best;
  }

  // -------------------------------------------------------------- quiescence

  private qsearch(alpha: number, beta: number, ply: number): number {
    const pos = this.pos;
    this.pvLen[ply] = ply;
    this.nodes++;
    if ((this.nodes & 1023) === 0) this.checkLimits();
    if (this.stopped) return 0;
    const inCheck = pos.checked;
    if (ply >= MAX_PLY - 2) return pos.evaluate();

    let best: number;
    let stand = 0;
    if (inCheck) {
      if (pos.repeated()) return this.drawValue();
      best = -MATE + ply;
    } else {
      stand = pos.evaluate();
      if (stand >= beta) return stand;
      if (stand > alpha) alpha = stand;
      best = stand;
    }

    const base = ply * MAX_MOVES;
    const n = pos.generate(this.moves, base, !inCheck);
    for (let i = 0; i < n; i++)
      this.order[base + i] = this.scoreMove(this.moves[base + i]!, 0, ply);
    for (let i = 0; i < n; i++) {
      const m = this.pick(base, i, n);
      // Delta pruning: even winning this piece can't lift us to alpha.
      if (!inCheck) {
        const victim =
          specialOf(m) === SPECIAL_EP ? PAWN : pos.board[toOf(m)]! & 7;
        const promo = promoOf(m);
        const gain = VALUE_MG[victim]! + (promo ? VALUE_MG[promo]! - 90 : 0);
        if (stand + gain + 200 <= alpha) continue;
      }
      if (!pos.make(m)) continue;
      const s = -this.qsearch(-beta, -alpha, ply + 1);
      pos.unmake();
      if (this.stopped) return 0;
      if (s > best) {
        best = s;
        if (s > alpha) {
          alpha = s;
          this.updatePv(ply, m);
          if (s >= beta) break;
        }
      }
    }
    return best;
  }
}
