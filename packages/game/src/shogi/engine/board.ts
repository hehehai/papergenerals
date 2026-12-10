/**
 * Fast flat-array Shogi engine position (9×9 `Int8Array(81)` + `Int8Array(16)`
 * hands + undo stack + 64-bit Zobrist hash + exact Perft including Nifu,
 * dead-end bans, mandatory promotion, and Uchifuzume).
 *
 * Strictly Apache-2.0 original implementation for Paper Generals.
 */
import type { Move, ShogiHandPieceType, ShogiPieceType } from "../../board";
import { parseSfen, SHOGI_START_SFEN } from "../sfen";
import {
  BISHOP,
  canPromoteType,
  DRAGON,
  EMPTY,
  encodeBoardMove,
  encodeDropMove,
  GOLD,
  GOTE,
  HAND_TYPE_TO_STR,
  HAND_TYPES_ORDER,
  handZobristIdx,
  HORSE,
  isDropCode,
  isPromoCode,
  KING,
  KNIGHT,
  LANCE,
  makePiece,
  moveDropType,
  moveFrom,
  moveTo,
  PAWN,
  pieceSide,
  pieceType,
  PRO_KNIGHT,
  PRO_LANCE,
  PRO_PAWN,
  PRO_SILVER,
  ROOK,
  SENTE,
  SILVER,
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

/** Max legal/pseudo-legal moves in a Shogi position (theoretical max is 593). */
export const MAX_SHOGI_MOVES = 600;
const MAX_HISTORY = 1024;

// Precomputed step tables by [side][type][sq] -> flat list of target squares?
// Using simple dx/dy loops is very fast and tiny in JS/V8.
const ORTHO_DX = [1, -1, 0, 0];
const ORTHO_DY = [0, 0, 1, -1];
const DIAG_DX = [1, -1, 1, -1];
const DIAG_DY = [1, 1, -1, -1];
const ALL_DX = [1, -1, 0, 0, 1, -1, 1, -1];
const ALL_DY = [0, 0, 1, -1, 1, 1, -1, -1];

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
    const tx = sq % 9;
    const ty = (sq / 9) | 0;
    const fwd = bySide === SENTE ? 1 : -1;
    const back = -fwd;
    const board = this.board;

    // 1. Pawn at (tx, ty + back)
    const py = ty + back;
    if (py >= 0 && py < 9) {
      const pc = board[py * 9 + tx]!;
      if (pc !== EMPTY && pieceSide(pc) === bySide && pieceType(pc) === PAWN)
        return true;
    }

    // 2. Knight at (tx ± 1, ty + 2 * back)
    const ny = ty + 2 * back;
    if (ny >= 0 && ny < 9) {
      if (tx > 0) {
        const pc = board[ny * 9 + tx - 1]!;
        if (
          pc !== EMPTY &&
          pieceSide(pc) === bySide &&
          pieceType(pc) === KNIGHT
        )
          return true;
      }
      if (tx < 8) {
        const pc = board[ny * 9 + tx + 1]!;
        if (
          pc !== EMPTY &&
          pieceSide(pc) === bySide &&
          pieceType(pc) === KNIGHT
        )
          return true;
      }
    }

    // 3. Adjacent 1-step attackers
    for (let d = 0; d < 8; d++) {
      const dx = ALL_DX[d]!;
      const dy = ALL_DY[d]!;
      const ax = tx + dx;
      const ay = ty + dy;
      if (ax < 0 || ax > 8 || ay < 0 || ay > 8) continue;
      const pc = board[ay * 9 + ax]!;
      if (pc === EMPTY || pieceSide(pc) !== bySide) continue;
      const t = pieceType(pc);
      if (t === KING) return true;
      const rdy = -dy;
      if (d >= 4) {
        // Diagonal adjacent
        if (t === DRAGON || t === BISHOP || t === HORSE || t === SILVER)
          return true;
        if (
          rdy === fwd &&
          (t === GOLD ||
            t === PRO_PAWN ||
            t === PRO_LANCE ||
            t === PRO_KNIGHT ||
            t === PRO_SILVER)
        )
          return true;
      } else {
        // Orthogonal adjacent
        if (
          t === ROOK ||
          t === DRAGON ||
          t === HORSE ||
          t === GOLD ||
          t === PRO_PAWN ||
          t === PRO_LANCE ||
          t === PRO_KNIGHT ||
          t === PRO_SILVER
        )
          return true;
        if (rdy === fwd && (t === SILVER || t === LANCE)) return true;
      }
    }

    // 4. Orthogonal sliders (R, +R, L)
    for (let d = 0; d < 4; d++) {
      const dx = ORTHO_DX[d]!;
      const dy = ORTHO_DY[d]!;
      let ax = tx + dx;
      let ay = ty + dy;
      while (ax >= 0 && ax < 9 && ay >= 0 && ay < 9) {
        const pc = board[ay * 9 + ax]!;
        if (pc !== EMPTY) {
          if (pieceSide(pc) === bySide) {
            const t = pieceType(pc);
            if (t === ROOK || t === DRAGON) return true;
            if (dx === 0 && dy === back && t === LANCE) return true;
          }
          break;
        }
        ax += dx;
        ay += dy;
      }
    }

    // 5. Diagonal sliders (B, +B)
    for (let d = 0; d < 4; d++) {
      const dx = DIAG_DX[d]!;
      const dy = DIAG_DY[d]!;
      let ax = tx + dx;
      let ay = ty + dy;
      while (ax >= 0 && ax < 9 && ay >= 0 && ay < 9) {
        const pc = board[ay * 9 + ax]!;
        if (pc !== EMPTY) {
          if (pieceSide(pc) === bySide) {
            const t = pieceType(pc);
            if (t === BISHOP || t === HORSE) return true;
          }
          break;
        }
        ax += dx;
        ay += dy;
      }
    }

    return false;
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
        !this.hasEscapeFromPawnDrop(them, to)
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
   * Fast check whether `defender` can escape a pawn drop at `pawnSq` directly
   * adjacent to `defender`'s king (either by moving the king or capturing
   * `pawnSq` with another piece). No heap allocations.
   */
  private hasEscapeFromPawnDrop(defender: number, pawnSq: number): boolean {
    const attacker = defender ^ 1;
    const ksq = this.kingSq[defender]!;
    const kx = ksq % 9;
    const ky = (ksq / 9) | 0;
    const board = this.board;

    // 1. Try king escapes (including capturing the dropped pawn)
    const kingPc = board[ksq]!;
    board[ksq] = EMPTY;
    for (let d = 0; d < 8; d++) {
      const nx = kx + ALL_DX[d]!;
      const ny = ky + ALL_DY[d]!;
      if (nx < 0 || nx > 8 || ny < 0 || ny > 8) continue;
      const nsq = ny * 9 + nx;
      const occ = board[nsq]!;
      if (occ !== EMPTY && pieceSide(occ) === defender) continue;
      board[nsq] = kingPc;
      const safe = !this.isAttacked(nsq, attacker);
      board[nsq] = occ;
      if (safe) {
        board[ksq] = kingPc;
        return true;
      }
    }
    board[ksq] = kingPc;

    // 2. Try capturing `pawnSq` with any non-king defender piece
    const px = pawnSq % 9;
    const py = (pawnSq / 9) | 0;
    const droppedPawn = board[pawnSq]!;
    const defFwd = defender === SENTE ? 1 : -1;
    const defBack = -defFwd;

    const tryCaptureFrom = (fromSq: number): boolean => {
      const pc = board[fromSq]!;
      board[fromSq] = EMPTY;
      board[pawnSq] = pc;
      const safe = !this.isAttacked(ksq, attacker);
      board[fromSq] = pc;
      board[pawnSq] = droppedPawn;
      return safe;
    };

    // 2a. Defender pawn behind pawnSq? (impossible since pawnSq is in front of king, wait: defender pawn could be behind? No, king is at py + defBack! So king occupies that square.)
    // 2b. Defender knight at (px ± 1, py + 2 * defBack)
    const kny = py + 2 * defBack;
    if (kny >= 0 && kny < 9) {
      if (px > 0) {
        const sq = kny * 9 + px - 1;
        const pc = board[sq]!;
        if (
          pc !== EMPTY &&
          pieceSide(pc) === defender &&
          pieceType(pc) === KNIGHT &&
          tryCaptureFrom(sq)
        )
          return true;
      }
      if (px < 8) {
        const sq = kny * 9 + px + 1;
        const pc = board[sq]!;
        if (
          pc !== EMPTY &&
          pieceSide(pc) === defender &&
          pieceType(pc) === KNIGHT &&
          tryCaptureFrom(sq)
        )
          return true;
      }
    }

    // 2c. Adjacent non-king defender pieces
    for (let d = 0; d < 8; d++) {
      const dx = ALL_DX[d]!;
      const dy = ALL_DY[d]!;
      const ax = px + dx;
      const ay = py + dy;
      if (ax < 0 || ax > 8 || ay < 0 || ay > 8) continue;
      const sq = ay * 9 + ax;
      const pc = board[sq]!;
      if (pc === EMPTY || pieceSide(pc) !== defender) continue;
      const t = pieceType(pc);
      if (t === KING) continue;
      const rdy = -dy;
      let canReach = false;
      if (d >= 4) {
        if (t === DRAGON || t === BISHOP || t === HORSE || t === SILVER)
          canReach = true;
        else if (
          rdy === defFwd &&
          (t === GOLD ||
            t === PRO_PAWN ||
            t === PRO_LANCE ||
            t === PRO_KNIGHT ||
            t === PRO_SILVER)
        )
          canReach = true;
      } else {
        if (
          t === ROOK ||
          t === DRAGON ||
          t === HORSE ||
          t === GOLD ||
          t === PRO_PAWN ||
          t === PRO_LANCE ||
          t === PRO_KNIGHT ||
          t === PRO_SILVER
        )
          canReach = true;
        else if (rdy === defFwd && (t === SILVER || t === LANCE || t === PAWN))
          canReach = true;
      }
      if (canReach && tryCaptureFrom(sq)) return true;
    }

    // 2d. Orthogonal sliders (R, +R, L)
    for (let d = 0; d < 4; d++) {
      const dx = ORTHO_DX[d]!;
      const dy = ORTHO_DY[d]!;
      let ax = px + dx;
      let ay = py + dy;
      while (ax >= 0 && ax < 9 && ay >= 0 && ay < 9) {
        const sq = ay * 9 + ax;
        const pc = board[sq]!;
        if (pc !== EMPTY) {
          if (pieceSide(pc) === defender) {
            const t = pieceType(pc);
            if (
              (t === ROOK ||
                t === DRAGON ||
                (dx === 0 && dy === defBack && t === LANCE)) &&
              tryCaptureFrom(sq)
            )
              return true;
          }
          break;
        }
        ax += dx;
        ay += dy;
      }
    }

    // 2e. Diagonal sliders (B, +B)
    for (let d = 0; d < 4; d++) {
      const dx = DIAG_DX[d]!;
      const dy = DIAG_DY[d]!;
      let ax = px + dx;
      let ay = py + dy;
      while (ax >= 0 && ax < 9 && ay >= 0 && ay < 9) {
        const sq = ay * 9 + ax;
        const pc = board[sq]!;
        if (pc !== EMPTY) {
          if (pieceSide(pc) === defender) {
            const t = pieceType(pc);
            if ((t === BISHOP || t === HORSE) && tryCaptureFrom(sq))
              return true;
          }
          break;
        }
        ax += dx;
        ay += dy;
      }
    }

    return false;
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
    let n = offset;
    const us = this.side;
    const fwd = us === SENTE ? 1 : -1;
    const board = this.board;

    const pushBoardMove = (
      from: number,
      fromY: number,
      to: number,
      toY: number,
      t: number,
      isCap: boolean
    ) => {
      const canPromo =
        canPromoteType(t) &&
        (us === SENTE ? fromY >= 6 || toY >= 6 : fromY <= 2 || toY <= 2);
      const forced =
        canPromo &&
        (t === PAWN || t === LANCE
          ? us === SENTE
            ? toY === 8
            : toY === 0
          : t === KNIGHT
            ? us === SENTE
              ? toY >= 7
              : toY <= 1
            : false);

      if (forced) {
        out[n++] = encodeBoardMove(from, to, true);
      } else if (canPromo) {
        out[n++] = encodeBoardMove(from, to, true);
        if (!tacticalOnly || isCap) {
          out[n++] = encodeBoardMove(from, to, false);
        }
      } else if (!tacticalOnly || isCap) {
        out[n++] = encodeBoardMove(from, to, false);
      }
    };

    // 1. Board moves
    for (let sq = 0; sq < 81; sq++) {
      const pc = board[sq]!;
      if (pc === EMPTY || pieceSide(pc) !== us) continue;
      const t = pieceType(pc);
      const fx = sq % 9;
      const fy = (sq / 9) | 0;

      if (t === PAWN) {
        const ty = fy + fwd;
        if (ty >= 0 && ty < 9) {
          const to = ty * 9 + fx;
          const occ = board[to]!;
          if (occ === EMPTY || pieceSide(occ) !== us) {
            pushBoardMove(sq, fy, to, ty, t, occ !== EMPTY);
          }
        }
        continue;
      }

      if (t === KNIGHT) {
        const ty = fy + 2 * fwd;
        if (ty >= 0 && ty < 9) {
          if (fx > 0) {
            const to = ty * 9 + fx - 1;
            const occ = board[to]!;
            if (occ === EMPTY || pieceSide(occ) !== us) {
              pushBoardMove(sq, fy, to, ty, t, occ !== EMPTY);
            }
          }
          if (fx < 8) {
            const to = ty * 9 + fx + 1;
            const occ = board[to]!;
            if (occ === EMPTY || pieceSide(occ) !== us) {
              pushBoardMove(sq, fy, to, ty, t, occ !== EMPTY);
            }
          }
        }
        continue;
      }

      if (t === LANCE) {
        let ty = fy + fwd;
        while (ty >= 0 && ty < 9) {
          const to = ty * 9 + fx;
          const occ = board[to]!;
          if (occ === EMPTY) {
            pushBoardMove(sq, fy, to, ty, t, false);
          } else {
            if (pieceSide(occ) !== us) pushBoardMove(sq, fy, to, ty, t, true);
            break;
          }
          ty += fwd;
        }
        continue;
      }

      if (t === KING) {
        for (let d = 0; d < 8; d++) {
          const tx = fx + ALL_DX[d]!;
          const ty = fy + ALL_DY[d]!;
          if (tx < 0 || tx > 8 || ty < 0 || ty > 8) continue;
          const to = ty * 9 + tx;
          const occ = board[to]!;
          if (occ === EMPTY || pieceSide(occ) !== us) {
            if (!tacticalOnly || occ !== EMPTY) {
              out[n++] = encodeBoardMove(sq, to, false);
            }
          }
        }
        continue;
      }

      if (
        t === GOLD ||
        t === PRO_PAWN ||
        t === PRO_LANCE ||
        t === PRO_KNIGHT ||
        t === PRO_SILVER
      ) {
        // 6 gold directions
        const gdx = [0, -1, 1, -1, 1, 0];
        const gdy = [fwd, fwd, fwd, 0, 0, -fwd];
        for (let d = 0; d < 6; d++) {
          const tx = fx + gdx[d]!;
          const ty = fy + gdy[d]!;
          if (tx < 0 || tx > 8 || ty < 0 || ty > 8) continue;
          const to = ty * 9 + tx;
          const occ = board[to]!;
          if (occ === EMPTY || pieceSide(occ) !== us) {
            if (!tacticalOnly || occ !== EMPTY) {
              out[n++] = encodeBoardMove(sq, to, false);
            }
          }
        }
        continue;
      }

      if (t === SILVER) {
        const sdx = [0, -1, 1, -1, 1];
        const sdy = [fwd, fwd, fwd, -fwd, -fwd];
        for (let d = 0; d < 5; d++) {
          const tx = fx + sdx[d]!;
          const ty = fy + sdy[d]!;
          if (tx < 0 || tx > 8 || ty < 0 || ty > 8) continue;
          const to = ty * 9 + tx;
          const occ = board[to]!;
          if (occ === EMPTY || pieceSide(occ) !== us) {
            pushBoardMove(sq, fy, to, ty, t, occ !== EMPTY);
          }
        }
        continue;
      }

      if (t === ROOK || t === DRAGON) {
        for (let d = 0; d < 4; d++) {
          const dx = ORTHO_DX[d]!;
          const dy = ORTHO_DY[d]!;
          let tx = fx + dx;
          let ty = fy + dy;
          while (tx >= 0 && tx < 9 && ty >= 0 && ty < 9) {
            const to = ty * 9 + tx;
            const occ = board[to]!;
            if (occ === EMPTY) {
              pushBoardMove(sq, fy, to, ty, t, false);
            } else {
              if (pieceSide(occ) !== us) pushBoardMove(sq, fy, to, ty, t, true);
              break;
            }
            tx += dx;
            ty += dy;
          }
        }
        if (t === DRAGON) {
          for (let d = 0; d < 4; d++) {
            const tx = fx + DIAG_DX[d]!;
            const ty = fy + DIAG_DY[d]!;
            if (tx < 0 || tx > 8 || ty < 0 || ty > 8) continue;
            const to = ty * 9 + tx;
            const occ = board[to]!;
            if (occ === EMPTY || pieceSide(occ) !== us) {
              if (!tacticalOnly || occ !== EMPTY) {
                out[n++] = encodeBoardMove(sq, to, false);
              }
            }
          }
        }
        continue;
      }

      if (t === BISHOP || t === HORSE) {
        for (let d = 0; d < 4; d++) {
          const dx = DIAG_DX[d]!;
          const dy = DIAG_DY[d]!;
          let tx = fx + dx;
          let ty = fy + dy;
          while (tx >= 0 && tx < 9 && ty >= 0 && ty < 9) {
            const to = ty * 9 + tx;
            const occ = board[to]!;
            if (occ === EMPTY) {
              pushBoardMove(sq, fy, to, ty, t, false);
            } else {
              if (pieceSide(occ) !== us) pushBoardMove(sq, fy, to, ty, t, true);
              break;
            }
            tx += dx;
            ty += dy;
          }
        }
        if (t === HORSE) {
          for (let d = 0; d < 4; d++) {
            const tx = fx + ORTHO_DX[d]!;
            const ty = fy + ORTHO_DY[d]!;
            if (tx < 0 || tx > 8 || ty < 0 || ty > 8) continue;
            const to = ty * 9 + tx;
            const occ = board[to]!;
            if (occ === EMPTY || pieceSide(occ) !== us) {
              if (!tacticalOnly || occ !== EMPTY) {
                out[n++] = encodeBoardMove(sq, to, false);
              }
            }
          }
        }
      }
    }

    if (tacticalOnly) return n;

    // 2. Drops
    const baseH = us * 8;
    const hasPawn = this.hands[baseH + PAWN]! > 0;
    let pawnFileMask = 0;
    if (hasPawn) {
      const ownPawn = makePiece(us, PAWN);
      for (let sq = 0; sq < 81; sq++) {
        if (board[sq] === ownPawn) pawnFileMask |= 1 << (sq % 9);
      }
    }

    for (let hi = 0; hi < HAND_TYPES_ORDER.length; hi++) {
      const ht = HAND_TYPES_ORDER[hi]!;
      if (this.hands[baseH + ht]! <= 0) continue;

      const minY =
        us === GOTE
          ? ht === KNIGHT
            ? 2
            : ht === PAWN || ht === LANCE
              ? 1
              : 0
          : 0;
      const maxY =
        us === SENTE
          ? ht === KNIGHT
            ? 6
            : ht === PAWN || ht === LANCE
              ? 7
              : 8
          : 8;

      for (let y = minY; y <= maxY; y++) {
        const rowOff = y * 9;
        for (let x = 0; x < 9; x++) {
          if (ht === PAWN && (pawnFileMask & (1 << x)) !== 0) continue;
          const sq = rowOff + x;
          if (board[sq] === EMPTY) {
            out[n++] = encodeDropMove(ht, sq);
          }
        }
      }
    }

    return n;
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
