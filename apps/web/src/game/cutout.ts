/**
 * 2D paper cut-out layers shared by the standees (AI pictures in paper3d.ts,
 * drawings in sketch-cutout.ts): the shape grown into a white paper border
 * with a wobbly hand-cut ink edge (front), the mirrored plain paper back and
 * the card-edge silhouette. Built-in characters (sets/kit.ts) draw the same
 * layers from their own silhouette code. No three.js here.
 */
import { cpuCanvas } from "./canvas";

export const PAPER_WHITE = "#fffdf8";
export const PAPER_BACK = "#efe6d2";
export const PAPER_EDGE = "#cdbd9c";
export const CUT_INK = "#2b2420";

export interface PaperCutout {
  /** Art + white border + ink outline, transparent around the shape. */
  front: HTMLCanvasElement;
  /** Mirrored plain paper back with the same outline. */
  back: HTMLCanvasElement;
  /** Flat silhouette in the card-edge colour (thickness layers). */
  edge: HTMLCanvasElement;
  /** Region of the source image the canvases cover (normalised, y up). */
  region: { x0: number; x1: number; y0: number; y1: number };
  /**
   * World units per region unit for a standee of the default height (1.2).
   * Omitted = fit the region like a picture (see `paperFrame`).
   */
  scale?: number;
}

/** The opaque pixels of `src` in one flat colour. */
function silhouette(src: HTMLCanvasElement, color: string) {
  const c = cpuCanvas(src.width, src.height);
  const ctx = c.getContext("2d")!;
  ctx.drawImage(src, 0, 0);
  ctx.globalCompositeOperation = "source-in";
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, c.width, c.height);
  return c;
}

/** Union of the shape shifted around discs of radius r (hand-cut wobble). */
function dilate(
  ctx: CanvasRenderingContext2D,
  sil: HTMLCanvasElement,
  r: number,
  seed: number
) {
  if (r > 0) {
    const dirs = 28;
    for (const k of [1, 0.75, 0.5, 0.25])
      for (let i = 0; i < dirs; i++) {
        const a = (i / dirs) * Math.PI * 2 + seed;
        const rr = r * k * (1 + Math.sin(a * 3 + seed) * 0.07);
        ctx.drawImage(sil, Math.cos(a) * rr, Math.sin(a) * rr);
      }
  }
  ctx.drawImage(sil, 0, 0);
}

/**
 * Front / back / edge canvases of a cut-out: `shape` grown by `border` is
 * the white paper, by `border + outline` the ink edge; `art` goes on top
 * (all canvases the same size). `size` scales the back's pencil hatching.
 */
export function cutoutLayers(
  art: HTMLCanvasElement,
  shape: HTMLCanvasElement,
  {
    border,
    outline,
    seed,
    size,
    paperColor = PAPER_WHITE,
    outlineColor = CUT_INK,
    backColor = PAPER_BACK,
    edgeColor = PAPER_EDGE,
  }: {
    border: number;
    outline: number;
    seed: number;
    size: number;
    paperColor?: string;
    outlineColor?: string;
    backColor?: string;
    edgeColor?: string;
  }
) {
  const { width: cw, height: ch } = shape;
  const front = cpuCanvas(cw, ch);
  const fctx = front.getContext("2d")!;
  dilate(fctx, silhouette(shape, outlineColor), border + outline, seed);
  dilate(fctx, silhouette(shape, paperColor), border, seed);
  fctx.drawImage(art, 0, 0);

  const back = cpuCanvas(cw, ch);
  const bctx = back.getContext("2d")!;
  bctx.translate(cw, 0);
  bctx.scale(-1, 1);
  dilate(bctx, silhouette(shape, outlineColor), border + outline, seed);
  dilate(bctx, silhouette(shape, backColor), border, seed);
  // faint pencil hatching on the back so it reads as paper
  bctx.setTransform(1, 0, 0, 1, 0, 0);
  bctx.globalCompositeOperation = "source-atop";
  bctx.strokeStyle = "rgba(140,120,90,0.12)";
  bctx.lineWidth = Math.max(1, size * 0.003);
  for (let k = -ch; k < cw; k += Math.max(6, size * 0.018)) {
    bctx.beginPath();
    bctx.moveTo(k, ch);
    bctx.lineTo(k + ch, 0);
    bctx.stroke();
  }

  const edge = cpuCanvas(cw, ch);
  dilate(
    edge.getContext("2d")!,
    silhouette(shape, edgeColor),
    border + outline,
    seed
  );
  return { front, back, edge };
}

/** Keep enclosed transparent holes open when a paper border grows around art. */
export function preserveInteriorHoles(
  source: HTMLCanvasElement,
  front: HTMLCanvasElement,
  back: HTMLCanvasElement,
  edge: HTMLCanvasElement
) {
  const w = source.width,
    h = source.height,
    n = w * h;
  const src = source.getContext("2d")!.getImageData(0, 0, w, h).data;
  const outside = new Uint8Array(n),
    queue = new Int32Array(n);
  let head = 0,
    tail = 0;
  const add = (p: number) => {
    if (!outside[p] && src[p * 4 + 3]! < 255) {
      outside[p] = 1;
      queue[tail++] = p;
    }
  };
  for (let x = 0; x < w; x++) {
    add(x);
    add((h - 1) * w + x);
  }
  for (let y = 0; y < h; y++) {
    add(y * w);
    add(y * w + w - 1);
  }
  while (head < tail) {
    const p = queue[head++]!,
      x = p % w;
    if (x > 0) add(p - 1);
    if (x < w - 1) add(p + 1);
    if (p >= w) add(p - w);
    if (p + w < n) add(p + w);
  }
  const holes = cpuCanvas(w, h),
    ctx = holes.getContext("2d")!,
    data = ctx.createImageData(w, h);
  for (let p = 0; p < n; p++)
    if (!outside[p]) data.data[p * 4 + 3] = 255 - src[p * 4 + 3]!;
  ctx.putImageData(data, 0, 0);
  for (const target of [front, edge, back]) {
    const t = target.getContext("2d")!;
    t.save();
    t.globalCompositeOperation = "destination-out";
    if (target === back) {
      t.translate(w, 0);
      t.scale(-1, 1);
    }
    t.drawImage(holes, 0, 0);
    t.restore();
  }
}

/** Draw a cut-out where it sits on the drawing canvas (canvas coords). */
export function drawCutout(
  ctx: CanvasRenderingContext2D,
  cutout: PaperCutout,
  size: number
) {
  const { x0, x1, y0, y1 } = cutout.region;
  ctx.drawImage(
    cutout.front,
    x0 * size,
    (1 - y1) * size,
    (x1 - x0) * size,
    (y1 - y0) * size
  );
}
