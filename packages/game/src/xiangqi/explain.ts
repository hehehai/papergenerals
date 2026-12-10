/**
 * Why a xiangqi move is not allowed, in words a beginner understands
 * (新手教程: 「蹩马腿啦」「炮要隔一个子才能吃」…). The lesson pages turn the
 * reason into a sentence (and its recorded voice line).
 */
import { at, type Board, type Move, type Side, type Square } from "../board";
import { applyMove, findKing, inCheck, pseudoMoves } from "./rules";

export type XiangqiIllegalReason =
  /** Nothing on the start square. */
  | "no_piece"
  /** The piece belongs to the other side. */
  | "not_your_piece"
  /** The piece stays where it is. */
  | "same_square"
  /** The target holds one of your own pieces. */
  | "own_piece"
  /** 帅 / 将 leaving the palace (九宫). */
  | "general_palace"
  /** 帅 / 将: one step, straight. */
  | "general_step"
  /** 仕 / 士 leaving the palace. */
  | "advisor_palace"
  /** 仕 / 士: one step, diagonal. */
  | "advisor_step"
  /** 相 / 象: two steps diagonal (田). */
  | "elephant_shape"
  /** 塞象眼: the point in the middle of the 田 is taken. */
  | "elephant_eye"
  /** 相 / 象 never cross the river. */
  | "elephant_river"
  /** 马: one straight and one diagonal (日). */
  | "horse_shape"
  /** 蹩马腿: the point next to the horse, in the direction it goes, is taken. */
  | "horse_leg"
  /** 车: straight lines only. */
  | "chariot_line"
  /** 车: a piece stands in the way. */
  | "chariot_blocked"
  /** 炮: straight lines only. */
  | "cannon_line"
  /** 炮 moving (not capturing): a piece stands in the way. */
  | "cannon_blocked"
  /** 炮 capturing: needs exactly one piece (the 炮架) in between. */
  | "cannon_screen"
  /** 兵 / 卒 never go backwards. */
  | "soldier_back"
  /** 兵 / 卒 before the river: forward only. */
  | "soldier_side"
  /** 兵 / 卒: one step at a time. */
  | "soldier_step"
  /** The move leaves the two generals facing each other on an open file. */
  | "flying_general"
  /** You are in check and this move does not get out of it. */
  | "in_check"
  /** The move leaves your own general in check. */
  | "self_check";

const ownHalf = (side: Side, y: number) => (side === "r" ? y <= 4 : y >= 5);
const inPalace = (side: Side, x: number, y: number) =>
  x >= 3 && x <= 5 && (side === "r" ? y >= 0 && y <= 2 : y >= 7 && y <= 9);

/** Pieces strictly between two squares on one line. */
function between(board: Board, [fx, fy]: Square, [tx, ty]: Square) {
  let n = 0;
  const dx = Math.sign(tx - fx);
  const dy = Math.sign(ty - fy);
  for (let x = fx + dx, y = fy + dy; x !== tx || y !== ty; x += dx, y += dy)
    if (board[y]![x]) n++;
  return n;
}

/** Why the piece can't move like this at all (ignoring checks). */
function shapeReason(
  board: Board,
  side: Side,
  move: Move & { from: Square }
): XiangqiIllegalReason | null {
  const piece = at(board, move.from)!;
  const [fx, fy] = move.from;
  const [tx, ty] = move.to;
  const dx = tx - fx;
  const dy = ty - fy;
  const adx = Math.abs(dx);
  const ady = Math.abs(dy);
  const target = at(board, move.to);
  switch (piece.type) {
    case "K":
      if (!inPalace(side, tx, ty)) return "general_palace";
      if (adx + ady !== 1) return "general_step";
      return null;
    case "A":
      if (!inPalace(side, tx, ty)) return "advisor_palace";
      if (adx !== 1 || ady !== 1) return "advisor_step";
      return null;
    case "B":
      if (adx !== 2 || ady !== 2) return "elephant_shape";
      if (!ownHalf(side, ty)) return "elephant_river";
      if (board[fy + dy / 2]![fx + dx / 2]) return "elephant_eye";
      return null;
    case "N": {
      if (!((adx === 1 && ady === 2) || (adx === 2 && ady === 1)))
        return "horse_shape";
      const legX = adx === 2 ? fx + dx / 2 : fx;
      const legY = ady === 2 ? fy + dy / 2 : fy;
      if (board[legY]![legX]) return "horse_leg";
      return null;
    }
    case "R":
      if (adx && ady) return "chariot_line";
      if (between(board, move.from, move.to)) return "chariot_blocked";
      return null;
    case "C": {
      if (adx && ady) return "cannon_line";
      const n = between(board, move.from, move.to);
      if (target) return n === 1 ? null : "cannon_screen";
      return n ? "cannon_blocked" : null;
    }
    case "P": {
      const forward = side === "r" ? 1 : -1;
      if (dy * forward < 0) return "soldier_back";
      if (dy === 0 && ownHalf(side, fy)) return "soldier_side";
      if (adx + ady !== 1) return "soldier_step";
      return null;
    }
    default:
      return "horse_shape";
  }
}

/**
 * Why `side` may not play `move`, or null when the move is legal. The
 * shape of the piece's move comes first (蹩马腿, 塞象眼, 炮架…), then what
 * the move does to your own general (飞将, still in check, walking into check).
 */
export function whyIllegalXiangqi(
  board: Board,
  side: Side,
  move: Move
): XiangqiIllegalReason | null {
  if (!move.from) return "no_piece";
  const from = move.from;
  const piece = at(board, from);
  if (!piece) return "no_piece";
  if (piece.side !== side) return "not_your_piece";
  if (from[0] === move.to[0] && from[1] === move.to[1]) return "same_square";
  const target = at(board, move.to);
  if (target && target.side === side) return "own_piece";
  const shape = shapeReason(board, side, { ...move, from });
  if (shape) return shape;
  // The shape is fine, so it is a pseudo-legal move (sanity check).
  if (
    !pseudoMoves(board, from[0], from[1]).some(
      ([x, y]) => x === move.to[0] && y === move.to[1]
    )
  )
    return "horse_shape";
  const after = applyMove(board, move).board;
  if (!inCheck(after, side)) return null;
  const mine = findKing(after, side);
  const theirs = findKing(after, side === "r" ? "b" : "r");
  if (mine && theirs && mine[0] === theirs[0]) {
    const lo = Math.min(mine[1], theirs[1]);
    const hi = Math.max(mine[1], theirs[1]);
    let open = true;
    for (let y = lo + 1; y < hi; y++) if (after[y]![mine[0]]) open = false;
    if (open) return "flying_general";
  }
  return inCheck(board, side) ? "in_check" : "self_check";
}
