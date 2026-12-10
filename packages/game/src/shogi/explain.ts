/**
 * Why a Shogi move is illegal, in friendly reason keys suitable for beginner
 * tooltips and interactive lessons (e.g. "nifu", "uchifuzume", "must_promote").
 */
import {
  at,
  type Board,
  type Move,
  type ShogiPieceType,
  type Side,
} from "../board";
import type { ShogiHands } from "../game";
import {
  applyShogiMove,
  hasUnpromotedPawnOnFile,
  inCheckShogi,
  isDeadDropSquare,
  isInsideShogi,
  isUchifuzume,
  promotionMode,
  shogiForward,
} from "./rules";

export type ShogiIllegalReason =
  | "out_of_bounds"
  | "no_piece"
  | "not_your_piece"
  | "same_square"
  | "own_piece"
  | "no_hand_piece"
  | "drop_occupied"
  | "drop_cannot_promote"
  | "drop_dead_square"
  | "nifu"
  | "uchifuzume"
  | "cannot_promote"
  | "must_promote"
  | "king_step"
  | "rook_line"
  | "rook_blocked"
  | "bishop_diagonal"
  | "bishop_blocked"
  | "dragon_step"
  | "horse_step"
  | "gold_step"
  | "silver_step"
  | "knight_shape"
  | "lance_line"
  | "lance_blocked"
  | "pawn_step"
  | "in_check"
  | "self_check";

/** Count pieces strictly between two squares on a straight or diagonal line. */
function between(
  board: Board,
  fx: number,
  fy: number,
  tx: number,
  ty: number
): number {
  let n = 0;
  const dx = Math.sign(tx - fx);
  const dy = Math.sign(ty - fy);
  for (let x = fx + dx, y = fy + dy; x !== tx || y !== ty; x += dx, y += dy) {
    if (board[y]![x]) n++;
  }
  return n;
}

function shapeReason(
  board: Board,
  side: Side,
  fx: number,
  fy: number,
  tx: number,
  ty: number
): ShogiIllegalReason | null {
  const piece = board[fy]![fx]!;
  const dx = tx - fx;
  const dy = ty - fy;
  const adx = Math.abs(dx);
  const ady = Math.abs(dy);
  const fwd = shogiForward(side);
  const type = piece.type as ShogiPieceType;

  switch (type) {
    case "K":
      return adx <= 1 && ady <= 1 ? null : "king_step";
    case "G":
    case "+S":
    case "+N":
    case "+L":
    case "+P":
      if (adx > 1 || ady > 1) return "gold_step";
      // Gold cannot move diagonally backward
      if (adx === 1 && dy === -fwd) return "gold_step";
      return null;
    case "S":
      if (adx > 1 || ady > 1) return "silver_step";
      // Silver cannot move sideways or directly backward
      if (dy === 0 || (dx === 0 && dy === -fwd)) return "silver_step";
      return null;
    case "N":
      return adx === 1 && dy === 2 * fwd ? null : "knight_shape";
    case "P":
      return dx === 0 && dy === fwd ? null : "pawn_step";
    case "L":
      if (dx !== 0 || Math.sign(dy) !== fwd) return "lance_line";
      return between(board, fx, fy, tx, ty) > 0 ? "lance_blocked" : null;
    case "R":
      if (dx !== 0 && dy !== 0) return "rook_line";
      return between(board, fx, fy, tx, ty) > 0 ? "rook_blocked" : null;
    case "B":
      if (adx !== ady) return "bishop_diagonal";
      return between(board, fx, fy, tx, ty) > 0 ? "bishop_blocked" : null;
    case "+R":
      if (adx === 1 && ady === 1) return null;
      if (dx !== 0 && dy !== 0) return "dragon_step";
      return between(board, fx, fy, tx, ty) > 0 ? "rook_blocked" : null;
    case "+B":
      if (adx + ady === 1) return null;
      if (adx !== ady) return "horse_step";
      return between(board, fx, fy, tx, ty) > 0 ? "bishop_blocked" : null;
  }
}

/**
 * Return the first friendly reason why `move` is illegal for `side`, or `null`
 * if the move is completely legal.
 */
export function whyIllegalShogi(
  board: Board,
  hands: ShogiHands,
  side: Side,
  move: Move
): ShogiIllegalReason | null {
  const [tx, ty] = move.to;
  if (!isInsideShogi(tx, ty)) return "out_of_bounds";

  if (move.from === null || move.drop !== undefined) {
    if (!move.drop || hands[side][move.drop] <= 0) return "no_hand_piece";
    if (move.promote) return "drop_cannot_promote";
    if (board[ty]![tx]) return "drop_occupied";
    if (isDeadDropSquare(side, move.drop, ty)) return "drop_dead_square";
    if (move.drop === "P" && hasUnpromotedPawnOnFile(board, side, tx))
      return "nifu";
    const wasInCheck = inCheckShogi(board, side);
    const { board: nextBoard } = applyShogiMove(board, hands, side, move);
    if (inCheckShogi(nextBoard, side))
      return wasInCheck ? "in_check" : "self_check";
    if (move.drop === "P" && isUchifuzume(board, hands, side, move.to))
      return "uchifuzume";
    return null;
  }

  const [fx, fy] = move.from;
  if (!isInsideShogi(fx, fy)) return "out_of_bounds";
  const piece = at(board, move.from);
  if (!piece) return "no_piece";
  if (piece.side !== side) return "not_your_piece";
  if (fx === tx && fy === ty) return "same_square";
  const target = board[ty]![tx];
  if (target && target.side === side) return "own_piece";

  const shape = shapeReason(board, side, fx, fy, tx, ty);
  if (shape) return shape;

  const mode = promotionMode(board, side, move.from, move.to);
  if (mode === "none" && move.promote) return "cannot_promote";
  if (mode === "forced" && !move.promote) return "must_promote";

  const wasInCheck = inCheckShogi(board, side);
  const { board: nextBoard } = applyShogiMove(board, hands, side, move);
  if (inCheckShogi(nextBoard, side))
    return wasInCheck ? "in_check" : "self_check";
  return null;
}
