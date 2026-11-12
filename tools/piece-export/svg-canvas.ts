/**
 * A tiny CanvasRenderingContext2D look-alike that records what the site's
 * drawing code does as SVG elements instead of pixels. Only the parts the
 * set bodies (apps/web/src/game/sets/kit.ts) and the classic-piece pencil
 * (apps/web/src/game/art/pencil.ts) use are implemented: paths (also
 * `Path2D` from an SVG string), fill / stroke / clip, save / restore, the
 * transform, globalAlpha, line styles and fillText (via `TextShaper`, outlines
 * of a real font — no font dependency in the output).
 *
 * `roughFor(ctx)` gives a RoughCanvas stand-in: rough.js' generator +
 * `toPaths` with the same options and seeds, so the pencil lines come out
 * exactly as on the site's canvases.
 */
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
export const WEB = path.resolve(here, "../../apps/web");
const webRequire = createRequire(path.join(WEB, "package.json"));
// rough.js and its path parser, from apps/web's dependencies
const rough = webRequire("roughjs") as typeof import("roughjs").default;
const pdpRequire = createRequire(webRequire.resolve("roughjs"));
const pdp = pdpRequire("path-data-parser") as {
  parsePath(d: string): { key: string; data: number[] }[];
  absolutize(
    s: { key: string; data: number[] }[]
  ): { key: string; data: number[] }[];
  normalize(
    s: { key: string; data: number[] }[]
  ): { key: string; data: number[] }[];
};

export type M = [number, number, number, number, number, number];
const ID: M = [1, 0, 0, 1, 0, 0];
const mul = (a: M, b: M): M => [
  a[0] * b[0] + a[2] * b[1],
  a[1] * b[0] + a[3] * b[1],
  a[0] * b[2] + a[2] * b[3],
  a[1] * b[2] + a[3] * b[3],
  a[0] * b[4] + a[2] * b[5] + a[4],
  a[1] * b[4] + a[3] * b[5] + a[5],
];
const apply = (m: M, x: number, y: number): [number, number] => [
  m[0] * x + m[2] * y + m[4],
  m[1] * x + m[3] * y + m[5],
];

/** Number formatting: `digits` decimals, no trailing zeros. */
export const num = (v: number, digits = 2) => {
  const s = (+v.toFixed(digits)).toString();
  return s === "-0" ? "0" : s;
};
/** Re-print every number of a path string with fewer decimals. */
export const shortPath = (d: string, digits = 2) =>
  d
    .replace(/-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?/gi, (n) => num(+n, digits))
    .replace(/\s*([MLCQAZHVSTmlcqazhvst])\s*/g, "$1")
    .replace(/\s*,\s*/g, ",")
    .replace(/,-/g, "-")
    .replace(/ -/g, "-");

/** `Path2D` stand-in: an SVG path string (kit.ts only builds them from strings). */
export class SvgPath2D {
  d: string;
  constructor(d?: string | SvgPath2D) {
    this.d = d instanceof SvgPath2D ? d.d : (d ?? "");
  }
  addPath(p: SvgPath2D) {
    this.d += p.d;
  }
}

interface State {
  m: M;
  fillStyle: string;
  strokeStyle: string;
  lineWidth: number;
  lineCap: string;
  lineJoin: string;
  globalAlpha: number;
  clip: string | null;
  font: string;
  textAlign: string;
  textBaseline: string;
}

/** An element: a path with a transform, paint and the clip in force. */
export interface El {
  d: string;
  m: M;
  fill: string | null;
  stroke: string | null;
  sw: number;
  alpha: number;
  clip: string | null;
  cap: string;
  join: string;
  evenodd?: boolean;
}

/** Turns text into outline path data (font units already scaled to px). */
export interface TextShaper {
  /** Path of `text` with its alphabetic baseline at y = 0, left at x = 0, y down. */
  shape(
    text: string,
    family: string,
    size: number
  ): { d: string; width: number; ascent: number; descent: number };
}

const fmtM = (m: M) => m.map((v) => num(v, 4)).join(" ");

export class SvgCtx {
  els: El[] = [];
  clips = new Map<
    string,
    { d: string; m: M; parent: string | null; evenodd: boolean }
  >();
  private s: State = {
    m: [...ID] as M,
    fillStyle: "#000",
    strokeStyle: "#000",
    lineWidth: 1,
    lineCap: "butt",
    lineJoin: "miter",
    globalAlpha: 1,
    clip: null,
    font: "10px sans-serif",
    textAlign: "start",
    textBaseline: "alphabetic",
  };
  private stack: State[] = [];
  private cur = "";
  /** The current path's points so far (for lineTo after moveTo etc.). */
  private hasPoint = false;
  canvas = { width: 0, height: 0 };
  imageSmoothingQuality = "high";
  globalCompositeOperation = "source-over";
  constructor(public shaper?: TextShaper) {}

  // ---- state
  save() {
    this.stack.push({ ...this.s, m: [...this.s.m] as M });
  }
  restore() {
    const s = this.stack.pop();
    if (s) this.s = s;
  }
  get fillStyle() {
    return this.s.fillStyle;
  }
  set fillStyle(v: string) {
    this.s.fillStyle = v;
  }
  get strokeStyle() {
    return this.s.strokeStyle;
  }
  set strokeStyle(v: string) {
    this.s.strokeStyle = v;
  }
  get lineWidth() {
    return this.s.lineWidth;
  }
  set lineWidth(v: number) {
    if (Number.isFinite(v) && v > 0) this.s.lineWidth = v;
  }
  get lineCap() {
    return this.s.lineCap;
  }
  set lineCap(v: string) {
    this.s.lineCap = v;
  }
  get lineJoin() {
    return this.s.lineJoin;
  }
  set lineJoin(v: string) {
    this.s.lineJoin = v;
  }
  get globalAlpha() {
    return this.s.globalAlpha;
  }
  set globalAlpha(v: number) {
    if (Number.isFinite(v) && v >= 0 && v <= 1) this.s.globalAlpha = v;
  }
  get font() {
    return this.s.font;
  }
  set font(v: string) {
    this.s.font = v;
  }
  get textAlign() {
    return this.s.textAlign;
  }
  set textAlign(v: string) {
    this.s.textAlign = v;
  }
  get textBaseline() {
    return this.s.textBaseline;
  }
  set textBaseline(v: string) {
    this.s.textBaseline = v;
  }
  setLineDash() {}
  getLineDash() {
    return [];
  }

  // ---- transform
  setTransform(
    a: number,
    b: number,
    c: number,
    d: number,
    e: number,
    f: number
  ) {
    this.s.m = [a, b, c, d, e, f];
  }
  resetTransform() {
    this.s.m = [...ID] as M;
  }
  transform(a: number, b: number, c: number, d: number, e: number, f: number) {
    this.s.m = mul(this.s.m, [a, b, c, d, e, f]);
  }
  translate(x: number, y: number) {
    this.transform(1, 0, 0, 1, x, y);
  }
  scale(x: number, y: number) {
    this.transform(x, 0, 0, y, 0, 0);
  }
  rotate(a: number) {
    const c = Math.cos(a);
    const s = Math.sin(a);
    this.transform(c, s, -s, c, 0, 0);
  }

  // ---- path building (current transform is applied at fill / stroke
  // time, like canvas does only for path *construction*; the site never
  // changes the transform in the middle of building a path)
  beginPath() {
    this.cur = "";
    this.hasPoint = false;
  }
  moveTo(x: number, y: number) {
    this.cur += `M${num(x, 3)} ${num(y, 3)}`;
    this.hasPoint = true;
  }
  lineTo(x: number, y: number) {
    this.cur += `${this.hasPoint ? "L" : "M"}${num(x, 3)} ${num(y, 3)}`;
    this.hasPoint = true;
  }
  closePath() {
    if (this.cur) this.cur += "Z";
  }
  quadraticCurveTo(cx: number, cy: number, x: number, y: number) {
    this.cur += `Q${num(cx, 3)} ${num(cy, 3)} ${num(x, 3)} ${num(y, 3)}`;
  }
  bezierCurveTo(
    a: number,
    b: number,
    c: number,
    d: number,
    x: number,
    y: number
  ) {
    this.cur += `C${[a, b, c, d, x, y].map((v) => num(v, 3)).join(" ")}`;
  }
  rect(x: number, y: number, w: number, h: number) {
    this.cur += `M${x} ${y}h${w}v${h}h${-w}Z`;
    this.hasPoint = true;
  }
  roundRect(x: number, y: number, w: number, h: number, r: number) {
    r = Math.min(r, w / 2, h / 2);
    this.cur +=
      `M${x + r} ${y}H${x + w - r}A${r} ${r} 0 0 1 ${x + w} ${y + r}V${y + h - r}` +
      `A${r} ${r} 0 0 1 ${x + w - r} ${y + h}H${x + r}A${r} ${r} 0 0 1 ${x} ${y + h - r}` +
      `V${y + r}A${r} ${r} 0 0 1 ${x + r} ${y}Z`;
    this.hasPoint = true;
  }
  ellipse(
    cx: number,
    cy: number,
    rx: number,
    ry: number,
    rot: number,
    a0: number,
    a1: number,
    ccw = false
  ) {
    this.arcPath(cx, cy, rx, ry, rot, a0, a1, ccw);
  }
  arc(cx: number, cy: number, r: number, a0: number, a1: number, ccw = false) {
    this.arcPath(cx, cy, r, r, 0, a0, a1, ccw);
  }
  private arcPath(
    cx: number,
    cy: number,
    rx: number,
    ry: number,
    rot: number,
    a0: number,
    a1: number,
    ccw: boolean
  ) {
    const pt = (a: number): [number, number] => {
      const x = rx * Math.cos(a);
      const y = ry * Math.sin(a);
      return [
        cx + x * Math.cos(rot) - y * Math.sin(rot),
        cy + x * Math.sin(rot) + y * Math.cos(rot),
      ];
    };
    let sweep = a1 - a0;
    if (!ccw && sweep >= Math.PI * 2) sweep = Math.PI * 2;
    if (ccw && -sweep >= Math.PI * 2) sweep = -Math.PI * 2;
    if (!ccw && sweep < 0) sweep = (sweep % (Math.PI * 2)) + Math.PI * 2;
    if (ccw && sweep > 0) sweep = (sweep % (Math.PI * 2)) - Math.PI * 2;
    const [sx, sy] = pt(a0);
    this.cur += `${this.hasPoint ? "L" : "M"}${num(sx, 3)} ${num(sy, 3)}`;
    this.hasPoint = true;
    // split into ≤ 180° pieces
    const n = Math.max(1, Math.ceil(Math.abs(sweep) / Math.PI - 1e-9));
    const deg = (rot * 180) / Math.PI;
    for (let i = 1; i <= n; i++) {
      const [x, y] = pt(a0 + (sweep * i) / n);
      this.cur += `A${num(rx, 3)} ${num(ry, 3)} ${num(deg, 3)} 0 ${sweep > 0 ? 1 : 0} ${num(x, 3)} ${num(y, 3)}`;
    }
  }

  // ---- painting
  private push(
    d: string,
    paint: { fill?: string; stroke?: string },
    evenodd = false
  ) {
    if (!d) return;
    this.els.push({
      d,
      m: [...this.s.m] as M,
      fill: paint.fill ?? null,
      stroke: paint.stroke ?? null,
      sw: this.s.lineWidth,
      alpha: this.s.globalAlpha,
      clip: this.s.clip,
      cap: this.s.lineCap,
      join: this.s.lineJoin,
      evenodd,
    });
  }
  fill(a?: SvgPath2D | string, b?: string) {
    const p = a instanceof SvgPath2D ? a.d : this.cur;
    const rule = typeof a === "string" ? a : b;
    this.push(p, { fill: this.s.fillStyle }, rule === "evenodd");
  }
  stroke(a?: SvgPath2D) {
    this.push(a instanceof SvgPath2D ? a.d : this.cur, {
      stroke: this.s.strokeStyle,
    });
  }
  fillRect(x: number, y: number, w: number, h: number) {
    this.push(`M${x} ${y}h${w}v${h}h${-w}Z`, { fill: this.s.fillStyle });
  }
  clip(a?: SvgPath2D | string, b?: string) {
    const d = a instanceof SvgPath2D ? a.d : this.cur;
    const rule = typeof a === "string" ? a : b;
    const id = `c${this.clips.size}`;
    this.clips.set(id, {
      d,
      m: [...this.s.m] as M,
      parent: this.s.clip,
      evenodd: rule === "evenodd",
    });
    this.s.clip = id;
  }
  /** Raw element (rough.js output) in the current transform / alpha / clip. */
  pushRaw(d: string, fill: string | null, stroke: string | null, sw: number) {
    this.els.push({
      d,
      m: [...this.s.m] as M,
      fill,
      stroke,
      sw,
      alpha: this.s.globalAlpha,
      clip: this.s.clip,
      cap: this.s.lineCap,
      join: this.s.lineJoin,
    });
  }
  measureText(text: string) {
    const { size, family } = this.parseFont();
    const r = this.shaper?.shape(text, family, size);
    return { width: r?.width ?? text.length * size };
  }
  private parseFont() {
    const m = /(\d+(?:\.\d+)?)px\s+(.*)$/.exec(this.s.font);
    return { size: m ? +m[1]! : 10, family: m ? m[2]! : "sans-serif" };
  }
  fillText(text: string, x: number, y: number) {
    if (!this.shaper) throw new Error("fillText needs a TextShaper");
    const { size, family } = this.parseFont();
    const g = this.shaper.shape(text, family, size);
    let dx = 0;
    if (this.s.textAlign === "center") dx = -g.width / 2;
    else if (this.s.textAlign === "right" || this.s.textAlign === "end")
      dx = -g.width;
    let dy = 0;
    // canvas "middle" = middle of the em box; ascent / descent from hhea
    if (this.s.textBaseline === "middle") dy = (g.ascent - g.descent) / 2;
    else if (this.s.textBaseline === "top") dy = g.ascent;
    else if (this.s.textBaseline === "bottom") dy = -g.descent;
    this.save();
    this.translate(x + dx, y + dy);
    this.push(g.d, { fill: this.s.fillStyle });
    this.restore();
  }
  // unused canvas bits some code may touch
  drawImage() {
    throw new Error("drawImage is not vector");
  }
  getImageData(): never {
    throw new Error("getImageData is not vector");
  }
}

/** RoughCanvas stand-in drawing into an SvgCtx (same output as rough.canvas). */
export function roughFor(ctx: SvgCtx) {
  const gen = rough.generator();
  const draw = (drawable: ReturnType<typeof gen.path>) => {
    for (const p of gen.toPaths(drawable)) {
      const fill = p.fill && p.fill !== "none" ? p.fill : null;
      const stroke = p.stroke && p.stroke !== "none" ? p.stroke : null;
      if (!fill && !stroke) continue;
      ctx.pushRaw(p.d, fill, stroke, p.strokeWidth);
    }
  };
  return {
    path: (d: string, o?: object) => draw(gen.path(d, o)),
    linearPath: (pts: [number, number][], o?: object) =>
      draw(gen.linearPath(pts, o)),
    line: (a: number, b: number, c: number, d: number, o?: object) =>
      draw(gen.line(a, b, c, d, o)),
    ellipse: (x: number, y: number, w: number, h: number, o?: object) =>
      draw(gen.ellipse(x, y, w, h, o)),
    circle: (x: number, y: number, d: number, o?: object) =>
      draw(gen.circle(x, y, d, o)),
    polygon: (pts: [number, number][], o?: object) => draw(gen.polygon(pts, o)),
    rectangle: (x: number, y: number, w: number, h: number, o?: object) =>
      draw(gen.rectangle(x, y, w, h, o)),
    curve: (pts: [number, number][], o?: object) => draw(gen.curve(pts, o)),
    generator: gen,
  };
}

// ---------------------------------------------------------------- geometry

/** Points of a path (control points included: a slightly generous bbox). */
function pathPoints(d: string): [number, number][] {
  const segs = pdp.normalize(pdp.absolutize(pdp.parsePath(d)));
  const pts: [number, number][] = [];
  for (const s of segs)
    for (let i = 0; i + 1 < s.data.length; i += 2)
      pts.push([s.data[i]!, s.data[i + 1]!]);
  return pts;
}

export interface BBox {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

/**
 * Bounding box of elements (strokes grown by half their width). Clipped
 * elements are left out: they stay inside their clip (hatching runs across
 * the whole box and is clipped to the shape it fills).
 */
export function bboxOf(els: El[]): BBox {
  const b = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };
  for (const e of els) {
    if (e.clip) continue;
    const scale = Math.sqrt(Math.abs(e.m[0] * e.m[3] - e.m[1] * e.m[2]));
    const g = e.stroke ? (e.sw * scale) / 2 : 0;
    for (const [x, y] of pathPoints(e.d)) {
      const [X, Y] = apply(e.m, x, y);
      b.x0 = Math.min(b.x0, X - g);
      b.y0 = Math.min(b.y0, Y - g);
      b.x1 = Math.max(b.x1, X + g);
      b.y1 = Math.max(b.y1, Y + g);
    }
  }
  return b;
}

// ---------------------------------------------------------------- output

const isId = (m: M) =>
  Math.abs(m[0] - 1) < 1e-9 &&
  Math.abs(m[1]) < 1e-9 &&
  Math.abs(m[2]) < 1e-9 &&
  Math.abs(m[3] - 1) < 1e-9 &&
  Math.abs(m[4]) < 1e-9 &&
  Math.abs(m[5]) < 1e-9;

const color = (c: string) => {
  const s = c.trim().toLowerCase();
  const m = /^#([0-9a-f])\1([0-9a-f])\2([0-9a-f])\3$/.exec(s);
  if (m) return `#${m[1]}${m[2]}${m[3]}`;
  if (s === "#ffffff" || s === "white") return "#fff";
  if (s === "#000000" || s === "black") return "#000";
  return s;
};

/**
 * SVG markup of recorded layers (each a list of elements), one <g> each.
 * Strokes with the same paint, width, transform and clip that follow each
 * other (and are opaque) are merged into one <path> — that is most of the
 * pencil hatching; fills are never merged (their winding would change).
 */
export function elementsToSvg(
  layers: { els: El[]; clips: SvgCtx["clips"] }[],
  digits = 2
): { defs: string; body: string } {
  let defs = "";
  let body = "";
  let clipN = 0;
  for (const layer of layers) {
    const ids = new Map<string, string>();
    const clipId = (id: string): string => {
      const hit = ids.get(id);
      if (hit) return hit;
      const c = layer.clips.get(id)!;
      const parent = c.parent ? clipId(c.parent) : null;
      const nid = `k${clipN++}`;
      ids.set(id, nid);
      defs +=
        `<clipPath id="${nid}"${parent ? ` clip-path="url(#${parent})"` : ""}>` +
        `<path d="${shortPath(c.d, digits)}"${isId(c.m) ? "" : ` transform="matrix(${fmtM(c.m)})"`}${c.evenodd ? ' clip-rule="evenodd"' : ""}/></clipPath>`;
      return nid;
    };
    const out: string[] = [];
    let run: { key: string; d: string; attrs: string } | null = null;
    const flush = () => {
      if (run) out.push(`<path d="${run.d}"${run.attrs}/>`);
      run = null;
    };
    for (const e of layer.els) {
      let attrs = "";
      if (e.fill) attrs += ` fill="${color(e.fill)}"`;
      else attrs += ' fill="none"';
      if (e.evenodd) attrs += ' fill-rule="evenodd"';
      if (e.stroke) {
        attrs += ` stroke="${color(e.stroke)}" stroke-width="${num(e.sw, 2)}"`;
        if (e.cap !== "round") attrs += ` stroke-linecap="${e.cap}"`;
        if (e.join !== "round") attrs += ` stroke-linejoin="${e.join}"`;
      }
      if (e.alpha < 1) attrs += ` opacity="${num(e.alpha, 3)}"`;
      if (!isId(e.m)) attrs += ` transform="matrix(${fmtM(e.m)})"`;
      if (e.clip) attrs += ` clip-path="url(#${clipId(e.clip)})"`;
      const d = shortPath(e.d, digits);
      const mergeable = !e.fill && e.stroke && e.alpha === 1;
      if (mergeable && run && run.key === attrs) {
        run.d += d.startsWith("M") ? d : `M${d}`;
        continue;
      }
      flush();
      if (mergeable) run = { key: attrs, d, attrs };
      else out.push(`<path d="${d}"${attrs}/>`);
    }
    flush();
    body += `<g>${out.join("")}</g>`;
  }
  return { defs, body };
}
