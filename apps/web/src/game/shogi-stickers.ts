/**
 * Default hand-drawn colored-pencil paper sticker standees for Japanese Shogi
 * (8 original origami-forest characters: K/R/B/G/S/N/L/P).
 *
 * - Sente ("r") and Gote ("b") are distinguished by harmonious dual-tone
 *   cut-out paper borders & hand-drawn ink outlines (warm ivory/terracotta vs
 *   cool pale-sky/indigo), matching the pentagonal koma base beneath them.
 * - Promoted pieces (+R, +B, +S, +N, +L, +P) automatically transform with a
 *   hand-drawn golden mini crown + crimson sparkle stars above the head and a
 *   warm-gold rim — completely static (0 FPS idle sleep).
 */
import {
  isPromotedShogiPiece,
  isShogiHandPiece,
  type PieceType,
  type ShogiBasePieceType,
  type Side,
} from "@papergenerals/game";
import { cpuCanvas } from "./canvas";
import type { PaperCutout } from "./cutout";
import { drawShogiSticker } from "./shogi-sticker-art";
export { waitForRasterStart } from "./shogi-raster";
export { promotedCrownLayers } from "./shogi-sticker-art";
import { canRasterize, rasterSticker } from "./shogi-raster";

export function shogiBaseOf(type: PieceType): ShogiBasePieceType | null {
  const base = type.startsWith("+") ? type.slice(1) : type;
  return base === "K" || isShogiHandPiece(base) ? base : null;
}

/** Static transparent WebP URL for one of the 8 default Shogi stickers. */
export function shogiStickerUrl(type: PieceType): string | null {
  const base = shogiBaseOf(type);
  return base ? `/images/shogi-stickers/${base}.webp` : null;
}

const imgCache = new Map<ShogiBasePieceType, CanvasImageSource>();
const imgPending = new Map<ShogiBasePieceType, Promise<HTMLImageElement>>();
const cutoutCache = new Map<string, PaperCutout>();
const pending = new Map<string, Promise<PaperCutout>>();

function loadStickerImage(base: ShogiBasePieceType): Promise<HTMLImageElement> {
  let p = imgPending.get(base);
  if (!p) {
    p = new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new Image();
      img.decoding = "async";
      img.onload = () => {
        imgCache.set(base, img);
        resolve(img);
      };
      img.onerror = () =>
        reject(new Error(`failed to load shogi sticker ${base}`));
      img.src = shogiStickerUrl(base)!;
    }).finally(() => imgPending.delete(base));
    imgPending.set(base, p);
  }
  return p;
}

/** Do not race the worker when a decoded image already exists. The exception
 * is a promotion: swap the crowned figure at the exact animation midpoint. */
export function peekShogiStickerCutout(
  type: PieceType,
  side: Side
): PaperCutout | null {
  const key = `${type}|${side}`;
  const hit = cutoutCache.get(key);
  if (hit) return hit;
  const base = shogiBaseOf(type);
  if (!base || !isPromotedShogiPiece(type)) return null;
  const img = imgCache.get(base);
  if (!img) return null;
  const cutout = drawShogiSticker(cpuCanvas, img, base, side, true);
  cutoutCache.set(key, cutout);
  return cutout;
}

/** Share both the image across sides and the entire render across pieces. */
export async function loadShogiStickerCutout(
  type: PieceType,
  side: Side
): Promise<PaperCutout> {
  const hit = peekShogiStickerCutout(type, side);
  if (hit) return hit;
  const base = shogiBaseOf(type);
  if (!base) throw new Error(`not a shogi piece: ${type}`);
  const key = `${type}|${side}`;
  const waiting = pending.get(key);
  if (waiting) return waiting;
  const build = async () => {
    const promoted = isPromotedShogiPiece(type);
    if (promoted) {
      // A normal piece already loading in the worker will also supply the
      // original WebP for the crown. Never wait on another promotion.
      const normal = pending.get(`${base}|r`) ?? pending.get(`${base}|b`);
      if (normal) await normal;
    } else if (!imgCache.has(base) && !imgPending.has(base) && canRasterize()) {
      const result = await rasterSticker(base, side, shogiStickerUrl(base)!);
      if (result) {
        if (result.source) imgCache.set(base, result.source);
        cutoutCache.set(key, result.cutout);
        return result.cutout;
      }
    }
    const img = imgCache.get(base) ?? (await loadStickerImage(base));
    if (promoted) return peekShogiStickerCutout(type, side)!;
    const cutout = drawShogiSticker(cpuCanvas, img, base, side, false);
    cutoutCache.set(key, cutout);
    return cutout;
  };
  const request = build().finally(() => pending.delete(key));
  pending.set(key, request);
  return request;
}

/** Called only after the home board has selected 3D and passed its GL probe. */
export function warmShogiSticker(type: ShogiBasePieceType) {
  if (!canRasterize()) return;
  return Promise.all([
    loadShogiStickerCutout(type, "r"),
    loadShogiStickerCutout(type, "b"),
  ]);
}
