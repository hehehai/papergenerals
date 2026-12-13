/** 恐龙乐园 — shared pencils, side-facing faces and body parts. */
import {
  BLUSH,
  blob,
  CREAM,
  clipped,
  dot,
  INK,
  type Pal,
  type Pen,
  plain,
  WHITE,
} from "./kit";

/** Bone-coloured horns, spikes and claws. */
export const BONE = { fill: "#d9c08a", light: "#fbf3dc", line: "#7a6440" };

type Opt = { sw?: number; gap?: number };
/** Side-coloured part (main pencil over the light wash). */
export const side = (pen: Pen, p: Pal, d: string, o: Opt = {}) =>
  blob(pen, d, {
    fill: p.main,
    light: p.light,
    stroke: p.line,
    sw: o.sw ?? 1.9,
    gap: o.gap,
  });
/** Shaded side-coloured part (legs and arms behind, frills). */
export const shade = (pen: Pen, p: Pal, d: string, o: Opt = {}) =>
  blob(pen, d, {
    fill: p.dark,
    light: p.light,
    stroke: p.line,
    sw: o.sw ?? 1.6,
    gap: o.gap ?? 2.4,
  });
/** Bone-coloured part (horns, spikes, teeth). */
export const bone = (pen: Pen, d: string, sw = 1.3) =>
  blob(pen, d, {
    fill: BONE.fill,
    light: BONE.light,
    stroke: BONE.line,
    sw,
    gap: 1.8,
  });
/** The lighter belly, clipped to the body. */
export const belly = (pen: Pen, body: string, d: string, p: Pal) =>
  clipped(pen, body, () => {
    blob(pen, d, { light: CREAM.light, fill: CREAM.fill, gap: 4.2 });
    plain(pen, d, p.line, 1);
  });

/** Eyes + blush + smile for a side-facing head. */
export function profileFace(
  pen: Pen,
  x: number,
  y: number,
  s = 1,
  mood: "happy" | "open" = "happy"
) {
  for (const dx of [-5 * s, 5 * s]) {
    dot(pen, x + dx, y, 2.6 * s, 3.3 * s, INK);
    dot(pen, x + dx + 0.9 * s, y - 1.3 * s, 1 * s, 1 * s, "#fff");
  }
  for (const dx of [-9.5 * s, 9.5 * s])
    dot(pen, x + dx, y + 4.8 * s, 3.4 * s, 2.2 * s, BLUSH, 0.6);
  if (mood === "happy")
    plain(
      pen,
      `M${x - 2.8 * s},${y + 4.4 * s} Q${x},${y + 7.4 * s} ${x + 2.8 * s},${y + 4.4 * s}`,
      INK,
      1.5 * s
    );
}

/** A stubby leg with a rounded foot and two toe nails. */
export function leg(
  pen: Pen,
  p: Pal,
  x: number,
  top: number,
  w: number,
  back: boolean
) {
  const d = `M${x - w / 2},${top} L${x - w / 2 - 0.5},-1 Q${x},1.2 ${x + w / 2 + 0.5},-1 L${x + w / 2},${top} Z`;
  if (back) shade(pen, p, d, { sw: 1.5 });
  else side(pen, p, d, { sw: 1.6, gap: 2.6 });
  for (const dx of [-w / 4, w / 4])
    dot(pen, x + dx + w * 0.12, -1.6, 1.3, 1, WHITE, 0.95);
}
