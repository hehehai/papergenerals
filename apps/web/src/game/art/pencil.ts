/**
 * The pencil: wobbly lines and circles, colored-pencil hatching, notebook
 * paper grain and handwriting, with one shared seeded randomness (setSeed)
 * so a drawing comes out the same every time.
 */
import { SIDE_INK, type Side } from "@papergenerals/game";
import { FONTS } from "./fonts";

export const INK = {
  r: SIDE_INK.r,
  rDeep: "#b02a10",
  b: SIDE_INK.b,
  bDeep: "#24308a",
  pencil: "#3a3530",
  paper: "#f3eee2",
} as const;

export const sideColor = (side: Side) => (side === "r" ? INK.r : INK.b);

export type Ctx = CanvasRenderingContext2D;
export type Pt = [number, number];

export function rng(seed = 1) {
  let s = seed >>> 0 || 1;
  return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
}
let R = rng(7);
/** Seed the shared pencil randomness (same seed, same wobbles). */
export const setSeed = (s: number) => {
  R = rng(s);
};
/** The next number of the shared pencil randomness (0..1). */
export const rand = () => R();
/** A random offset in ±a. */
export const jit = (a: number) => (R() - 0.5) * 2 * a;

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
