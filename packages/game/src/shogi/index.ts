/**
 * 日本将棋 (Shogi): the `shogi` variant's rules, SFEN/USI codec, notation,
 * illegal-move explanations, and pure-TS Apache-2.0 engine.
 */
import type { PieceType, Side } from "../board";
import { moveText, pieceLabel } from "../move-text";
import type { VariantRules } from "../variant-rules";
import { variantInfo } from "../variant";
import { ShogiGame } from "./game";

export const SHOGI_RULES: VariantRules = {
  info: variantInfo("shogi"),
  newGame: (sfen) => new ShogiGame(sfen),
  moveText: (record, locale) => moveText("shogi", record, locale),
  pieceLabel: (side: Side, type: PieceType) => pieceLabel("shogi", side, type),
};

export { SHOGI_MOVE_LIMIT, ShogiGame } from "./game";
export {
  SHOGI_START_SFEN,
  cloneShogiHands,
  emptyShogiHand,
  emptyShogiHands,
  fromUsiMove,
  fromUsiSquare,
  parseSfen,
  shogiPositionKey,
  toSfen,
  toUsiMove,
  toUsiSquare,
} from "./sfen";
export {
  SHOGI_FILES,
  SHOGI_RANKS,
  applyShogiMove,
  canPromoteOnMove,
  findShogiKing,
  hasAnyLegalShogiMove,
  hasUnpromotedPawnOnFile,
  inCheckShogi,
  inPromotionZone,
  initialShogiPosition,
  isDeadDropSquare,
  isInsideShogi,
  isLegalShogiMove,
  isSquareAttacked,
  isUchifuzume,
  legalBoardMovesFrom,
  legalDropTargetsFor,
  legalShogiMoves,
  mustPromote,
  promotionMode,
  shogiForward,
  shogiPositionProblems,
} from "./rules";
export { shogiNotation } from "./notation";
export {
  SHOGI_PIECE_NAMES,
  canPromoteShogiPiece,
  isPromotedShogiPiece,
  isShogiHandPiece,
  promoteShogiPiece,
  unpromoteShogiPiece,
} from "./symbols";
export { type ShogiIllegalReason, whyIllegalShogi } from "./explain";
