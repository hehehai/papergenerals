/**
 * Compact move lists for storage (D1 `games.moves`):
 * - `[fx, fy, tx, ty]`: normal board move (xiangqi, chess, shogi)
 * - `[fx, fy, tx, ty, promo]`: chess pawn promotion ("Q" | "R" | "B" | "N")
 *   or shogi promotion ("+")
 * - `["*", piece, tx, ty]`: shogi hand drop ("R" | "B" | "G" | "S" | "N" | "L" | "P")
 *
 * Rows written before variants or shogi are plain 4/5-tuples and decode identically.
 */
import {
  type Move,
  PROMOTION_PIECE_TYPES,
  type PromotionPieceType,
  SHOGI_HAND_PIECE_TYPES,
  type ShogiHandPieceType,
} from "./board";

export type StoredMove =
  | [number, number, number, number]
  | [number, number, number, number, PromotionPieceType | "+"]
  | ["*", ShogiHandPieceType, number, number];

export const encodeStoredMove = (m: Move): StoredMove => {
  if (m.drop !== undefined || m.from === null) {
    if (!m.drop) throw new Error("Drop move missing piece type");
    return ["*", m.drop, m.to[0], m.to[1]];
  }
  if (m.promotion) return [m.from[0], m.from[1], m.to[0], m.to[1], m.promotion];
  if (m.promote) return [m.from[0], m.from[1], m.to[0], m.to[1], "+"];
  return [m.from[0], m.from[1], m.to[0], m.to[1]];
};

export const encodeStoredMoves = (moves: readonly Move[]): StoredMove[] =>
  moves.map(encodeStoredMove);

/** One stored move; null when malformed. */
export function decodeStoredMove(raw: unknown): Move | null {
  if (!Array.isArray(raw) || (raw.length !== 4 && raw.length !== 5))
    return null;
  if (raw.length === 4 && raw[0] === "*") {
    const [, drop, tx, ty] = raw as unknown[];
    if (
      !SHOGI_HAND_PIECE_TYPES.includes(drop as ShogiHandPieceType) ||
      !Number.isInteger(tx) ||
      !Number.isInteger(ty)
    )
      return null;
    return {
      from: null,
      drop: drop as ShogiHandPieceType,
      to: [tx as number, ty as number],
    };
  }
  const [fx, fy, tx, ty, promo] = raw as unknown[];
  if (![fx, fy, tx, ty].every((n) => Number.isInteger(n))) return null;
  const move: Move = {
    from: [fx as number, fy as number],
    to: [tx as number, ty as number],
  };
  if (raw.length === 5) {
    if (promo === "+") {
      move.promote = true;
    } else if (PROMOTION_PIECE_TYPES.includes(promo as PromotionPieceType)) {
      move.promotion = promo as PromotionPieceType;
    } else {
      return null;
    }
  }
  return move;
}

/** A stored move list; null when any entry is malformed. */
export function decodeStoredMoves(raw: unknown): Move[] | null {
  if (!Array.isArray(raw)) return null;
  const moves: Move[] = [];
  for (const m of raw) {
    const move = decodeStoredMove(m);
    if (!move) return null;
    moves.push(move);
  }
  return moves;
}
