/**
 * 国际象棋: the `chess` variant's rules (see variant-rules.ts). Rules and
 * SAN come from chess.js (chess/game.ts); the computer is chess/engine.
 */
import type { PieceType, Side } from "../board";
import { moveText, pieceLabel } from "../move-text";
import type { VariantRules } from "../variant-rules";
import { variantInfo } from "../variant";
import { ChessGame } from "./game";

export const CHESS_RULES: VariantRules = {
  info: variantInfo("chess"),
  newGame: (fen) => new ChessGame(fen),
  // SAN in every language (Nf3, O-O, exd8=Q+).
  moveText: (record, locale) => moveText("chess", record, locale),
  // Figurines (♛); the board draws hand-drawn silhouettes.
  pieceLabel: (side: Side, type: PieceType) => pieceLabel("chess", side, type),
};

export { CHESS_START_FEN, ChessGame } from "./game";
export { CHESS_PIECE_SYMBOLS } from "./symbols";
export { squareName, squareOf } from "./squares";
export { type ChessIllegalReason, whyIllegalChess } from "./explain";
export { type ParsedPgn, parsePgn } from "./pgn";
