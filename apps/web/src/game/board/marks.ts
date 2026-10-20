/**
 * Teaching marks drawn on the paper (新手教程): rings, crosses, dots, bent
 * arrows, shaded areas and pulsing target points.
 */
import type { Square } from "@papergenerals/game";
import * as Art from "../art";

/** Pencil colours of lesson marks. */
export type BoardMarkColor = "red" | "blue" | "green" | "orange" | "pencil";

/**
 * Teaching marks drawn on the paper (新手教程): squares are board squares
 * (`board[y][x]`). `glow` points pulse gently (targets to move to).
 */
export type BoardMark =
  | { kind: "glow"; at: readonly Square[] }
  | { kind: "ring"; at: readonly Square[]; color?: BoardMarkColor }
  | { kind: "cross"; at: readonly Square[] }
  | { kind: "dots"; at: readonly Square[]; color?: BoardMarkColor }
  | {
      kind: "arrow";
      from: Square;
      to: Square;
      color?: BoardMarkColor;
      /** Bend the arrow (horse jumps): the corner square it passes. */
      via?: Square;
    }
  /** A shaded area from one corner square to the other (palace, river…). */
  | { kind: "zone"; from: Square; to: Square; color?: BoardMarkColor };

const MARK_COLORS: Record<BoardMarkColor, string> = {
  red: "#e03131",
  blue: "#3b5bdb",
  green: "#2f9e44",
  orange: "#f08c00",
  pencil: "#5c5470",
};

/** Canvas px of a board square on the overlay. */
type PointOf = (x: number, y: number) => [number, number];

/**
 * Draw `marks`: glowing targets on `pulseCtx` (its own plane, it breathes),
 * the rest on `markCtx`. Returns whether anything pulses.
 */
export function drawMarks(
  markCtx: CanvasRenderingContext2D,
  pulseCtx: CanvasRenderingContext2D,
  marks: readonly BoardMark[],
  point: PointOf
): boolean {
  // Overlay px between two neighbouring squares.
  const [ax0, ay0] = point(0, 0);
  const [ax1, ay1] = point(1, 0);
  const cell = Math.hypot(ax1 - ax0, ay1 - ay0);
  let pulse = false;
  Art.setSeed(marks.length * 97 + 13);
  for (const m of marks) {
    const color = MARK_COLORS[("color" in m && m.color) || "orange"];
    switch (m.kind) {
      case "glow":
        for (const [x, y] of m.at) {
          const [cx, cy] = point(x, y);
          const g = pulseCtx.createRadialGradient(
            cx,
            cy,
            cell * 0.05,
            cx,
            cy,
            cell * 0.48
          );
          g.addColorStop(0, "rgba(255,212,59,0.95)");
          g.addColorStop(0.6, "rgba(255,192,40,0.55)");
          g.addColorStop(1, "rgba(255,192,40,0)");
          pulseCtx.fillStyle = g;
          pulseCtx.beginPath();
          pulseCtx.arc(cx, cy, cell * 0.48, 0, Math.PI * 2);
          pulseCtx.fill();
          Art.pencilCircle(pulseCtx, cx, cy, cell * 0.36, {
            color: "#f08c00",
            width: 5,
            alpha: 0.95,
          });
          pulse = true;
        }
        break;
      case "ring":
        for (const [x, y] of m.at) {
          const [cx, cy] = point(x, y);
          Art.pencilCircle(markCtx, cx, cy, cell * 0.52, {
            color,
            width: 6,
            alpha: 0.9,
          });
        }
        break;
      case "cross":
        for (const [x, y] of m.at) {
          const [cx, cy] = point(x, y);
          const r = cell * 0.3;
          for (const [dx, dy] of [
            [1, 1],
            [1, -1],
          ] as const)
            Art.pencil(
              markCtx,
              [
                [cx - r * dx, cy - r * dy],
                [cx + r * dx, cy + r * dy],
              ],
              { color: MARK_COLORS.red, width: 8, alpha: 0.9 }
            );
        }
        break;
      case "dots":
        for (const [x, y] of m.at) {
          const [cx, cy] = point(x, y);
          markCtx.save();
          markCtx.fillStyle = MARK_COLORS[m.color ?? "green"];
          markCtx.globalAlpha = 0.75;
          markCtx.beginPath();
          markCtx.arc(cx, cy, cell * 0.13, 0, Math.PI * 2);
          markCtx.fill();
          markCtx.restore();
        }
        break;
      case "arrow":
        drawArrow(markCtx, point, m.from, m.to, m.via, color, cell);
        break;
      case "zone": {
        const [ax, ay] = point(m.from[0], m.from[1]);
        const [bx, by] = point(m.to[0], m.to[1]);
        const pad = cell * 0.42;
        const x0 = Math.min(ax, bx) - pad;
        const x1 = Math.max(ax, bx) + pad;
        const y0 = Math.min(ay, by) - pad;
        const y1 = Math.max(ay, by) + pad;
        Art.hatch(
          markCtx,
          (c) => c.rect(x0, y0, x1 - x0, y1 - y0),
          [x0, y0, x1, y1],
          { color, spacing: 14, width: 3, alpha: 0.28 }
        );
        Art.pencil(
          markCtx,
          [
            [x0, y0],
            [x1, y0],
            [x1, y1],
            [x0, y1],
            [x0, y0],
          ],
          { color, width: 4, alpha: 0.75 }
        );
        break;
      }
    }
  }
  return pulse;
}

/** A pencil arrow between two squares (bent through `via`). */
function drawArrow(
  ctx: CanvasRenderingContext2D,
  point: PointOf,
  from: Square,
  to: Square,
  via: Square | undefined,
  color: string,
  cell: number
) {
  const a = point(from[0], from[1]);
  const b = point(to[0], to[1]);
  const pts: [number, number][] = [a];
  if (via) pts.push(point(via[0], via[1]));
  pts.push(b);
  // Start and stop a little off the pieces' centres.
  const trim = (p: [number, number], q: [number, number], d: number) => {
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
    return [p[0] + ((q[0] - p[0]) / l) * d, p[1] + ((q[1] - p[1]) / l) * d] as [
      number,
      number,
    ];
  };
  pts[0] = trim(pts[0]!, pts[1]!, cell * 0.3);
  const n = pts.length;
  pts[n - 1] = trim(pts[n - 1]!, pts[n - 2]!, cell * 0.22);
  Art.pencil(ctx, pts, { color, width: 7, alpha: 0.85 });
  const [tx, ty] = pts[n - 1]!;
  const [sx, sy] = pts[n - 2]!;
  const ang = Math.atan2(ty - sy, tx - sx);
  const head = cell * 0.26;
  for (const side of [-1, 1])
    Art.pencil(
      ctx,
      [
        [
          tx - Math.cos(ang + side * 0.5) * head,
          ty - Math.sin(ang + side * 0.5) * head,
        ],
        [tx, ty],
      ],
      { color, width: 7, alpha: 0.85 }
    );
}
