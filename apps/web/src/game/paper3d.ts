/**
 * L1.5 纸片立牌: a picture of the piece (the AI polish result, drawn on a
 * white background) cut out like a sticker — background removed, white
 * cut-out border, thin ink outline — and stood up on the piece disc as a thin
 * card with a paper back and a little folded stand.
 */
import type { BuiltinPieceArt, PieceType, Side } from "@papergenerals/game";
import * as THREE from "three";
import { characterCutout } from "./sets/kit";
import { getLoadedSet, loadSet } from "./sets";

/** Working resolution of the cut-out (longest side of the source image). */
const WORK = 512;
/** White cut-out border and ink outline, in fractions of the image size. */
const BORDER = 0.026;
const OUTLINE = 0.008;
/** Max colour distance from the background still counted as background. */
const BG_TOL = 40;
/** Fringe pixels fade from transparent (BG_TOL) to opaque (BG_TOL + SOFT). */
const SOFT = 80;
/** Opaque blobs smaller than this many pixels (noise, JPEG specks) are dropped. */
const MIN_BLOB = 24;

const PAPER_WHITE = "#fffdf8";
const PAPER_BACK = "#efe6d2";
const PAPER_EDGE = "#cdbd9c";
const INK = "#2b2420";

/** World thickness of the card (gap between front and back). */
export const CARD_THICKNESS = 0.02;
/** Standee height limits (world units) — wire figures are ≤ 1.2 too. */
const MAX_H = 1.2;
const MIN_H = 0.75;
const MAX_W = 1.35;

export interface PaperCutout {
  /** Art + white border + ink outline, transparent around the shape. */
  front: HTMLCanvasElement;
  /** Mirrored plain paper back with the same outline. */
  back: HTMLCanvasElement;
  /** Flat silhouette in the card-edge colour (thickness layers). */
  edge: HTMLCanvasElement;
  /** Region of the source image the canvases cover (normalised, y up). */
  region: { x0: number; x1: number; y0: number; y1: number };
}

// ---------------------------------------------------------------- 2D cut-out

function canvas(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(w));
  c.height = Math.max(1, Math.round(h));
  return c;
}

function silhouette(src: HTMLCanvasElement, color: string) {
  const c = canvas(src.width, src.height);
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
  const dirs = 28;
  for (const k of [1, 0.75, 0.5, 0.25])
    for (let i = 0; i < dirs; i++) {
      const a = (i / dirs) * Math.PI * 2 + seed;
      const rr = r * k * (1 + Math.sin(a * 3 + seed) * 0.07);
      ctx.drawImage(sil, Math.cos(a) * rr, Math.sin(a) * rr);
    }
  ctx.drawImage(sil, 0, 0);
}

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
export function makeCutout(img: CanvasImageSource & { width: number }) {
  const iw = (img as HTMLImageElement).naturalWidth || img.width;
  const ih =
    (img as HTMLImageElement).naturalHeight ||
    (img as HTMLCanvasElement).height;
  const s = WORK / Math.max(iw, ih);
  const w = Math.max(1, Math.round(iw * s));
  const h = Math.max(1, Math.round(ih * s));
  const src = canvas(w, h);
  const sctx = src.getContext("2d", { willReadFrequently: true })!;
  sctx.drawImage(img, 0, 0, w, h);
  const data = sctx.getImageData(0, 0, w, h);
  const alpha = removeBackground(data);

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
  const art = canvas(w, h);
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
  const crop = canvas(cw, ch);
  crop.getContext("2d")!.drawImage(art, -x0, -y0);

  const seed = (iw * 7 + ih * 13) % 97;
  const front = canvas(cw, ch);
  const fctx = front.getContext("2d")!;
  dilate(fctx, silhouette(crop, INK), border + outline, seed);
  dilate(fctx, silhouette(crop, PAPER_WHITE), border, seed);
  fctx.drawImage(crop, 0, 0);

  const back = canvas(cw, ch);
  const bctx = back.getContext("2d")!;
  bctx.translate(cw, 0);
  bctx.scale(-1, 1);
  dilate(bctx, silhouette(crop, INK), border + outline, seed);
  dilate(bctx, silhouette(crop, PAPER_BACK), border, seed);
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
    silhouette(crop, PAPER_EDGE),
    border + outline,
    seed
  );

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

// ---------------------------------------------------------------- loading

export interface PaperAsset {
  cutout: PaperCutout;
  front: THREE.MeshBasicMaterial;
  back: THREE.MeshBasicMaterial;
  edge: THREE.MeshBasicMaterial;
  depth: THREE.MeshDepthMaterial;
}

const assets = new Map<string, PaperAsset>();
const pending = new Map<string, Promise<PaperAsset>>();

function texture(c: HTMLCanvasElement) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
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

function assetFromCutout(cutout: PaperCutout): PaperAsset {
  const frontMap = texture(cutout.front);
  const shape = { alphaTest: 0.5, alphaToCoverage: true };
  return {
    cutout,
    front: new THREE.MeshBasicMaterial({ map: frontMap, ...shape }),
    back: new THREE.MeshBasicMaterial({
      map: texture(cutout.back),
      ...shape,
    }),
    edge: new THREE.MeshBasicMaterial({
      map: texture(cutout.edge),
      side: THREE.DoubleSide,
      ...shape,
    }),
    depth: new THREE.MeshDepthMaterial({
      depthPacking: THREE.RGBADepthPacking,
      map: frontMap,
      alphaTest: 0.5,
    }),
  };
}

const builtins = new Map<string, PaperAsset>();

/**
 * A built-in character (森林套装, 海洋派对…) as a paper standee asset: drawn
 * on the client, synchronously, once per art id + piece type + side; the 32
 * pieces of a game share 14 of them. Null while the set's chunk is not
 * loaded yet (see `ensureSetsLoaded` / `loadBuiltinPaperArt`).
 */
export function builtinPaperArt(
  art: BuiltinPieceArt,
  type: PieceType,
  side: Side
): PaperAsset | null {
  const key = `${art.id}|${type}|${side}`;
  let asset = builtins.get(key);
  if (!asset) {
    const def = getLoadedSet(art.id);
    if (!def) return null;
    asset = assetFromCutout(characterCutout(def, type, side));
    builtins.set(key, asset);
  }
  return asset;
}

/** Load the character's set chunk, then build its standee asset. */
export async function loadBuiltinPaperArt(
  art: BuiltinPieceArt,
  type: PieceType,
  side: Side
): Promise<PaperAsset> {
  await loadSet(art.id);
  return builtinPaperArt(art, type, side)!;
}

/** Already processed art (no flash of the fallback when rebuilding). */
export function peekPaperArt(url: string) {
  return assets.get(url) ?? null;
}

/** Load + cut out a piece picture once per URL. */
export function loadPaperArt(url: string): Promise<PaperAsset> {
  const hit = assets.get(url);
  if (hit) return Promise.resolve(hit);
  let p = pending.get(url);
  if (!p) {
    p = loadImage(url)
      .then((img) => {
        const asset = assetFromCutout(makeCutout(img));
        assets.set(url, asset);
        return asset;
      })
      .finally(() => pending.delete(url));
    pending.set(url, p);
  }
  return p;
}

// ---------------------------------------------------------------- 3D standee

/**
 * How picture coordinates (normalised, y up — the same as drawing-canvas
 * coordinates, since the picture was made from the drawing) map onto the
 * standee: world = ((x - cx) * k, (y - minY) * k). Stickers use it too.
 */
export function paperFrame(asset: PaperAsset, height = MAX_H) {
  const { x0, x1, y0, y1 } = asset.cutout.region;
  const w = x1 - x0;
  const h = y1 - y0;
  let k = height;
  if (h * k < MIN_H * (height / MAX_H)) k = (MIN_H * (height / MAX_H)) / h;
  k = Math.min(k, height / h, (MAX_W * (height / MAX_H)) / w);
  // the card's bottom edge sinks a hair into the disc
  return { cx: (x0 + x1) / 2, minY: y0 + 2 / WORK, k };
}

const unitPlane = new THREE.PlaneGeometry(1, 1);
unitPlane.translate(0, 0.5, 0);
unitPlane.userData.shared = true;

let standMaterial: THREE.MeshBasicMaterial | null = null;
function standMat() {
  if (standMaterial) return standMaterial;
  const c = canvas(64, 128);
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.moveTo(14, 2);
  ctx.lineTo(50, 2);
  ctx.lineTo(62, 126);
  ctx.lineTo(2, 126);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PAPER_BACK;
  ctx.beginPath();
  ctx.moveTo(17, 6);
  ctx.lineTo(47, 6);
  ctx.lineTo(57, 122);
  ctx.lineTo(7, 122);
  ctx.closePath();
  ctx.fill();
  standMaterial = new THREE.MeshBasicMaterial({
    map: texture(c),
    side: THREE.DoubleSide,
    alphaTest: 0.5,
  });
  return standMaterial;
}

/** The paper card standing at the origin, its bottom on y = 0, facing +z. */
export function buildPaperStandee(asset: PaperAsset, height = MAX_H) {
  const group = new THREE.Group();
  group.name = "paper";
  const { x0, x1, y0, y1 } = asset.cutout.region;
  const { cx, minY, k } = paperFrame(asset, height);
  const w = (x1 - x0) * k;
  const h = (y1 - y0) * k;
  const card = new THREE.Group();
  card.position.set(((x0 + x1) / 2 - cx) * k, (y0 - minY) * k, 0);
  card.scale.set(w, h, 1);
  const t = CARD_THICKNESS * (height / MAX_H);
  const front = new THREE.Mesh(unitPlane, asset.front);
  front.position.z = t / 2;
  front.castShadow = true;
  front.customDepthMaterial = asset.depth;
  const back = new THREE.Mesh(unitPlane, asset.back);
  back.rotation.y = Math.PI;
  back.position.z = -t / 2;
  card.add(front, back);
  // a few silhouette layers in between read as the card's cut edge
  for (const z of [-0.25, 0, 0.25]) {
    const e = new THREE.Mesh(unitPlane, asset.edge);
    e.position.z = z * t;
    card.add(e);
  }
  group.add(card);

  // folded paper stand behind the card
  // (its foot on the disc, leaning forward until its top meets the card)
  const sh = Math.min(0.45, h * 0.42);
  const lean = 0.38;
  const stand = new THREE.Mesh(unitPlane, standMat());
  stand.scale.set(Math.min(0.32, w * 0.4), sh, 1);
  stand.rotation.x = lean;
  stand.position.set(0, 0, -t / 2 - sh * Math.sin(lean));
  stand.castShadow = true;
  group.add(stand);
  return group;
}
