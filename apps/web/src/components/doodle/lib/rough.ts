/**
 * Thin wrapper around rough.js's generator: no DOM access, so it runs on the
 * server too. Drawables are serialised to SVG path data ourselves (rounded to
 * one decimal) so the same seed gives byte-identical markup everywhere — that
 * keeps SSR'd decorations hydration-safe.
 */
import rough from "roughjs";
import type { Drawable, Options } from "roughjs/bin/core";

export type RoughOptions = Options;
export type Point = [number, number];

const generator = rough.generator();

/** Mockup defaults (doodles.js `O()`): soft colored-pencil strokes. */
export const BASE_OPTIONS: Options = {
  roughness: 1,
  bowing: 0.8,
  strokeWidth: 1.5,
  hachureGap: 3,
  fillWeight: 1,
  hachureAngle: -41,
};

export interface RoughPath {
  d: string;
  /** "s" = outline, "f" = hachure/solid fill. Lets CSS restyle either part. */
  kind: "s" | "f";
  stroke: string;
  strokeWidth: number;
  fill: string;
}

const r1 = (n: number) => Math.round(n * 10) / 10;

function opsToPath(ops: Drawable["sets"][number]["ops"]): string {
  let d = "";
  for (const { op, data } of ops) {
    const p = data.map(r1);
    if (op === "move") d += `M${p[0]} ${p[1]}`;
    else if (op === "bcurveTo")
      d += `C${p[0]} ${p[1]} ${p[2]} ${p[3]} ${p[4]} ${p[5]}`;
    else d += `L${p[0]} ${p[1]}`;
  }
  return d;
}

/** Same as `generator.toPaths`, with rounding and a `kind` tag. */
export function drawableToPaths(drawable: Drawable): RoughPath[] {
  const o = drawable.options;
  const out: RoughPath[] = [];
  for (const set of drawable.sets) {
    const d = opsToPath(set.ops);
    if (!d) continue;
    if (set.type === "path") {
      if (!o.stroke || o.stroke === "none") continue;
      out.push({
        d,
        kind: "s",
        stroke: o.stroke,
        strokeWidth: o.strokeWidth,
        fill: "none",
      });
    } else if (set.type === "fillPath") {
      out.push({
        d,
        kind: "f",
        stroke: "none",
        strokeWidth: 0,
        fill: o.fill ?? "none",
      });
    } else {
      out.push({
        d,
        kind: "f",
        stroke: o.fill ?? "none",
        strokeWidth: o.fillWeight < 0 ? o.strokeWidth / 2 : o.fillWeight,
        fill: "none",
      });
    }
  }
  return out;
}

function opts(o: Options): Options {
  // seed 0 means "random" in rough.js — never allow it.
  return { ...BASE_OPTIONS, ...o, seed: Math.max(1, Math.floor(o.seed ?? 1)) };
}

export const roughPath = (d: string, o: Options) =>
  drawableToPaths(generator.path(d, opts(o)));
export const roughLinear = (pts: Point[], o: Options) =>
  drawableToPaths(generator.linearPath(pts, opts(o)));
export const roughCurve = (pts: Point[], o: Options) =>
  drawableToPaths(generator.curve(pts, opts(o)));
export const roughRect = (
  x: number,
  y: number,
  w: number,
  h: number,
  o: Options
) => drawableToPaths(generator.rectangle(x, y, w, h, opts(o)));

/** Stable 31-bit hash, used to turn ids / strings into rough.js seeds. */
export function hashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (Math.abs(h) % 2147483646) + 1;
}

// ---------- shape helpers (plain SVG path data) ----------

/** Ellipse path centred on (cx, cy), as in doodles.js `E()`. */
export function ellipsePath(cx: number, cy: number, rx: number, ry: number) {
  return `M${cx - rx},${cy} A${rx},${ry} 0 1 0 ${cx + rx},${cy} A${rx},${ry} 0 1 0 ${cx - rx},${cy} Z`;
}

export function rectPath(x: number, y: number, w: number, h: number, r = 0) {
  if (!r) return `M${x},${y} H${x + w} V${y + h} H${x} Z`;
  const rr = Math.min(r, w / 2, h / 2);
  return `M${x + rr},${y} H${x + w - rr} Q${x + w},${y} ${x + w},${y + rr} V${y + h - rr} Q${x + w},${y + h} ${x + w - rr},${y + h} H${x + rr} Q${x},${y + h} ${x},${y + h - rr} V${y + rr} Q${x},${y} ${x + rr},${y} Z`;
}

/** Stadium / pill shape (toggle track, round chips). */
export function pillPath(x: number, y: number, w: number, h: number) {
  const r = Math.min(h, w) / 2;
  return `M${x + r},${y} H${x + w - r} A${r},${r} 0 0 1 ${x + w - r},${y + h} H${x + r} A${r},${r} 0 0 1 ${x + r},${y} Z`;
}
