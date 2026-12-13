/**
 * Fast flat-array Shogi engine position (9×9 `Int8Array(81)` + `Int8Array(16)`
 * hands + undo stack + 64-bit Zobrist hash + exact Perft including Nifu,
 * dead-end bans, mandatory promotion, and Uchifuzume).
 *
 * Strictly Apache-2.0 original implementation for Paper Generals.
 */
import type { Move, ShogiHandPieceType, ShogiPieceType } from "../../board";
import { parseSfen, SHOGI_START_SFEN } from "../sfen";
import { hasEscapeFromPawnDrop, isAttacked } from "./attacks";
import {
  EMPTY,
  encodeBoardMove,
  encodeDropMove,
  GOTE,
  HAND_TYPE_TO_STR,
  HAND_TYPES_ORDER,
  handZobristIdx,
  isDropCode,
  isPromoCode,
  KING,
  makePiece,
  moveDropType,
  moveFrom,
  moveTo,
  PAWN,
  pieceType,
  SENTE,
  STR_TO_HAND_TYPE,
  STR_TO_TYPE,
  unpromoteType,
  ZOBRIST_HAND_HI,
  ZOBRIST_HAND_LO,
  ZOBRIST_PC_HI,
  ZOBRIST_PC_LO,
  ZOBRIST_SIDE_HI,
  ZOBRIST_SIDE_LO,
} from "./constants";
import { generateMoves } from "./moves";

/** Max legal/pseudo-legal moves in a Shogi position (theoretical max is 593). */
export const MAX_SHOGI_MOVES = 600;
const MAX_HISTORY = 1024;

export function toRulesMove(code: number): Move {
  const to = moveTo(code);
  const toSq = [to % 9, (to / 9) | 0] as const;
  if (isDropCode(code)) {
    const drop = HAND_TYPE_TO_STR[moveDropType(code)]!;
    return { from: null, drop, to: toSq };
  }
  const from = moveFrom(code);
  const fromSq = [from % 9, (from / 9) | 0] as const;
  return isPromoCode(code)
    ? { from: fromSq, to: toSq, promote: true }
    : { from: fromSq, to: toSq };
}

export function fromRulesMove(move: Move): number {
  const to = move.to[1] * 9 + move.to[0];
  if (move.from === null || move.drop) {
    return encodeDropMove(STR_TO_HAND_TYPE[move.drop!]!, to);
  }
  const from = move.from[1] * 9 + move.from[0];
  return encodeBoardMove(from, to, Boolean(move.promote));
}

export class ShogiEnginePosition {
  board = new Int8Array(81);
  /** `hands[side * 8 + handType]` for handType in 1..7. */
  hands = new Int8Array(16);
  kingSq = new Int8Array(2);
  side = SENTE;
  ply = 0;
  keyLo = 0;
  keyHi = 0;

  // Undo & repetition history stacks
  private histMove = new Int32Array(MAX_HISTORY);
  private histCap = new Int8Array(MAX_HISTORY);
  private histKeyLo = new Int32Array(MAX_HISTORY);
  private histKeyHi = new Int32Array(MAX_HISTORY);
  /** `histCheck[i]` = whether the move leading to ply `i` gave check. */
  private histCheck = new Uint8Array(MAX_HISTORY);
  private histLen = 0;

  constructor() {
    this.kingSq[0] = -1;
    this.kingSq[1] = -1;
  }

  static fromSfen(sfen = SHOGI_START_SFEN): ShogiEnginePosition {
    const pos = new ShogiEnginePosition();
    const parsed = parseSfen(sfen);
    for (let y = 0; y < 9; y++) {
      for (let x = 0; x < 9; x++) {
        const p = parsed.board[y]![x];
        if (!p) continue;
        const s = p.side === "r" ? SENTE : GOTE;
        const t = STR_TO_TYPE[p.type as ShogiPieceType]!;
        const sq = y * 9 + x;
        pos.board[sq] = makePiece(s, t);
        if (t === KING) pos.kingSq[s] = sq;
      }
    }
    for (const s of [SENTE, GOTE]) {
      const sideKey = s === SENTE ? "r" : "b";
      for (const ht of HAND_TYPES_ORDER) {
        const str = HAND_TYPE_TO_STR[ht] as ShogiHandPieceType;
        pos.hands[s * 8 + ht] = parsed.hands[sideKey][str];
      }
    }
    pos.side = parsed.turn === "r" ? SENTE : GOTE;
    pos.recomputeHash();
    pos.histKeyLo[0] = pos.keyLo;
    pos.histKeyHi[0] = pos.keyHi;
    pos.histCheck[0] = pos.inCheck(pos.side) ? 1 : 0;
    pos.histLen = 1;
    return pos;
  }

  static fromMoves(
    moves: readonly Move[],
    sfen = SHOGI_START_SFEN
  ): ShogiEnginePosition {
    const pos = ShogiEnginePosition.fromSfen(sfen);
    for (const m of moves) {
      const code = fromRulesMove(m);
      if (!pos.makeMove(code)) {
        throw new Error(`Illegal shogi move at ply ${pos.ply}`);
      }
    }
    return pos;
  }

  clone(): ShogiEnginePosition {
    const p = new ShogiEnginePosition();
    p.board.set(this.board);
    p.hands.set(this.hands);
    p.kingSq.set(this.kingSq);
    p.side = this.side;
    p.ply = this.ply;
    p.keyLo = this.keyLo;
    p.keyHi = this.keyHi;
    p.histMove.set(this.histMove.subarray(0, this.histLen));
    p.histCap.set(this.histCap.subarray(0, this.histLen));
    p.histKeyLo.set(this.histKeyLo.subarray(0, this.histLen));
    p.histKeyHi.set(this.histKeyHi.subarray(0, this.histLen));
    p.histCheck.set(this.histCheck.subarray(0, this.histLen));
    p.histLen = this.histLen;
    return p;
  }

  private recomputeHash(): void {
    let lo = 0;
    let hi = 0;
    for (let sq = 0; sq < 81; sq++) {
      const pc = this.board[sq]!;
      if (pc !== EMPTY) {
        const idx = pc * 81 + sq;
        lo ^= ZOBRIST_PC_LO[idx]!;
        hi ^= ZOBRIST_PC_HI[idx]!;
      }
    }
    for (let s = 0; s < 2; s++) {
      for (let t = 1; t <= 7; t++) {
        const c = this.hands[s * 8 + t]!;
        if (c > 0) {
          const idx = handZobristIdx(s, t, c);
          lo ^= ZOBRIST_HAND_LO[idx]!;
          hi ^= ZOBRIST_HAND_HI[idx]!;
        }
      }
    }
    if (this.side === GOTE) {
      lo ^= ZOBRIST_SIDE_LO;
      hi ^= ZOBRIST_SIDE_HI;
    }
    this.keyLo = lo;
    this.keyHi = hi;
  }

  /** Is `sq` attacked by any piece of `bySide`? */
  isAttacked(sq: number, bySide: number): boolean {
    return isAttacked(this.board, sq, bySide);
  }

  inCheck(side = this.side): boolean {
    const ksq = this.kingSq[side]!;
    if (ksq < 0) return false;
    return this.isAttacked(ksq, side ^ 1);
  }

  /**
   * Make a move; returns `false` (and restores state) if it leaves our own
   * king in check or is Uchifuzume (illegal checkmating pawn drop).
   */
  makeMove(move: number): boolean {
    const us = this.side;
    const them = us ^ 1;
    const to = moveTo(move);
    let lo = this.keyLo;
    let hi = this.keyHi;
    let captured = EMPTY;

    if (isDropCode(move)) {
      const ht = moveDropType(move);
      const hIdx = us * 8 + ht;
      const oldCount = this.hands[hIdx]!;
      const newCount = oldCount - 1;
      this.hands[hIdx] = newCount;

      // Update hand Zobrist
      const oldZ = handZobristIdx(us, ht, oldCount);
      lo ^= ZOBRIST_HAND_LO[oldZ]!;
      hi ^= ZOBRIST_HAND_HI[oldZ]!;
      if (newCount > 0) {
        const newZ = handZobristIdx(us, ht, newCount);
        lo ^= ZOBRIST_HAND_LO[newZ]!;
        hi ^= ZOBRIST_HAND_HI[newZ]!;
      }

      const pc = makePiece(us, ht);
      this.board[to] = pc;
      const pIdx = pc * 81 + to;
      lo ^= ZOBRIST_PC_LO[pIdx]!;
      hi ^= ZOBRIST_PC_HI[pIdx]!;
    } else {
      const from = moveFrom(move);
      const pc = this.board[from]!;
      captured = this.board[to]!;

      // Remove moving piece from `from`
      const fromZ = pc * 81 + from;
      lo ^= ZOBRIST_PC_LO[fromZ]!;
      hi ^= ZOBRIST_PC_HI[fromZ]!;
      this.board[from] = EMPTY;

      // Remove captured piece from `to` and add unpromoted piece to `us` hand
      if (captured !== EMPTY) {
        const capZ = captured * 81 + to;
        lo ^= ZOBRIST_PC_LO[capZ]!;
        hi ^= ZOBRIST_PC_HI[capZ]!;
        const capType = pieceType(captured);
        if (capType !== KING) {
          const ht = unpromoteType(capType);
          const hIdx = us * 8 + ht;
          const oldCount = this.hands[hIdx]!;
          const newCount = oldCount + 1;
          this.hands[hIdx] = newCount;
          if (oldCount > 0) {
            const oldZ = handZobristIdx(us, ht, oldCount);
            lo ^= ZOBRIST_HAND_LO[oldZ]!;
            hi ^= ZOBRIST_HAND_HI[oldZ]!;
          }
          const newZ = handZobristIdx(us, ht, newCount);
          lo ^= ZOBRIST_HAND_LO[newZ]!;
          hi ^= ZOBRIST_HAND_HI[newZ]!;
        } else {
          this.kingSq[them] = -1;
        }
      }

      const movedPc = isPromoCode(move) ? pc | 8 : pc;
      this.board[to] = movedPc;
      const toZ = movedPc * 81 + to;
      lo ^= ZOBRIST_PC_LO[toZ]!;
      hi ^= ZOBRIST_PC_HI[toZ]!;

      if (pieceType(pc) === KING) this.kingSq[us] = to;
    }

    lo ^= ZOBRIST_SIDE_LO;
    hi ^= ZOBRIST_SIDE_HI;

    // Push history
    const idx = this.histLen;
    this.histMove[idx] = move;
    this.histCap[idx] = captured;
    this.histKeyLo[idx] = lo;
    this.histKeyHi[idx] = hi;
    this.keyLo = lo;
    this.keyHi = hi;
    this.side = them;
    this.ply++;
    this.histLen++;

    // Reject self-check
    if (this.inCheck(us)) {
      this.unmakeMove();
      return false;
    }

    // Reject Uchifuzume (pawn drop directly in front of enemy king with 0 escapes)
    if (isDropCode(move) && moveDropType(move) === PAWN) {
      const fwd = us === SENTE ? 1 : -1;
      const enemyKing = this.kingSq[them]!;
      if (
        enemyKing >= 0 &&
        enemyKing === to + fwd * 9 &&
        !hasEscapeFromPawnDrop(this.board, them, enemyKing, to)
      ) {
        this.unmakeMove();
        return false;
      }
    }

    this.histCheck[idx] = this.inCheck(them) ? 1 : 0;
    return true;
  }

  unmakeMove(): void {
    this.histLen--;
    const idx = this.histLen;
    const move = this.histMove[idx]!;
    const captured = this.histCap[idx]!;
    const them = this.side;
    const us = them ^ 1;
    const to = moveTo(move);

    if (isDropCode(move)) {
      const ht = moveDropType(move);
      this.board[to] = EMPTY;
      this.hands[us * 8 + ht]!++;
    } else {
      const from = moveFrom(move);
      const movedPc = this.board[to]!;
      const origPc = isPromoCode(move) ? movedPc & ~8 : movedPc;
      this.board[from] = origPc;
      this.board[to] = captured;
      if (pieceType(origPc) === KING) this.kingSq[us] = from;
      if (captured !== EMPTY) {
        const capType = pieceType(captured);
        if (capType !== KING) {
          this.hands[us * 8 + unpromoteType(capType)]!--;
        } else {
          this.kingSq[them] = to;
        }
      }
    }

    this.side = us;
    this.ply--;
    this.keyLo = this.histKeyLo[idx - 1]!;
    this.keyHi = this.histKeyHi[idx - 1]!;
  }

  /** Null move for null-move pruning (only when not in check). */
  makeNullMove(): void {
    const idx = this.histLen;
    this.histMove[idx] = 0;
    this.histCap[idx] = EMPTY;
    this.keyLo ^= ZOBRIST_SIDE_LO;
    this.keyHi ^= ZOBRIST_SIDE_HI;
    this.histKeyLo[idx] = this.keyLo;
    this.histKeyHi[idx] = this.keyHi;
    this.histCheck[idx] = 0;
    this.side ^= 1;
    this.ply++;
    this.histLen++;
  }

  unmakeNullMove(): void {
    this.histLen--;
    const idx = this.histLen;
    this.side ^= 1;
    this.ply--;
    this.keyLo = this.histKeyLo[idx - 1]!;
    this.keyHi = this.histKeyHi[idx - 1]!;
  }

  /**
   * Check 4-fold repetition (Sennichite):
   * - `0`: no 4-fold repetition
   * - `1`: draw (regular Sennichite)
   * - `2`: side to move wins (opponent gave perpetual check)
   * - `-2`: side to move loses (side to move gave perpetual check)
   */
  repetitionStatus(): number {
    const lastIdx = this.histLen - 1;
    const lo = this.keyLo;
    const hi = this.keyHi;
    let count = 1;
    let firstIdx = lastIdx;
    for (let i = lastIdx - 2; i >= 0; i -= 2) {
      if (this.histKeyLo[i] === lo && this.histKeyHi[i] === hi) {
        count++;
        firstIdx = i;
      }
    }
    if (count < 4) return 0;

    // Check if the side that just moved (us^1) gave check on every move in cycle
    let opponentAllChecks = true;
    let usAllChecks = true;
    for (let i = firstIdx + 1; i <= lastIdx; i++) {
      const isOppMove = (lastIdx - i) % 2 === 0;
      if (isOppMove) {
        if (!this.histCheck[i]) opponentAllChecks = false;
      } else {
        if (!this.histCheck[i]) usAllChecks = false;
      }
    }
    if (opponentAllChecks) return 2; // opponent perpetually checked -> we win
    if (usAllChecks) return -2; // we perpetually checked -> we lose
    return 1; // regular Sennichite draw
  }

  /**
   * Generate all pseudo-legal moves (board moves + drops) into `out` starting
   * at `offset`. Returns the new end index.
   * When `tacticalOnly` is true, generates only captures and promotions
   * (used for quiescence search).
   */
  generateMoves(out: Int32Array, offset: number, tacticalOnly = false): number {
    return generateMoves(
      this.board,
      this.hands,
      this.side,
      out,
      offset,
      tacticalOnly
    );
  }
}

/**
 * Exact Shogi Perft (counts legal leaf nodes at `depth`, including Nifu,
 * mandatory promotion, dead-end bans, and Uchifuzume).
 */
export function shogiPerft(pos: ShogiEnginePosition, depth: number): number {
  if (depth === 0) return 1;
  const buf = new Int32Array(MAX_SHOGI_MOVES);
  const end = pos.generateMoves(buf, 0, false);
  let nodes = 0;
  for (let i = 0; i < end; i++) {
    if (!pos.makeMove(buf[i]!)) continue;
    nodes += depth === 1 ? 1 : shogiPerft(pos, depth - 1);
    pos.unmakeMove();
  }
  return nodes;
}
