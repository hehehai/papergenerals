/** Reverse attacks, shared by check detection and the pawn drop mate rule. */
import {
  BISHOP,
  DRAGON,
  EMPTY,
  GOLD,
  HORSE,
  KING,
  KNIGHT,
  LANCE,
  makePiece,
  PAWN,
  pieceSide,
  pieceType,
  PRO_PAWN,
  PRO_SILVER,
  ROOK,
  SENTE,
  SILVER,
} from "./constants";
import { DX, DY } from "./moves";

/** First occupied square on a ray. A nearby slider also counts as a step. */
function reaches(
  t: number,
  diagonal: boolean,
  forward: boolean,
  adjacent: boolean
) {
  if (diagonal) {
    if (t === BISHOP || t === HORSE) return true;
  } else if (t === ROOK || t === DRAGON || (forward && t === LANCE)) {
    return true;
  }
  if (!adjacent) return false;
  if (t === KING || t === HORSE || t === DRAGON) return true;
  if (t === SILVER) return diagonal || forward;
  if (t === PAWN) return !diagonal && forward;
  // Tokin and promoted lance, knight and silver move as golds.
  return (
    (t === GOLD || (t >= PRO_PAWN && t <= PRO_SILVER)) && (!diagonal || forward)
  );
}

/** When defending against a pawn drop, a pinned attacker may not recapture. */
function safeCapture(
  board: Int8Array,
  from: number,
  to: number,
  king: number,
  side: number
): boolean {
  const captured = board[to]!;
  const pc = board[from]!;
  board[from] = EMPTY;
  board[to] = pc;
  const safe = !isAttacked(board, king, side ^ 1);
  board[from] = pc;
  board[to] = captured;
  return safe;
}

/** With a king square, require a legal non-king capture instead of a raw attack. */
export function isAttacked(
  board: Int8Array,
  sq: number,
  side: number,
  king = -1
): boolean {
  const x = sq % 9;
  const y = (sq / 9) | 0;
  const back = side === SENTE ? -1 : 1;
  const ny = y + 2 * back;
  if (ny >= 0 && ny < 9) {
    const knight = makePiece(side, KNIGHT);
    for (let dx = -1; dx <= 1; dx += 2) {
      const from = ny * 9 + x + dx;
      if (
        x + dx >= 0 &&
        x + dx < 9 &&
        board[from] === knight &&
        (king < 0 || safeCapture(board, from, sq, king, side))
      )
        return true;
    }
  }
  for (let d = 0; d < 8; d++) {
    const dx = DX[d]!;
    const dy = DY[d]!;
    let tx = x + dx;
    let ty = y + dy;
    let adjacent = true;
    while (tx >= 0 && tx < 9 && ty >= 0 && ty < 9) {
      const from = ty * 9 + tx;
      const pc = board[from]!;
      if (pc !== EMPTY) {
        const t = pieceType(pc);
        if (
          pieceSide(pc) === side &&
          reaches(t, d >= 4, dy === back, adjacent) &&
          (king < 0 || (t !== KING && safeCapture(board, from, sq, king, side)))
        )
          return true;
        break;
      }
      tx += dx;
      ty += dy;
      adjacent = false;
    }
  }
  return false;
}

/** A checking pawn drop is illegal if neither a king step nor a capture works. */
export function hasEscapeFromPawnDrop(
  board: Int8Array,
  defender: number,
  ksq: number,
  pawnSq: number
): boolean {
  const kx = ksq % 9;
  const ky = (ksq / 9) | 0;
  for (let d = 0; d < 8; d++) {
    const nx = kx + DX[d]!;
    const ny = ky + DY[d]!;
    if (nx < 0 || nx > 8 || ny < 0 || ny > 8) continue;
    const to = ny * 9 + nx;
    const occ = board[to]!;
    if (occ !== EMPTY && pieceSide(occ) === defender) continue;
    if (safeCapture(board, ksq, to, to, defender)) return true;
  }
  return isAttacked(board, pawnSq, defender, ksq);
}
