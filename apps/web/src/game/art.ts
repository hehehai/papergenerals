/**
 * Hand-drawn look for 2D canvases: pencil lines, colored-pencil hatching,
 * notebook paper, the xiangqi and chess boards, piece discs and little
 * doodles.
 */
import { type ChessPieceType, SIDE_INK, type Side } from "@papergenerals/game";
import { CANVAS_FONTS, type CanvasLocale, withoutExt } from "./canvas-fonts";
import { CHESS_GLYPHS, glyphHollow } from "./chess-glyphs";

/** Chinese faces: piece characters and Chinese pages (see canvas-fonts.ts). */
export const FONTS = CANVAS_FONTS.zh;

export const INK = {
  r: SIDE_INK.r,
  rDeep: "#b02a10",
  b: SIDE_INK.b,
  bDeep: "#24308a",
  pencil: "#3a3530",
  paper: "#f3eee2",
} as const;

export const sideColor = (side: Side) => (side === "r" ? INK.r : INK.b);

type Ctx = CanvasRenderingContext2D;
type Pt = [number, number];

export function rng(seed = 1) {
  let s = seed >>> 0 || 1;
  return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
}
let R = rng(7);
export const setSeed = (s: number) => {
  R = rng(s);
};
const jit = (a: number) => (R() - 0.5) * 2 * a;

function wobble(pts: Pt[], amp: number, step = 14): Pt[] {
  const out: Pt[] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, y0] = pts[i]!;
    const [x1, y1] = pts[i + 1]!;
    const len = Math.hypot(x1 - x0, y1 - y0);
    const n = Math.max(1, Math.round(len / step));
    const nx = -(y1 - y0) / (len || 1);
    const ny = (x1 - x0) / (len || 1);
    const ph = R() * 6.28;
    const fr = 0.6 + R() * 1.2;
    for (let k = 0; k < n; k++) {
      const t = k / n;
      const off = Math.sin(ph + t * fr * 3.14) * amp + jit(amp * 0.25);
      out.push([x0 + (x1 - x0) * t + nx * off, y0 + (y1 - y0) * t + ny * off]);
    }
  }
  out.push(pts[pts.length - 1]!);
  return out;
}

export interface PencilOptions {
  color?: string;
  width?: number;
  passes?: number;
  amp?: number;
  alpha?: number;
  overshoot?: number;
}

export function pencil(ctx: Ctx, pts: Pt[], o: PencilOptions = {}) {
  const {
    color = INK.pencil,
    width = 3,
    passes = 2,
    amp = 1.6,
    alpha = 0.85,
    overshoot = 0,
  } = o;
  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.strokeStyle = color;
  for (let p = 0; p < passes; p++) {
    let q: Pt[] = pts.map(([x, y]) => [x + jit(amp * 0.6), y + jit(amp * 0.6)]);
    if (overshoot && q.length >= 2) {
      const ext = (u: Pt, v: Pt): Pt => {
        const l = Math.hypot(u[0] - v[0], u[1] - v[1]) || 1;
        const k = (overshoot * R()) / l;
        return [u[0] + (u[0] - v[0]) * k, u[1] + (u[1] - v[1]) * k];
      };
      q = [ext(q[0]!, q[1]!), ...q, ext(q[q.length - 1]!, q[q.length - 2]!)];
    }
    const w = wobble(q, amp);
    ctx.globalAlpha = alpha * (p === 0 ? 1 : 0.55);
    ctx.lineWidth = width * (p === 0 ? 1 : 0.7);
    ctx.beginPath();
    w.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.stroke();
  }
  ctx.restore();
}

export function pencilCircle(
  ctx: Ctx,
  cx: number,
  cy: number,
  r: number,
  o: PencilOptions = {}
) {
  const pts: Pt[] = [];
  const start = R() * 6.28;
  const sweep = 6.28 + 0.35 + R() * 0.3;
  const n = Math.max(16, Math.round(r / 3));
  for (let i = 0; i <= n; i++) {
    const a = start + (sweep * i) / n;
    const rr = r * (1 + Math.sin(a * 2 + start) * 0.03 + (i / n) * 0.04);
    pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]);
  }
  pencil(ctx, pts, { amp: 0.8, ...o });
}

export interface HatchOptions {
  color: string;
  spacing?: number;
  angle?: number;
  width?: number;
  alpha?: number;
}

export function hatch(
  ctx: Ctx,
  clip: (c: Ctx) => void,
  box: [number, number, number, number],
  { color, spacing = 7, angle = -0.9, width = 1.6, alpha = 0.35 }: HatchOptions
) {
  ctx.save();
  ctx.beginPath();
  clip(ctx);
  ctx.clip();
  ctx.strokeStyle = color;
  ctx.lineCap = "round";
  ctx.globalAlpha = alpha;
  const [x0, y0, x1, y1] = box;
  const diag = Math.hypot(x1 - x0, y1 - y0);
  const cx = (x0 + x1) / 2;
  const cy = (y0 + y1) / 2;
  const ca = Math.cos(angle);
  const sa = Math.sin(angle);
  const l = diag / 2;
  for (let d = -l; d < l; d += spacing * (0.8 + R() * 0.4)) {
    ctx.lineWidth = width * (0.7 + R() * 0.6);
    ctx.beginPath();
    ctx.moveTo(cx - ca * l - sa * d + jit(3), cy - sa * l + ca * d + jit(3));
    ctx.lineTo(cx + ca * l - sa * d + jit(3), cy + sa * l + ca * d + jit(3));
    ctx.stroke();
  }
  ctx.restore();
}

let grainTile: HTMLCanvasElement | null = null;
function grain(): HTMLCanvasElement {
  if (grainTile) return grainTile;
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const ctx = c.getContext("2d")!;
  const img = ctx.createImageData(256, 256);
  const r = rng(3);
  for (let i = 0; i < img.data.length; i += 4) {
    const n = 128 + (r() - 0.5) * 36;
    img.data[i] = n;
    img.data[i + 1] = n;
    img.data[i + 2] = n * 0.95;
    img.data[i + 3] = 22;
  }
  ctx.putImageData(img, 0, 0);
  grainTile = c;
  return c;
}

export function paperGrain(ctx: Ctx, w: number, h: number, seed = 3) {
  const r = rng(seed);
  ctx.fillStyle = INK.paper;
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = ctx.createPattern(grain(), "repeat")!;
  ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 30; i++) {
    const x = r() * w;
    const y = r() * h;
    const rad = 80 + r() * 300;
    const g = ctx.createRadialGradient(x, y, 0, x, y, rad);
    g.addColorStop(
      0,
      r() > 0.5 ? "rgba(255,255,250,0.10)" : "rgba(150,130,100,0.05)"
    );
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
}

export interface ScrawlOptions {
  font?: string;
  size?: number;
  color?: string;
  rot?: number;
  alpha?: number;
  align?: CanvasTextAlign;
}

export function scrawl(
  ctx: Ctx,
  text: string,
  x: number,
  y: number,
  o: ScrawlOptions = {}
) {
  const {
    font = FONTS.hand,
    size = 40,
    color = INK.pencil,
    rot = 0,
    alpha = 0.9,
    align = "center",
  } = o;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.font = `${size}px ${font}`;
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  ctx.fillText(text, 0, 0);
  ctx.globalAlpha = alpha * 0.35;
  ctx.fillText(text, 1.2, 0.8);
  ctx.restore();
}

// ---------------------------------------------------------------- doodles
export function doodleSun(ctx: Ctx, x: number, y: number, r: number) {
  hatch(ctx, (c) => c.arc(x, y, r, 0, 6.29), [x - r, y - r, x + r, y + r], {
    color: "#f2b705",
    spacing: 6,
    alpha: 0.5,
  });
  pencilCircle(ctx, x, y, r, { color: "#c98a00", width: 3 });
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * 6.28 + jit(0.08);
    pencil(
      ctx,
      [
        [x + Math.cos(a) * r * 1.2, y + Math.sin(a) * r * 1.2],
        [x + Math.cos(a) * r * 1.55, y + Math.sin(a) * r * 1.55],
      ],
      { color: "#e0a100", width: 3 }
    );
  }
  const eye = (dx: number) =>
    pencil(
      ctx,
      [
        [x + dx - r * 0.15, y - r * 0.1],
        [x + dx, y - r * 0.2],
        [x + dx + r * 0.15, y - r * 0.1],
      ],
      { color: "#7a5200", width: 2.5 }
    );
  eye(-r * 0.25);
  eye(r * 0.25);
  const smile: Pt[] = [];
  for (let i = 0; i <= 10; i++) {
    const a = 0.4 + (i / 10) * 2.3;
    smile.push([
      x + Math.cos(a) * r * 0.45,
      y + r * 0.05 + Math.sin(a) * r * 0.4,
    ]);
  }
  pencil(ctx, smile, { color: "#7a5200", width: 2.5 });
}

export function doodleCloud(
  ctx: Ctx,
  x: number,
  y: number,
  s: number,
  color = "#5b7bd5"
) {
  const pts: Pt[] = [];
  const bumps = [
    [-1, 0, 0.5],
    [-0.5, -0.35, 0.55],
    [0.15, -0.45, 0.6],
    [0.75, -0.2, 0.5],
    [1.05, 0.1, 0.35],
  ] as const;
  for (const [bx, by, br] of bumps)
    for (let i = 0; i <= 8; i++) {
      const a = Math.PI * (1 + i / 8);
      pts.push([
        x + (bx + Math.cos(a) * br * 0.9) * s,
        y + (by + Math.sin(a) * br) * s,
      ]);
    }
  pts.push([x + 1.3 * s, y + 0.3 * s], [x - 1.4 * s, y + 0.3 * s], pts[0]!);
  pencil(ctx, pts, { color, width: 2.6, amp: 1 });
  pencil(
    ctx,
    [
      [x - 0.35 * s, y - 0.02 * s],
      [x - 0.2 * s, y + 0.06 * s],
      [x - 0.05 * s, y - 0.02 * s],
    ],
    { color, width: 2 }
  );
  pencil(
    ctx,
    [
      [x + 0.25 * s, y - 0.02 * s],
      [x + 0.4 * s, y + 0.06 * s],
      [x + 0.55 * s, y - 0.02 * s],
    ],
    { color, width: 2 }
  );
  scrawl(ctx, "z", x + 1.3 * s, y - 0.8 * s, {
    size: s * 0.5,
    color,
    font: FONTS.cute,
  });
  scrawl(ctx, "z", x + 1.6 * s, y - 1.15 * s, {
    size: s * 0.35,
    color,
    font: FONTS.cute,
  });
}

export function doodleRainbow(ctx: Ctx, x: number, y: number, r: number) {
  ["#e03131", "#f08c00", "#f2c200", "#37b24d", "#1c7ed6", "#7048e8"].forEach(
    (c, i) => {
      const rr = r - i * r * 0.09;
      const pts: Pt[] = [];
      for (let k = 0; k <= 30; k++) {
        const a = Math.PI + (k / 30) * Math.PI;
        pts.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr]);
      }
      pencil(ctx, pts, { color: c, width: r * 0.07, alpha: 0.55, amp: 1.5 });
    }
  );
  doodleCloud(ctx, x - r * 0.95, y + r * 0.02, r * 0.22, "#7c8db5");
  doodleCloud(ctx, x + r * 0.95, y + r * 0.02, r * 0.22, "#7c8db5");
}

export function doodleGrass(
  ctx: Ctx,
  x: number,
  y: number,
  s: number,
  color = "#2f9e44"
) {
  for (let i = -2; i <= 2; i++)
    pencil(
      ctx,
      [
        [x + i * s * 0.25, y],
        [x + i * s * 0.4 + jit(s * 0.1), y - s * (0.7 + R() * 0.5)],
      ],
      { color, width: 2.2, amp: 0.6 }
    );
}

export function doodleStar(
  ctx: Ctx,
  x: number,
  y: number,
  s: number,
  color = "#e8a400"
) {
  const pts: Pt[] = [];
  for (let i = 0; i <= 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 ? s * 0.45 : s;
    pts.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr]);
  }
  hatch(
    ctx,
    (c) => {
      c.moveTo(...pts[0]!);
      pts.forEach((p) => c.lineTo(...p));
    },
    [x - s, y - s, x + s, y + s],
    { color, spacing: 4, alpha: 0.5 }
  );
  pencil(ctx, pts, { color, width: 2.4, amp: 0.6 });
}

export function doodleMountains(ctx: Ctx, x: number, y: number, s: number) {
  const pts: Pt[] = [
    [x - 2 * s, y],
    [x - 1.2 * s, y - 1.1 * s],
    [x - 0.6 * s, y - 0.4 * s],
    [x, y - 1.5 * s],
    [x + 0.9 * s, y - 0.3 * s],
    [x + 1.4 * s, y - 0.8 * s],
    [x + 2.1 * s, y],
  ];
  hatch(
    ctx,
    (c) => {
      c.moveTo(...pts[0]!);
      pts.forEach((p) => c.lineTo(...p));
    },
    [x - 2 * s, y - 1.5 * s, x + 2.1 * s, y],
    { color: "#5f8d4e", spacing: 7, alpha: 0.3 }
  );
  pencil(ctx, pts, { color: "#3f6b35", width: 2.6 });
}

// ---------------------------------------------------------------- board
// Board drawings per variant; board-geometry.ts picks one and places it.
// Chinese drawn on every board (decoration, like the piece characters).
const RIVER = ["楚 河", "漢 界"] as const; // i18n-keep: 楚河 漢界 stays on English boards
const CN_FILES = "九八七六五四三二一"; // i18n-keep: Red's file numbers on Chinese pages
const PRELOAD_GLYPHS = "帅仕相马车炮兵将士象卒楚河漢界纸上谈兵"; // i18n-keep: glyphs to preload

/**
 * The xiangqi board: (ox, oy) = pixel of intersection x = 0, y = 9; px =
 * pixels per cell. English pages keep 楚河 漢界 as decoration with a small
 * "river" under it, and number Red's files 9…1 in digits (WXF notation)
 * instead of 九…一.
 */
export function drawXiangqiBoard(
  ctx: Ctx,
  ox: number,
  oy: number,
  px: number,
  locale: CanvasLocale = "zh"
) {
  const P = (x: number, y: number): Pt => [ox + x * px, oy + (9 - y) * px];
  const line: PencilOptions = {
    color: "#4a4038",
    width: px * 0.035,
    amp: px * 0.012,
  };
  const m = px * 0.32;
  const [L, T, Rr, B] = [ox - m, oy - m, ox + 8 * px + m, oy + 9 * px + m];
  pencil(
    ctx,
    [
      [L, T],
      [Rr, T],
      [Rr, B],
      [L, B],
      [L, T],
    ],
    { ...line, width: px * 0.05, overshoot: px * 0.15 }
  );
  hatch(
    ctx,
    (c) => c.rect(ox, oy + 4 * px, 8 * px, px),
    [ox, oy + 4 * px, ox + 8 * px, oy + 5 * px],
    {
      color: "#4dabf7",
      spacing: px * 0.11,
      angle: -0.25,
      alpha: 0.22,
      width: px * 0.02,
    }
  );
  for (let i = 0; i < 9; i++) {
    const wx = ox + px * (0.3 + R() * 7.2);
    const wy = oy + 4 * px + px * (0.15 + R() * 0.7);
    pencil(
      ctx,
      [
        [wx, wy],
        [wx + px * 0.12, wy - px * 0.06],
        [wx + px * 0.24, wy],
        [wx + px * 0.36, wy - px * 0.06],
      ],
      { color: "#4c8fd6", width: px * 0.02, alpha: 0.5 }
    );
  }
  for (let y = 0; y <= 9; y++)
    pencil(ctx, [P(0, y), P(8, y)], { ...line, overshoot: px * 0.08 });
  for (let x = 0; x <= 8; x++) {
    if (x === 0 || x === 8)
      pencil(ctx, [P(x, 0), P(x, 9)], { ...line, overshoot: px * 0.08 });
    else {
      pencil(ctx, [P(x, 0), P(x, 4)], { ...line, overshoot: px * 0.06 });
      pencil(ctx, [P(x, 5), P(x, 9)], { ...line, overshoot: px * 0.06 });
    }
  }
  for (const y0 of [0, 7]) {
    pencil(ctx, [P(3, y0), P(5, y0 + 2)], line);
    pencil(ctx, [P(5, y0), P(3, y0 + 2)], line);
    hatch(
      ctx,
      (c) => {
        c.moveTo(...P(3, y0));
        c.lineTo(...P(5, y0));
        c.lineTo(...P(5, y0 + 2));
        c.lineTo(...P(3, y0 + 2));
      },
      [...P(3, y0 + 2), ...P(5, y0)],
      {
        color: y0 ? INK.b : INK.r,
        spacing: px * 0.12,
        alpha: 0.08,
        width: px * 0.02,
      }
    );
  }
  const marks = [
    [1, 2],
    [7, 2],
    [1, 7],
    [7, 7],
    [0, 3],
    [2, 3],
    [4, 3],
    [6, 3],
    [8, 3],
    [0, 6],
    [2, 6],
    [4, 6],
    [6, 6],
    [8, 6],
  ] as const;
  const g = px * 0.08;
  const l = px * 0.18;
  for (const [x, y] of marks) {
    const [cx, cy] = P(x, y);
    for (const sx of [-1, 1]) {
      if ((x === 0 && sx < 0) || (x === 8 && sx > 0)) continue;
      for (const sy of [-1, 1])
        pencil(
          ctx,
          [
            [cx + sx * (g + l), cy + sy * g],
            [cx + sx * g, cy + sy * g],
            [cx + sx * g, cy + sy * (g + l)],
          ],
          { ...line, width: px * 0.025, passes: 1 }
        );
    }
  }
  scrawl(ctx, RIVER[0], ox + 2 * px, oy + 4.5 * px, {
    size: px * 0.55,
    font: FONTS.brush,
    color: "#3d4f7a",
    rot: -0.03,
  });
  scrawl(ctx, RIVER[1], ox + 6 * px, oy + 4.5 * px, {
    size: px * 0.55,
    font: FONTS.brush,
    color: "#8a3b1f",
    rot: 0.03,
  });
  const en = locale === "en";
  if (en)
    scrawl(ctx, "~ river ~", ox + 4 * px, oy + 4.5 * px, {
      size: px * 0.42,
      font: CANVAS_FONTS.en.hand,
      color: "#5d6f96",
      rot: -0.02,
      alpha: 0.85,
    });
  for (let x = 0; x <= 8; x++) {
    scrawl(ctx, en ? String(9 - x) : CN_FILES[x]!, P(x, 0)[0], B + px * 0.38, {
      size: px * 0.3,
      color: INK.r,
      font: en ? CANVAS_FONTS.en.cute : FONTS.hand,
    });
    scrawl(ctx, String(x + 1), P(x, 9)[0], T - px * 0.36, {
      size: px * 0.3,
      color: INK.b,
      font: FONTS.cute,
    });
  }
}

/** Pencil grey of the chess board's lines, shading and coordinates. */
const CHESS_LEAD = "#4a4038";

/**
 * The chess board: 8 × 8 squares centred on (cx, cy), `px` pixels per
 * square. Squares on graph paper: wobbly pencil lines, the dark squares
 * shaded with pencil hatching (a1 is dark), files a–h / ranks 1–8 written
 * by hand — upright for White along the bottom and left, upside down for
 * Black along the top and right (the page turns round when you play Black).
 */
export function drawChessBoard(
  ctx: Ctx,
  cx: number,
  cy: number,
  px: number,
  locale: CanvasLocale = "zh"
) {
  const ox = cx - 4 * px; // left edge
  const oy = cy - 4 * px; // top edge (rank 8)
  // Dark squares: soft graphite hatching, each square its own strokes.
  for (let y = 0; y < 8; y++)
    for (let x = 0; x < 8; x++) {
      if ((x + y) % 2 !== 0) continue;
      const l = ox + x * px;
      const t = oy + (7 - y) * px;
      const angle = -0.85 + jit(0.12);
      const clip = (c: Ctx) => c.rect(l + 1, t + 1, px - 2, px - 2);
      hatch(ctx, clip, [l, t, l + px, t + px], {
        color: "#6a5d50",
        spacing: px * 0.085,
        angle,
        width: px * 0.022,
        alpha: 0.42,
      });
      hatch(ctx, clip, [l, t, l + px, t + px], {
        color: "#7d8db0",
        spacing: px * 0.16,
        angle: angle + 0.5,
        width: px * 0.016,
        alpha: 0.16,
      });
    }
  const line: PencilOptions = {
    color: CHESS_LEAD,
    width: px * 0.03,
    amp: px * 0.012,
  };
  for (let i = 1; i < 8; i++) {
    pencil(
      ctx,
      [
        [ox, oy + i * px],
        [ox + 8 * px, oy + i * px],
      ],
      { ...line, overshoot: px * 0.05 }
    );
    pencil(
      ctx,
      [
        [ox + i * px, oy],
        [ox + i * px, oy + 8 * px],
      ],
      { ...line, overshoot: px * 0.05 }
    );
  }
  const frame: PencilOptions = {
    ...line,
    width: px * 0.055,
    overshoot: px * 0.14,
  };
  pencil(
    ctx,
    [
      [ox, oy],
      [ox + 8 * px, oy],
      [ox + 8 * px, oy + 8 * px],
      [ox, oy + 8 * px],
      [ox, oy],
    ],
    frame
  );
  const m = px * 0.12;
  pencil(
    ctx,
    [
      [ox - m, oy - m],
      [ox + 8 * px + m, oy - m],
      [ox + 8 * px + m, oy + 8 * px + m],
      [ox - m, oy + 8 * px + m],
      [ox - m, oy - m],
    ],
    { ...line, width: px * 0.02, alpha: 0.55, overshoot: px * 0.1 }
  );
  const font = locale === "en" ? CANVAS_FONTS.en.cute : FONTS.cute;
  const o = px * 0.42;
  const label = (text: string, x: number, y: number, rot: number) =>
    scrawl(ctx, text, x, y, {
      size: px * 0.3,
      color: "#6b5f55",
      font,
      rot,
    });
  for (let i = 0; i < 8; i++) {
    const file = "abcdefgh"[i]!;
    const fx = ox + (i + 0.5) * px;
    label(file, fx, oy + 8 * px + o, 0);
    label(file, fx, oy - o, Math.PI);
    const ry = oy + (7.5 - i) * px;
    label(String(i + 1), ox - o, ry, 0);
    label(String(i + 1), ox + 8 * px + o, ry, Math.PI);
  }
}

// ---------------------------------------------------------------- pieces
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

/**
 * Load the faces the board draws with before drawing it (canvas text drawn
 * before a web font arrives keeps the fallback). `words`: the words written
 * on the paper (their glyphs, for the unicode-range subsets).
 */
export async function loadGameFonts(locale: CanvasLocale = "zh", words = "") {
  if (typeof document === "undefined" || !document.fonts) return;
  const zh = locale !== "en";
  // Never the "<Face> Ext" fallbacks (see withoutExt); on English pages the
  // Chinese faces only for the 汉字 / digits they draw (piece names, the
  // river, file numbers, zzz), so only their small glyph files load.
  const load = (stack: string, text: string) =>
    document.fonts.load(`40px ${withoutExt(stack)}`, text);
  const loads = [
    load(FONTS.brush, PRELOAD_GLYPHS + (zh ? words : "")),
    load(FONTS.hand, CN_FILES + (zh ? words : "")),
    load(FONTS.cute, zh ? "123456789abcdefghz" : "123456789z"),
  ];
  if (!zh) {
    const en = CANVAS_FONTS.en;
    loads.push(
      load(en.brush, "Paper Generals"),
      load(en.hand, "river Horses Red White moves first " + words),
      load(en.cute, "123456789abcdefghz")
    );
  }
  await Promise.all(loads).catch(() => undefined);
}
