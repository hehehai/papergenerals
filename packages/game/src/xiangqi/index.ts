/** 中国象棋: the `xiangqi` variant's rules (see variant-rules.ts). */
import type { PieceType, Side } from "../board";
import { moveText, pieceLabel } from "../move-text";
import type { VariantRules } from "../variant-rules";
import { variantInfo } from "../variant";
import { XiangqiGame } from "./game";

export const XIANGQI_RULES: VariantRules = {
  info: variantInfo("xiangqi"),
  newGame: (fen) => new XiangqiGame(fen),
  // Chinese notation on Chinese pages, WXF on English ones.
  moveText: (record, locale) => moveText("xiangqi", record, locale),
  // The 汉字 stay on English pages too.
  pieceLabel: (side: Side, type: PieceType) =>
    pieceLabel("xiangqi", side, type),
};

export { NO_CAPTURE_PLY_LIMIT, XiangqiGame } from "./game";
