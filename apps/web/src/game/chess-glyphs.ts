/**
 * Hand-drawn chess piece silhouettes for the classic discs (国际象棋经典棋子)
 * and the little tokens of the HUD (吃子, promotion picker). One shape per
 * piece in a unit box (x right, y down), drawn on canvases by
 * `Art.chessGlyph` (wobbly pencil outline + hatched fill) and as SVG by
 * `chessGlyphSvgPaths` — the same picture in both places.
 *
 * White (`"r"`) pieces are hollow (paper inside, like ♔), Black (`"b"`)
 * pieces solid (like ♚); the ink colour is the side's (vermilion / blue),
 * as on the xiangqi discs.
 */
import type { ChessPieceType, Side } from "@papergenerals/game";

type Pt = readonly [number, number];

export type GlyphPart =
  /** A closed outline, filled. */
  | { kind: "poly"; pts: readonly Pt[] }
  /** A filled round part (heads, crown balls). */
  | { kind: "circle"; c: Pt; r: number }
  /** An inner line drawn on top (in paper colour on solid pieces). */
  | { kind: "line"; pts: readonly Pt[] }
  /** An inner dot (the knight's eye). */
  | { kind: "dot"; c: Pt; r: number };

const BASE: GlyphPart = {
  kind: "poly",
  pts: [
    [0.22, 0.8],
    [0.78, 0.8],
    [0.81, 0.9],
    [0.19, 0.9],
  ],
};
const COLLAR: GlyphPart = {
  kind: "poly",
  pts: [
    [0.3, 0.73],
    [0.7, 0.73],
    [0.73, 0.8],
    [0.27, 0.8],
  ],
};

export const CHESS_GLYPHS: Record<ChessPieceType, readonly GlyphPart[]> = {
  P: [
    {
      kind: "poly",
      pts: [
        [0.42, 0.38],
        [0.58, 0.38],
        [0.63, 0.44],
        [0.56, 0.47],
        [0.59, 0.61],
        [0.67, 0.73],
        [0.72, 0.8],
        [0.28, 0.8],
        [0.33, 0.73],
        [0.41, 0.61],
        [0.44, 0.47],
        [0.37, 0.44],
      ],
    },
    { kind: "circle", c: [0.5, 0.27], r: 0.12 },
    BASE,
  ],
  R: [
    {
      kind: "poly",
      pts: [
        [0.26, 0.14],
        [0.36, 0.14],
        [0.36, 0.22],
        [0.45, 0.22],
        [0.45, 0.14],
        [0.55, 0.14],
        [0.55, 0.22],
        [0.64, 0.22],
        [0.64, 0.14],
        [0.74, 0.14],
        [0.74, 0.32],
        [0.66, 0.38],
        [0.66, 0.7],
        [0.74, 0.76],
        [0.74, 0.8],
        [0.26, 0.8],
        [0.26, 0.76],
        [0.34, 0.7],
        [0.34, 0.38],
        [0.26, 0.32],
      ],
    },
    BASE,
    {
      kind: "line",
      pts: [
        [0.35, 0.39],
        [0.65, 0.39],
      ],
    },
    {
      kind: "line",
      pts: [
        [0.35, 0.69],
        [0.65, 0.69],
      ],
    },
  ],
  B: [
    { kind: "circle", c: [0.5, 0.12], r: 0.055 },
    {
      kind: "poly",
      pts: [
        [0.5, 0.18],
        [0.59, 0.25],
        [0.65, 0.35],
        [0.65, 0.45],
        [0.59, 0.54],
        [0.41, 0.54],
        [0.35, 0.45],
        [0.35, 0.35],
        [0.41, 0.25],
      ],
    },
    {
      kind: "poly",
      pts: [
        [0.37, 0.56],
        [0.63, 0.56],
        [0.63, 0.63],
        [0.37, 0.63],
      ],
    },
    {
      kind: "poly",
      pts: [
        [0.43, 0.63],
        [0.57, 0.63],
        [0.62, 0.74],
        [0.71, 0.8],
        [0.29, 0.8],
        [0.38, 0.74],
      ],
    },
    BASE,
    {
      kind: "line",
      pts: [
        [0.56, 0.3],
        [0.47, 0.43],
      ],
    },
  ],
  N: [
    {
      kind: "poly",
      pts: [
        [0.3, 0.8],
        [0.32, 0.7],
        [0.41, 0.59],
        [0.45, 0.51],
        [0.37, 0.54],
        [0.28, 0.58],
        [0.21, 0.56],
        [0.18, 0.5],
        [0.21, 0.43],
        [0.31, 0.32],
        [0.39, 0.24],
        [0.41, 0.13],
        [0.48, 0.19],
        [0.55, 0.14],
        [0.57, 0.22],
        [0.67, 0.3],
        [0.73, 0.44],
        [0.74, 0.6],
        [0.71, 0.8],
      ],
    },
    BASE,
    { kind: "dot", c: [0.41, 0.33], r: 0.03 },
    {
      kind: "line",
      pts: [
        [0.58, 0.25],
        [0.66, 0.37],
        [0.68, 0.52],
      ],
    },
  ],
  Q: [
    {
      kind: "poly",
      pts: [
        [0.3, 0.73],
        [0.22, 0.3],
        [0.36, 0.52],
        [0.37, 0.22],
        [0.46, 0.48],
        [0.5, 0.17],
        [0.54, 0.48],
        [0.63, 0.22],
        [0.64, 0.52],
        [0.78, 0.3],
        [0.7, 0.73],
      ],
    },
    { kind: "circle", c: [0.21, 0.26], r: 0.05 },
    { kind: "circle", c: [0.365, 0.18], r: 0.05 },
    { kind: "circle", c: [0.5, 0.13], r: 0.05 },
    { kind: "circle", c: [0.635, 0.18], r: 0.05 },
    { kind: "circle", c: [0.79, 0.26], r: 0.05 },
    COLLAR,
    BASE,
  ],
  K: [
    {
      kind: "poly",
      pts: [
        [0.46, 0.05],
        [0.54, 0.05],
        [0.54, 0.11],
        [0.6, 0.11],
        [0.6, 0.18],
        [0.54, 0.18],
        [0.54, 0.26],
        [0.46, 0.26],
        [0.46, 0.18],
        [0.4, 0.18],
        [0.4, 0.11],
        [0.46, 0.11],
      ],
    },
    {
      kind: "poly",
      pts: [
        [0.5, 0.28],
        [0.57, 0.34],
        [0.67, 0.3],
        [0.77, 0.36],
        [0.79, 0.48],
        [0.71, 0.63],
        [0.7, 0.73],
        [0.3, 0.73],
        [0.29, 0.63],
        [0.21, 0.48],
        [0.23, 0.36],
        [0.33, 0.3],
        [0.43, 0.34],
      ],
    },
    COLLAR,
    BASE,
    {
      kind: "line",
      pts: [
        [0.5, 0.36],
        [0.5, 0.62],
      ],
    },
  ],
};

/** Is this side's classic piece hollow (White) or solid (Black)? */
export const glyphHollow = (side: Side) => side === "r";

const f = (n: number) => +(n * 100).toFixed(1);

/** SVG paths (viewBox 0 0 100 100) of a glyph: filled shapes and inner lines. */
export function chessGlyphSvgPaths(type: ChessPieceType): {
  fill: string;
  lines: string;
  dots: string;
} {
  let fill = "";
  let lines = "";
  let dots = "";
  const circle = ([x, y]: Pt, r: number) =>
    `M${f(x - r)} ${f(y)}a${f(r)} ${f(r)} 0 1 0 ${f(2 * r)} 0a${f(r)} ${f(r)} 0 1 0 ${f(-2 * r)} 0Z`;
  for (const part of CHESS_GLYPHS[type]) {
    if (part.kind === "poly")
      fill += `M${part.pts.map(([x, y]) => `${f(x)} ${f(y)}`).join("L")}Z`;
    else if (part.kind === "circle") fill += circle(part.c, part.r);
    else if (part.kind === "line")
      lines += `M${part.pts.map(([x, y]) => `${f(x)} ${f(y)}`).join("L")}`;
    else dots += circle(part.c, part.r);
  }
  return { fill, lines, dots };
}
