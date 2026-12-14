import {
  type Board,
  type Square,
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

export interface Moving {
  piece: Piece;
  from: Square;
  to: Square;
  /** Progress 0…1 (eased), hop height (grid units). */
  t: number;
  hop: number;
}

interface Poses {
  selected: Square | null;
  popping: { square: Square; s: number } | null;
  shaking: { square: Square; dx: number } | null;
  moving: Moving[];
  fading: { piece: Piece; at: Square; t: number } | null;
}

/** Rows already have the right depth order. Only sort pieces in the air
 * (selection, mover and castling rook), not the whole board each frame. */
export function paintPieces(
  ctx: CanvasRenderingContext2D,
  board: Board,
  flip: boolean,
  { selected, popping, shaking, moving, fading }: Poses,
  drawPiece: (
    piece: Piece,
    x: number,
    y: number,
    lift: number,
    scale: number
  ) => void
) {
  const lifted: {
    piece: Piece;
    x: number;
    y: number;
    lift: number;
    scale: number;
  }[] = [];
  const step = flip ? 1 : -1;
  for (let y = flip ? 0 : board.length - 1; board[y]; y += step) {
    const row = board[y]!;
    for (let x = 0; x < row.length; x++) {
      const piece = row[x];
      if (
        !piece ||
        (moving.length && moving.some((m) => m.piece.id === piece.id))
      )
        continue;
      const dx =
        shaking && shaking.square[0] === x && shaking.square[1] === y
          ? shaking.dx * -step
          : 0;
      const pop =
        popping && popping.square[0] === x && popping.square[1] === y
          ? popping.s
          : 0;
      if (selected && selected[0] === x && selected[1] === y)
        lifted.push({ piece, x: x + dx, y, lift: 0.12, scale: 1.06 + pop });
      else drawPiece(piece, x + dx, y, 0, 1 + pop);
    }
    if (fading && fading.at[1] === y) {
      ctx.globalAlpha = 1 - fading.t;
      drawPiece(fading.piece, fading.at[0], y, 0, 1 - 0.35 * fading.t);
      ctx.globalAlpha = 1;
    }
    // Before take-off a delayed rook is still level with the row.
    for (const m of moving)
      if (!m.hop && m.from[1] === y) drawPiece(m.piece, m.from[0], y, 0, 1);
  }
  for (const m of moving)
    if (m.hop)
      lifted.push({
        piece: m.piece,
        x: m.from[0] + (m.to[0] - m.from[0]) * m.t,
        y: m.from[1] + (m.to[1] - m.from[1]) * m.t,
        lift: m.hop,
        scale: 1 + m.hop * 0.25,
      });
  if (lifted.length > 1)
    lifted.sort((a, b) => a.lift - b.lift || step * (a.y - b.y));
  for (const m of lifted) drawPiece(m.piece, m.x, m.y, m.lift, m.scale);
}
