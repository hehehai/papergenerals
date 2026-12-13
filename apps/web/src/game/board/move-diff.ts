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
  type Side,
  type Square,
} from "@papergenerals/game";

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
    // Index only changed destinations (normally just one, two for castling).
    // Unchanged pieces need neither a square tuple nor a map entry.
    const destinations = new Map<number, Square>();
    after.forEach((row, y) =>
      row.forEach((p, x) => {
        if (!p) return;
        if (p.id === piece.id && p.type !== piece.type) promoteTo = p.type;
        if (p.id !== board[y]?.[x]?.id) destinations.set(p.id, [x, y]);
      })
    );
    board.forEach((row, y) =>
      row.forEach((p, x) => {
        if (!p || p.id === after[y]?.[x]?.id) return;
        const dest = destinations.get(p.id);
        if (!dest) captured = { id: p.id, side: p.side, at: [x, y] };
        else if (p.id !== piece.id)
          companions.push({ id: p.id, from: [x, y], to: dest });
      })
    );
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

export const ease = (t: number) => t * t * (3 - 2 * t);

/** The rook starts a beat later and lands with the king. */
export const companionProgress = (t: number) =>
  ease(Math.min(1, Math.max(0, (t - 0.25) / 0.75)));
