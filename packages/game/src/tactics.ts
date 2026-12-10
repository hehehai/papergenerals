/**
 * Puzzle checks for the 每日一题 library (apps/web/src/content/puzzles,
 * docs/内容页开发.md §10): fast mate search and a material-only search,
 * both on the engines' boards (chess.js and rules.ts are far too slow for
 * hundreds of puzzles). `winningMoves` (puzzle.ts) answers the same mate
 * question the slow way; tests cross-check the two.
 *
 * - `forcedWins(variant, fen, n)`: the moves that win within n of the
 *   mover's own moves whatever the answer (chess: checkmate; stalemate is a
 *   draw. xiangqi: the other side has no legal move — 将死 or 困毙).
 * - `materialScores(variant, fen, plies)`: for every legal move, the
 *   material balance (mover's point of view, pawn = 1) after `plies` more
 *   plies of best play by both sides and then captures until quiet. A mate
 *   counts as ±MATE_SCORE.
 */
import type { Move } from "./board";
import type { Variant } from "./variant";
import {
  ChessEnginePosition,
  MAX_MOVES as CHESS_MAX_MOVES,
  toRulesMove as chessToRulesMove,
} from "./chess/engine/board";
import {
  promoOf as chessPromoOf,
  toOf as chessToOf,
} from "./chess/engine/constants";
import {
  EnginePosition,
  MAX_MOVES as XIANGQI_MAX_MOVES,
  toRulesMove as xiangqiToRulesMove,
} from "./xiangqi/engine/board";

/** What the searches need of the two engine boards. */
interface FastPosition {
  side: number;
  counts: Int8Array;
  generate(out: Int32Array, start: number, capturesOnly: boolean): number;
  make(m: number): boolean;
  unmake(): void;
  inCheck(s: number): boolean;
}

/** Above any material sum: a mate. */
export const MATE_SCORE = 1000;

/**
 * Piece values by type code (pawn = 1). Chess: P N B R Q K. Xiangqi: K A B
 * N R C P (the usual 士象 2, 马 4, 车 9, 炮 4 — a 炮 is worth about a 马).
 */
const VALUES: Record<Variant, readonly number[]> = {
  chess: [0, 1, 3, 3, 5, 9, 0, 0],
  xiangqi: [0, 0, 2, 2, 4, 9, 4, 1],
  shogi: [0, 1, 3, 4, 5, 6, 8, 10, 0, 6, 5, 5, 6, 0, 11, 12],
};

interface Kit {
  pos: FastPosition;
  values: readonly number[];
  maxMoves: number;
  /** Stalemate is a draw (chess), not a loss (xiangqi). */
  stalemateDraws: boolean;
  toMove: (code: number) => Move;
  /** The square a move code goes to (index into the engine's board). */
  toSquare: (code: number) => number;
  promotes: (code: number) => boolean;
}

function kit(variant: Variant, fen: string): Kit {
  if (variant === "chess")
    return {
      pos: ChessEnginePosition.fromFen(fen),
      values: VALUES.chess,
      maxMoves: CHESS_MAX_MOVES,
      stalemateDraws: true,
      toMove: chessToRulesMove,
      toSquare: chessToOf,
      promotes: (m) => chessPromoOf(m) !== 0,
    };
  return {
    pos: EnginePosition.fromFen(fen),
    values: VALUES.xiangqi,
    maxMoves: XIANGQI_MAX_MOVES,
    stalemateDraws: false,
    toMove: xiangqiToRulesMove,
    toSquare: (m) => m >> 8,
    promotes: () => false,
  };
}

/** Legal moves of the side to move (engine codes), captures first (biggest victim first). */
function legal(k: Kit, capturesOnly = false): number[] {
  const buf = new Int32Array(k.maxMoves);
  const n = k.pos.generate(buf, 0, capturesOnly);
  const out: number[] = [];
  const keys: number[] = [];
  const board = (k.pos as unknown as { board: Int8Array }).board;
  for (let i = 0; i < n; i++) {
    const m = buf[i]!;
    if (!k.pos.make(m)) continue;
    k.pos.unmake();
    const victim = board[k.toSquare(m)]!;
    out.push(m);
    keys.push(victim ? k.values[victim & 7]! * 16 + 1 : 0);
  }
  const order = out.map((_, i) => i).sort((a, b) => keys[b]! - keys[a]!);
  return order.map((i) => out[i]!);
}

/** Does the side to move have a legal move? (stops at the first) */
function anyLegal(k: Kit): boolean {
  const buf = new Int32Array(k.maxMoves);
  const n = k.pos.generate(buf, 0, false);
  for (let i = 0; i < n; i++)
    if (k.pos.make(buf[i]!)) {
      k.pos.unmake();
      return true;
    }
  return false;
}

/** The side to move has lost (no legal move; chess: and in check). */
function lost(k: Kit): boolean {
  if (k.stalemateDraws && !k.pos.inCheck(k.pos.side)) return false;
  return !anyLegal(k);
}

/** The side to move can force a win within n of its moves. */
function wins(k: Kit, n: number): boolean {
  for (const m of legal(k)) {
    k.pos.make(m);
    const ok = defenderLoses(k, n - 1);
    k.pos.unmake();
    if (ok) return true;
  }
  return false;
}

/** The side to move (the defender) loses within n more attacker moves. */
function defenderLoses(k: Kit, n: number): boolean {
  if (n <= 0) return lost(k);
  const replies = legal(k);
  if (!replies.length) return !k.stalemateDraws || k.pos.inCheck(k.pos.side);
  for (const r of replies) {
    k.pos.make(r);
    const ok = wins(k, n);
    k.pos.unmake();
    if (!ok) return false;
  }
  return true;
}

/** Moves of the side to move that win within `n` of its own moves. */
export function forcedWins(variant: Variant, fen: string, n = 1): Move[] {
  const k = kit(variant, fen);
  const out: Move[] = [];
  for (const m of legal(k)) {
    k.pos.make(m);
    if (defenderLoses(k, n - 1)) out.push(k.toMove(m));
    k.pos.unmake();
  }
  return out;
}

/** Is the side to move checkmated / out of moves (a win for the other side)? */
export function sideToMoveLost(variant: Variant, fen: string): boolean {
  return lost(kit(variant, fen));
}

/** Material of the side to move minus the other side's. */
function material(k: Kit): number {
  let sum = 0;
  const c = k.pos.counts;
  for (let t = 1; t < 8; t++) sum += (c[t]! - c[8 | t]!) * k.values[t]!;
  return k.pos.side ? -sum : sum;
}

/** Pseudo-legal moves (make() refuses the illegal ones), biggest capture first. */
function ordered(
  k: Kit,
  capturesOnly: boolean
): { moves: number[]; gains: number[] } {
  const buf = new Int32Array(k.maxMoves);
  const n = k.pos.generate(buf, 0, capturesOnly);
  const board = (k.pos as unknown as { board: Int8Array }).board;
  const moves: number[] = [];
  const keys: number[] = [];
  for (let i = 0; i < n; i++) {
    const m = buf[i]!;
    const victim = board[k.toSquare(m)]!;
    moves.push(m);
    keys.push((victim ? k.values[victim & 7]! : 0) + (k.promotes(m) ? 8 : 0));
  }
  const idx = moves.map((_, i) => i).sort((a, b) => keys[b]! - keys[a]!);
  return { moves: idx.map((i) => moves[i]!), gains: idx.map((i) => keys[i]!) };
}

function quiesce(k: Kit, alpha: number, beta: number, qdepth: number): number {
  const stand = material(k);
  if (stand >= beta || qdepth <= 0) return stand;
  let best = stand;
  if (stand > alpha) alpha = stand;
  const { moves, gains } = ordered(k, true);
  for (let i = 0; i < moves.length; i++) {
    // Delta pruning (exact for a material-only score): a capture can't
    // bring more than its victim (and a promotion). Sorted: stop here.
    if (stand + gains[i]! <= alpha) break;
    if (!k.pos.make(moves[i]!)) continue;
    const v = -quiesce(k, -beta, -alpha, qdepth - 1);
    k.pos.unmake();
    if (v > best) best = v;
    if (v > alpha) alpha = v;
    if (alpha >= beta) break;
  }
  return best;
}

function search(
  k: Kit,
  depth: number,
  alpha: number,
  beta: number,
  ply: number
): number {
  let best = -Infinity;
  let any = false;
  for (const m of ordered(k, false).moves) {
    if (!k.pos.make(m)) continue;
    any = true;
    const v =
      depth <= 1
        ? -quiesceOrEnd(k, -beta, -alpha, ply + 1)
        : -search(k, depth - 1, -beta, -alpha, ply + 1);
    k.pos.unmake();
    if (v > best) best = v;
    if (v > alpha) alpha = v;
    if (alpha >= beta) break;
  }
  if (!any)
    return k.stalemateDraws && !k.pos.inCheck(k.pos.side)
      ? 0
      : -(MATE_SCORE - ply);
  return best;
}

/** A leaf: mated / out of moves, or captures until quiet. */
function quiesceOrEnd(k: Kit, alpha: number, beta: number, ply: number) {
  if (!anyLegal(k))
    return k.stalemateDraws && !k.pos.inCheck(k.pos.side)
      ? 0
      : -(MATE_SCORE - ply);
  return quiesce(k, alpha, beta, 6);
}

/** The score after a root move (the side to move now answers), `plies` deep. */
function searchAfter(k: Kit, plies: number, alpha: number, beta: number) {
  return plies <= 0
    ? quiesceOrEnd(k, alpha, beta, 1)
    : search(k, plies, alpha, beta, 1);
}

export interface ScoredMove {
  move: Move;
  /** Material balance after the line (mover's view); a mate is ±MATE_SCORE-ish. */
  score: number;
}

/**
 * Every legal move with its material score after `plies` more plies of
 * full-width search (then captures), best first. Also the material now.
 */
export function materialScores(
  variant: Variant,
  fen: string,
  plies: number
): { now: number; moves: ScoredMove[] } {
  const k = kit(variant, fen);
  const now = material(k);
  const moves: ScoredMove[] = [];
  for (const m of legal(k)) {
    k.pos.make(m);
    const score = -searchAfter(k, plies, -Infinity, Infinity);
    k.pos.unmake();
    moves.push({ move: k.toMove(m), score });
  }
  moves.sort((a, b) => b.score - a.score);
  return { now, moves };
}

/**
 * The material score of `move` after `plies` more plies (as in
 * materialScores), and the first other move that comes within `margin` of
 * it (null if none does) — the check behind 「只有一个解」 for win-a-piece
 * puzzles, much faster than scoring every move exactly.
 */
export function materialRival(
  variant: Variant,
  fen: string,
  plies: number,
  move: Move,
  margin: number,
  /**
   * Also a rival: any other move that gains more than this over the
   * material now (0: every other move that wins anything at all).
   */
  otherGain = Number.POSITIVE_INFINITY
): { now: number; score: number; rival: ScoredMove | null } | null {
  const k = kit(variant, fen);
  const now = material(k);
  const moves = legal(k);
  const same = (code: number) => {
    const m = k.toMove(code);
    return (
      m.from !== null &&
      move.from !== null &&
      m.from[0] === move.from[0] &&
      m.from[1] === move.from[1] &&
      m.to[0] === move.to[0] &&
      m.to[1] === move.to[1] &&
      (m.promotion ?? "Q") === (move.promotion ?? "Q")
    );
  };
  const mine = moves.find(same);
  if (mine === undefined) return null;
  k.pos.make(mine);
  const score = -searchAfter(k, plies, -Infinity, Infinity);
  k.pos.unmake();
  // A rival scores more than this.
  const bar = Math.min(score - margin, now + otherGain);
  for (const m of moves) {
    if (m === mine) continue;
    k.pos.make(m);
    // Null window around the bar: is this move's score > bar?
    const v = -searchAfter(k, plies, -(bar + 1), -bar);
    k.pos.unmake();
    if (v > bar) return { now, score, rival: { move: k.toMove(m), score: v } };
  }
  return { now, score, rival: null };
}
