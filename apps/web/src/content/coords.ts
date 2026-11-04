/**
 * Writing squares and moves in content data: xiangqi in ICCS (`e0` is the
 * red general's start point, files a–i from Red's left, ranks 0–9 from
 * Red's back rank; `h2e2` = 炮二平五), chess in algebraic (`e4`, `e2e4`,
 * `b7b8q`). Board squares are `[x, y]` with Red / White at y = 0.
 */
import type { Move, PromotionPieceType, Square } from "@papergenerals/game";

const XQ_FILES = "abcdefghi";
const CHESS_FILES = "abcdefgh";

/** Xiangqi point (`e0` → [4, 0]). */
export function pt(name: string): Square {
  const x = XQ_FILES.indexOf(name[0]!);
  const y = Number(name.slice(1));
  if (x < 0 || name.length !== 2 || !(y >= 0 && y <= 9))
    throw new Error(`Bad point: ${name}`);
  return [x, y];
}

/** Xiangqi points from a list (`"d9 e8"`). */
export const pts = (names: string) =>
  names.split(/\s+/).filter(Boolean).map(pt);

/** Xiangqi move in ICCS (`h2e2`). */
export const xmv = (iccs: string): Move => ({
  from: pt(iccs.slice(0, 2)),
  to: pt(iccs.slice(2, 4)),
});

/** Chess square (`e4` → [4, 3]). */
export function sq(name: string): Square {
  const x = CHESS_FILES.indexOf(name[0]!);
  const y = Number(name.slice(1)) - 1;
  if (x < 0 || name.length !== 2 || !(y >= 0 && y <= 7))
    throw new Error(`Bad square: ${name}`);
  return [x, y];
}

/** Chess squares from a list (`"d5 e5"`). */
export const sqs = (names: string) =>
  names.split(/\s+/).filter(Boolean).map(sq);

/** Chess move in UCI (`e2e4`, `b7b8q`). */
export function cmv(uci: string): Move {
  const m: Move = { from: sq(uci.slice(0, 2)), to: sq(uci.slice(2, 4)) };
  if (uci[4]) m.promotion = uci[4].toUpperCase() as PromotionPieceType;
  return m;
}

/** Rows of a FEN placement from a grid of letters (`""` = empty). */
function placement(grid: string[][]): string {
  const rows: string[] = [];
  for (let y = grid.length - 1; y >= 0; y--) {
    let row = "";
    let empty = 0;
    for (const c of grid[y]!) {
      if (!c) {
        empty++;
        continue;
      }
      if (empty) row += empty;
      empty = 0;
      row += c;
    }
    if (empty) row += empty;
    rows.push(row);
  }
  return rows.join("/");
}

/**
 * A xiangqi FEN from piece lists: `xpos("w", "Ke0 Ra0", "ke9")` — a letter
 * (K A B N R C P; red upper case, black lower case) and an ICCS point.
 */
export function xpos(turn: "w" | "b", ...lists: string[]): string {
  const grid = Array.from({ length: 10 }, () => Array<string>(9).fill(""));
  for (const item of lists.join(" ").split(/\s+/).filter(Boolean)) {
    const [x, y] = pt(item.slice(1));
    if (grid[y]![x]) throw new Error(`Two pieces on ${item.slice(1)}`);
    grid[y]![x] = item[0]!;
  }
  return `${placement(grid)} ${turn}`;
}

/**
 * A chess FEN from piece lists: `cpos("w", "Ke1 Rh1", "ke8", "K")` —
 * White's pieces, Black's, then castling rights and the en passant square.
 */
export function cpos(
  turn: "w" | "b",
  white: string,
  black: string,
  castling = "-",
  ep = "-"
): string {
  const grid = Array.from({ length: 8 }, () => Array<string>(8).fill(""));
  const put = (list: string, upper: boolean) => {
    for (const item of list.split(/\s+/).filter(Boolean)) {
      const [x, y] = sq(item.slice(1));
      if (grid[y]![x]) throw new Error(`Two pieces on ${item.slice(1)}`);
      const letter = item[0]!;
      grid[y]![x] = upper ? letter.toUpperCase() : letter.toLowerCase();
    }
  };
  put(white, true);
  put(black, false);
  return `${placement(grid)} ${turn} ${castling} ${ep} 0 1`;
}
