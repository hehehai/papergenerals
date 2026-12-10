/**
 * How pages write moves and label classic pieces, per variant — without
 * loading the rules (chess.js, the xiangqi move generator): the home page
 * and every HUD import this, the rules only come with a game
 * (`variantRules`). `VariantRules.moveText` / `pieceLabel` are these.
 */
import type {
  ChessPieceType,
  PieceType,
  Side,
  XiangqiPieceType,
} from "./board";
import type { MoveRecord } from "./game";
import type { Variant } from "./variant";
import { CHESS_PIECE_SYMBOLS } from "./chess/symbols";
import { PIECE_NAMES } from "./xiangqi/rules";

export type NotationLocale = "zh" | "en" | "ja";

/**
 * A move as written on a page in this language: xiangqi 炮二平五 on Chinese
 * pages and WXF (C2.5) on English / Japanese ones; chess SAN (Nf3, O-O) everywhere.
 */
export function moveText(
  variant: Variant,
  record: MoveRecord,
  locale: NotationLocale
): string {
  if (variant === "chess") return record.notation;
  return locale === "zh" ? record.notation : (record.wxf ?? record.notation);
}

/**
 * What a classic piece shows as text: 帅 / 将 … in xiangqi (the 汉字 stay
 * on English pages too), the figurine (♛) in chess.
 */
export function pieceLabel(
  variant: Variant,
  side: Side,
  type: PieceType
): string {
  if (variant === "chess")
    return CHESS_PIECE_SYMBOLS[type as ChessPieceType] ?? "?";
  return PIECE_NAMES[side][type as XiangqiPieceType] ?? "?";
}
