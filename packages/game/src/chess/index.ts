/**
 * 国际象棋: the `chess` variant's rules (see variant-rules.ts). Rules and
 * SAN come from chess.js (chess/game.ts); the computer is chess/engine.
 */
import type { ChessPieceType, PieceType, Side } from "../board";
import type { VariantRules } from "../variant-rules";
import { variantInfo } from "../variant";
import { ChessGame } from "./game";

/**
 * Classic pieces (no figure): the solid chess figurines for both sides
 * (the ink colour tells the side, like the 汉字 discs), each followed by
 * U+FE0E so phones draw text, not emoji.
 */
export const CHESS_PIECE_SYMBOLS: Record<ChessPieceType, string> = {
  K: "\u265A\ufe0e",
  Q: "\u265B\ufe0e",
  R: "\u265C\ufe0e",
  B: "\u265D\ufe0e",
  N: "\u265E\ufe0e",
  P: "\u265F\ufe0e",
};

export const CHESS_RULES: VariantRules = {
  info: variantInfo("chess"),
  newGame: () => new ChessGame(),
  // SAN in every language (Nf3, O-O, exd8=Q+).
  moveText: (record) => record.notation,
  pieceLabel: (_side: Side, type: PieceType) =>
    CHESS_PIECE_SYMBOLS[type as ChessPieceType] ?? "?",
};

export { CHESS_START_FEN, ChessGame } from "./game";
export { squareName, squareOf } from "./squares";
