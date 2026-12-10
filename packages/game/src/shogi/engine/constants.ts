/**
 * Compact integer constants, bit-packed move encoding (16-bit), and Zobrist
 * hash tables for the built-in Shogi engine (Apache-2.0, original).
 */
import type { ShogiHandPieceType, ShogiPieceType } from "../../board";

export const SENTE = 0;
export const GOTE = 1;

export const EMPTY = 0;

// Piece types (bits 0..3):
// Base pieces 1..7 are hand pieces; `type | 8` promotes P, L, N, S, B, R;
// `type & 7` unpromotes any non-king piece back to its hand piece type!
export const PAWN = 1;
export const LANCE = 2;
export const KNIGHT = 3;
export const SILVER = 4;
export const GOLD = 5;
export const BISHOP = 6;
export const ROOK = 7;
export const KING = 8;

export const PRO_PAWN = 9;
export const PRO_LANCE = 10;
export const PRO_KNIGHT = 11;
export const PRO_SILVER = 12;
export const HORSE = 14; // +B = BISHOP | 8
export const DRAGON = 15; // +R = ROOK | 8

export const GOTE_BIT = 16;

export const makePiece = (side: number, type: number) => (side << 4) | type;
export const pieceSide = (pc: number) => pc >> 4;
export const pieceType = (pc: number) => pc & 15;
export const unpromoteType = (type: number) => type & 7;
export const canPromoteType = (type: number) =>
  type >= 1 && type <= 7 && type !== GOLD;

// 16-bit move encoding:
// - Board move: from (0..80) | (to << 7) | (promote ? PROMO_FLAG : 0)
// - Drop move:  handType (1..7) | (to << 7) | DROP_FLAG
export const DROP_FLAG = 1 << 14;
export const PROMO_FLAG = 1 << 15;

export const encodeBoardMove = (
  from: number,
  to: number,
  promote: boolean
): number => from | (to << 7) | (promote ? PROMO_FLAG : 0);

export const encodeDropMove = (handType: number, to: number): number =>
  handType | (to << 7) | DROP_FLAG;

export const isDropCode = (move: number): boolean => (move & DROP_FLAG) !== 0;
export const isPromoCode = (move: number): boolean => (move & PROMO_FLAG) !== 0;
export const moveFrom = (move: number): number => move & 0x7f;
export const moveTo = (move: number): number => (move >> 7) & 0x7f;
export const moveDropType = (move: number): number => move & 0x7f;

export const HAND_TYPES_ORDER = [
  ROOK,
  BISHOP,
  GOLD,
  SILVER,
  KNIGHT,
  LANCE,
  PAWN,
] as const;

export const TYPE_TO_STR: Record<number, ShogiPieceType> = {
  [PAWN]: "P",
  [LANCE]: "L",
  [KNIGHT]: "N",
  [SILVER]: "S",
  [GOLD]: "G",
  [BISHOP]: "B",
  [ROOK]: "R",
  [KING]: "K",
  [PRO_PAWN]: "+P",
  [PRO_LANCE]: "+L",
  [PRO_KNIGHT]: "+N",
  [PRO_SILVER]: "+S",
  [HORSE]: "+B",
  [DRAGON]: "+R",
};

export const STR_TO_TYPE: Record<ShogiPieceType, number> = {
  P: PAWN,
  L: LANCE,
  N: KNIGHT,
  S: SILVER,
  G: GOLD,
  B: BISHOP,
  R: ROOK,
  K: KING,
  "+P": PRO_PAWN,
  "+L": PRO_LANCE,
  "+N": PRO_KNIGHT,
  "+S": PRO_SILVER,
  "+B": HORSE,
  "+R": DRAGON,
};

export const HAND_TYPE_TO_STR: Record<number, ShogiHandPieceType> = {
  [PAWN]: "P",
  [LANCE]: "L",
  [KNIGHT]: "N",
  [SILVER]: "S",
  [GOLD]: "G",
  [BISHOP]: "B",
  [ROOK]: "R",
};

export const STR_TO_HAND_TYPE: Record<ShogiHandPieceType, number> = {
  P: PAWN,
  L: LANCE,
  N: KNIGHT,
  S: SILVER,
  G: GOLD,
  B: BISHOP,
  R: ROOK,
};

// ------------------------------------------------------------ Zobrist keys
// Deterministic 64-bit (lo/hi Int32) Zobrist tables for board + hands + turn.
let rngState = 0x9e3779b9;
function nextZobrist(): number {
  let x = rngState | 0;
  x ^= x << 13;
  x ^= x >>> 17;
  x ^= x << 5;
  rngState = x;
  return x | 0;
}

export const ZOBRIST_PC_LO = new Int32Array(32 * 81);
export const ZOBRIST_PC_HI = new Int32Array(32 * 81);
for (let i = 0; i < 32 * 81; i++) {
  ZOBRIST_PC_LO[i] = nextZobrist();
  ZOBRIST_PC_HI[i] = nextZobrist();
}

// Hand counts: side (0..1) * 8 * 19 + handType (1..7) * 19 + count (0..18)
export const ZOBRIST_HAND_LO = new Int32Array(2 * 8 * 19);
export const ZOBRIST_HAND_HI = new Int32Array(2 * 8 * 19);
for (let i = 0; i < 2 * 8 * 19; i++) {
  ZOBRIST_HAND_LO[i] = nextZobrist();
  ZOBRIST_HAND_HI[i] = nextZobrist();
}

export const ZOBRIST_SIDE_LO = nextZobrist();
export const ZOBRIST_SIDE_HI = nextZobrist();

export const handZobristIdx = (side: number, type: number, count: number) =>
  (side * 8 + type) * 19 + Math.min(count, 18);
