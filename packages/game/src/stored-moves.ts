/**
 * Compact move lists for storage (D1 `games.moves`): `[fx, fy, tx, ty]`, or
 * `[fx, fy, tx, ty, promo]` when a chess pawn promotes (promo = "Q" | "R" |
 * "B" | "N"). Rows written before variants are plain 4-tuples and read the
 * same.
 */
import {
  type Move,
  PROMOTION_PIECE_TYPES,
  type PromotionPieceType,
} from "./board";

export type StoredMove =
  | [number, number, number, number]
  | [number, number, number, number, PromotionPieceType];

export const encodeStoredMove = (m: Move): StoredMove =>
  m.promotion
    ? [m.from[0], m.from[1], m.to[0], m.to[1], m.promotion]
    : [m.from[0], m.from[1], m.to[0], m.to[1]];

export const encodeStoredMoves = (moves: readonly Move[]): StoredMove[] =>
  moves.map(encodeStoredMove);

/** One stored move; null when malformed. */
export function decodeStoredMove(raw: unknown): Move | null {
  if (!Array.isArray(raw) || (raw.length !== 4 && raw.length !== 5))
    return null;
  const [fx, fy, tx, ty, promo] = raw as unknown[];
  if (![fx, fy, tx, ty].every((n) => Number.isInteger(n))) return null;
  const move: Move = {
    from: [fx as number, fy as number],
    to: [tx as number, ty as number],
  };
  if (raw.length === 5) {
    if (!PROMOTION_PIECE_TYPES.includes(promo as PromotionPieceType))
      return null;
    move.promotion = promo as PromotionPieceType;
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
