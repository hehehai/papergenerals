/** Paper strokes shared by both boards, in overlay pixels. No WebGL dependency. */
import type { Board, Side, Square } from "@papergenerals/game";
import * as Art from "../art";

export const OV_PX = 96;
export type PointOf = (x: number, y: number) => [number, number];
type Context = CanvasRenderingContext2D;

export const pulseAlpha = (seconds: number, reduced: boolean) =>
  reduced ? 0.9 : 0.72 + 0.28 * Math.sin(seconds * 1.3) ** 2;

export function drawCheck(ctx: Context, point: PointOf, [x, y]: Square) {
  const [cx, cy] = point(x, y);
  Art.setSeed(x * 13 + y * 7 + 3);
  Art.pencilCircle(ctx, cx, cy, 50, {
    color: "#e03131",
    width: 6,
    alpha: 0.85,
  });
  Art.pencilCircle(ctx, cx, cy, 43, { color: "#e03131", width: 3, alpha: 0.5 });
}

/** Legal destinations of a piece or hand drop (red where it captures). */
export function drawTargets(
  ctx: Context,
  point: PointOf,
  board: Board,
  square: Square | null,
  targets: readonly Square[],
  side: Side
) {
  Art.setSeed(square ? square[0] * 10 + square[1] + 7 : 41);
  for (const [x, y] of targets) {
    const [cx, cy] = point(x, y);
    if (board[y]![x])
      Art.pencilCircle(ctx, cx, cy, 52, {
        color: "#e03131",
        width: 5,
        alpha: 0.9,
      });
    else
      Art.pencilCircle(ctx, cx, cy, 16, {
        color: Art.sideColor(side),
        width: 4,
        alpha: 0.7,
      });
  }
}

/** A gently bent trail. Flat boards retain dots in grid units across resizes;
 * the 3D overlay inks each dot once in pixels as it is revealed. */
export function trailPath([ax, ay]: Square, [bx, by]: Square, pixels = false) {
  const nx = -(by - ay);
  const ny = bx - ax;
  const length = Math.hypot(nx, ny);
  const dist = pixels ? length / OV_PX : length;
  const count = Math.max(3, Math.round(dist * 4.2));
  const jitter = pixels ? 3 : 0.03;
  const bend =
    (Math.random() > 0.5 ? 1 : -1) *
    (pixels ? Math.min(28, dist * 9) : Math.min(0.3, dist * 0.09));
  const qx = (ax + bx) / 2 + (nx / (length || 1)) * bend;
  const qy = (ay + by) / 2 + (ny / (length || 1)) * bend;
  function dot(i: number) {
    const t = (i + 0.5) / count;
    const coord = (a: number, q: number, b: number) =>
      (1 - t) ** 2 * a +
      2 * (1 - t) * t * q +
      t * t * b +
      (Math.random() - 0.5) * jitter;
    return {
      x: coord(ax, qx, bx),
      y: coord(ay, qy, by),
      r: 5 + Math.random() * 2.5,
    };
  }
  return { count, dot };
}
