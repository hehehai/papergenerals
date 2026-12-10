/**
 * How pages write moves and label classic pieces, per variant — without
 * loading the rules (chess.js, the xiangqi move generator): the home page
 * and every HUD import this, the rules only come with a game
 * (`variantRules`). `VariantRules.moveText` / `pieceLabel` are these.
 */
import type {
  ChessPieceType,
  PieceType,
  ShogiPieceType,
  Side,
  XiangqiPieceType,
} from "./board";
import type { MoveRecord } from "./game";
import type { Variant } from "./variant";
import { CHESS_PIECE_SYMBOLS } from "./chess/symbols";
import { SHOGI_PIECE_NAMES } from "./shogi/symbols";
import { PIECE_NAMES } from "./xiangqi/rules";

export type NotationLocale = "zh" | "en" | "ja";

/**
 * A move as written on a page in this language: xiangqi 炮二平五 on Chinese
 * pages and WXF (C2.5) on English / Japanese ones; chess SAN (Nf3, O-O)
 * everywhere; shogi Kanji (☗7六歩) on Chinese / Japanese pages and Western
 * (P-7f) on English ones.
 */
export function moveText(
  variant: Variant,
  record: MoveRecord,
  locale: NotationLocale
): string {
  if (variant === "chess") return record.notation;
  if (variant === "shogi")
    return locale === "en" ? (record.wxf ?? record.notation) : record.notation;
  return locale === "zh" ? record.notation : (record.wxf ?? record.notation);
}

/**
 * What a classic piece shows as text: 帅 / 将 … in xiangqi, figurines in
 * chess, and Kanji (玉 / 王 / 飛 / 龍 …) in shogi.
 */
export function pieceLabel(
  variant: Variant,
  side: Side,
  type: PieceType
): string {
  if (variant === "chess")
    return CHESS_PIECE_SYMBOLS[type as ChessPieceType] ?? "?";
  if (variant === "shogi")
    return SHOGI_PIECE_NAMES[side][type as ShogiPieceType] ?? "?";
  return PIECE_NAMES[side][type as XiangqiPieceType] ?? "?";
}
