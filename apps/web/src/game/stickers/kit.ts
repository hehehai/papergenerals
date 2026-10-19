/**
 * Drawing kit of the doodle stickers (see docs/套装与贴纸开发.md): geometry
 * helpers and colored-pencil fills. A sticker draws itself in a 100-unit box
 * centred on (0, 0) (y down, roughly -45..45 each way) in its main colour
 * `c`; the registry cuts it out of paper (white border, ink edge).
 */
import type { StickerId } from "@papergenerals/game";
import { hatch, pencil, pencilCircle } from "../art";

export type Ctx = CanvasRenderingContext2D;
export type Pt = [number, number];
export { hatch, pencil, pencilCircle };

export const INK = "#2b2420";

/** One sticker: default colour and drawing (names: stickers.content.ts). */
export interface StickerDef {
  /** Default tint (the 「原色」 swatch), "#rrggbb". */
  color: string;
  /** Draw in the 100-unit box with main colour `c` (the tint). */
  draw: (ctx: Ctx, c: string) => void;
}

/** A tab of the sticker picker: one file per category (`cat-<id>.ts`). */
export interface StickerCategory<K extends StickerId = StickerId> {
  /** "headwear" (also the key of its tab name in stickers.content.ts) */
  id: string;
  stickers: Record<K, StickerDef>;
}

/** Any category (the registry's list). */
export type AnyStickerCategory = StickerCategory<never> & {
  stickers: Partial<Record<StickerId, StickerDef>>;
};

/** Type helper for category files: `export default defineCategory({ … })`. */
export const defineCategory = <K extends StickerId>(c: StickerCategory<K>) => c;

// ---------------------------------------------------------------- geometry helpers
/** Catmull-Rom through control points. */
export function smooth(ctrl: Pt[], closed = true, seg = 6): Pt[] {
  const n = ctrl.length;
  const out: Pt[] = [];
  const get = (i: number) =>
    closed ? ctrl[(i + n) % n]! : ctrl[Math.max(0, Math.min(n - 1, i))]!;
  const last = closed ? n : n - 1;
  for (let i = 0; i < last; i++) {
    const [p0, p1, p2, p3] = [get(i - 1), get(i), get(i + 1), get(i + 2)];
    for (let k = 0; k < seg; k++) {
      const t = k / seg;
      const t2 = t * t;
      const t3 = t2 * t;
      const f = (a: number, b: number, c: number, d: number) =>
        0.5 *
        (2 * b +
          (-a + c) * t +
          (2 * a - 5 * b + 4 * c - d) * t2 +
          (-a + 3 * b - 3 * c + d) * t3);
      out.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
    }
  }
  out.push(closed ? out[0]! : ctrl[n - 1]!);
  return out;
}

export function ellipse(
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  n = 28
) {
  return Array.from({ length: n + 1 }, (_, i): Pt => {
    const a = (i / n) * Math.PI * 2;
    return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
  });
}

/** Outline of a stroke with varying width along a centre line. */
export function tapered(center: Pt[], width: (t: number) => number): Pt[] {
  const left: Pt[] = [];
  const right: Pt[] = [];
  center.forEach((p, i) => {
    const a = center[Math.max(0, i - 1)]!;
    const b = center[Math.min(center.length - 1, i + 1)]!;
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const l = Math.hypot(dx, dy) || 1;
    const w = width(i / (center.length - 1)) / 2;
    left.push([p[0] - (dy / l) * w, p[1] + (dx / l) * w]);
    right.push([p[0] + (dy / l) * w, p[1] - (dx / l) * w]);
  });
  return [...left, ...right.reverse(), left[0]!];
}

export const mirror = (pts: Pt[]): Pt[] => pts.map(([x, y]) => [-x, y]);

export function path(ctx: Ctx, pts: Pt[]) {
  ctx.moveTo(...pts[0]!);
  for (const p of pts.slice(1)) ctx.lineTo(...p);
  ctx.closePath();
}

export function bbox(pts: Pt[]): [number, number, number, number] {
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
}

/** Colored-pencil fill: a light wash, hatching, then a pencil outline. */
export function blob(
  ctx: Ctx,
  pts: Pt[],
  color: string,
  o: { angle?: number; wash?: number; line?: number; ink?: string } = {}
) {
  const { angle = -0.9, wash = 0.45, line = 2.1, ink = INK } = o;
  ctx.save();
  ctx.globalAlpha = wash;
  ctx.fillStyle = color;
  ctx.beginPath();
  path(ctx, pts);
  ctx.fill();
  ctx.restore();
  hatch(ctx, (c) => path(c, pts), bbox(pts), {
    color,
    spacing: 2.6,
    angle,
    width: 1.2,
    alpha: 0.75,
  });
  pencil(ctx, pts, { color: ink, width: line, amp: 0.45, passes: 2 });
}

export function dot(ctx: Ctx, x: number, y: number, r: number, color = INK) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function shine(ctx: Ctx, pts: Pt[], width = 2.2) {
  pencil(ctx, pts, {
    color: "#ffffff",
    width,
    amp: 0.3,
    alpha: 0.9,
    passes: 1,
  });
}

export function cuteFace(ctx: Ctx, x: number, y: number, s: number) {
  dot(ctx, x - 7 * s, y, 2.1 * s);
  dot(ctx, x + 7 * s, y, 2.1 * s);
  pencil(
    ctx,
    smooth(
      [
        [x - 4 * s, y + 4 * s],
        [x, y + 7 * s],
        [x + 4 * s, y + 4 * s],
      ],
      false,
      4
    ),
    { color: INK, width: 1.6 * s, amp: 0.2, passes: 1 }
  );
  ctx.save();
  ctx.globalAlpha = 0.35;
  ctx.fillStyle = "#ff6b8b";
  ctx.beginPath();
  ctx.ellipse(x - 12 * s, y + 5 * s, 3.4 * s, 2.2 * s, 0, 0, 7);
  ctx.ellipse(x + 12 * s, y + 5 * s, 3.4 * s, 2.2 * s, 0, 0, 7);
  ctx.fill();
  ctx.restore();
}
