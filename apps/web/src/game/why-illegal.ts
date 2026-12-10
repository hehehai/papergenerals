/**
 * Why a move is not allowed, as a reason code (`horse_leg`,
 * `castle_through_check`…): lessons (game/learn/judge.ts) and the content
 * pages' 「试一试」 boards explain illegal moves with it. The words for
 * each code are in the lesson dictionaries (`why`) and in
 * components/features/content/illegal-move.content.ts.
 */
import {
  ChessGame,
  type Move,
  ShogiGame,
  type Variant,
  type VariantGame,
  whyIllegalChess,
  whyIllegalShogi,
  whyIllegalXiangqi,
} from "@papergenerals/game";

/**
 * Why the side to move may not play `move` in `game`, in words (a reason
 * code: `horse_leg`, `castle_through_check`…), or null when it is legal.
 * Chess needs the whole position (castling rights, en passant), so this
 * takes the game, not just the board.
 */
export function whyIllegal(
  variant: Variant,
  game: VariantGame,
  move: Move
): string | null {
  switch (variant) {
    case "xiangqi":
      return whyIllegalXiangqi(game.board, game.turn, move);
    case "chess":
      return game instanceof ChessGame ? whyIllegalChess(game.fen, move) : null;
    case "shogi":
      return game instanceof ShogiGame
        ? whyIllegalShogi(game.board, game.hands, game.turn, move)
        : null;
    default:
      return null;
  }
}
