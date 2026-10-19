import {
  type PieceDesign,
  type Side,
  strokeColorOf,
} from "@papergenerals/game";
import { FONTS, pencil, pieceFace, sideColor } from "./art";

/**
 * Where the top of the classic disc sits on the drawing canvas (y up) for
 * pieces that only have stickers; the editor draws the disc below it.
 */
export const CLASSIC_DISC_TOP = 0.2;

const faces = new Map<string, HTMLCanvasElement>();
function cachedFace(char: string, side: Side) {
  let c = faces.get(side + char);
  if (c) return c;
  c = pieceFace(char, side, 256);
  // Only cache once the brush font is in (otherwise it's a fallback glyph).
  if (document.fonts?.check(`40px ${FONTS.brush}`, char))
    faces.set(side + char, c);
  return c;
}

/** The classic disc seen slightly from above, standing at CLASSIC_DISC_TOP. */
export function drawClassicDisc(
  ctx: CanvasRenderingContext2D,
  char: string,
  side: Side,
  size: number
) {
  const cx = size / 2;
  const rx = size * 0.375;
  const ry = size * 0.07;
  const cy = (1 - CLASSIC_DISC_TOP) * size + ry;
  const h = size * 0.06;
  ctx.save();
  // body
  ctx.fillStyle = "#efe6d2";
  ctx.beginPath();
  ctx.ellipse(cx, cy + h, rx, ry, 0, 0, Math.PI);
  ctx.lineTo(cx - rx, cy);
  ctx.ellipse(cx, cy, rx, ry, 0, Math.PI, 0, true);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = sideColor(side);
  ctx.globalAlpha = 0.5;
  ctx.lineWidth = size * 0.006;
  for (let x = -rx; x < rx; x += size * 0.02) {
    const yTop = cy + ry * Math.sqrt(Math.max(0, 1 - (x / rx) ** 2));
    ctx.beginPath();
    ctx.moveTo(cx + x, yTop + size * 0.004);
    ctx.lineTo(cx + x - size * 0.012, yTop + h - size * 0.004);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  // face, squashed into the top ellipse
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  ctx.clip();
  ctx.drawImage(cachedFace(char, side), cx - rx, cy - ry, rx * 2, ry * 2);
  ctx.restore();
  const outline = (y: number, a0: number, a1: number) =>
    Array.from({ length: 25 }, (_, i): [number, number] => {
      const a = a0 + ((a1 - a0) * i) / 24;
      return [cx + Math.cos(a) * rx, y + Math.sin(a) * ry];
    });
  const ink = { color: "#2b2420", width: size * 0.005, amp: 0.6, passes: 1 };
  pencil(ctx, outline(cy, 0, Math.PI * 2), ink);
  pencil(ctx, outline(cy + h, 0, Math.PI), ink);
  pencil(
    ctx,
    [
      [cx - rx, cy],
      [cx - rx, cy + h],
    ],
    ink
  );
  pencil(
    ctx,
    [
      [cx + rx, cy],
      [cx + rx, cy + h],
    ],
    ink
  );
}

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
    const color = strokeColorOf(s.color, side);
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
