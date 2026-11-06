/**
 * Mate puzzles (content pages: 「试一试」): which moves of the side to move
 * win by force within n of its own moves. Tests use it to prove that a
 * puzzle has exactly one answer, so a child is never told 「不对」 for
 * another good move. Brute force, with two shortcuts that keep mates in
 * three fast: inside the search one winning move is enough (checks are
 * tried first), and a mate in one is a move chess.js already writes with #.
 *
 * A win is what ends the game for us: chess checkmate (stalemate is a
 * draw); xiangqi, the other side has no legal move (将死 or 困毙, both lose).
 */
import { Chess } from "chess.js";
import type { Board, Move, PromotionPieceType, Side } from "./board";
import { other } from "./board";
import { squareOf, typeOfSymbol } from "./chess/squares";
import type { Variant } from "./variant";
import {
  allLegalMoves,
  applyMove,
  boardFromFen,
  hasAnyLegalMove,
} from "./xiangqi/rules";

function xiangqiWins(
  board: Board,
  side: Side,
  n: number,
  firstOnly = false
): Move[] {
  const wins: Move[] = [];
  for (const move of allLegalMoves(board, side)) {
    const after = applyMove(board, move).board;
    const replies = allLegalMoves(after, other(side));
    const win =
      !replies.length ||
      (n > 1 &&
        replies.every(
          (r) =>
            xiangqiWins(applyMove(after, r).board, side, n - 1, true).length >
            0
        ));
    if (win) {
      wins.push(move);
      if (firstOnly) return wins;
    }
  }
  return wins;
}

function chessWins(chess: Chess, n: number, firstOnly = false): Move[] {
  const wins: Move[] = [];
  let moves = chess.moves({ verbose: true });
  // Looking for any win: checks first, they are the usual way in.
  if (firstOnly)
    moves = [
      ...moves.filter((m) => /[+#]$/.test(m.san)),
      ...moves.filter((m) => !/[+#]$/.test(m.san)),
    ];
  for (const m of moves) {
    let win = m.san.endsWith("#");
    if (!win && n > 1) {
      chess.move(m);
      if (!chess.isGameOver())
        win = chess.moves({ verbose: true }).every((r) => {
          chess.move(r);
          const ok = chessWins(chess, n - 1, true).length > 0;
          chess.undo();
          return ok;
        });
      chess.undo();
    }
    if (win) {
      wins.push({
        from: squareOf(m.from),
        to: squareOf(m.to),
        ...(m.promotion && {
          promotion: typeOfSymbol(m.promotion) as PromotionPieceType,
        }),
      });
      if (firstOnly) return wins;
    }
  }
  return wins;
}

/**
 * The moves of the side to move in `fen` that win within `n` of its own
 * moves whatever the other side answers (n = 1: mate in one).
 */
export function winningMoves(variant: Variant, fen: string, n = 1): Move[] {
  if (variant === "chess") return chessWins(new Chess(fen), n);
  const { board, turn } = boardFromFen(fen);
  return xiangqiWins(board, turn, n);
}

/** The side to move has no legal move (xiangqi: it has lost). */
export function xiangqiNoMove(fen: string): boolean {
  const { board, turn } = boardFromFen(fen);
  return !hasAnyLegalMove(board, turn);
}
