/**
 * What a click on a board square means in a game (rooms and 人机): the
 * rules of selecting a piece, moving it, promoting a pawn and refusing. A
 * plain function of the position, so the game screens share it and tests
 * can check it without a 3D board (see use-game-board.ts for the screens).
 */
import {
  sameSquare,
  type Side,
  type Square,
  type VariantGame,
} from "@papergenerals/game";

export type BoardClick =
  /** Not the player's turn: a click on one of their pieces shakes it. */
  | { kind: "wait"; shake: boolean }
  /** A legal pawn move to the last rank: ask which piece first (chess). */
  | { kind: "promote"; from: Square; to: Square }
  /** A legal move of the selected piece. */
  | { kind: "move"; from: Square; to: Square }
  /** Select one of the player's pieces and show where it may go. */
  | { kind: "select"; square: Square; targets: Square[] }
  /** Anything else drops the selection; a foe's piece shakes "no". */
  | { kind: "clear"; shake: boolean };

/**
 * The meaning of a click on `square` for `me` with `selected` picked.
 * `game` is the position on screen (not finished).
 */
export function boardClick(
  game: VariantGame,
  me: Side,
  selected: Square | null,
  square: Square
): BoardClick {
  const piece = game.board[square[1]]![square[0]];
  if (game.turn !== me) return { kind: "wait", shake: piece?.side === me };
  if (
    selected &&
    game.legalTargets(selected).some((t) => sameSquare(t, square))
  ) {
    const from: Square = [selected[0], selected[1]];
    const to: Square = [square[0], square[1]];
    return game.needsPromotion(selected, square)
      ? { kind: "promote", from: selected, to: square }
      : { kind: "move", from, to };
  }
  if (piece && piece.side === me)
    return { kind: "select", square, targets: game.legalTargets(square) };
  return { kind: "clear", shake: !!piece };
}
