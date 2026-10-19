/**
 * Drawing kit of the built-in character sets (套装): the colored-pencil
 * helpers every set draws with, the set definition contract and the paper
 * cut-out pipeline. See docs/套装与贴纸开发.md.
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
import type {
  BuiltinArtId,
  PieceSounds,
  SetPieceType,
  Side,
} from "@papergenerals/game";
import rough from "roughjs";
import type { RoughCanvas } from "roughjs/bin/canvas";
import type { Options } from "roughjs/bin/core";
import type { PaperCutout } from "../cutout";

// ---------------------------------------------------------------- palettes

/** The four pencils of a side: body colour, its light wash, shade, outline. */
export interface Pal {
  main: string;
  light: string;
  dark: string;
  line: string;
}

/**
 * The side colours (keep red vs blue obvious at a glance on the board):
 * red = orange / vermilion colored pencil, black = ballpoint blue.
 */
export const PAL: Record<Side, Pal> = {
  r: { main: "#e8643a", light: "#fcd2b2", dark: "#b8401f", line: "#8f3a20" },
  b: { main: "#4d62c4", light: "#d6dcf7", dark: "#2a3488", line: "#232b6e" },
};

/** Build a set's `palette` from one Pal per side. */
export const sidePalette =
  (pals: Record<Side, Pal>) =>
  (side: Side): Pal =>
    pals[side];

/** Shared non-side colours (a pencil each: fill, light wash, outline). */
export const YEL = { fill: "#e9a92c", light: "#fde38e", line: "#8a6a20" };
export const CREAM = { fill: "#e3b98a", light: "#fdf0da" };
export const WOOD = { fill: "#7a5a3a", light: "#dcb88e", line: "#4e3620" };
export const STEEL = { fill: "#9aa0aa", light: "#e3e7ee", line: "#555a66" };
export const LEAF = { fill: "#7fae5a", light: "#cde8ad", line: "#4f7a34" };
/** Face ink, blush and eye highlights. */
export const INK = "#2b2430";
export const BLUSH = "#f08c8c";
export const WHITE = "#fffdf7";

// ---------------------------------------------------------------- pen

/**
 * "art" draws the character; "sil" fills every shape flat and strokes it
 * `grow` units wider (the caller sets the colour) — the dilated silhouette.
 */
export interface Pen {
  ctx: CanvasRenderingContext2D;
  rc: RoughCanvas;
  mode: "art" | "sil";
  grow: number;
  seed: number;
}

export interface BlobOpts {
  /** Hachure (colored pencil) colour. */
  fill?: string;
  /** Solid wash under the hachure. */
  light?: string;
  /** Rough outline colour. */
  stroke?: string;
  /** Outline width (mockup units). */
  sw?: number;
  /** Hachure gap. */
  gap?: number;
  /** rough.js roughness. */
  rough?: number;
  /** Hachure line weight. */
  fw?: number;
  /** Hachure angle (degrees). */
  angle?: number;
  /** rough.js bowing. */
  bow?: number;
  /** Wash opacity. */
  op?: number;
}

function opts(pen: Pen, o: Options): Options {
  return {
    roughness: 1,
    bowing: 0.8,
    strokeWidth: 1.5,
    hachureGap: 3,
    fillWeight: 1,
    hachureAngle: -41,
    seed: pen.seed++,
    ...o,
  };
}

/** Ellipse as an SVG path (centre, radii). */
export const E = (cx: number, cy: number, rx: number, ry: number) =>
  `M${cx - rx},${cy} A${rx},${ry} 0 1 0 ${cx + rx},${cy} A${rx},${ry} 0 1 0 ${cx - rx},${cy} Z`;

/**
 * Solid underlay + hachure fill + rough outline (or its silhouette). A shape
 * with only `stroke` is an open pencil line (arms, tails…); it still counts
 * for the cut-out silhouette.
 */
export function blob(pen: Pen, d: string, o: BlobOpts = {}) {
  const { ctx } = pen;
  const path = new Path2D(d);
  const sw = o.sw ?? 1.8;
  if (pen.mode === "sil") {
    if (o.fill || o.light) ctx.fill(path);
    if (o.stroke || o.fill || o.light) {
      ctx.lineWidth = pen.grow + (o.stroke ? sw : 0);
      ctx.stroke(path);
    }
    return;
  }
  if (o.light) {
    ctx.save();
    ctx.globalAlpha = o.op ?? 1;
    ctx.fillStyle = o.light;
    ctx.fill(path);
    ctx.restore();
  }
  if (!o.fill && !o.stroke) return;
  pen.rc.path(
    d,
    opts(pen, {
      fill: o.fill,
      fillStyle: "hachure",
      stroke: o.stroke ?? "none",
      strokeWidth: sw,
      hachureGap: o.gap ?? 3.4,
      roughness: o.rough ?? 1,
      fillWeight: o.fw ?? 1,
      hachureAngle: o.angle ?? -41,
      bowing: o.bow ?? 0.8,
    })
  );
}

/** A rough polyline (spear shafts, flag poles…). Part of the silhouette. */
export function line(
  pen: Pen,
  pts: [number, number][],
  o: { stroke?: string; sw?: number; rough?: number } = {}
) {
  const sw = o.sw ?? 1.8;
  if (pen.mode === "sil") {
    const { ctx } = pen;
    ctx.lineWidth = pen.grow + sw;
    ctx.beginPath();
    pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.stroke();
    return;
  }
  pen.rc.linearPath(
    pts,
    opts(pen, {
      stroke: o.stroke ?? INK,
      strokeWidth: sw,
      roughness: o.rough ?? 0.9,
      bowing: 1,
    })
  );
}

/** A clean round-capped ink line (faces, small details). Art only. */
export function plain(pen: Pen, d: string, stroke: string, width: number) {
  if (pen.mode === "sil") return;
  const { ctx } = pen;
  ctx.save();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.stroke(new Path2D(d));
  ctx.restore();
}

/**
 * A flat filled ellipse (eyes, spots, blush). Art only, unless `solid`: it
 * then also sticks out of the silhouette (antenna tips…).
 */
export function dot(
  pen: Pen,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  fill: string,
  alpha = 1,
  solid = false
) {
  const { ctx } = pen;
  if (pen.mode === "sil") {
    if (!solid) return;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = pen.grow;
    ctx.stroke();
    return;
  }
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Draw `fn` clipped to a shape (art only — it stays inside anyway). */
export function clipped(pen: Pen, d: string, fn: () => void) {
  if (pen.mode === "sil") return;
  pen.ctx.save();
  pen.ctx.clip(new Path2D(d));
  fn();
  pen.ctx.restore();
}

/** Draw `fn` moved to (tx, ty) and rotated by `rot` radians. */
export function group(
  pen: Pen,
  tx: number,
  ty: number,
  rot: number,
  fn: () => void
) {
  pen.ctx.save();
  pen.ctx.translate(tx, ty);
  pen.ctx.rotate(rot);
  fn();
  pen.ctx.restore();
}

/**
 * A smooth closed SVG path around a centre line whose width goes from
 * `w0` (first point) to `w1` (last point), with rounded ends: tentacles,
 * tails, arms, legs, ribbons. Use with `blob` like any other shape.
 */
export function taper(center: [number, number][], w0: number, w1 = w0): string {
  const n = center.length;
  const left: [number, number][] = [];
  const right: [number, number][] = [];
  center.forEach(([x, y], i) => {
    const [ax, ay] = center[Math.max(0, i - 1)]!;
    const [bx, by] = center[Math.min(n - 1, i + 1)]!;
    const l = Math.hypot(bx - ax, by - ay) || 1;
    const w = (w0 + ((w1 - w0) * i) / Math.max(1, n - 1)) / 2;
    const nx = (-(by - ay) / l) * w;
    const ny = ((bx - ax) / l) * w;
    left.push([x + nx, y + ny]);
    right.push([x - nx, y - ny]);
  });
  const r = (v: number) => Math.round(v * 100) / 100;
  const pt = ([x, y]: [number, number]) => `${r(x)},${r(y)}`;
  // smooth through the points with quadratic midpoints
  const run = (pts: [number, number][]) => {
    let d = "";
    for (let i = 1; i < pts.length - 1; i++) {
      const [x0, y0] = pts[i]!;
      const [x1, y1] = pts[i + 1]!;
      d += ` Q${pt([x0, y0])} ${pt([(x0 + x1) / 2, (y0 + y1) / 2])}`;
    }
    return d + ` L${pt(pts[pts.length - 1]!)}`;
  };
  const cap = (
    [x, y]: [number, number],
    [px, py]: [number, number],
    to: [number, number],
    w: number
  ) => {
    // bulge past the end point, away from the previous point
    const l = Math.hypot(x - px, y - py) || 1;
    const k = w * 0.7;
    return ` Q${pt([x + ((x - px) / l) * k, y + ((y - py) / l) * k])} ${pt(to)}`;
  };
  const rev = [...right].reverse();
  return (
    `M${pt(left[0]!)}` +
    run(left) +
    cap(center[n - 1]!, center[n - 2] ?? center[0]!, rev[0]!, w1) +
    run(rev) +
    cap(center[0]!, center[1] ?? center[0]!, left[0]!, w0) +
    " Z"
  );
}

/** A flat fill (no outline, no hachure). Art only. */
export function blobFill(pen: Pen, d: string, fill: string) {
  if (pen.mode === "sil") return;
  pen.ctx.save();
  pen.ctx.fillStyle = fill;
  pen.ctx.fill(new Path2D(d));
  pen.ctx.restore();
}

// ---------------------------------------------------------------- queens

/**
 * A little gold tiara (the queens' mark, 后): base centre at (x, y), about
 * 2w wide and 1.25w tall, three points tipped with pearls and a red gem.
 * `gem` changes the jewel's colour.
 */
export function tiara(
  pen: Pen,
  x: number,
  y: number,
  w: number,
  gem = "#d6343e"
) {
  blob(
    pen,
    `M${x - w},${y} L${x - w * 1.05},${y - w * 0.75} L${x - w * 0.5},${y - w * 0.45} L${x},${y - w * 1.25} L${x + w * 0.5},${y - w * 0.45} L${x + w * 1.05},${y - w * 0.75} L${x + w},${y} Q${x},${y + w * 0.25} ${x - w},${y} Z`,
    { fill: YEL.fill, light: YEL.light, stroke: YEL.line, sw: 1.4, gap: 1.8 }
  );
  for (const [dx, dy] of [
    [-1.05, -0.75],
    [0, -1.25],
    [1.05, -0.75],
  ] as const)
    dot(pen, x + dx * w, y + dy * w - 1.2, 1.7, 1.7, WHITE, 1, true);
  dot(pen, x, y - w * 0.35, 1.6, 1.6, gem);
}

// ---------------------------------------------------------------- faces

export type Mood = "happy" | "smug" | "joy";

/**
 * The cute face: two eyes (or ^ ^ when "joy"), blush and a little mouth,
 * centred on (x, y) = between the eyes; `s` scales it (1 ≈ 30 units wide).
 */
export function face(
  pen: Pen,
  x: number,
  y: number,
  s = 1,
  mood: Mood = "happy"
) {
  const eyeDx = 7.2 * s;
  if (mood === "joy") {
    for (const dx of [-eyeDx, eyeDx])
      plain(
        pen,
        `M${x + dx - 3.2 * s},${y + 1 * s} Q${x + dx},${y - 3.8 * s} ${x + dx + 3.2 * s},${y + 1 * s}`,
        INK,
        1.9 * s
      );
  } else
    for (const dx of [-eyeDx, eyeDx]) {
      dot(pen, x + dx, y, 3 * s, 3.7 * s, INK);
      dot(pen, x + dx + 1 * s, y - 1.5 * s, 1.15 * s, 1.15 * s, "#fff");
    }
  for (const dx of [-12.5 * s, 12.5 * s])
    dot(pen, x + dx, y + 5.2 * s, 4 * s, 2.5 * s, BLUSH, 0.6);
  if (mood === "joy") {
    if (pen.mode === "art")
      blobFill(
        pen,
        `M${x - 3.2 * s},${y + 4 * s} Q${x},${y + 10.5 * s} ${x + 3.2 * s},${y + 4 * s} Z`,
        "#c2414b"
      );
  } else
    plain(
      pen,
      `M${x - 3.3 * s},${y + 4.2 * s} Q${x},${y + 8 * s} ${x + 3.3 * s},${y + 4.2 * s}`,
      INK,
      1.6 * s
    );
}

// ---------------------------------------------------------------- the contract

/**
 * One character: draws itself with the pen in mockup units, standing on
 * y = 0 and growing upward (negative y), centred on x = 0. `p` is the side's
 * palette (see `CharacterSetDef.palette`).
 */
export type Body = (pen: Pen, p: Pal, side: Side) => void;

/** Drawing box in mockup units (every character fits, border included). */
export interface Box {
  x0: number;
  x1: number;
  y0: number;
  y1: number;
}

/** Default drawing box: ≈ 100 units wide, ≈ 95 tall above the feet. */
export const DEFAULT_BOX: Box = { x0: -50, x1: 52, y0: -96, y1: 8 };

/**
 * Where decorations go on a character, in mockup units (like the body code):
 * used by 一键装扮 (dress-up themes) to put a hat on the head, a moustache
 * under the nose… Missing = a guess from a generic standing figure.
 */
export interface CharacterAnchors {
  /** Top of the head, where a hat's brim sits. */
  top: [number, number];
  /** Between the eyes (glasses). */
  eyes: [number, number];
  /** Under the nose / the mouth (moustache). */
  mouth: [number, number];
  /** Neck or chest (bow tie, scarf). */
  neck: [number, number];
  /** Head width (hats and glasses are sized from it). */
  head: number;
}

/**
 * A built-in character set (套装). One file per set in `game/sets/`, default
 * export, registered in `game/sets/index.ts`. Display names (set, hint,
 * characters) live in `sets.content.ts` so they are known before the set's
 * chunk loads, in the page's language.
 */
export interface CharacterSetDef {
  id: BuiltinArtId;
  bodies: Record<SetPieceType, Body>;
  /** Custom side palettes (default `PAL`); red vs blue must stay obvious. */
  palette?: (side: Side) => Pal;
  /** Drawing box override (default `DEFAULT_BOX`), e.g. for wide characters. */
  box?: Box;
  /** Suggested piece voices, applied when the whole set is picked. */
  sounds?: PieceSounds;
  /** Sticker anchors per piece type (for dress-up themes). */
  anchors?: Partial<Record<SetPieceType, CharacterAnchors>>;
}

/** Type helper for set files: `export default defineSet({ … })`. */
export const defineSet = (def: CharacterSetDef) => def;

// ---------------------------------------------------------------- cut-out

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
  };
}

const PAPER_WHITE = "#fffdf8";
const PAPER_BACK = "#efe6d2";
const PAPER_EDGE = "#cdbd9c";
const CUT_INK = "#2b2420";

/**
 * A drawing canvas. `cpu`: CPU-backed, for canvases that are read back
 * (bounding box, PNG for 2D pictures) — reading a GPU canvas waits for
 * whatever WebGL work is queued in the GPU process (seconds while the
 * board's shaders compile at start-up). The 3D cut-outs stay on the GPU
 * (much faster to draw rough.js hachures on).
 */
function canvas(w: number, h: number, cpu = false) {
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(w));
  c.height = Math.max(1, Math.round(h));
  if (cpu) c.getContext("2d", { willReadFrequently: true });
  return c;
}

const seedOf = (type: SetPieceType, side: Side) =>
  (type.charCodeAt(0) * 131 + (side === "r" ? 7 : 911)) % 2_000_000;

/** Draw a character in "art" or "sil" mode onto a fresh box canvas. */
function render(
  def: CharacterSetDef,
  type: SetPieceType,
  side: Side,
  mode: "art" | "sil",
  grow = 0,
  color = "#000",
  /** CPU-backed canvas: it gets scanned with getImageData. */
  readback = false,
  /** Canvas px per mockup unit. */
  scale = PX
) {
  const box = def.box ?? DEFAULT_BOX;
  const c = canvas(
    (box.x1 - box.x0) * scale,
    (box.y1 - box.y0) * scale,
    readback
  );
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
  def.bodies[type](pen, def.palette?.(side) ?? PAL[side], side);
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
  const c = canvas(b.w, b.h, cpu);
  c.getContext("2d")!.drawImage(src, -b.x, -b.y);
  return c;
}

function tinted(src: HTMLCanvasElement, color: string) {
  const c = canvas(src.width, src.height);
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

  const front = canvas(w, h);
  const fctx = front.getContext("2d")!;
  fctx.drawImage(o, 0, 0);
  fctx.drawImage(i, 0, 0);
  fctx.drawImage(a, 0, 0);

  const back = canvas(w, h);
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
  const out = canvas(front.width * k, front.height * k, true);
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
