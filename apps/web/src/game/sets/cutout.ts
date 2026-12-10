/**
 * How a built-in character becomes a paper cut-out (sets/kit.ts draws it).
 *
 * Each character is drawn three times from the same `Body` code: twice as a
 * flat silhouette with a fat round stroke (= the shape dilated: the white
 * cut-out border and the ink outline around it) and once as the art itself
 * (hachure fills = colored pencil, wobbly outlines, a face with blush). The
 * result is a paper cut-out (front / back / edge canvases, like an AI picture
 * after `makeCutout`) used by the 3D standee and by 2D illustrations.
 *
 * Deterministic: fixed rough.js seeds per piece type and side. No three.js
 * here, so 2D-only pages can use it cheaply.
 */
import type { SetPieceType, Side } from "@papergenerals/game";
import rough from "roughjs";
import { cpuCanvas, makeCanvas } from "../canvas";
import {
  CUT_INK,
  PAPER_BACK,
  PAPER_EDGE,
  PAPER_WHITE,
  type PaperCutout,
} from "../cutout";
import {
  type CharacterAnchors,
  type CharacterSetDef,
  DEFAULT_BOX,
  PAL,
  type Pen,
} from "./kit";

/** Canvas pixels per mockup unit (≈ 620 px tall canvases). */
const PX = 6;
/** White cut-out border and ink outline, in mockup units. */
const BORDER = 3.2;
const OUTLINE = 1.1;
/**
 * Placement on the 0..1 drawing canvas (y up) — the space stickers and wire
 * strokes use: 1 canvas = 100 units, feet on y = FEET. With the 3D standee's
 * k = 1.2 the forest owl stands ≈ 1.05 tall, like a wire figure.
 */
const UNIT = 1 / 100;
const FEET = 0.08;

/** Mockup units → drawing-canvas coords (0..1, y up). */
export const unitsToCanvas = ([x, y]: [number, number]): [number, number] => [
  0.5 + x * UNIT,
  FEET - y * UNIT,
];

const GENERIC_ANCHORS: CharacterAnchors = {
  top: [0, -66],
  eyes: [0, -44],
  mouth: [0, -36],
  neck: [0, -26],
  head: 44,
};

/** A character's sticker anchors in drawing-canvas coords (0..1, y up). */
export function characterAnchors(def: CharacterSetDef, type: SetPieceType) {
  const a = def.anchors?.[type] ?? GENERIC_ANCHORS;
  return {
    top: unitsToCanvas(a.top),
    eyes: unitsToCanvas(a.eyes),
    mouth: unitsToCanvas(a.mouth),
    neck: unitsToCanvas(a.neck),
    head: a.head * UNIT,
    ...(a.hat ? { hat: true } : {}),
  };
}

const seedOf = (type: SetPieceType, side: Side) =>
  (type.charCodeAt(0) * 131 + (side === "r" ? 7 : 911)) % 2_000_000;

const FALLBACK_BODY: Partial<Record<SetPieceType, "A" | "Q" | "C">> = {
  G: "A",
  S: "Q",
  L: "C",
};

/** Resolve a body drawer for a slot (G/S/L fall back to A/Q/C on legacy sets). */
function bodyOf(def: CharacterSetDef, type: SetPieceType) {
  return def.bodies[type] ?? def.bodies[FALLBACK_BODY[type] ?? "P"]!;
}

/** Draw a character in "art" or "sil" mode onto a fresh box canvas. */
function render(
  def: CharacterSetDef,
  type: SetPieceType,
  side: Side,
  mode: Pen["mode"],
  grow = 0,
  color = "#000",
  /** CPU-backed canvas: it gets scanned with getImageData. */
  readback = false,
  /** Canvas px per mockup unit. */
  scale = PX
) {
  const box = def.box ?? DEFAULT_BOX;
  const c = makeCanvas((box.x1 - box.x0) * scale, (box.y1 - box.y0) * scale, {
    cpu: readback,
  });
  const ctx = c.getContext("2d")!;
  ctx.setTransform(scale, 0, 0, scale, -box.x0 * scale, -box.y0 * scale);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  const pen: Pen = {
    ctx,
    rc: rough.canvas(c),
    mode,
    grow,
    seed: seedOf(type, side),
  };
  bodyOf(def, type)(pen, def.palette?.(side) ?? PAL[side], side);
  return c;
}

/**
 * Bounding box of the opaque pixels (px). Scans inwards from each edge and
 * stops at the first opaque row / column, reading whole pixels as 32-bit
 * words: only the empty margins are visited, not every pixel.
 */
function opaqueBox(c: HTMLCanvasElement) {
  const ctx = c.getContext("2d", { willReadFrequently: true })!;
  const { width: w, height: h } = c;
  const { data } = ctx.getImageData(0, 0, w, h);
  const px = new Uint32Array(data.buffer, data.byteOffset, w * h);
  // RGBA bytes read little-endian: alpha is the top byte.
  const solid = (i: number) => px[i]! >>> 24 > 8;
  const rowHas = (y: number) => {
    for (let i = y * w, end = i + w; i < end; i++) if (solid(i)) return true;
    return false;
  };
  let minY = 0;
  while (minY < h && !rowHas(minY)) minY++;
  if (minY === h) return { x: 0, y: 0, w, h };
  let maxY = h - 1;
  while (maxY > minY && !rowHas(maxY)) maxY--;
  const colHas = (x: number) => {
    for (let y = minY; y <= maxY; y++) if (solid(y * w + x)) return true;
    return false;
  };
  let minX = 0;
  while (minX < w && !colHas(minX)) minX++;
  let maxX = w - 1;
  while (maxX > minX && !colHas(maxX)) maxX--;
  return { x: minX, y: minY, w: maxX - minX + 1, h: maxY - minY + 1 };
}

function crop(
  src: HTMLCanvasElement,
  b: ReturnType<typeof opaqueBox>,
  cpu = false
) {
  const c = makeCanvas(b.w, b.h, { cpu });
  c.getContext("2d")!.drawImage(src, -b.x, -b.y);
  return c;
}

function tinted(src: HTMLCanvasElement, color: string) {
  const c = makeCanvas(src.width, src.height);
  const ctx = c.getContext("2d")!;
  ctx.drawImage(src, 0, 0);
  ctx.globalCompositeOperation = "source-in";
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, c.width, c.height);
  return c;
}

export interface CharacterCutout extends PaperCutout {
  /** The character alone (no cut-out border), same frame as `front`. */
  art: HTMLCanvasElement;
}

const cache = new Map<string, CharacterCutout>();

/**
 * A set's character as a paper cut-out: `front` (art + white border + ink
 * outline), `back` (mirrored plain paper), `edge` (card-edge silhouette) and
 * `region` — where it sits on the 0..1 drawing canvas (y up). Cached per
 * set + type + side; browser only.
 */
export function characterCutout(
  def: CharacterSetDef,
  type: SetPieceType,
  side: Side
): CharacterCutout {
  const key = `${def.id}|${type}|${side}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const box = def.box ?? DEFAULT_BOX;
  const outer = render(
    def,
    type,
    side,
    "sil",
    2 * (BORDER + OUTLINE),
    CUT_INK,
    true
  );
  const inner = render(def, type, side, "sil", 2 * BORDER, PAPER_WHITE);
  const art = render(def, type, side, "art");
  const pad = 2;
  const b0 = opaqueBox(outer);
  const b = {
    x: Math.max(0, b0.x - pad),
    y: Math.max(0, b0.y - pad),
    w: Math.min(outer.width, b0.w + 2 * pad),
    h: Math.min(outer.height, b0.h + 2 * pad),
  };
  const o = crop(outer, b);
  const i = crop(inner, b);
  const a = crop(art, b);
  const { width: w, height: h } = o;

  const front = makeCanvas(w, h);
  const fctx = front.getContext("2d")!;
  fctx.drawImage(o, 0, 0);
  fctx.drawImage(i, 0, 0);
  fctx.drawImage(a, 0, 0);

  const back = makeCanvas(w, h);
  const bctx = back.getContext("2d")!;
  bctx.translate(w, 0);
  bctx.scale(-1, 1);
  bctx.drawImage(o, 0, 0);
  bctx.drawImage(tinted(i, PAPER_BACK), 0, 0);
  bctx.setTransform(1, 0, 0, 1, 0, 0);
  bctx.globalCompositeOperation = "source-atop";
  bctx.strokeStyle = "rgba(140,120,90,0.14)";
  bctx.lineWidth = 2;
  for (let k = -h; k < w; k += 11) {
    bctx.beginPath();
    bctx.moveTo(k, h);
    bctx.lineTo(k + h, 0);
    bctx.stroke();
  }

  const edge = tinted(o, PAPER_EDGE);

  // box px → mockup units → drawing-canvas coords (y up)
  const ux = (px: number) => box.x0 + px / PX;
  const uy = (py: number) => box.y0 + py / PX;
  const region = {
    x0: 0.5 + ux(b.x) * UNIT,
    x1: 0.5 + ux(b.x + b.w) * UNIT,
    y0: FEET - uy(b.y + b.h) * UNIT,
    y1: FEET - uy(b.y) * UNIT,
  };
  const out: CharacterCutout = { front, back, edge, region, art: a };
  cache.set(key, out);
  return out;
}

/**
 * The cut-out's front alone, drawn small on CPU canvases for a 2D picture:
 * at ≥ 4× the `px` it is shown at (sharp after the final downscale), then
 * fitted to `px` on its longer side.
 */
function characterPicture(
  def: CharacterSetDef,
  type: SetPieceType,
  side: Side,
  px: number
) {
  const box = def.box ?? DEFAULT_BOX;
  const scale = Math.min(
    PX,
    (4 * px) / Math.max(box.x1 - box.x0, box.y1 - box.y0)
  );
  const draw = (mode: "art" | "sil", grow = 0, color = "#000") =>
    render(def, type, side, mode, grow, color, true, scale);
  const outer = draw("sil", 2 * (BORDER + OUTLINE), CUT_INK);
  const inner = draw("sil", 2 * BORDER, PAPER_WHITE);
  const art = draw("art");
  const pad = 2;
  const b0 = opaqueBox(outer);
  const b = {
    x: Math.max(0, b0.x - pad),
    y: Math.max(0, b0.y - pad),
    w: Math.min(outer.width, b0.w + 2 * pad),
    h: Math.min(outer.height, b0.h + 2 * pad),
  };
  const front = crop(outer, b, true);
  const fctx = front.getContext("2d")!;
  fctx.drawImage(crop(inner, b, true), 0, 0);
  fctx.drawImage(crop(art, b, true), 0, 0);
  const k = Math.min(1, px / Math.max(front.width, front.height));
  if (k === 1) return front;
  const out = cpuCanvas(front.width * k, front.height * k);
  const octx = out.getContext("2d")!;
  octx.imageSmoothingQuality = "high";
  octx.drawImage(front, 0, 0, out.width, out.height);
  return out;
}

const urls = new Map<string, string>();

/**
 * PNG data URL of the character cut-out (2D illustrations). Browser only.
 * `px`: the largest side of the picture in device pixels — a 56 px icon is
 * drawn small on the CPU (no GPU readback, nothing big to encode) instead
 * of encoding the ~600 px 3D cut-out.
 */
export function characterUrl(
  def: CharacterSetDef,
  type: SetPieceType,
  side: Side,
  px?: number
): string {
  const key = `${def.id}|${type}|${side}|${px ?? 0}`;
  let u = urls.get(key);
  if (!u) {
    u = (
      px
        ? characterPicture(def, type, side, px)
        : characterCutout(def, type, side).front
    ).toDataURL("image/png");
    urls.set(key, u);
  }
  return u;
}

/**
 * The character as a coloring-page drawing (/printables): only its pencil
 * outlines in ink (the "line" pen), on white, `px` on its longer side, plus
 * the flat silhouette's outline so the shape reads as one figure. Browser
 * only; not cached (print sheets draw each once).
 */
export function characterLineArt(
  def: CharacterSetDef,
  type: SetPieceType,
  side: Side,
  px: number
): HTMLCanvasElement {
  const box = def.box ?? DEFAULT_BOX;
  const scale = px / Math.max(box.x1 - box.x0, box.y1 - box.y0);
  const lines = render(def, type, side, "line", 0, "#000", true, scale);
  const b0 = opaqueBox(lines);
  const pad = Math.round(scale * 2);
  const b = {
    x: Math.max(0, b0.x - pad),
    y: Math.max(0, b0.y - pad),
    w: Math.min(lines.width, b0.w + 2 * pad),
    h: Math.min(lines.height, b0.h + 2 * pad),
  };
  const out = makeCanvas(b.w, b.h, { cpu: true });
  const ctx = out.getContext("2d")!;
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, b.w, b.h);
  ctx.drawImage(lines, -b.x, -b.y);
  return out;
}
