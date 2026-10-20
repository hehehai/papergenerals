import type {
  ImageLayer,
  ImageMaskStroke,
  PieceDesign,
  Side,
  SetPieceType,
  CustomPieceArt,
} from "@papergenerals/game";
import { cpuCanvas } from "./canvas";
import { drawStrokes } from "./draw-strokes";
import {
  canvasBlob,
  decodeImage,
  putPreviewBlob,
  sourceBlob,
} from "./image-assets";

/** Coordinates in the original image; crop and placement never alter the mask. */
export function paintMask(
  ctx: CanvasRenderingContext2D,
  stroke: ImageMaskStroke,
  w: number,
  h: number
) {
  ctx.save();
  ctx.globalCompositeOperation =
    stroke.mode === "erase" ? "destination-out" : "source-over";
  ctx.strokeStyle = ctx.fillStyle = "#fff";
  ctx.lineCap = ctx.lineJoin = "round";
  ctx.lineWidth = stroke.radius * Math.min(w, h) * 2;
  const [first, ...rest] = stroke.pts;
  if (first) {
    ctx.beginPath();
    ctx.moveTo(first[0] * w, first[1] * h);
    for (const [x, y] of rest) ctx.lineTo(x * w, y * h);
    if (rest.length) ctx.stroke();
    ctx.beginPath();
    ctx.arc(first[0] * w, first[1] * h, ctx.lineWidth / 2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
export function imageMask(img: HTMLImageElement, strokes: ImageMaskStroke[]) {
  const mask = cpuCanvas(img.width, img.height);
  const m = mask.getContext("2d")!;
  m.fillStyle = "#fff";
  m.fillRect(0, 0, mask.width, mask.height);
  for (const stroke of strokes) paintMask(m, stroke, mask.width, mask.height);
  return mask;
}
export function maskedImage(img: HTMLImageElement, strokes: ImageMaskStroke[]) {
  const mask = imageMask(img, strokes);
  const result = cpuCanvas(img.width, img.height);
  const ctx = result.getContext("2d")!;
  ctx.drawImage(img, 0, 0);
  ctx.globalCompositeOperation = "destination-in";
  ctx.drawImage(mask, 0, 0);
  return result;
}
const layers = new Map<string, Promise<HTMLCanvasElement>>();
export function loadImageLayer(layer: Pick<ImageLayer, "source" | "mask">) {
  const key = JSON.stringify([layer.source, layer.mask]);
  let pending = layers.get(key);
  if (!pending) {
    pending = sourceBlob(layer.source)
      .then(decodeImage)
      .then((img) => maskedImage(img, layer.mask));
    layers.set(key, pending);
    pending.catch(() => layers.delete(key));
    // Bound decoded pixel memory during long editing sessions.
    if (layers.size > 12) layers.delete(layers.keys().next().value!);
  }
  return pending;
}
export function imageHeight(layer: ImageLayer) {
  return ((layer.width / layer.aspect) * layer.crop.h) / layer.crop.w;
}
export function imageLocalPoint(layer: ImageLayer, x: number, y: number) {
  const dx = x - layer.x,
    dy = y - layer.y;
  const c = Math.cos(layer.rot),
    s = Math.sin(layer.rot);
  return {
    x: (dx * c + dy * s) / layer.width + 0.5,
    y: 0.5 - (-dx * s + dy * c) / imageHeight(layer),
  };
}
export function hitImage(layer: ImageLayer, x: number, y: number) {
  const p = imageLocalPoint(layer, x, y);
  return p.x >= 0 && p.x <= 1 && p.y >= 0 && p.y <= 1;
}
export function drawImageLayer(
  ctx: CanvasRenderingContext2D,
  layer: ImageLayer,
  img: HTMLCanvasElement,
  size: number
) {
  const { x, y, w, h } = layer.crop;
  const width = layer.width * size,
    height = imageHeight(layer) * size;
  ctx.save();
  ctx.translate(layer.x * size, (1 - layer.y) * size);
  ctx.rotate(-layer.rot);
  ctx.drawImage(
    img,
    x * img.width,
    y * img.height,
    w * img.width,
    h * img.height,
    -width / 2,
    -height / 2,
    width,
    height
  );
  ctx.restore();
}
export interface PreparedCollage {
  base: HTMLCanvasElement;
  images: HTMLCanvasElement[];
}
/** Decode, mask and cut a collage once. Pointer movement only redraws transforms. */
export async function prepareCollage(
  design: PieceDesign,
  type: SetPieceType,
  side: Side,
  size = 840
): Promise<PreparedCollage> {
  if (!design.collage) throw new Error("Missing collage");
  const baseCanvas = cpuCanvas(size, size),
    ctx = baseCanvas.getContext("2d")!;
  const base = design.collage.base;
  if (base) {
    const paper = await import("./paper3d");
    const asset =
      base.kind === "builtin"
        ? await paper.loadBuiltinPaperArt(base, type, side)
        : await paper.loadPaperArt(
            side === "b" ? (base.urlB ?? base.url) : base.url
          );
    const { front, region: r } = asset.cutout;
    ctx.drawImage(
      front,
      r.x0 * size,
      (1 - r.y1) * size,
      (r.x1 - r.x0) * size,
      (r.y1 - r.y0) * size
    );
  }
  return {
    base: baseCanvas,
    images: await Promise.all(design.collage.images.map(loadImageLayer)),
  };
}
export function drawCollageImages(
  ctx: CanvasRenderingContext2D,
  design: PieceDesign,
  prepared: PreparedCollage,
  size: number,
  aboveInk: boolean
) {
  design.collage?.images.forEach((layer, i) => {
    if (layer.aboveInk === aboveInk)
      drawImageLayer(ctx, layer, prepared.images[i]!, size);
  });
}
export async function renderCollagePlanes(
  design: PieceDesign,
  type: SetPieceType,
  side: Side,
  size = 840
) {
  const prepared = await prepareCollage(design, type, side, size);
  const under = cpuCanvas(size, size),
    ctx = under.getContext("2d")!;
  ctx.drawImage(prepared.base, 0, 0);
  drawCollageImages(ctx, design, prepared, size, false);
  const over = cpuCanvas(size, size);
  drawCollageImages(over.getContext("2d")!, design, prepared, size, true);
  return { under, over };
}
export async function renderCollage(
  design: PieceDesign,
  type: SetPieceType,
  side: Side,
  size = 840
) {
  const { under, over } = await renderCollagePlanes(design, type, side, size);
  const ctx = under.getContext("2d")!;
  drawStrokes(ctx, design, side, size);
  ctx.drawImage(over, 0, 0);
  return under;
}
export function collageKey(design: PieceDesign, type: SetPieceType) {
  return JSON.stringify([type, design.collage, design.strokes]);
}
const renders = new Map<string, Promise<CustomPieceArt>>();
export function renderCollageArt(design: PieceDesign, type: SetPieceType) {
  const key = collageKey(design, type);
  let pending = renders.get(key);
  if (!pending) {
    pending = Promise.all(
      (["r", "b"] as const).map(async (side) => {
        const cv = await renderCollage(design, type, side);
        const hash = await putPreviewBlob(await canvasBlob(cv));
        return `/media/custom/${hash}.png`;
      })
    ).then(([url, urlB]) => ({
      kind: "custom" as const,
      url: url!,
      urlB: urlB!,
    }));
    renders.set(key, pending);
    pending.catch(() => renders.delete(key));
    if (renders.size > 12) renders.delete(renders.keys().next().value!);
  }
  return pending;
}
