/** Classic piece discs (汉字 or a chess silhouette), chess glyphs and the disc's paper side. */
import type { ChessPieceType, Side } from "@papergenerals/game";
import { CHESS_GLYPHS, glyphHollow } from "../chess-glyphs";
import { FONTS } from "./fonts";
import {
  type Ctx,
  hatch,
  INK,
  pencil,
  pencilCircle,
  type PencilOptions,
  type Pt,
  scrawl,
  sideColor,
} from "./pencil";

/** The paper disc of a classic piece, with `drawCentre` drawn in the middle. */
function discFace(
  side: Side,
  size: number,
  drawCentre: (ctx: Ctx, s: number) => void
): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const ctx = c.getContext("2d")!;
  const s = size / 256;
  ctx.fillStyle = "#f7f1e3";
  ctx.fillRect(0, 0, size, size);
  const col = sideColor(side);
  hatch(
    ctx,
    (k) => k.arc(128 * s, 128 * s, 118 * s, 0, 6.29),
    [0, 0, size, size],
    { color: col, spacing: 9 * s, alpha: 0.13, width: 3 * s }
  );
  pencilCircle(ctx, 128 * s, 128 * s, 112 * s, { color: col, width: 7 * s });
  pencilCircle(ctx, 128 * s, 128 * s, 92 * s, {
    color: col,
    width: 3.5 * s,
    alpha: 0.7,
  });
  drawCentre(ctx, s);
  return c;
}

/** Xiangqi classic disc: the piece's 汉字 (帅, 车…). */
export function pieceFace(
  char: string,
  side: Side,
  size = 256
): HTMLCanvasElement {
  return discFace(side, size, (ctx, s) =>
    scrawl(ctx, char, 128 * s, 134 * s, {
      size: 120 * s,
      font: FONTS.brush,
      color: side === "r" ? INK.rDeep : INK.bDeep,
      alpha: 1,
    })
  );
}

/** Chess classic disc: the hand-drawn silhouette of the piece. */
export function chessPieceFace(
  type: ChessPieceType,
  side: Side,
  size = 256
): HTMLCanvasElement {
  return discFace(side, size, (ctx, s) =>
    chessGlyph(ctx, type, side, 128 * s, 130 * s, 148 * s)
  );
}

/**
 * A chess piece silhouette (chess-glyphs.ts) centred on (cx, cy), `size`
 * px tall: White hollow (paper inside, light hatching), Black solid (dense
 * hatching over a wash, paper-coloured inner lines); wobbly pencil outline.
 */
export function chessGlyph(
  ctx: Ctx,
  type: ChessPieceType,
  side: Side,
  cx: number,
  cy: number,
  size: number
) {
  const hollow = glyphHollow(side);
  const deep = side === "r" ? INK.rDeep : INK.bDeep;
  const col = sideColor(side);
  const P = ([x, y]: readonly [number, number]): Pt => [
    cx + (x - 0.5) * size,
    cy + (y - 0.5) * size,
  ];
  const parts = CHESS_GLYPHS[type];
  const shape = (k: Ctx) => {
    for (const part of parts) {
      if (part.kind === "poly") {
        const pts = part.pts.map(P);
        k.moveTo(...pts[0]!);
        for (const p of pts.slice(1)) k.lineTo(...p);
        k.closePath();
      } else if (part.kind === "circle") {
        const [x, y] = P(part.c);
        k.moveTo(x + part.r * size, y);
        k.arc(x, y, part.r * size, 0, Math.PI * 2);
      }
    }
  };
  const box: [number, number, number, number] = [
    cx - size / 2,
    cy - size / 2,
    cx + size / 2,
    cy + size / 2,
  ];
  // Fill: paper (hollow) or an ink wash (solid), then pencil hatching.
  ctx.save();
  ctx.beginPath();
  shape(ctx);
  ctx.fillStyle = hollow ? "#fffaf0" : deep;
  ctx.globalAlpha = hollow ? 1 : 0.78;
  ctx.fill("nonzero");
  ctx.restore();
  hatch(ctx, shape, box, {
    color: hollow ? col : deep,
    spacing: size * (hollow ? 0.07 : 0.035),
    angle: -0.8,
    width: size * (hollow ? 0.012 : 0.018),
    alpha: hollow ? 0.35 : 0.9,
  });
  // Outlines.
  const line: PencilOptions = {
    color: deep,
    width: size * 0.034,
    amp: size * 0.006,
    alpha: 0.95,
  };
  for (const part of parts) {
    if (part.kind === "poly") {
      const pts = part.pts.map(P);
      pencil(ctx, [...pts, pts[0]!], line);
    } else if (part.kind === "circle") {
      const [x, y] = P(part.c);
      pencilCircle(ctx, x, y, part.r * size, { ...line, amp: size * 0.003 });
    }
  }
  // Inner details: ink on hollow pieces, paper on solid ones.
  const detail = hollow ? deep : "#fff6e6";
  for (const part of parts) {
    if (part.kind === "line")
      pencil(ctx, part.pts.map(P), {
        ...line,
        color: detail,
        width: size * 0.03,
        passes: 1,
      });
    else if (part.kind === "dot") {
      const [x, y] = P(part.c);
      ctx.save();
      ctx.fillStyle = detail;
      ctx.beginPath();
      ctx.arc(x, y, part.r * size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
}

export function pieceSide(side: Side, size = 256): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = size * 4;
  c.height = size / 4;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#efe6d2";
  ctx.fillRect(0, 0, c.width, c.height);
  hatch(
    ctx,
    (k) => k.rect(0, 0, c.width, c.height),
    [0, 0, c.width, c.height],
    { color: sideColor(side), spacing: 8, alpha: 0.25, angle: -1.2, width: 2 }
  );
  pencil(
    ctx,
    [
      [0, 4],
      [c.width, 4],
    ],
    { color: "#5a4a3a", width: 4, amp: 1 }
  );
  pencil(
    ctx,
    [
      [0, c.height - 4],
      [c.width, c.height - 4],
    ],
    { color: "#5a4a3a", width: 4, amp: 1 }
  );
  return c;
}
