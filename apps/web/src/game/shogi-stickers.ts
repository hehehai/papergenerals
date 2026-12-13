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
import { cutoutLayers, type PaperCutout } from "./cutout";

export function shogiBaseOf(type: PieceType): ShogiBasePieceType | null {
  const base = type.startsWith("+") ? type.slice(1) : type;
  return base === "K" || isShogiHandPiece(base) ? base : null;
}

/** Static transparent WebP URL for one of the 8 default Shogi stickers. */
export function shogiStickerUrl(type: PieceType): string | null {
  const base = shogiBaseOf(type);
  return base ? `/images/shogi-stickers/${base}.webp` : null;
}

const SIDE_STYLE = {
  // Sente (先手): warm ivory paper + terracotta vermilion ink edge
  r: {
    paper: "#fffaf0",
    outline: "#b53824",
    back: "#f3e5cf",
    edge: "#d6b892",
    ribbon: "#d9480f",
  },
  // Gote (后手): cool pale-sky paper + deep slate indigo ink edge
  b: {
    paper: "#edf4fc",
    outline: "#284785",
    back: "#dce6f4",
    edge: "#a5b8d4",
    ribbon: "#3b4cc0",
  },
};

const PROMOTED_OUTLINE = "#c47d00";
const PROMOTED_PAPER: Record<Side, string> = {
  r: "#fff6dc",
  b: "#f3f2e8",
};

const imgCache = new Map<ShogiBasePieceType, HTMLImageElement>();
const imgPending = new Map<ShogiBasePieceType, Promise<HTMLImageElement>>();
const cutoutCache = new Map<string, PaperCutout>();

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

/**
 * Draw a hand-drawn golden mini crown + two crimson/gold sparkle stars
 * centred around (cx, cy). Used both on default promoted sticker cutouts
 * and on the universal 3D promoted crown topper for custom workshop pieces.
 */
function drawPromotedCrown(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale = 1
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  // Soft warm glow behind crown
  ctx.fillStyle = "rgba(255, 212, 82, 0.32)";
  ctx.beginPath();
  ctx.ellipse(0, 0, 56, 34, 0, 0, Math.PI * 2);
  ctx.fill();

  // Hand-drawn golden crown body
  const crownPath = () => {
    ctx.beginPath();
    ctx.moveTo(-36, 18);
    ctx.lineTo(-42, -14);
    ctx.lineTo(-17, 2);
    ctx.lineTo(0, -24);
    ctx.lineTo(17, 2);
    ctx.lineTo(42, -14);
    ctx.lineTo(36, 18);
    ctx.closePath();
  };
  crownPath();
  ctx.fillStyle = "#f5b800";
  ctx.fill();

  // Warm cream-gold highlight band
  ctx.beginPath();
  ctx.moveTo(-31, 13);
  ctx.lineTo(-34, -4);
  ctx.lineTo(-15, 7);
  ctx.lineTo(0, -14);
  ctx.lineTo(15, 7);
  ctx.lineTo(34, -4);
  ctx.lineTo(31, 13);
  ctx.closePath();
  ctx.fillStyle = "#ffe066";
  ctx.fill();

  // Warm-brown pencil ink outline
  crownPath();
  ctx.strokeStyle = "#7a4400";
  ctx.lineWidth = 4.2;
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  ctx.stroke();

  // Three tiny gems on crown band (crimson center, amber sides)
  const gems: [number, number, string][] = [
    [0, 7, "#d93223"],
    [-19, 9, "#e86f1c"],
    [19, 9, "#e86f1c"],
  ];
  for (const [gx, gy, col] of gems) {
    ctx.beginPath();
    ctx.arc(gx, gy, 4.4, 0, Math.PI * 2);
    ctx.fillStyle = col;
    ctx.fill();
    ctx.strokeStyle = "#7a4400";
    ctx.lineWidth = 1.8;
    ctx.stroke();
  }

  // Two crisp four-point crimson-vermilion star sparkles flanking the crown
  const drawStar = (sx: number, sy: number, r: number, fill: string) => {
    ctx.save();
    ctx.translate(sx, sy);
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      const rad = i % 2 === 0 ? r : r * 0.36;
      const px = Math.cos(a) * rad;
      const py = Math.sin(a) * rad;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.strokeStyle = "#7a2a14";
    ctx.lineWidth = 2.2;
    ctx.lineJoin = "round";
    ctx.stroke();
    ctx.restore();
  };
  drawStar(-54, -10, 12, "#e03b24");
  drawStar(54, -10, 12, "#e03b24");
  drawStar(0, -34, 8, "#ffd43b");

  ctx.restore();
}

function buildShogiStickerCutout(
  img: HTMLImageElement,
  base: ShogiBasePieceType,
  side: Side,
  promoted: boolean
): PaperCutout {
  const W = 384;
  const topExtra = promoted ? 64 : 0;
  const H = 384 + topExtra;
  const art = cpuCanvas(W, H);
  const ctx = art.getContext("2d", { willReadFrequently: true })!;
  ctx.drawImage(img, 0, topExtra, W, 384);

  // Find opaque bounding box of the character so the crown sits snugly above its head
  const data = ctx.getImageData(0, 0, W, H).data;
  let minX = W;
  let minY = H;
  let maxX = -1;
  let maxY = -1;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      if (data[(y * W + x) * 4 + 3]! > 25) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (maxX < 0) {
    minX = 24;
    maxX = W - 24;
    minY = topExtra + 24;
    maxY = H - 24;
  }

  // Small side-colored base tab tucked beneath the feet for instant Sente/Gote reading
  const style = SIDE_STYLE[side];
  const tabW = Math.min(110, Math.max(54, (maxX - minX) * 0.42));
  const tabY = Math.min(H - 18, maxY + 2);
  ctx.save();
  ctx.fillStyle = style.ribbon;
  ctx.beginPath();
  ctx.roundRect((minX + maxX) / 2 - tabW / 2, tabY - 8, tabW, 11, 5.5);
  ctx.fill();
  ctx.restore();
  maxY = Math.max(maxY, tabY + 3);

  // If promoted, draw the golden mini crown + crimson sparkles right above the head
  if (promoted) {
    const cx = (minX + maxX) / 2;
    const cy = Math.max(44, minY - 14);
    drawPromotedCrown(ctx, cx, cy, 0.92);
    minY = Math.max(2, cy - 44);
    minX = Math.min(minX, Math.max(2, Math.floor(cx - 68)));
    maxX = Math.max(maxX, Math.min(W - 3, Math.ceil(cx + 68)));
  }

  const size = Math.max(W, H);
  const border = Math.round(size * 0.032);
  const outline = Math.round(size * 0.017);
  const pad = border + outline + 4;
  const x0 = Math.max(0, minX - pad);
  const y0 = Math.max(0, minY - pad);
  const x1 = Math.min(W, maxX + 1 + pad);
  const y1 = Math.min(H, maxY + 1 + pad);
  const cw = x1 - x0;
  const ch = y1 - y0;

  const crop = cpuCanvas(cw, ch);
  crop.getContext("2d")!.drawImage(art, -x0, -y0);

  const seed = (base.charCodeAt(0) * 19 + (side === "r" ? 7 : 41)) % 97;
  const { front, back, edge } = cutoutLayers(crop, crop, {
    border,
    outline,
    seed,
    size,
    paperColor: promoted ? PROMOTED_PAPER[side] : style.paper,
    outlineColor: promoted ? PROMOTED_OUTLINE : style.outline,
    backColor: style.back,
    edgeColor: style.edge,
  });

  // Normalised region relative to a 384-unit square so promoted crown rises naturally above normal height
  return {
    front,
    back,
    edge,
    region: {
      x0: x0 / W,
      x1: x1 / W,
      y0: (H - y1) / W,
      y1: (H - y0) / W,
    },
  };
}

/** Synchronous lookup for a Shogi sticker cutout (null if image not loaded yet). */
export function peekShogiStickerCutout(
  type: PieceType,
  side: Side
): PaperCutout | null {
  const base = shogiBaseOf(type);
  if (!base) return null;
  const key = `${type}|${side}`;
  const hit = cutoutCache.get(key);
  if (hit) return hit;
  const img = imgCache.get(base);
  if (!img) return null;
  const cutout = buildShogiStickerCutout(
    img,
    base,
    side,
    isPromotedShogiPiece(type)
  );
  cutoutCache.set(key, cutout);
  return cutout;
}

/** Async load + build a Shogi sticker cutout. */
export async function loadShogiStickerCutout(
  type: PieceType,
  side: Side
): Promise<PaperCutout> {
  const hit = peekShogiStickerCutout(type, side);
  if (hit) return hit;
  const base = shogiBaseOf(type);
  if (!base) throw new Error(`not a shogi piece: ${type}`);
  await loadStickerImage(base);
  return peekShogiStickerCutout(type, side)!;
}

/** Standalone crown art for promoted custom pieces (the default art includes it). */
export function promotedCrownLayers() {
  const W = 192;
  const H = 138;
  const art = cpuCanvas(W, H);
  const ctx = art.getContext("2d")!;
  drawPromotedCrown(ctx, W / 2, H * 0.62, 1.15);
  return cutoutLayers(art, art, {
    border: 7,
    outline: 3,
    seed: 17,
    size: W,
    paperColor: "#fff8df",
    outlineColor: PROMOTED_OUTLINE,
  });
}
