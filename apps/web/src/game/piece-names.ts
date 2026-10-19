/**
 * The 汉字 of a set slot on the xiangqi discs and labels: 帅/将 仕/士 相/象 马
 * 车 炮 兵/卒, and 后 for the queen (chess only; its slot is named 后 where a
 * Chinese label is needed, like the dev preview). Chess discs and marks show
 * the piece's silhouette instead (`chessTypeOf` + chess-glyphs.ts), and
 * pages name chess pieces with `useGameWords().piece` (王 后 … / King Queen…).
 */
import {
  type ChessPieceType,
  PIECE_NAMES,
  type SetPieceType,
  type Side,
} from "@papergenerals/game";

const QUEEN_CHAR = "后"; // i18n-keep: the queen's 汉字, like 帅 / 车 on xiangqi discs

const CHESS_TYPES = new Set<string>(["K", "Q", "R", "B", "N", "P"]);

/** A slot as a chess piece type, when chess has it (A 仕 and C 炮 do not). */
export const chessTypeOf = (t: SetPieceType): ChessPieceType | null =>
  CHESS_TYPES.has(t) ? (t as ChessPieceType) : null;

/** The 汉字 of a slot on one side (帅 / 将, 后 for the queen). */
export const slotChar = (type: SetPieceType, side: Side): string =>
  type === "Q" ? QUEEN_CHAR : PIECE_NAMES[side][type];

/** 「马」「帅/将」「后」: both sides' 汉字 of a slot. */
export function slotShortName(type: SetPieceType): string {
  const r = slotChar(type, "r");
  const b = slotChar(type, "b");
  return r === b ? r : `${r}/${b}`;
}
