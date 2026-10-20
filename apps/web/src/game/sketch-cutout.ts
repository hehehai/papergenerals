/**
 * 纸片: a hand drawing cut out of paper like a sticker (the default look of
 * drawn pieces, `display: "sketch"`). The strokes are rendered flat with the
 * workshop's own pen renderer (same colours, widths, side colour for
 * "auto"), then one connected paper shape is cut around them:
 *
 *   ink pixels ─ grow by (gap + border) ─ fill holes ─ shrink by gap (with a
 *   little hand-cut wobble) ─ bridge leftover islands with paper tabs
 *
 * i.e. a morphological closing, so lines that nearly touch, open doodles and
 * closed outlines all become one white sticker with the drawing on it. The
 * front / back / edge layers are the same as every other paper standee
 * (cutout.ts). Cached per strokes + side; 2D only (thumbnails use it too).
 */
import type { PieceDesign, Side, Stroke } from "@papergenerals/game";
import { cpuCanvas } from "./canvas";
import { cutoutLayers, drawCutout, type PaperCutout } from "./cutout";
import { drawStrokes } from "./draw-strokes";

/**
 * Standee size, in world units of a standee of the default height (1.2):
 * the card (border included) is TARGET_H tall — about as tall as a built-in
 * character — unless it would be wider than MAX_W; a tiny doodle is blown
 * up by at most K_MAX (world units per drawing-canvas unit).
 */
const TARGET_H = 1.08;
const MAX_W = 1.12;
const K_MAX = 2.4;
/** Paper border, ink edge and the largest gap closed (world units). */
const BORDER = 0.042;
const OUTLINE = 0.014;
const GAP = 0.05;
/** Longest side of the canvases (px); the paper shape is computed at half. */
const RES = 640;
const MASK = 0.5;

// ---------------------------------------------------------------- helpers

/** Squared Euclidean distance transform (Felzenszwalb & Huttenlocher). */
function edt(seed: Uint8Array, w: number, h: number) {
  const INF = 1e12;
  const grid = new Float64Array(w * h);
  for (let i = 0; i < w * h; i++) grid[i] = seed[i] ? 0 : INF;
  const n = Math.max(w, h);
  const f = new Float64Array(n);
  const d = new Float64Array(n);
  const v = new Int32Array(n);
  const z = new Float64Array(n + 1);
  const pass = (len: number, get: (i: number) => number) => {
    for (let i = 0; i < len; i++) f[i] = get(i);
    let k = 0;
    v[0] = 0;
    z[0] = -Infinity;
    z[1] = Infinity;
    for (let q = 1; q < len; q++) {
      let s =
        (f[q]! + q * q - (f[v[k]!]! + v[k]! * v[k]!)) / (2 * q - 2 * v[k]!);
      while (s <= z[k]!) {
        k--;
        s = (f[q]! + q * q - (f[v[k]!]! + v[k]! * v[k]!)) / (2 * q - 2 * v[k]!);
      }
      k++;
      v[k] = q;
      z[k] = s;
      z[k + 1] = Infinity;
    }
    k = 0;
    for (let q = 0; q < len; q++) {
      while (z[k + 1]! < q) k++;
      d[q] = (q - v[k]!) ** 2 + f[v[k]!]!;
    }
  };
  for (let x = 0; x < w; x++) {
    pass(h, (y) => grid[y * w + x]!);
    for (let y = 0; y < h; y++) grid[y * w + x] = d[y]!;
  }
  for (let y = 0; y < h; y++) {
    pass(w, (x) => grid[y * w + x]!);
    for (let x = 0; x < w; x++) grid[y * w + x] = d[x]!;
  }
  return grid;
}

/** Set every pixel not reachable from the border through `!on` to on. */
function fillHoles(on: Uint8Array, w: number, h: number) {
  const out = new Uint8Array(w * h);
  const stack = new Int32Array(w * h);
  let top = 0;
  const push = (p: number) => {
    if (!on[p] && !out[p]) {
      out[p] = 1;
      stack[top++] = p;
    }
  };
  for (let x = 0; x < w; x++) {
    push(x);
    push((h - 1) * w + x);
  }
  for (let y = 0; y < h; y++) {
    push(y * w);
    push(y * w + w - 1);
  }
  while (top) {
    const p = stack[--top]!;
    const x = p % w;
    if (x > 0) push(p - 1);
    if (x < w - 1) push(p + 1);
    if (p >= w) push(p - w);
    if (p < w * (h - 1)) push(p + w);
  }
  for (let p = 0; p < w * h; p++) if (!out[p]) on[p] = 1;
}

/** 8-connected components of `on`: a label per pixel (0 = off), count. */
function components(on: Uint8Array, w: number, h: number) {
  const label = new Int32Array(w * h);
  const stack = new Int32Array(w * h);
  let count = 0;
  for (let p0 = 0; p0 < w * h; p0++) {
    if (!on[p0] || label[p0]) continue;
    count++;
    label[p0] = count;
    let top = 0;
    stack[top++] = p0;
    while (top) {
      const p = stack[--top]!;
      const x = p % w;
      const y = (p - x) / w;
      for (let dy = -1; dy <= 1; dy++)
        for (let dx = -1; dx <= 1; dx++) {
          const xx = x + dx;
          const yy = y + dy;
          if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue;
          const q = yy * w + xx;
          if (on[q] && !label[q]) {
            label[q] = count;
            stack[top++] = q;
          }
        }
    }
  }
  return { label, count };
}

/**
 * Join paper islands into one piece: repeatedly connect the nearest island
 * to the main piece with a paper tab `r` px wide (Prim over island outlines).
 */
function bridgeIslands(on: Uint8Array, w: number, h: number, r: number) {
  const { label, count } = components(on, w, h);
  if (count < 2) return;
  // outline pixels of each island (subsampled), and island sizes
  const edges: number[][] = Array.from({ length: count + 1 }, () => []);
  const size = new Int32Array(count + 1);
  for (let p = 0; p < w * h; p++) {
    const l = label[p]!;
    if (!l) continue;
    size[l]!++;
    const x = p % w;
    if (
      x === 0 ||
      x === w - 1 ||
      p < w ||
      p >= w * (h - 1) ||
      !on[p - 1] ||
      !on[p + 1] ||
      !on[p - w] ||
      !on[p + w]
    )
      edges[l]!.push(p);
  }
  for (const e of edges) {
    const step = Math.ceil(e.length / 300);
    if (step > 1) {
      const kept = e.filter((_, i) => i % step === 0);
      e.length = 0;
      e.push(...kept);
    }
  }
  let main = 1;
  for (let l = 2; l <= count; l++) if (size[l]! > size[main]!) main = l;
  const joined = new Set([main]);
  while (joined.size < count) {
    let best = Infinity;
    let pair: [number, number, number] = [0, 0, 0];
    for (const a of joined)
      for (let b = 1; b <= count; b++) {
        if (joined.has(b)) continue;
        for (const p of edges[a]!)
          for (const q of edges[b]!) {
            const dx = (p % w) - (q % w);
            const dy = Math.floor(p / w) - Math.floor(q / w);
            const d = dx * dx + dy * dy;
            if (d < best) {
              best = d;
              pair = [p, q, b];
            }
          }
      }
    const [p, q, b] = pair;
    joined.add(b);
    // stamp discs along the segment p → q
    const [x0, y0, x1, y1] = [
      p % w,
      Math.floor(p / w),
      q % w,
      Math.floor(q / w),
    ];
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    const rr = Math.ceil(r);
    for (let i = 0; i <= n; i++) {
      const cx = Math.round(x0 + ((x1 - x0) * i) / n);
      const cy = Math.round(y0 + ((y1 - y0) * i) / n);
      for (let dy = -rr; dy <= rr; dy++)
        for (let dx = -rr; dx <= rr; dx++) {
          if (dx * dx + dy * dy > r * r) continue;
          const xx = cx + dx;
          const yy = cy + dy;
          if (xx >= 0 && yy >= 0 && xx < w && yy < h) on[yy * w + xx] = 1;
        }
    }
  }
}

/** A short stable hash of the strokes (cache keys). */
function hashStrokes(strokes: Stroke[]) {
  const s = JSON.stringify(strokes);
  let a = 0x811c9dc5;
  let b = 0x9747b28c;
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    a = Math.imul(a ^ c, 0x01000193);
    b = Math.imul(b ^ c, 0x5bd1e995);
    b ^= b >>> 15;
  }
  return (a >>> 0).toString(36) + (b >>> 0).toString(36) + s.length;
}

/** Cache key of a drawing's cut-out in a side's colours. */
export const sketchKey = (strokes: Stroke[], side: Side) =>
  `${side}|${hashStrokes(strokes)}`;

// ---------------------------------------------------------------- cut-out

function build(strokes: Stroke[], side: Side): PaperCutout {
  // drawing extents (drawing-canvas units, y up), stroke width included
  let bx0 = Infinity;
  let bx1 = -Infinity;
  let by0 = Infinity;
  let by1 = -Infinity;
  for (const s of strokes) {
    const half = 0.011 * s.width;
    for (const [x, y] of s.pts) {
      bx0 = Math.min(bx0, x - half);
      bx1 = Math.max(bx1, x + half);
      by0 = Math.min(by0, y - half);
      by1 = Math.max(by1, y + half);
    }
  }
  if (!(bx1 > bx0)) throw new Error("empty drawing");
  const dw = Math.max(0.02, bx1 - bx0);
  const dh = Math.max(0.02, by1 - by0);
  // world units per canvas unit, first guess (then border / gap in canvas units)
  const k0 = Math.min(TARGET_H / dh, MAX_W / dw, K_MAX);
  const border = BORDER / k0;
  const outline = OUTLINE / k0;
  const gap = GAP / k0;
  const pad = gap + border + outline + 0.01;
  const x0 = bx0 - pad;
  const y1 = by1 + pad;
  const P = RES / Math.max(dw + 2 * pad, dh + 2 * pad);
  const cw = Math.ceil((dw + 2 * pad) * P);
  const ch = Math.ceil((dh + 2 * pad) * P);
  const design = { v: 1, style: "wire", strokes } satisfies PieceDesign;

  // the drawing, full resolution
  const art = cpuCanvas(cw, ch);
  const actx = art.getContext("2d")!;
  actx.translate(-x0 * P, -(1 - y1) * P);
  drawStrokes(actx, design, side, P);

  // the paper shape, half resolution
  const Pm = P * MASK;
  const mw = Math.ceil(cw * MASK);
  const mh = Math.ceil(ch * MASK);
  const ink = cpuCanvas(mw, mh);
  const ictx = ink.getContext("2d", { willReadFrequently: true })!;
  ictx.translate(-x0 * Pm, -(1 - y1) * Pm);
  drawStrokes(ictx, design, side, Pm);
  const px = ictx.getImageData(0, 0, mw, mh).data;
  const n = mw * mh;
  const seed = new Uint8Array(n);
  for (let p = 0; p < n; p++) seed[p] = px[p * 4 + 3]! > 40 ? 1 : 0;
  const grow = (gap + border) * Pm;
  const shrink = gap * Pm;
  // grow (dilate) by gap + border, fill the inside
  const d1 = edt(seed, mw, mh);
  const on = new Uint8Array(n);
  for (let p = 0; p < n; p++) on[p] = d1[p]! <= grow * grow ? 1 : 0;
  fillHoles(on, mw, mh);
  // shrink back by gap (erode) with a gentle hand-cut wobble
  const off = new Uint8Array(n);
  for (let p = 0; p < n; p++) off[p] = on[p] ? 0 : 1;
  const d2 = edt(off, mw, mh);
  const amp = border * Pm * 0.28;
  const f = 1 / Math.max(4, border * Pm * 2.2);
  const solid = new Uint8Array(n);
  for (let y = 0; y < mh; y++)
    for (let x = 0; x < mw; x++) {
      const p = y * mw + x;
      const wob =
        amp *
        (Math.sin(x * f * 1.3 + y * f * 0.4 + 1.7) * 0.6 +
          Math.sin(y * f * 1.1 - x * f * 0.7 + 4.1) * 0.4);
      solid[p] = Math.sqrt(d2[p]!) > shrink + wob ? 1 : 0;
    }
  bridgeIslands(solid, mw, mh, border * Pm * 0.9);
  fillHoles(solid, mw, mh);
  const mask = cpuCanvas(mw, mh);
  const mctx = mask.getContext("2d")!;
  const img = mctx.createImageData(mw, mh);
  let minX = mw;
  let minY = mh;
  let maxX = -1;
  let maxY = -1;
  for (let y = 0; y < mh; y++)
    for (let x = 0; x < mw; x++) {
      const p = y * mw + x;
      // (scaling up to full resolution smooths the edge)
      img.data[p * 4] = img.data[p * 4 + 1] = img.data[p * 4 + 2] = 255;
      img.data[p * 4 + 3] = solid[p] ? 255 : 0;
      if (solid[p]) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  mctx.putImageData(img, 0, 0);

  // crop to the paper (+ the ink edge) and scale the shape up to full res
  const margin = Math.ceil(outline * P) + 3;
  const cx0 = Math.max(0, Math.floor(minX / MASK) - margin);
  const cy0 = Math.max(0, Math.floor(minY / MASK) - margin);
  const cx1 = Math.min(cw, Math.ceil((maxX + 1) / MASK) + margin);
  const cy1 = Math.min(ch, Math.ceil((maxY + 1) / MASK) + margin);
  const w = cx1 - cx0;
  const h = cy1 - cy0;
  const shapeFull = cpuCanvas(w, h);
  const sctx = shapeFull.getContext("2d")!;
  sctx.imageSmoothingEnabled = true;
  sctx.imageSmoothingQuality = "high";
  sctx.drawImage(mask, -cx0, -cy0, mw / MASK, mh / MASK);
  const artCrop = cpuCanvas(w, h);
  artCrop.getContext("2d")!.drawImage(art, -cx0, -cy0);

  const layers = cutoutLayers(artCrop, shapeFull, {
    border: 0,
    outline: outline * P,
    seed: (strokes.length * 7 + cw) % 97,
    size: RES,
  });
  const region = {
    x0: x0 + cx0 / P,
    x1: x0 + cx1 / P,
    y0: y1 - cy1 / P,
    y1: y1 - cy0 / P,
  };
  const scale = Math.min(
    TARGET_H / (region.y1 - region.y0),
    MAX_W / (region.x1 - region.x0),
    K_MAX
  );
  return { ...layers, region, scale };
}

const cache = new Map<string, PaperCutout>();
const CACHE_MAX = 48;

/** Already cut out (no work to do)? */
export const hasSketchCutout = (strokes: Stroke[], side: Side) =>
  cache.has(sketchKey(strokes, side));

/**
 * A drawing as a paper cut-out; `region` is where it sits on the drawing
 * canvas (stickers keep their canvas coordinates), `scale` sizes the
 * standee. Throws for a drawing without strokes. Browser only.
 */
export function sketchCutout(strokes: Stroke[], side: Side): PaperCutout {
  const key = sketchKey(strokes, side);
  const hit = cache.get(key);
  if (hit) {
    // keep recently used ones (LRU)
    cache.delete(key);
    cache.set(key, hit);
    return hit;
  }
  const out = build(strokes, side);
  cache.set(key, out);
  if (cache.size > CACHE_MAX) cache.delete(cache.keys().next().value!);
  return out;
}

/**
 * Draw a drawing's paper cut-out (纸片) where it sits on the drawing canvas;
 * false if it could not be cut out (then draw the strokes instead).
 */
export function drawSketchCutout(
  ctx: CanvasRenderingContext2D,
  design: PieceDesign,
  side: Side,
  size: number
) {
  try {
    drawCutout(ctx, sketchCutout(design.strokes, side), size);
    return true;
  } catch (error) {
    console.warn("[paper] drawing cut-out failed", error);
    return false;
  }
}
