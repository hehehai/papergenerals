/**
 * Reading a PGN (content pages: famous games). chess.js checks every move;
 * what comes back is the game's tags, its moves as board moves and as SAN
 * written by chess.js (so a page never shows hand-copied notation), and the
 * position after every ply.
 */
import { Chess } from "chess.js";
import type { Move, PromotionPieceType } from "../board";
import { squareOf, typeOfSymbol } from "./squares";

export interface ParsedPgn {
  /** Tag pairs ([Event "…"], [White "…"], [Source "…"]…). */
  headers: Record<string, string>;
  moves: Move[];
  /** SAN of every ply, as chess.js writes it (Nf3, O-O, Rd8#). */
  san: string[];
  /** FEN before the first ply, then after each ply (`fens[ply]`). */
  fens: string[];
  /** The game ends in checkmate on the board. */
  checkmate: boolean;
}

/** Parse a PGN; throws on an illegal or unreadable move. */
export function parsePgn(pgn: string): ParsedPgn {
  const chess = new Chess();
  chess.loadPgn(pgn, { strict: true });
  const headers = chess.getHeaders();
  const history = chess.history({ verbose: true });
  const moves: Move[] = history.map((m) => ({
    from: squareOf(m.from),
    to: squareOf(m.to),
    ...(m.promotion && {
      promotion: typeOfSymbol(m.promotion) as PromotionPieceType,
    }),
  }));
  const fens = [
    history[0]?.before ?? chess.fen(),
    ...history.map((m) => m.after),
  ];
  return {
    headers,
    moves,
    san: history.map((m) => m.san),
    fens,
    checkmate: chess.isCheckmate(),
  };
}
