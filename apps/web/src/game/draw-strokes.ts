import type { PieceDesign, Side } from "@papergenerals/game";
import { sideColor } from "./art";

/** Render a design's strokes flat onto a 2D canvas (editor + thumbnails). */
export function drawStrokes(
  ctx: CanvasRenderingContext2D,
  design: PieceDesign | null,
  side: Side,
  size: number,
  lineScale = 1
) {
  if (!design) return;
  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  for (const s of design.strokes) {
    const color = s.color === "auto" ? sideColor(side) : s.color;
    for (const [lw, alpha] of [
      [size * 0.022 * s.width * lineScale, 0.25],
      [size * 0.012 * s.width * lineScale, 0.95],
    ] as const) {
      ctx.strokeStyle = color;
      ctx.globalAlpha = alpha;
      ctx.lineWidth = lw;
      ctx.beginPath();
      s.pts.forEach(([x, y], i) => {
        const px = x * size;
        const py = (1 - y) * size;
        if (i === 0) ctx.moveTo(px, py);
        else {
          const [x0, y0] = s.pts[i - 1]!;
          ctx.quadraticCurveTo(
            x0 * size,
            (1 - y0) * size,
            (px + x0 * size) / 2,
            (py + (1 - y0) * size) / 2
          );
        }
      });
      const last = s.pts[s.pts.length - 1]!;
      ctx.lineTo(last[0] * size, (1 - last[1]) * size);
      ctx.stroke();
    }
  }
  ctx.restore();
}
