/**
 * Board types shared by every variant (中国象棋 xiangqi, 国际象棋 chess).
 *
 * Coordinates: `board[y][x]`, x = file (0 = left from the first player's
 * view), y = rank (0 = the first player's back rank). Sizes depend on the
 * variant (xiangqi 9 × 10 intersections, chess 8 × 8 squares): see
 * `variantInfo(variant)` in variant.ts.
 */

/**
 * The two seats. `"r"` is the side that moves first — 红方 in xiangqi,
 * White in chess — and `"b"` the second (黑方 / Black). Rooms, clocks,
 * designs and stored games all key on these two letters, so they stay the
 * same for every variant; pages name them per variant (game-words).
 */
export type Side = "r" | "b";

/** Xiangqi pieces: 帅 仕 相 马 车 炮 兵 (General, Advisor, Elephant, Horse, Chariot, Cannon, Soldier). */
export type XiangqiPieceType = "K" | "A" | "B" | "N" | "R" | "C" | "P";
/** Chess pieces: King, Queen, Rook, Bishop, Knight, Pawn. */
export type ChessPieceType = "K" | "Q" | "R" | "B" | "N" | "P";

/**
 * Every piece letter of every variant. The letters are also the keys of a
 * piece set (`PieceSetDesigns.pieces`): one set serves both games, and the
 * pieces they share use the same key — K 帅 ↔ king, R 车 ↔ rook, N 马 ↔
 * knight, B 相 ↔ bishop, P 兵 ↔ pawn. A 仕 and C 炮 are xiangqi only, Q (the
 * queen) chess only.
 */
export type PieceType = XiangqiPieceType | ChessPieceType;

/** What a chess pawn may promote to (the `promotion` of a move). */
export type PromotionPieceType = "Q" | "R" | "B" | "N";
export const PROMOTION_PIECE_TYPES: readonly PromotionPieceType[] = [
  "Q",
  "R",
  "B",
  "N",
];

export type Square = readonly [x: number, y: number];

export interface Piece {
  side: Side;
  type: PieceType;
  /** Stable id assigned from the initial position; useful for animation. */
  id: number;
}

export type Board = (Piece | null)[][];

export interface Move {
  from: Square;
  to: Square;
  /** Chess: the piece a pawn promotes to. Never set in xiangqi. */
  promotion?: PromotionPieceType;
}

export const other = (side: Side): Side => (side === "r" ? "b" : "r");

export const at = (board: Board, [x, y]: Square): Piece | null =>
  board[y]?.[x] ?? null;

export const sameSquare = (a: Square, b: Square) =>
  a[0] === b[0] && a[1] === b[1];

/** The same move: squares and promotion. */
export const sameMove = (a: Move, b: Move) =>
  sameSquare(a.from, b.from) &&
  sameSquare(a.to, b.to) &&
  a.promotion === b.promotion;

export const cloneBoard = (board: Board): Board =>
  board.map((row) => row.slice());

/** An empty `files` × `ranks` board. */
export const emptyBoardOf = (files: number, ranks: number): Board =>
  Array.from({ length: ranks }, () => Array<Piece | null>(files).fill(null));

/** Every piece on the board with its square (rank by rank, file by file). */
export function piecesOn(board: Board): { piece: Piece; square: Square }[] {
  const out: { piece: Piece; square: Square }[] = [];
  board.forEach((row, y) =>
    row.forEach((piece, x) => {
      if (piece) out.push({ piece, square: [x, y] });
    })
  );
  return out;
}
