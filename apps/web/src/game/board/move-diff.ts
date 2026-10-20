/**
 * What a move changes on the board, by piece id: the piece captured (and
 * where it stood), other pieces that move along (the castling rook) and a
 * new type for the mover (promotion). Pure: the scene animates from it.
 */
import {
  type Board,
  cloneBoard,
  type Piece,
  type PieceType,
  sameSquare,
  type Side,
  type Square,
} from "@papergenerals/game";

/** Where every piece of a board stands, by id. */
function squaresOf(board: Board) {
  const out = new Map<number, { piece: Piece; square: Square }>();
  board.forEach((row, y) =>
    row.forEach((p, x) => {
      if (p) out.set(p.id, { piece: p, square: [x, y] });
    })
  );
  return out;
}

export interface MoveChanges {
  /** The piece that moves (on `from`). */
  piece: Piece;
  /** The board after the move (a fresh copy). */
  board: Board;
  captured: { id: number; side: Side; at: Square } | null;
  /** Other pieces that move with this one (the castling rook). */
  companions: { id: number; from: Square; to: Square }[];
  /** The mover's new type (promotion). */
  promoteTo: PieceType | null;
}

/**
 * The changes of the move `from` → `to` on `board`. `after` (chess) is the
 * board after it: pieces are matched by id, so castling, en passant and
 * promotion show. Without it (xiangqi) the piece on `to` is the one
 * captured. Null when there is no piece on `from`.
 */
export function moveChanges(
  board: Board,
  from: Square,
  to: Square,
  after?: Board
): MoveChanges | null {
  const piece = board[from[1]]![from[0]];
  if (!piece) return null;
  let captured: MoveChanges["captured"] = null;
  const companions: MoveChanges["companions"] = [];
  let promoteTo: PieceType | null = null;
  let next: Board;
  if (after) {
    const before = squaresOf(board);
    const now = squaresOf(after);
    for (const [id, b] of before) {
      const a = now.get(id);
      if (!a) captured = { id, side: b.piece.side, at: b.square };
      else if (id !== piece.id && !sameSquare(a.square, b.square))
        companions.push({ id, from: b.square, to: a.square });
      else if (id === piece.id && a.piece.type !== piece.type)
        promoteTo = a.piece.type;
    }
    next = cloneBoard(after);
  } else {
    next = cloneBoard(board);
    const victim = next[to[1]]![to[0]];
    if (victim) captured = { id: victim.id, side: victim.side, at: to };
    next[to[1]]![to[0]] = piece;
    next[from[1]]![from[0]] = null;
  }
  return { piece, board: next, captured, companions, promoteTo };
}
