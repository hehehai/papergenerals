/**
 * Xiangqi (Chinese chess) rules.
 *
 * Coordinates: x = 0..8 (files, left → right from Red's view),
 *              y = 0..9 (ranks, Red's back rank is y = 0).
 */

export type Side = "r" | "b";
export type PieceType = "K" | "A" | "B" | "N" | "R" | "C" | "P";
export type Square = readonly [x: number, y: number];

export interface Piece {
  side: Side;
  type: PieceType;
  /** Stable id (0..31) assigned from the initial position; useful for animation. */
  id: number;
}

export type Board = (Piece | null)[][];

export interface Move {
  from: Square;
  to: Square;
}

export const PIECE_TYPES: readonly PieceType[] = [
  "K",
  "A",
  "B",
  "N",
  "R",
  "C",
  "P",
];

export const PIECE_NAMES: Record<Side, Record<PieceType, string>> = {
  r: { K: "帅", A: "仕", B: "相", N: "马", R: "车", C: "炮", P: "兵" },
  b: { K: "将", A: "士", B: "象", N: "马", R: "车", C: "炮", P: "卒" },
};

export const PIECE_TYPE_LABELS: Record<PieceType, string> = {
  K: "帅/将",
  A: "仕/士",
  B: "相/象",
  N: "马",
  R: "车",
  C: "炮",
  P: "兵/卒",
};

export const other = (side: Side): Side => (side === "r" ? "b" : "r");

const inBoard = (x: number, y: number) => x >= 0 && x <= 8 && y >= 0 && y <= 9;
const inPalace = (side: Side, x: number, y: number) =>
  x >= 3 && x <= 5 && (side === "r" ? y >= 0 && y <= 2 : y >= 7 && y <= 9);
const ownHalf = (side: Side, y: number) => (side === "r" ? y <= 4 : y >= 5);

export const at = (board: Board, [x, y]: Square): Piece | null =>
  board[y]?.[x] ?? null;

export const sameSquare = (a: Square, b: Square) =>
  a[0] === b[0] && a[1] === b[1];

export function emptyBoard(): Board {
  return Array.from({ length: 10 }, () => Array<Piece | null>(9).fill(null));
}

export function initialBoard(): Board {
  const board = emptyBoard();
  let id = 0;
  const put = (x: number, y: number, side: Side, type: PieceType) => {
    board[y]![x] = { side, type, id: id++ };
  };
  const back: PieceType[] = ["R", "N", "B", "A", "K", "A", "B", "N", "R"];
  for (const [side, y0, yC, yP] of [
    ["r", 0, 2, 3],
    ["b", 9, 7, 6],
  ] as const) {
    back.forEach((t, x) => put(x, y0, side, t));
    put(1, yC, side, "C");
    put(7, yC, side, "C");
    for (let x = 0; x <= 8; x += 2) put(x, yP, side, "P");
  }
  return board;
}

export const cloneBoard = (board: Board): Board =>
  board.map((row) => row.slice());

/** Moves that obey piece movement but may leave the own king in check. */
export function pseudoMoves(board: Board, x: number, y: number): Square[] {
  const piece = board[y]?.[x];
  if (!piece) return [];
  const { side, type } = piece;
  const out: Square[] = [];
  const tryAdd = (nx: number, ny: number) => {
    if (!inBoard(nx, ny)) return;
    const target = board[ny]![nx];
    if (!target || target.side !== side) out.push([nx, ny]);
  };
  const forward = side === "r" ? 1 : -1;

  switch (type) {
    case "K":
      for (const [dx, dy] of ORTHO)
        if (inPalace(side, x + dx, y + dy)) tryAdd(x + dx, y + dy);
      break;
    case "A":
      for (const [dx, dy] of DIAG)
        if (inPalace(side, x + dx, y + dy)) tryAdd(x + dx, y + dy);
      break;
    case "B":
      for (const [dx, dy] of DIAG) {
        const nx = x + dx * 2;
        const ny = y + dy * 2;
        if (inBoard(nx, ny) && ownHalf(side, ny) && !board[y + dy]![x + dx])
          tryAdd(nx, ny);
      }
      break;
    case "N":
      for (const [dx, dy] of KNIGHT) {
        const legX = Math.abs(dx) === 2 ? x + dx / 2 : x;
        const legY = Math.abs(dy) === 2 ? y + dy / 2 : y;
        if (inBoard(x + dx, y + dy) && !board[legY]![legX])
          tryAdd(x + dx, y + dy);
      }
      break;
    case "R":
    case "C":
      for (const [dx, dy] of ORTHO) {
        let nx = x + dx;
        let ny = y + dy;
        let screen = false;
        while (inBoard(nx, ny)) {
          const target = board[ny]![nx];
          if (type === "R") {
            if (!target) out.push([nx, ny]);
            else {
              if (target.side !== side) out.push([nx, ny]);
              break;
            }
          } else if (!screen) {
            if (!target) out.push([nx, ny]);
            else screen = true;
          } else if (target) {
            if (target.side !== side) out.push([nx, ny]);
            break;
          }
          nx += dx;
          ny += dy;
        }
      }
      break;
    case "P":
      tryAdd(x, y + forward);
      if (!ownHalf(side, y)) {
        tryAdd(x + 1, y);
        tryAdd(x - 1, y);
      }
      break;
  }
  return out;
}

const ORTHO = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
] as const;
const DIAG = [
  [1, 1],
  [1, -1],
  [-1, 1],
  [-1, -1],
] as const;
const KNIGHT = [
  [1, 2],
  [-1, 2],
  [1, -2],
  [-1, -2],
  [2, 1],
  [2, -1],
  [-2, 1],
  [-2, -1],
] as const;

export function findKing(board: Board, side: Side): Square | null {
  for (let y = 0; y < 10; y++)
    for (let x = 0; x < 9; x++) {
      const p = board[y]![x];
      if (p && p.side === side && p.type === "K") return [x, y];
    }
  return null;
}

export function inCheck(board: Board, side: Side): boolean {
  const king = findKing(board, side);
  if (!king) return true;
  const [kx, ky] = king;
  // Flying general: kings may not face each other on an open file.
  const enemyKing = findKing(board, other(side));
  if (enemyKing && enemyKing[0] === kx) {
    let blocked = false;
    const lo = Math.min(ky, enemyKing[1]);
    const hi = Math.max(ky, enemyKing[1]);
    for (let y = lo + 1; y < hi; y++)
      if (board[y]![kx]) {
        blocked = true;
        break;
      }
    if (!blocked) return true;
  }
  for (let y = 0; y < 10; y++)
    for (let x = 0; x < 9; x++) {
      const p = board[y]![x];
      if (p && p.side !== side && p.type !== "K")
        for (const [mx, my] of pseudoMoves(board, x, y))
          if (mx === kx && my === ky) return true;
    }
  return false;
}

export function applyMove(
  board: Board,
  { from, to }: Move
): { board: Board; captured: Piece | null } {
  const next = cloneBoard(board);
  const captured = next[to[1]]![to[0]] ?? null;
  next[to[1]]![to[0]] = next[from[1]]![from[0]] ?? null;
  next[from[1]]![from[0]] = null;
  return { board: next, captured };
}

export function legalMoves(board: Board, x: number, y: number): Square[] {
  const piece = board[y]?.[x];
  if (!piece) return [];
  return pseudoMoves(board, x, y).filter(
    (to) => !inCheck(applyMove(board, { from: [x, y], to }).board, piece.side)
  );
}

export function allLegalMoves(board: Board, side: Side): Move[] {
  const moves: Move[] = [];
  for (let y = 0; y < 10; y++)
    for (let x = 0; x < 9; x++) {
      const p = board[y]![x];
      if (p && p.side === side)
        for (const to of legalMoves(board, x, y))
          moves.push({ from: [x, y], to });
    }
  return moves;
}

export function hasAnyLegalMove(board: Board, side: Side): boolean {
  for (let y = 0; y < 10; y++)
    for (let x = 0; x < 9; x++) {
      const p = board[y]![x];
      if (p && p.side === side && legalMoves(board, x, y).length) return true;
    }
  return false;
}

export function isLegalMove(board: Board, side: Side, move: Move): boolean {
  const piece = at(board, move.from);
  if (!piece || piece.side !== side) return false;
  return legalMoves(board, move.from[0], move.from[1]).some((to) =>
    sameSquare(to, move.to)
  );
}

// ---------------------------------------------------------------- FEN
// Standard Xiangqi FEN (ranks from Black's back rank to Red's), e.g.
// rnbakabnr/9/1c5c1/p1p1p1p1p/9/9/P1P1P1P1P/1C5C1/9/RNBAKABNR w
const FEN_LETTER: Record<PieceType, string> = {
  K: "k",
  A: "a",
  B: "b",
  N: "n",
  R: "r",
  C: "c",
  P: "p",
};

export function positionKey(board: Board, turn: Side): string {
  const ranks: string[] = [];
  for (let y = 9; y >= 0; y--) {
    let row = "";
    let empty = 0;
    for (let x = 0; x < 9; x++) {
      const p = board[y]![x];
      if (!p) {
        empty++;
        continue;
      }
      if (empty) row += empty;
      empty = 0;
      const ch = FEN_LETTER[p.type];
      row += p.side === "r" ? ch.toUpperCase() : ch;
    }
    if (empty) row += empty;
    ranks.push(row);
  }
  return `${ranks.join("/")} ${turn === "r" ? "w" : "b"}`;
}

// ---------------------------------------------------------------- notation
const CN_NUM = ["一", "二", "三", "四", "五", "六", "七", "八", "九"];

/**
 * Rows (y) of the pieces of the same side and type as the one on `from`
 * standing on its file, frontmost first (from that side's point of view).
 */
function tandemRows(board: Board, from: Square, piece: Piece): number[] {
  const rows: number[] = [];
  for (let y = 0; y < 10; y++) {
    const q = board[y]![from[0]];
    if (q && q.side === piece.side && q.type === piece.type) rows.push(y);
  }
  return piece.side === "r"
    ? rows.sort((a, b) => b - a)
    : rows.sort((a, b) => a - b);
}

/** Pieces that move along a line: their vertical moves count steps, not files. */
const STRAIGHT: ReadonlySet<PieceType> = new Set(["K", "R", "C", "P"]);

/**
 * Chinese move notation, e.g. 炮二平五 / 马8进7 / 前车进一. Red writes
 * numbers in Chinese, Black in digits; files count from each player's right.
 * Two alike pieces on a file are 前 / 后; three soldiers 前 / 中 / 后, four
 * or five 前 / 二 / 三 / 四 / 五.
 */
export function notation(board: Board, { from, to }: Move): string {
  const piece = at(board, from);
  if (!piece) return "?";
  const red = piece.side === "r";
  const fileNo = (x: number) => (red ? 9 - x : x + 1);
  const num = (n: number) => (red ? CN_NUM[n - 1]! : String(n));
  const name = PIECE_NAMES[piece.side][piece.type];
  const rows = tandemRows(board, from, piece);
  const index = rows.indexOf(from[1]);
  let head = name + num(fileNo(from[0]));
  if (rows.length === 2) head = (index === 0 ? "前" : "后") + name;
  else if (rows.length === 3) head = ["前", "中", "后"][index]! + name;
  else if (rows.length > 3) head = (index === 0 ? "前" : CN_NUM[index]!) + name;
  const dy = (to[1] - from[1]) * (red ? 1 : -1);
  if (dy === 0) return `${head}平${num(fileNo(to[0]))}`;
  const action = dy > 0 ? "进" : "退";
  return (
    head +
    action +
    (STRAIGHT.has(piece.type) ? num(Math.abs(dy)) : num(fileNo(to[0])))
  );
}

/** WXF piece letters: King, Advisor, Elephant, Horse, Rook (chariot), Cannon, Pawn. */
export const WXF_LETTERS: Record<PieceType, string> = {
  K: "K",
  A: "A",
  B: "E",
  N: "H",
  R: "R",
  C: "C",
  P: "P",
};

/**
 * WXF (World Xiangqi Federation) notation, used on English pages:
 * [piece][file][+ forward | - backward | . sideways][file or steps],
 * e.g. C2.5 (炮二平五), H8+7 (马8进7), R9+1 (车九进一).
 * Files count 1–9 from each player's right, like the Chinese notation.
 * Two alike pieces on one file: + (front) / - (rear) instead of the file
 * (R+.5 = 前车平五, H-+7 = 后马进七). Three to five soldiers on one file are
 * numbered from the front and the number replaces the letter (25.4 = 中兵五平四).
 */
export function wxfNotation(board: Board, { from, to }: Move): string {
  const piece = at(board, from);
  if (!piece) return "?";
  const red = piece.side === "r";
  const fileNo = (x: number) => (red ? 9 - x : x + 1);
  const letter = WXF_LETTERS[piece.type];
  const rows = tandemRows(board, from, piece);
  const index = rows.indexOf(from[1]);
  let head = `${letter}${fileNo(from[0])}`;
  if (rows.length === 2) head = letter + (index === 0 ? "+" : "-");
  else if (rows.length > 2) head = `${index + 1}${fileNo(from[0])}`;
  const dy = (to[1] - from[1]) * (red ? 1 : -1);
  if (dy === 0) return `${head}.${fileNo(to[0])}`;
  const op = dy > 0 ? "+" : "-";
  return head + op + (STRAIGHT.has(piece.type) ? Math.abs(dy) : fileNo(to[0]));
}
