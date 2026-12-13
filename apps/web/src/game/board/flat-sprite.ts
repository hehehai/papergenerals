import {
  type ChessPieceType,
  type Piece,
  pieceLabel,
  type Variant,
} from "@papergenerals/game";
import * as Art from "../art";
import { makeCanvas } from "../canvas";
import type { ShogiFaceStyle } from "../prefs";
import { drawShogiPiece } from "../shogi-faces";

/** Classic disc / koma with a soft shadow; cached by FlatBoard until size or style changes. */
export function flatSprite(
  variant: Variant,
  { type, side }: Piece,
  size: number,
  style: ShogiFaceStyle,
  flip: boolean
) {
  const d = Math.max(8, size);
  const pad = Math.ceil(d * 0.12);
  const c = makeCanvas(d + pad * 2, d + pad * 2);
  const ctx = c.getContext("2d")!;
  const r = d / 2;
  const cx = pad + r;
  const cy = pad + r;
  if (variant === "shogi") {
    ctx.save();
    ctx.translate(cx + d * 0.03, cy + d * 0.07);
    ctx.fillStyle = "rgba(70, 55, 35, 0.22)";
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 0.88, r * 0.9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    const rot = (side === "b" ? Math.PI : 0) + (flip ? Math.PI : 0);
    drawShogiPiece(ctx, type, side, cx, cy, d * 0.96, style, rot);
    return c;
  }
  // Shadow: a soft ellipse a little below the disc (a gradient: canvas
  // `filter` is missing in older Safari).
  ctx.save();
  ctx.translate(cx + d * 0.03, cy + d * 0.08);
  ctx.scale(1, 0.92);
  const g = ctx.createRadialGradient(0, 0, r * 0.7, 0, 0, r * 1.1);
  g.addColorStop(0, "rgba(70, 55, 35, 0.32)");
  g.addColorStop(1, "rgba(70, 55, 35, 0)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, r * 1.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // The disc's edge (its paper side), then the face.
  ctx.fillStyle = "#d9ccb0";
  ctx.beginPath();
  ctx.arc(cx, cy + d * 0.035, r, 0, Math.PI * 2);
  ctx.fill();
  Art.setSeed(side.charCodeAt(0) * 31 + type.charCodeAt(0));
  const faceSize = Math.max(64, Math.ceil(d * 1.5));
  const face =
    variant === "chess"
      ? Art.chessPieceFace(type as ChessPieceType, side, faceSize)
      : Art.pieceFace(pieceLabel(variant, side, type), side, faceSize);
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.clip();
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(face, cx - r, cy - r, d, d);
  ctx.restore();
  return c;
}
