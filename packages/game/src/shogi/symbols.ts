/**
 * Shogi piece labels and promotion helpers. Pure data with no rule imports,
 * so lightweight callers (move-text, HUDs) can import it freely.
 */
import {
  SHOGI_HAND_PIECE_TYPES,
  type ShogiBasePieceType,
  type ShogiHandPieceType,
  type ShogiPieceType,
  type ShogiPromotedPieceType,
  type Side,
} from "../board";

/** Classic kanji label for each Shogi piece by side (先手玉 / 后手王). */
export const SHOGI_PIECE_NAMES: Record<Side, Record<ShogiPieceType, string>> = {
  r: {
    K: "玉",
    R: "飛",
    B: "角",
    G: "金",
    S: "銀",
    N: "桂",
    L: "香",
    P: "歩",
    "+R": "龍",
    "+B": "馬",
    "+S": "全",
    "+N": "圭",
    "+L": "杏",
    "+P": "と",
  },
  b: {
    K: "王",
    R: "飛",
    B: "角",
    G: "金",
    S: "銀",
    N: "桂",
    L: "香",
    P: "歩",
    "+R": "龍",
    "+B": "馬",
    "+S": "全",
    "+N": "圭",
    "+L": "杏",
    "+P": "と",
  },
};

const PROMOTABLE = new Set<string>(["R", "B", "S", "N", "L", "P"]);
const HAND_SET = new Set<string>(SHOGI_HAND_PIECE_TYPES);

export const isPromotedShogiPiece = (
  type: string
): type is ShogiPromotedPieceType => type.startsWith("+");

export const canPromoteShogiPiece = (type: string): boolean =>
  PROMOTABLE.has(type);

export const isShogiHandPiece = (type: string): type is ShogiHandPieceType =>
  HAND_SET.has(type);

export function promoteShogiPiece(type: ShogiPieceType): ShogiPieceType {
  if (!canPromoteShogiPiece(type)) return type;
  return `+${type}` as ShogiPromotedPieceType;
}

export function unpromoteShogiPiece(type: ShogiPieceType): ShogiBasePieceType {
  return (type.startsWith("+") ? type.slice(1) : type) as ShogiBasePieceType;
}
