import {
  hasDrawing,
  paperArtOf,
  type PieceDesign,
  pieceLookOf,
  type SetPieceType,
  type Side,
  stickersOf,
} from "@papergenerals/game";
import { useEffect, useRef } from "react";
import { INK, sideColor } from "@/game/art";
import { drawCutout } from "@/game/cutout";
import {
  drawClassicPiece,
  drawSlotMark,
  drawStrokes,
} from "@/game/draw-strokes";
import { useGameVariant } from "@/game/game-variant";
import { drawSketchCutout } from "@/game/sketch-cutout";
import { drawStickers } from "@/game/stickers";
import { cn } from "@/lib/utils";
import { usePaperCutout } from "./use-paper-cutout";

/**
 * A piece as it looks now (paper cut-out of the drawing, wire strokes,
 * picture or classic disc) + stickers.
 */
export function PieceThumb({
  design,
  side,
  type,
  ready,
  className,
  faint,
}: {
  design: PieceDesign | null;
  side: Side;
  type: SetPieceType;
  ready: boolean;
  className?: string;
  /** Classic pieces as a faint dashed outline (未绘制). */
  faint?: boolean;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const variant = useGameVariant();
  const paper = paperArtOf(design);
  const cutout = usePaperCutout(paper, type, side);
  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const ctx = cv.getContext("2d")!;
    const S = cv.width;
    ctx.save();
    ctx.globalCompositeOperation = "destination-out";
    ctx.fillRect(0, 0, S, S);
    ctx.restore();
    const stickers = stickersOf(design);
    const sketched =
      !paper &&
      !!design &&
      pieceLookOf(design) === "sketch" &&
      drawSketchCutout(ctx, design, side, S);
    if (paper && cutout) drawCutout(ctx, cutout, S);
    else if (sketched) {
      // the drawing's paper cut-out is drawn
    } else if (hasDrawing(design)) drawStrokes(ctx, design, side, S, 1.6);
    else if (stickers.length) drawClassicPiece(ctx, variant, type, side, S);
    else {
      ctx.save();
      ctx.strokeStyle = faint ? "#b8b2bc" : sideColor(side);
      ctx.lineWidth = S * 0.028;
      if (faint) ctx.setLineDash([S * 0.04, S * 0.05]);
      ctx.beginPath();
      ctx.arc(S / 2, S / 2, S * 0.38, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      drawSlotMark(
        ctx,
        variant,
        type,
        side,
        S / 2,
        S / 2 + S * 0.03,
        S * 0.45,
        faint ? "#c9c4cc" : side === "r" ? INK.rDeep : INK.bDeep
      );
    }
    drawStickers(ctx, stickers, side, S);
  }, [design, side, type, ready, paper, cutout, faint, variant]);
  return (
    <canvas
      ref={ref}
      width={200}
      height={200}
      className={cn("size-20", className)}
    />
  );
}
