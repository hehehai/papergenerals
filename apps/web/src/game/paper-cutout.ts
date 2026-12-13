/** AI and custom standee art shared by the workshop and the 3D renderer. */
import {
  aiArtUrlOf,
  type PieceArt,
  type SetPieceType,
  type Side,
} from "@papergenerals/game";
import { cpuCanvas } from "./canvas";
import {
  cutoutLayers,
  preserveInteriorHoles,
  type PaperCutout,
} from "./cutout";
import { loadCustomImage } from "./image-assets";

/** Working resolution of the cut-out (longest side of the source image). */
export const WORK = 512;
/** White cut-out border and ink outline, in fractions of the image size. */
const BORDER = 0.026;
const OUTLINE = 0.008;
/** Max colour distance from the background still counted as background. */
const BG_TOL = 40;
/** Fringe pixels fade from transparent (BG_TOL) to opaque (BG_TOL + SOFT). */
const SOFT = 80;
/** Opaque blobs smaller than this many pixels (noise, JPEG specks) are dropped. */
const MIN_BLOB = 24;

/** Median colour of the image border = the background to remove. */
function borderColor(d: Uint8ClampedArray, w: number, h: number) {
  const rs: number[] = [];
  const gs: number[] = [];
  const bs: number[] = [];
  const add = (x: number, y: number) => {
    const i = (y * w + x) * 4;
    rs.push(d[i]!);
    gs.push(d[i + 1]!);
    bs.push(d[i + 2]!);
  };
  for (let x = 0; x < w; x += 2) {
    add(x, 0);
    add(x, h - 1);
  }
  for (let y = 0; y < h; y += 2) {
    add(0, y);
    add(w - 1, y);
  }
  const med = (a: number[]) => a.sort((p, q) => p - q)[a.length >> 1]!;
  return [med(rs), med(gs), med(bs)] as const;
}

/**
 * Make the background around the subject transparent: flood fill from the
 * borders through pixels close to the background colour (interior whites —
 * eyes, a white belly — stay), soften the fringe and drop specks.
 * Returns the alpha channel; the RGB of fringe pixels is un-blended in place.
 */
function removeBackground(img: ImageData) {
  const { width: w, height: h, data: d } = img;
  const n = w * h;
  const alpha = new Uint8Array(n).fill(255);
  const [R, G, B] = borderColor(d, w, h);
  // A dark or busy border: not a "picture on white" — keep the whole card.
  if (0.3 * R + 0.59 * G + 0.11 * B < 170) return alpha;
  const dist = new Uint8Array(n);
  for (let p = 0; p < n; p++) {
    const i = p * 4;
    dist[p] = Math.max(
      Math.abs(d[i]! - R),
      Math.abs(d[i + 1]! - G),
      Math.abs(d[i + 2]! - B)
    );
  }
  // flood fill (4-connected) from every border pixel near the background
  const bg = new Uint8Array(n);
  const stack = new Int32Array(n);
  let top = 0;
  const seed = (p: number) => {
    if (!bg[p] && dist[p]! < BG_TOL) {
      bg[p] = 1;
      stack[top++] = p;
    }
  };
  for (let x = 0; x < w; x++) {
    seed(x);
    seed((h - 1) * w + x);
  }
  for (let y = 0; y < h; y++) {
    seed(y * w);
    seed(y * w + w - 1);
  }
  while (top) {
    const p = stack[--top]!;
    const x = p % w;
    if (x > 0) seed(p - 1);
    if (x < w - 1) seed(p + 1);
    if (p >= w) seed(p - w);
    if (p < n - w) seed(p + w);
  }
  for (let p = 0; p < n; p++) if (bg[p]) alpha[p] = 0;

  // soft fringe: opaque pixels touching the background fade by distance
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const p = y * w + x;
      if (bg[p]) continue;
      let edge = false;
      for (let dy = -1; dy <= 1 && !edge; dy++)
        for (let dx = -1; dx <= 1; dx++) {
          const xx = x + dx;
          const yy = y + dy;
          if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue;
          if (bg[yy * w + xx]) {
            edge = true;
            break;
          }
        }
      if (!edge) continue;
      const a = Math.min(1, Math.max(0.15, (dist[p]! - BG_TOL) / SOFT + 0.15));
      alpha[p] = Math.round(a * 255);
      const i = p * 4;
      // un-blend from the background colour so no white halo is left
      d[i] = Math.max(0, Math.min(255, (d[i]! - R * (1 - a)) / a));
      d[i + 1] = Math.max(0, Math.min(255, (d[i + 1]! - G * (1 - a)) / a));
      d[i + 2] = Math.max(0, Math.min(255, (d[i + 2]! - B * (1 - a)) / a));
    }

  // drop tiny opaque blobs (8-connected components)
  const seen = new Uint8Array(n);
  const comp: number[] = [];
  for (let p0 = 0; p0 < n; p0++) {
    if (seen[p0] || !alpha[p0]) continue;
    comp.length = 0;
    seen[p0] = 1;
    stack[0] = p0;
    top = 1;
    while (top) {
      const p = stack[--top]!;
      comp.push(p);
      const x = p % w;
      const y = (p - x) / w;
      for (let dy = -1; dy <= 1; dy++)
        for (let dx = -1; dx <= 1; dx++) {
          const xx = x + dx;
          const yy = y + dy;
          if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue;
          const q = yy * w + xx;
          if (!seen[q] && alpha[q]) {
            seen[q] = 1;
            stack[top++] = q;
          }
        }
    }
    if (comp.length < MIN_BLOB) for (const p of comp) alpha[p] = 0;
  }
  return alpha;
}

/** Cut a picture out (see module doc). Throws when nothing is left. */
export function makeCutout(
  img: CanvasImageSource & { width: number },
  preserveAlpha = false
) {
  const iw = (img as HTMLImageElement).naturalWidth || img.width;
  const ih =
    (img as HTMLImageElement).naturalHeight ||
    (img as HTMLCanvasElement).height;
  const s = WORK / Math.max(iw, ih);
  const w = Math.max(1, Math.round(iw * s));
  const h = Math.max(1, Math.round(ih * s));
  const src = cpuCanvas(w, h);
  const sctx = src.getContext("2d", { willReadFrequently: true })!;
  sctx.drawImage(img, 0, 0, w, h);
  const data = sctx.getImageData(0, 0, w, h);
  const alpha = preserveAlpha
    ? Uint8Array.from({ length: w * h }, (_, i) => data.data[i * 4 + 3]!)
    : removeBackground(data);

  let minX = w;
  let minY = h;
  let maxX = -1;
  let maxY = -1;
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const a = alpha[y * w + x]!;
      data.data[(y * w + x) * 4 + 3] = a;
      if (a > 25) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  if (maxX < 0) throw new Error("empty picture");
  const art = cpuCanvas(w, h);
  art.getContext("2d")!.putImageData(data, 0, 0);

  const size = Math.max(w, h);
  const border = Math.max(3, size * BORDER);
  const outline = Math.max(1.5, size * OUTLINE);
  const pad = Math.ceil(border + outline + 3);
  const x0 = minX - pad;
  const y0 = minY - pad;
  const cw = maxX - minX + 1 + pad * 2;
  const ch = maxY - minY + 1 + pad * 2;
  // the shape, cropped
  const crop = cpuCanvas(cw, ch);
  crop.getContext("2d")!.drawImage(art, -x0, -y0);

  const seed = (iw * 7 + ih * 13) % 97;
  const { front, back, edge } = cutoutLayers(crop, crop, {
    border,
    outline,
    seed,
    size,
  });

  if (preserveAlpha) preserveInteriorHoles(crop, front, back, edge);

  return {
    front,
    back,
    edge,
    region: {
      x0: x0 / w,
      x1: (x0 + cw) / w,
      y0: 1 - (y0 + ch) / h,
      y1: 1 - y0 / h,
    },
  } satisfies PaperCutout;
}

function loadImage(url: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.decoding = "async";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`failed to load ${url}`));
    img.src = url;
  });
}

// One URL cache for both renderers. The 3D side can release its materials
// on eviction, even when the next load comes from a 2D-only view.
const cutouts = new Map<string, PaperCutout>();
const pending = new Map<string, Promise<PaperCutout>>();
export const onCutoutEvicted = new WeakMap<PaperCutout, () => void>();

export function peekPaperCutout(url: string) {
  return cutouts.get(url) ?? null;
}

/** Load + cut out a piece picture once per URL. */
export function loadPaperCutout(url: string): Promise<PaperCutout> {
  const hit = cutouts.get(url);
  if (hit) return Promise.resolve(hit);
  let p = pending.get(url);
  if (!p) {
    const custom = url.startsWith("/media/custom/");
    p = (custom ? loadCustomImage(url) : loadImage(url))
      .then((img) => {
        const cutout = makeCutout(img, custom);
        cutouts.set(url, cutout);
        if (cutouts.size > 48) {
          const [oldKey, old] = cutouts.entries().next().value!;
          cutouts.delete(oldKey);
          onCutoutEvicted.get(old)?.();
        }
        return cutout;
      })
      .finally(() => pending.delete(url));
    pending.set(url, p);
  }
  return p;
}

/** Flat art for the workshop's piece previews and collage backgrounds. */
export async function loadArtCutout(
  art: PieceArt,
  type: SetPieceType,
  side: Side
): Promise<PaperCutout> {
  if (art.kind !== "builtin") return loadPaperCutout(aiArtUrlOf(art, side));
  const [{ loadSet }, { characterCutout }] = await Promise.all([
    import("./sets"),
    import("./sets/cutout"),
  ]);
  return characterCutout(await loadSet(art.id), type, side);
}
