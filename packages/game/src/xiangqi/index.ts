/** 中国象棋: the `xiangqi` variant's rules (see variant-rules.ts). */
import type { PieceType, Side, XiangqiPieceType } from "../board";
import type { VariantRules } from "../variant-rules";
import { variantInfo } from "../variant";
import { XiangqiGame } from "./game";
import { PIECE_NAMES } from "./rules";

export const XIANGQI_RULES: VariantRules = {
  info: variantInfo("xiangqi"),
  newGame: () => new XiangqiGame(),
  // Chinese notation on Chinese pages, WXF on English ones.
  moveText: (record, locale) =>
    locale === "en" ? (record.wxf ?? record.notation) : record.notation,
  // The 汉字 stay on English pages too.
  pieceLabel: (side: Side, type: PieceType) =>
    PIECE_NAMES[side][type as XiangqiPieceType] ?? "?",
};

export { NO_CAPTURE_PLY_LIMIT, XiangqiGame } from "./game";
