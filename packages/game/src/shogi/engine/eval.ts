/**
 * Shogi static evaluation (Apache-2.0, original for Paper Generals):
 * - Material values for all 14 board piece types
 * - Hand piece values (~10% higher than board values due to drop flexibility)
 * - 9×9 Piece-Square Tables (Sente perspective, mirrored for Gote)
 * - Basic king safety (friendly golds/silvers defending the king castle)
 */
import type { ShogiEnginePosition } from "./board";
import {
  BISHOP,
  DRAGON,
  EMPTY,
  GOLD,
  HORSE,
  KING,
  KNIGHT,
  LANCE,
  PAWN,
  pieceSide,
  pieceType,
  PRO_KNIGHT,
  PRO_LANCE,
  PRO_PAWN,
  PRO_SILVER,
  ROOK,
  SENTE,
  SILVER,
} from "./constants";

/** Material values on the board (centipawns), indexed by pieceType (0..15). */
export const BOARD_VALUE = new Int16Array(16);
BOARD_VALUE[PAWN] = 100;
BOARD_VALUE[LANCE] = 320;
BOARD_VALUE[KNIGHT] = 360;
BOARD_VALUE[SILVER] = 520;
BOARD_VALUE[GOLD] = 580;
BOARD_VALUE[BISHOP] = 820;
BOARD_VALUE[ROOK] = 950;
BOARD_VALUE[KING] = 15000;
BOARD_VALUE[PRO_PAWN] = 560;
BOARD_VALUE[PRO_LANCE] = 530;
BOARD_VALUE[PRO_KNIGHT] = 540;
BOARD_VALUE[PRO_SILVER] = 560;
BOARD_VALUE[HORSE] = 1080;
BOARD_VALUE[DRAGON] = 1220;

/** Material values in hand (slightly higher than on-board due to drop threat). */
export const HAND_VALUE = new Int16Array(8);
HAND_VALUE[PAWN] = 115;
HAND_VALUE[LANCE] = 355;
HAND_VALUE[KNIGHT] = 400;
HAND_VALUE[SILVER] = 575;
HAND_VALUE[GOLD] = 635;
HAND_VALUE[BISHOP] = 890;
HAND_VALUE[ROOK] = 1040;

// 9×9 PSTs from Sente's perspective: index = y * 9 + x,
// where y = 0 is Sente's back rank (rank i) and y = 8 is enemy back rank (rank a).
// prettier-ignore
const PST_PAWN = [
   0,  0,  0,  0,  0,  0,  0,  0,  0, // y=0
   0,  0,  0,  0,  0,  0,  0,  0,  0, // y=1
   0,  2,  4,  6,  8,  6,  4,  2,  0, // y=2 (start)
   2,  6, 10, 12, 14, 12, 10,  6,  2, // y=3
   4, 10, 14, 18, 20, 18, 14, 10,  4, // y=4
   8, 16, 22, 26, 28, 26, 22, 16,  8, // y=5 (about to promote)
  14, 24, 30, 34, 36, 34, 30, 24, 14, // y=6
  20, 30, 36, 40, 42, 40, 36, 30, 20, // y=7
   0,  0,  0,  0,  0,  0,  0,  0,  0, // y=8
];

// prettier-ignore
const PST_LANCE = [
  -4,  0,  0,  0,  0,  0,  0,  0, -4,
   0,  4,  4,  4,  4,  4,  4,  4,  0,
   2,  6,  8,  8,  8,  8,  8,  6,  2,
   4,  8, 10, 12, 12, 12, 10,  8,  4,
   6, 10, 12, 14, 14, 14, 12, 10,  6,
   8, 12, 14, 16, 16, 16, 14, 12,  8,
  10, 14, 16, 18, 18, 18, 16, 14, 10,
   6, 10, 12, 14, 14, 14, 12, 10,  6,
   0,  0,  0,  0,  0,  0,  0,  0,  0,
];

// prettier-ignore
const PST_KNIGHT = [
 -12, -8, -4, -4, -4, -4, -4, -8,-12,
  -8, -2,  2,  2,  2,  2,  2, -2, -8,
  -4,  4, 10, 12, 12, 12, 10,  4, -4,
  -2,  6, 14, 16, 16, 16, 14,  6, -2,
   0,  8, 16, 20, 20, 20, 16,  8,  0,
   2, 10, 18, 22, 22, 22, 18, 10,  2,
   0,  6, 12, 14, 14, 14, 12,  6,  0,
   0,  0,  0,  0,  0,  0,  0,  0,  0,
   0,  0,  0,  0,  0,  0,  0,  0,  0,
];

// prettier-ignore
const PST_SILVER = [
  -8, -4,  0,  2,  2,  2,  0, -4, -8,
  -4,  4,  8, 10, 10, 10,  8,  4, -4,
  -2,  6, 14, 16, 16, 16, 14,  6, -2,
   0,  8, 16, 20, 20, 20, 16,  8,  0,
   2, 10, 18, 22, 24, 22, 18, 10,  2,
   4, 12, 20, 24, 26, 24, 20, 12,  4,
   4, 12, 20, 24, 26, 24, 20, 12,  4,
   0,  8, 14, 16, 18, 16, 14,  8,  0,
  -4,  0,  4,  6,  8,  6,  4,  0, -4,
];

// prettier-ignore
const PST_GOLD = [
  -6,  0,  4,  8,  6,  8,  4,  0, -6,
  -2,  6, 12, 14, 14, 14, 12,  6, -2,
  -2,  6, 12, 16, 16, 16, 12,  6, -2,
   0,  6, 12, 16, 18, 16, 12,  6,  0,
   0,  8, 14, 18, 20, 18, 14,  8,  0,
   2, 10, 16, 22, 24, 22, 16, 10,  2,
   4, 12, 20, 26, 28, 26, 20, 12,  4,
   4, 12, 20, 26, 28, 26, 20, 12,  4,
   0,  6, 12, 16, 18, 16, 12,  6,  0,
];

// prettier-ignore
const PST_BISHOP = [
  -8, -4, -2,  0,  0,  0, -2, -4, -8,
  -4,  4,  6,  8,  8,  8,  6,  4, -4,
  -2,  6, 12, 14, 14, 14, 12,  6, -2,
   0,  8, 14, 18, 20, 18, 14,  8,  0,
   0,  8, 16, 20, 22, 20, 16,  8,  0,
   2, 10, 16, 20, 22, 20, 16, 10,  2,
   4, 12, 18, 22, 24, 22, 18, 12,  4,
   4, 12, 18, 20, 22, 20, 18, 12,  4,
   0,  6, 10, 12, 14, 12, 10,  6,  0,
];

// prettier-ignore
const PST_ROOK = [
  -4,  0,  4,  6,  8,  6,  4,  0, -4,
   0,  6, 10, 12, 14, 12, 10,  6,  0,
   0,  6, 10, 12, 14, 12, 10,  6,  0,
   2,  8, 12, 14, 16, 14, 12,  8,  2,
   4, 10, 14, 16, 18, 16, 14, 10,  4,
   6, 12, 16, 20, 22, 20, 16, 12,  6,
  12, 18, 24, 28, 30, 28, 24, 18, 12,
  14, 20, 26, 30, 32, 30, 26, 20, 14,
  10, 16, 22, 26, 28, 26, 22, 16, 10,
];

// King prefers castled corners on ranks 0–1 (e.g. Mino / Yagura)
// prettier-ignore
const PST_KING = [
  14, 22, 18,  8,  0,  8, 18, 22, 14,
  10, 18, 16,  6, -4,  6, 16, 18, 10,
   2,  8,  6, -4,-10, -4,  6,  8,  2,
  -8, -6, -8,-14,-18,-14, -8, -6, -8,
 -16,-14,-16,-20,-24,-20,-16,-14,-16,
 -20,-20,-22,-26,-28,-26,-22,-20,-20,
 -24,-24,-26,-30,-32,-30,-26,-24,-24,
 -28,-28,-30,-34,-36,-34,-30,-28,-28,
 -30,-30,-32,-36,-38,-36,-32,-30,-30,
];

const PST_BY_TYPE: (readonly number[] | null)[] = Array.from(
  { length: 16 },
  () => null
);
PST_BY_TYPE[PAWN] = PST_PAWN;
PST_BY_TYPE[LANCE] = PST_LANCE;
PST_BY_TYPE[KNIGHT] = PST_KNIGHT;
PST_BY_TYPE[SILVER] = PST_SILVER;
PST_BY_TYPE[GOLD] = PST_GOLD;
PST_BY_TYPE[BISHOP] = PST_BISHOP;
PST_BY_TYPE[ROOK] = PST_ROOK;
PST_BY_TYPE[KING] = PST_KING;
PST_BY_TYPE[PRO_PAWN] = PST_GOLD;
PST_BY_TYPE[PRO_LANCE] = PST_GOLD;
PST_BY_TYPE[PRO_KNIGHT] = PST_GOLD;
PST_BY_TYPE[PRO_SILVER] = PST_GOLD;
PST_BY_TYPE[HORSE] = PST_BISHOP;
PST_BY_TYPE[DRAGON] = PST_ROOK;

const ADJ_DX = [-1, 0, 1, -1, 1, -1, 0, 1];
const ADJ_DY = [-1, -1, -1, 0, 0, 1, 1, 1];

/**
 * Evaluate `pos` in centipawns from the side-to-move's perspective.
 */
export function evaluateShogiPosition(pos: ShogiEnginePosition): number {
  let score = 0; // positive = good for Sente
  const board = pos.board;

  // 1. Board material + PST
  for (let sq = 0; sq < 81; sq++) {
    const pc = board[sq]!;
    if (pc === EMPTY) continue;
    const s = pieceSide(pc);
    const t = pieceType(pc);
    const pst = PST_BY_TYPE[t]!;
    const pstSq = s === SENTE ? sq : 80 - sq;
    const val = BOARD_VALUE[t]! + pst[pstSq]!;
    score += s === SENTE ? val : -val;
  }

  // 2. Hand material
  const hands = pos.hands;
  for (let t = 1; t <= 7; t++) {
    const diff = hands[t]! - hands[8 + t]!;
    if (diff !== 0) score += diff * HAND_VALUE[t]!;
  }

  // 3. King safety: bonus for adjacent friendly Golds/Silvers
  for (let s = 0; s < 2; s++) {
    const ksq = pos.kingSq[s]!;
    if (ksq < 0) continue;
    const kx = ksq % 9;
    const ky = (ksq / 9) | 0;
    let shield = 0;
    for (let d = 0; d < 8; d++) {
      const nx = kx + ADJ_DX[d]!;
      const ny = ky + ADJ_DY[d]!;
      if (nx < 0 || nx > 8 || ny < 0 || ny > 8) continue;
      const pc = board[ny * 9 + nx]!;
      if (pc !== EMPTY && pieceSide(pc) === s) {
        const t = pieceType(pc);
        if (t === GOLD) shield += 18;
        else if (t === SILVER) shield += 14;
        else if (t === PAWN) shield += 6;
      }
    }
    score += s === SENTE ? shield : -shield;
  }

  // Small tempo bonus for the side to move
  return (pos.side === SENTE ? score : -score) + 10;
}
