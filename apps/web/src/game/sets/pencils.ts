/** Pencil recipes shared by the optional sets. Keep them out of the eager kit. */
import { blob, E, type Pal, type Pen, taper, YEL } from "./kit";

export type Tone = { fill: string; light: string; line: string };

/** A material pencil, its light wash and its outline. */
export const tone = (c: Tone, sw = 1.6, gap = 3) => ({
  fill: c.fill,
  light: c.light,
  stroke: c.line,
  sw,
  gap,
});

export const gold = (sw: number, gap: number) => tone(YEL, sw, gap);

/** The side colour. No explicit spacing uses the kit's regular hachure. */
export const side = (p: Pal, sw = 2, gap?: number) => ({
  fill: p.main,
  light: p.light,
  stroke: p.line,
  sw,
  gap,
});

/** Dark pencil over a light wash (shadows on fur, clothes and metal). */
export const shade = (p: Pal, sw: number, gap: number) => ({
  fill: p.dark,
  light: p.light,
  stroke: p.line,
  sw,
  gap,
});

/** Dark pencil over the main colour (deep folds, plumes and capes). */
export const deep = (p: Pal, sw = 1.5, gap = 2) => ({
  fill: p.dark,
  light: p.main,
  stroke: p.line,
  sw,
  gap,
});

// Chibi figures in 古风小将, 西游取经 and 龙与骑士.
export const SKIN = { fill: "#efb48c", light: "#fde4cc", line: "#8a5a3c" };
export const BLACK_HAIR = {
  fill: "#3a2e2c",
  light: "#5e4c46",
  line: "#241c1a",
};

export function head(pen: Pen, x: number, y: number, rx: number, ry: number) {
  blob(pen, E(x, y, rx, ry), { ...tone(SKIN, 1.9, 4.6), fw: 0.8 });
}

export function hand(pen: Pen, x: number, y: number, r = 3.5, c = SKIN) {
  blob(pen, E(x, y, r, r * 0.95), { ...tone(c, 1.4, 2.4), fw: 0.8 });
}

/** A sleeve in the side colour along a centre line. */
export function sleeve(
  pen: Pen,
  p: Pal,
  pts: [number, number][],
  w0: number,
  w1: number
) {
  blob(pen, taper(pts, w0, w1), side(p, 1.6, 2.8));
}
