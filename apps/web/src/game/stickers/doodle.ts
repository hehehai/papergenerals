/**
 * Extra shape helpers for the sticker files added after the first ten
 * (points in the 100-unit sticker box, y down). Pure geometry plus two thin
 * wrappers around the kit's pencil; nothing here changes how the kit draws.
 */
import { ellipse, INK, pencil, type Ctx, type Pt, smooth } from "./kit";

/** Rotate points by `a` radians around (cx, cy). */
export const rot = (pts: Pt[], a: number, cx = 0, cy = 0): Pt[] => {
  const c = Math.cos(a);
  const s = Math.sin(a);
  return pts.map(([x, y]): Pt => {
    const dx = x - cx;
    const dy = y - cy;
    return [cx + dx * c - dy * s, cy + dx * s + dy * c];
  });
};

/** Move points by (dx, dy). */
export const move = (pts: Pt[], dx: number, dy: number): Pt[] =>
  pts.map(([x, y]): Pt => [x + dx, y + dy]);

/** Rounded rectangle outline. */
export function rrect(
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  r: number
): Pt[] {
  const out: Pt[] = [];
  const corner = (cx: number, cy: number, a0: number) => {
    for (let i = 0; i <= 4; i++) {
      const a = a0 + (i / 4) * (Math.PI / 2);
      out.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
  };
  corner(x1 - r, y0 + r, -Math.PI / 2);
  corner(x1 - r, y1 - r, 0);
  corner(x0 + r, y1 - r, Math.PI / 2);
  corner(x0 + r, y0 + r, Math.PI);
  out.push(out[0]!);
  return out;
}

/** An n-pointed star (outer radius ro, inner ri), first point straight up. */
export function star(
  n: number,
  ro: number,
  ri: number,
  cx = 0,
  cy = 0,
  a0 = 0
): Pt[] {
  const pts: Pt[] = [];
  for (let i = 0; i < n * 2; i++) {
    const a = -Math.PI / 2 + a0 + (i * Math.PI) / n;
    const r = i % 2 ? ri : ro;
    pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
  }
  pts.push(pts[0]!);
  return pts;
}

/** A 4-pointed sparkle with concave sides. */
export function sparkle(cx: number, cy: number, r: number, a0 = 0): Pt[] {
  const pts: Pt[] = [];
  for (let i = 0; i < 4; i++) {
    const a = a0 + (i * Math.PI) / 2 - Math.PI / 2;
    const b = a + Math.PI / 4;
    pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    pts.push([cx + Math.cos(b) * r * 0.24, cy + Math.sin(b) * r * 0.24]);
  }
  return smooth(pts, true, 3);
}

/** Puffy cloud / fur: bumps of radius ~r around an ellipse. */
export function puff(
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  bumps: number,
  depth = 0.14
): Pt[] {
  const n = bumps * 8;
  return Array.from({ length: n + 1 }, (_, i): Pt => {
    const a = (i / n) * Math.PI * 2;
    const k = 1 + depth * Math.abs(Math.sin((a * bumps) / 2));
    return [cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k];
  });
}

/** Points of an arc (angles in radians, y down). */
export function arc(
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  a0: number,
  a1: number,
  n = 20
): Pt[] {
  return Array.from({ length: n + 1 }, (_, i): Pt => {
    const a = a0 + ((a1 - a0) * i) / n;
    return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
  });
}

/** A clean ink line (features, letters, seams). */
export function ink(ctx: Ctx, pts: Pt[], width = 1.6, color = INK, alpha = 1) {
  pencil(ctx, pts, { color, width, amp: 0.25, passes: 1, alpha });
}

/** A brush-like stroke (hand-written characters): two soft passes. */
export function brush(ctx: Ctx, pts: Pt[], width = 4.5, color = INK) {
  pencil(ctx, pts, { color, width, amp: 0.35, passes: 2, alpha: 0.95 });
}

/** A solid flat shape without outline (glints, carved holes). */
export function flat(ctx: Ctx, pts: Pt[], color: string, alpha = 1) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(...pts[0]!);
  for (const p of pts.slice(1)) ctx.lineTo(...p);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/** Small pink cheek blush pair. */
export function cheeks(ctx: Ctx, x: number, y: number, dx: number, s = 1) {
  for (const sx of [-1, 1])
    flat(ctx, ellipse(x + sx * dx, y, 3.6 * s, 2.3 * s, 14), "#ff6b8b", 0.4);
}

/** Whether a "#rrggbb" colour is light (dark marks read on it). */
export function isLight(hex: string) {
  const n = Number.parseInt(hex.slice(1, 7), 16);
  if (Number.isNaN(n)) return true;
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return 0.299 * r + 0.587 * g + 0.114 * b > 165;
}
