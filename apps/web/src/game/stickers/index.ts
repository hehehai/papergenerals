/**
 * Doodle sticker library: each sticker is drawn procedurally with the
 * hand-drawn helpers (pencil outlines + colored-pencil hatching, ./kit.ts)
 * and then "cut out" of paper: a white border with a wobbly ink edge around
 * it. Stickers live in category files (`cat-<id>.ts`, one tab of the
 * workshop picker each); see docs/套装与贴纸开发.md.
 *
 * Adding stickers: new entries in a category file + the ids appended to
 * `STICKER_IDS` (packages/game/src/design.ts) + their names in
 * ./stickers.content.ts. A new category: a new `cat-<id>.ts` + one line in
 * `STICKER_CATEGORIES` below + its tab name in ./stickers.content.ts.
 */
import { type Side, type Sticker, type StickerId } from "@papergenerals/game";
import { setSeed, sideColor } from "../art";
import { ArtCache } from "../art-cache";
import { cpuCanvas } from "../canvas";
import accessory from "./cat-accessory";
import face from "./cat-face";
import headwear from "./cat-headwear";
import nature from "./cat-nature";
import festival from "./cat-festival";
import effects from "./cat-effects";
import { type AnyStickerCategory, type Ctx, INK, type StickerDef } from "./kit";

/** The picker's tabs, in order. */
export const STICKER_CATEGORIES = [
  headwear,
  face,
  accessory,
  nature,
  festival,
  effects,
] as const satisfies readonly AnyStickerCategory[];

// Every id of STICKER_IDS must be drawn by exactly one category: a missing
// one is a type error here (naming the id).
type Covered = (typeof STICKER_CATEGORIES)[number] extends infer C
  ? C extends { stickers: infer S }
    ? keyof S
    : never
  : never;
const allCovered: [Exclude<StickerId, Covered>] extends [never]
  ? true
  : Exclude<StickerId, Covered> = true;
void allCovered;

/** Every sticker's definition by id. */
export const STICKERS = Object.assign(
  {},
  ...STICKER_CATEGORIES.map((c) => c.stickers as Record<string, StickerDef>)
) as Record<StickerId, StickerDef>;

/** Default colour per sticker (names: stickers.content.ts). */
export const STICKER_INFO: Record<StickerId, { color: string }> = STICKERS;

/** The sticker ids of a category, in its file's order. */
export const stickerIdsOf = (c: AnyStickerCategory) =>
  Object.keys(c.stickers) as StickerId[];

/** The category a sticker belongs to. */
export const stickerCategoryOf = (id: StickerId): AnyStickerCategory =>
  STICKER_CATEGORIES.find((c) => id in c.stickers)!;

/**
 * Tint choices for stickers (undefined = the sticker's own colour), with the
 * key of their name in stickers.content.ts `colors`.
 */
export const STICKER_COLORS = [
  [undefined, "original"],
  ["auto", "auto"],
  ["#e03131", "red"],
  ["#f06595", "pink"],
  ["#f2b705", "gold"],
  ["#37b24d", "green"],
  ["#339af0", "sky"],
  ["#5f3dc4", "purple"],
  ["#2b2420", "ink"],
] as const satisfies readonly [Sticker["color"], string][];
export type StickerColorName = (typeof STICKER_COLORS)[number][1];

/** Texture size (px) of one sticker; the art lives in a 100-unit box. */
const STICKER_PX = 256;
const UNIT = STICKER_PX / 116;

export function stickerColor(s: Pick<Sticker, "id" | "color">, side: Side) {
  if (!s.color) return STICKERS[s.id].color;
  return s.color === "auto" ? sideColor(side) : s.color;
}

// ---------------------------------------------------------------- cut-out
/** CPU-backed (drawn once, read back for thumbnails; see canvas.ts). */
function blank() {
  return cpuCanvas(STICKER_PX, STICKER_PX);
}

function silhouette(src: HTMLCanvasElement, color: string) {
  const c = blank();
  const ctx = c.getContext("2d")!;
  ctx.drawImage(src, 0, 0);
  ctx.globalCompositeOperation = "source-in";
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, c.width, c.height);
  return c;
}

/** Union of the shape shifted around discs of radius r (cheap dilation). */
function dilate(ctx: Ctx, sil: HTMLCanvasElement, r: number, seed: number) {
  const rings = [1, 0.66, 0.33];
  for (const k of rings)
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2 + seed;
      const rr = r * k * (1 + Math.sin(a * 3 + seed) * 0.08);
      ctx.drawImage(sil, Math.cos(a) * rr, Math.sin(a) * rr);
    }
  ctx.drawImage(sil, 0, 0);
}

export interface StickerCanvases {
  /** Art on a white paper cut-out with an ink edge. */
  front: HTMLCanvasElement;
  /** Plain paper back, mirrored to line up with the front. */
  back: HTMLCanvasElement;
}

const cache = new ArtCache<StickerCanvases>(32);

export function stickerCanvases(id: StickerId, color: string): StickerCanvases {
  const key = `${id}|${color}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const out = renderSticker(id, color);
  cache.set(key, out);
  return out;
}

function renderSticker(id: StickerId, color: string): StickerCanvases {
  const seed = [...id].reduce((n, ch) => n * 31 + ch.charCodeAt(0), 7) % 1e5;
  const art = blank();
  const actx = art.getContext("2d")!;
  actx.translate(STICKER_PX / 2, STICKER_PX / 2);
  actx.scale(UNIT, UNIT);
  setSeed(seed);
  STICKERS[id].draw(actx, color);

  const white = silhouette(art, "#fffdf8");
  const ink = silhouette(art, INK);
  const front = blank();
  const fctx = front.getContext("2d")!;
  dilate(fctx, ink, 12, seed);
  dilate(fctx, white, 9.5, seed);
  fctx.drawImage(art, 0, 0);

  // The back is only needed by 3D standees: drawn on first use.
  return {
    front,
    get back() {
      const back = blank();
      const bctx = back.getContext("2d")!;
      bctx.translate(STICKER_PX, 0);
      bctx.scale(-1, 1);
      dilate(bctx, ink, 12, seed);
      dilate(bctx, silhouette(art, "#f1ead9"), 9.5, seed);
      // Replace the getter so the two working canvases can be collected.
      Object.defineProperty(this, "back", { value: back });
      return back;
    },
  };
}

/** Thumbnail data URLs for the palette (own colour), drawn so far. */
const thumbUrls = new Map<StickerId, string>();

/** Palette thumbnails are shown ≤ 64 CSS px: 128 device px is plenty. */
const THUMB_PX = 128;

/** A sticker's palette thumbnail (data URL, own colour; drawn once). */
export function stickerThumb(id: StickerId) {
  let u = thumbUrls.get(id);
  if (!u) {
    // Reuse a placed sticker, but browsing a tab shouldn't pin 256px
    // textures and their working canvases for every thumbnail.
    const { color } = STICKER_INFO[id];
    const { front } = cache.get(`${id}|${color}`) ?? renderSticker(id, color);
    const c = cpuCanvas(THUMB_PX, THUMB_PX);
    const ctx = c.getContext("2d")!;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(front, 0, 0, THUMB_PX, THUMB_PX);
    u = c.toDataURL();
    thumbUrls.set(id, u);
  }
  return u;
}

/** Is this sticker's thumbnail drawn already? */
export const hasStickerThumb = (id: StickerId) => thumbUrls.has(id);

/**
 * Size of a scale-1 sticker (the whole cut-out texture) in drawing-canvas
 * units; the 3D figure maps canvas units to world units with its `height`.
 */
export const STICKER_SIZE = 0.3;

/** Draw a design's stickers flat onto a 2D canvas (editor + thumbnails). */
export function drawStickers(
  ctx: Ctx,
  stickers: readonly Sticker[],
  side: Side,
  size: number,
  { alpha = 1, offsetY = 0 }: { alpha?: number; offsetY?: number } = {}
) {
  ctx.save();
  ctx.globalAlpha = alpha;
  for (const s of stickers) {
    const { front } = stickerCanvases(s.id, stickerColor(s, side));
    const w = STICKER_SIZE * s.scale * size;
    ctx.save();
    ctx.translate(s.x * size, (1 - s.y - offsetY) * size);
    ctx.rotate(-s.rot);
    ctx.drawImage(front, -w / 2, -w / 2, w, w);
    ctx.restore();
  }
  ctx.restore();
}
