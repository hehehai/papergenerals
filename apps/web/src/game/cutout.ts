/**
 * 2D paper cut-out layers shared by the standees (AI pictures in paper3d.ts,
 * drawings in sketch-cutout.ts): the shape grown into a white paper border
 * with a wobbly hand-cut ink edge (front), the mirrored plain paper back and
 * the card-edge silhouette. Built-in characters (sets/kit.ts) draw the same
 * layers from their own silhouette code. No three.js here.
 */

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

export function canvas(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(w));
  c.height = Math.max(1, Math.round(h));
  return c;
}

/** The opaque pixels of `src` in one flat colour. */
export function silhouette(src: HTMLCanvasElement, color: string) {
  const c = canvas(src.width, src.height);
  const ctx = c.getContext("2d")!;
  ctx.drawImage(src, 0, 0);
  ctx.globalCompositeOperation = "source-in";
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, c.width, c.height);
  return c;
}

/** Union of the shape shifted around discs of radius r (hand-cut wobble). */
export function dilate(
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
  }: {
    border: number;
    outline: number;
    seed: number;
    size: number;
  }
) {
  const { width: cw, height: ch } = shape;
  const front = canvas(cw, ch);
  const fctx = front.getContext("2d")!;
  dilate(fctx, silhouette(shape, CUT_INK), border + outline, seed);
  dilate(fctx, silhouette(shape, PAPER_WHITE), border, seed);
  fctx.drawImage(art, 0, 0);

  const back = canvas(cw, ch);
  const bctx = back.getContext("2d")!;
  bctx.translate(cw, 0);
  bctx.scale(-1, 1);
  dilate(bctx, silhouette(shape, CUT_INK), border + outline, seed);
  dilate(bctx, silhouette(shape, PAPER_BACK), border, seed);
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

  const edge = canvas(cw, ch);
  dilate(
    edge.getContext("2d")!,
    silhouette(shape, PAPER_EDGE),
    border + outline,
    seed
  );
  return { front, back, edge };
}
