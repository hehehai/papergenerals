/**
 * Shogi move notation:
 * - Western / English Shogi notation (e.g. `P-7f`, `Bx2b+`, `P*7f`, `S-3c=`)
 * - Readable Kanji notation for Chinese/Japanese pages (e.g. `☗7六歩`, `☖2二角成`, `☗7六歩打`)
 */
import {
  at,
  type Board,
  type Move,
  type ShogiPieceType,
  type Side,
} from "../board";
import { promotionMode } from "./rules";
import { toUsiSquare } from "./sfen";
import { SHOGI_PIECE_NAMES } from "./symbols";

const KANJI_RANKS = ["九", "八", "七", "六", "五", "四", "三", "二", "一"];

/**
 * Format a Shogi move before it is applied to `board`.
 * Returns both Kanji notation (`notation`, shown on `zh` pages) and Western
 * Shogi notation (`wxf` / English notation, shown on `en` pages).
 */
export function shogiNotation(
  board: Board,
  side: Side,
  move: Move,
  captured: boolean
): { notation: string; western: string } {
  const toUsi = toUsiSquare(move.to);
  const sideMark = side === "r" ? "☗" : "☖";
  const fileNum = 9 - move.to[0];
  const rankKanji = KANJI_RANKS[move.to[1]] ?? "";

  if (move.from === null || move.drop) {
    const piece = move.drop!;
    const kanji = SHOGI_PIECE_NAMES[side][piece];
    return {
      notation: `${sideMark}${fileNum}${rankKanji}${kanji}打`,
      western: `${piece}*${toUsi}`,
    };
  }

  const piece = at(board, move.from);
  const type = (piece?.type ?? "P") as ShogiPieceType;
  const kanji = SHOGI_PIECE_NAMES[side][type];
  const mode = promotionMode(board, side, move.from, move.to);

  const promoZh = move.promote ? "成" : mode === "optional" ? "不成" : "";
  const promoEn = move.promote ? "+" : mode === "optional" ? "=" : "";
  const sep = captured ? "x" : "-";

  return {
    notation: `${sideMark}${fileNum}${rankKanji}${kanji}${promoZh}`,
    western: `${type}${sep}${toUsi}${promoEn}`,
  };
}
