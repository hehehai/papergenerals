/**
 * A famous game's moves and what the page writes for them: chess SAN as
 * chess.js wrote it (data, checked by the tests), xiangqi notation written
 * here by our own rules — 炮二平五 on Chinese pages, WXF (C2.5) on English
 * ones. Light: the xiangqi rules only, never chess.js.
 */
import {
  applyMove,
  initialBoard,
  type Move,
  notation,
  wxfNotation,
} from "@papergenerals/game";
import { xmv } from "../coords";
import type { FamousGame, XiangqiFamousGame } from "./types";

/** A xiangqi game's moves as board moves. */
export const xiangqiGameMoves = (game: XiangqiFamousGame): Move[] =>
  game.moves.trim().split(/\s+/).map(xmv);

/** Number of plies. */
export const gamePlies = (game: FamousGame) =>
  game.variant === "chess" ? game.san.length : xiangqiGameMoves(game).length;

const cache = new Map<string, string[]>();

/** What the move list shows for every ply, in a language. */
export function gameLabels(game: FamousGame, locale: "zh" | "en"): string[] {
  if (game.variant === "chess") return game.san;
  const key = `${game.slug}:${locale}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const write = locale === "zh" ? notation : wxfNotation;
  let board = initialBoard();
  const labels = xiangqiGameMoves(game).map((m) => {
    const label = write(board, m);
    board = applyMove(board, m).board;
    return label;
  });
  cache.set(key, labels);
  return labels;
}
