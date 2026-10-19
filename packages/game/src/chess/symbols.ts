import type { ChessPieceType } from "../board";

/**
 * Classic chess pieces as text: the solid figurines for both sides (the ink
 * colour tells the side, like the 汉字 discs), each followed by U+FE0E so
 * phones draw text, not emoji. Pages draw the discs with hand-drawn
 * silhouettes (apps/web game/chess-glyphs.ts); these are the text labels
 * (tooltips, accessible names).
 */
export const CHESS_PIECE_SYMBOLS: Record<ChessPieceType, string> = {
  K: "\u265A\ufe0e",
  Q: "\u265B\ufe0e",
  R: "\u265C\ufe0e",
  B: "\u265D\ufe0e",
  N: "\u265E\ufe0e",
  P: "\u265F\ufe0e",
};
