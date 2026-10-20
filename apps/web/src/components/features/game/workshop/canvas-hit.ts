/** Hit tests on the workshop's drawing canvas (canvas units 0..1, y up). */
import type { Sticker, Stroke } from "@papergenerals/game";
import { STICKER_SIZE } from "@/game/stickers";

export const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

/** Point inside a sticker's art box? */
export function hitSticker(s: Sticker, [x, y]: [number, number]) {
  const dx = x - s.x;
  const dy = y - s.y;
  const c = Math.cos(-s.rot);
  const n = Math.sin(-s.rot);
  const lx = dx * c - dy * n;
  const ly = dx * n + dy * c;
  const half = (STICKER_SIZE * s.scale * 0.8) / 2;
  return Math.abs(lx) < half && Math.abs(ly) < half;
}

/** Point within `tol` of a stroke's polyline? */
export function hitStroke(s: Stroke, [x, y]: [number, number], tol: number) {
  for (let i = 0; i < s.pts.length; i++) {
    const [ax, ay] = s.pts[i]!;
    const [bx, by] = s.pts[i + 1] ?? s.pts[i]!;
    const vx = bx - ax;
    const vy = by - ay;
    const len = vx * vx + vy * vy;
    const t = len ? clamp01(((x - ax) * vx + (y - ay) * vy) / len) : 0;
    if (Math.hypot(x - ax - t * vx, y - ay - t * vy) < tol) return true;
  }
  return false;
}
