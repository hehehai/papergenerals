/**
 * The workshop's drawing canvas, drawn from scratch: paper, the tracing
 * template (绘制), the classic disc or the piece's picture (装饰), the
 * collage images around the ink, the strokes, the stickers and the
 * selection frames.
 */
import {
  type ImageLayer,
  type PieceDesign,
  SAMPLE_SET,
  type SetPieceType,
  type Side,
  type Sticker,
  type Stroke,
  type Variant,
} from "@papergenerals/game";
import { INK } from "@/game/art";
import { drawCutout, type PaperCutout } from "@/game/cutout";
import {
  drawClassicPiece,
  drawSlotMark,
  drawStrokes,
} from "@/game/draw-strokes";
import {
  drawCollageImages,
  imageHeight,
  type PreparedCollage,
} from "@/game/image-layers";
import { drawSketchCutout } from "@/game/sketch-cutout";
import { drawStickers, STICKER_SIZE } from "@/game/stickers";

export const CANVAS_PX = 840;
export const CANVAS_BG = "#fffdf7";

export interface WorkshopCanvasState {
  mode: "draw" | "decorate";
  variant: Variant;
  type: SetPieceType;
  side: Side;
  /** The piece now (null: classic). */
  current: PieceDesign | null;
  strokes: Stroke[];
  /** The stroke being drawn. */
  extra?: Stroke;
  stickers: Sticker[];
  /** 模板描摹: the faint character and the sample doodle to trace. */
  ghost: boolean;
  /** The piece looks like its drawing cut out of paper (纸片). */
  sketch: boolean;
  /** The piece shows a picture (character / AI) or its paper cut-out. */
  paper: boolean;
  paperCut: PaperCutout | null;
  /** The collage's image planes, when ready for the current piece. */
  planes: PreparedCollage | null;
  selectedLayer: ImageLayer | undefined;
  selectedSticker: Sticker | null;
}

export function drawWorkshopCanvas(
  cv: HTMLCanvasElement,
  s: WorkshopCanvasState
) {
  const ctx = cv.getContext("2d")!;
  const W = cv.width;
  const { mode, variant, type, side, current, strokes, extra } = s;
  ctx.fillStyle = CANVAS_BG;
  ctx.fillRect(0, 0, W, W);
  const drawn = strokes.length > 0 || !!extra || !!current?.collage;
  // Stickers on a paper piece are placed on its picture (or on the
  // drawing's paper cut-out).
  const sketch = mode === "decorate" && s.sketch;
  const onPaper = mode === "decorate" && (s.paper || sketch);
  const classic = mode === "decorate" && !drawn && !onPaper;
  if (s.ghost && !classic && !onPaper) {
    // 模板描摹: the faint character and, where there is one, the sample
    // doodle as a dashed outline to trace.
    drawSlotMark(
      ctx,
      variant,
      type,
      side,
      W / 2,
      W / 2 + W * 0.04,
      W * 0.75,
      "rgba(120,110,140,0.08)"
    );
    ctx.save();
    const sample = mode === "draw" ? SAMPLE_SET.pieces[type] : undefined;
    if (sample) {
      ctx.strokeStyle = "rgba(120,130,170,0.45)";
      ctx.lineWidth = W * 0.004;
      ctx.lineCap = "round";
      ctx.setLineDash([W * 0.005, W * 0.012]);
      const at = ([x, y]: [number, number]) => [x * W, (1 - y) * W] as const;
      for (const { pts } of sample.strokes) {
        // midpoint quadratic smoothing, like drawStrokes
        ctx.beginPath();
        ctx.moveTo(...at(pts[0]!));
        for (let i = 1; i < pts.length - 1; i++) {
          const [ax, ay] = at(pts[i]!);
          const [bx, by] = at(pts[i + 1]!);
          ctx.quadraticCurveTo(ax, ay, (ax + bx) / 2, (ay + by) / 2);
        }
        ctx.lineTo(...at(pts[pts.length - 1]!));
        ctx.stroke();
      }
    }
    ctx.restore();
  }
  if (classic) drawClassicPiece(ctx, variant, type, side, W);
  else {
    ctx.save();
    ctx.setLineDash([10, 10]);
    ctx.strokeStyle = "rgba(90,70,50,0.35)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(W * 0.1, W * 0.85);
    ctx.lineTo(W * 0.9, W * 0.85);
    ctx.stroke();
    ctx.restore();
  }
  if (current?.collage) {
    if (s.planes) {
      ctx.drawImage(s.planes.base, 0, 0, W, W);
      drawCollageImages(ctx, current, s.planes, W, false);
      drawStrokes(
        ctx,
        { ...current, strokes: [...strokes, ...(extra ? [extra] : [])] },
        side,
        W
      );
      drawCollageImages(ctx, current, s.planes, W, true);
    }
  } else if (onPaper && !sketch) {
    if (s.paperCut) drawCutout(ctx, s.paperCut, W);
  } else if (!(sketch && current && drawSketchCutout(ctx, current, side, W)))
    drawStrokes(
      ctx,
      {
        v: 1,
        style: "wire",
        strokes: [...strokes, ...(extra ? [extra] : [])],
      },
      side,
      W
    );
  drawStickers(ctx, s.stickers, side, W, {
    alpha: mode === "draw" && !current?.collage ? 0.35 : 1,
  });
  if (s.selectedLayer) {
    const l = s.selectedLayer,
      w = l.width * W,
      h = imageHeight(l) * W;
    ctx.save();
    ctx.translate(l.x * W, (1 - l.y) * W);
    ctx.rotate(-l.rot);
    ctx.strokeStyle = INK.b;
    ctx.lineWidth = 2;
    ctx.setLineDash([10, 6]);
    ctx.strokeRect(-w / 2, -h / 2, w, h);
    ctx.restore();
  }
  const sel = s.selectedSticker;
  if (mode === "decorate" && sel) {
    const w = STICKER_SIZE * sel.scale * W * 0.86;
    ctx.save();
    ctx.translate(sel.x * W, (1 - sel.y) * W);
    ctx.rotate(-sel.rot);
    ctx.setLineDash([12, 8]);
    ctx.strokeStyle = INK.b;
    ctx.lineWidth = 3;
    ctx.strokeRect(-w / 2, -w / 2, w, w);
    ctx.restore();
  }
}
