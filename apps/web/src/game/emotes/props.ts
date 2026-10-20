/**
 * Small props of the emotes (贴图表情): stars, sparkles, drops, hands,
 * motion lines, paper piece discs and crayon symbols (? ! 6 Z), drawn with
 * the set kit's pen (sets/kit.ts) in the emote box (≈ -50..50, y down).
 */
import {
  blob,
  dot,
  E,
  INK,
  type Pal,
  type Pen,
  plain,
  taper,
  WHITE,
  YEL,
} from "../sets/kit";

export type P2 = [number, number];

const r2 = (v: number) => Math.round(v * 100) / 100;

/**
 * Draw `fn` moved to (x, y), rotated by `rot` radians and scaled by `s`;
 * the cut-out border keeps its width (the silhouette grow is divided by s).
 */
export function place(
  pen: Pen,
  x: number,
  y: number,
  s: number,
  rot: number,
  fn: () => void
) {
  const grow = pen.grow;
  pen.ctx.save();
  pen.ctx.translate(x, y);
  if (rot) pen.ctx.rotate(rot);
  pen.ctx.scale(s, s);
  pen.grow = grow / s;
  fn();
  pen.grow = grow;
  pen.ctx.restore();
}

/** Closed polygon path. */
export const poly = (pts: P2[]) =>
  pts.map(([x, y], i) => `${i ? "L" : "M"}${r2(x)},${r2(y)}`).join(" ") + " Z";

/** A five-pointed star path. */
export function starPath(cx: number, cy: number, r: number, rot = 0) {
  const pts: P2[] = [];
  for (let i = 0; i < 10; i++) {
    const a = rot - Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 ? r * 0.46 : r;
    pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]);
  }
  return poly(pts);
}

/** A gold star (part of the cut-out). */
export function star(
  pen: Pen,
  x: number,
  y: number,
  r: number,
  rot = 0,
  fill = YEL
) {
  blob(pen, starPath(x, y, r, rot), {
    fill: fill.fill,
    light: fill.light,
    stroke: fill.line,
    sw: 1.3,
    gap: 1.8,
    rough: 0.6,
  });
}

/** A four-pointed twinkle ✦ (part of the cut-out). */
export function sparkle(
  pen: Pen,
  x: number,
  y: number,
  r: number,
  color = YEL.fill,
  line = YEL.line
) {
  const k = r * 0.22;
  const d = `M${x},${y - r} Q${x + k},${y - k} ${x + r},${y} Q${x + k},${y + k} ${x},${y + r} Q${x - k},${y + k} ${x - r},${y} Q${x - k},${y - k} ${x},${y - r} Z`;
  blob(pen, d, { light: color, stroke: line, sw: 1.1, rough: 0.4 });
}

/** A water drop pointing up (sweat, tears), tip at (x, y - 1.6 r). */
export function drop(
  pen: Pen,
  x: number,
  y: number,
  r: number,
  rot = 0,
  color = "#7fc0ec"
) {
  place(pen, x, y, 1, rot, () => {
    const d = `M0,${-1.7 * r} Q${r * 0.9},${-0.4 * r} ${r},${0.25 * r} A${r},${r} 0 1 1 ${-r},${0.25 * r} Q${-r * 0.9},${-0.4 * r} 0,${-1.7 * r} Z`;
    blob(pen, d, {
      fill: color,
      light: "#e3f3fd",
      stroke: "#3f7fb0",
      sw: 1.2,
      gap: 2,
      rough: 0.5,
    });
    dot(pen, -r * 0.35, 0, r * 0.22, r * 0.38, WHITE, 0.9);
  });
}

/**
 * Motion / emphasis strokes: short pencil dashes (part of the cut-out, so
 * they sit on the paper like the rest).
 */
export function dashes(pen: Pen, segs: [P2, P2][], color = INK, sw = 1.7) {
  for (const [a, b] of segs)
    blob(pen, `M${r2(a[0])},${r2(a[1])} L${r2(b[0])},${r2(b[1])}`, {
      stroke: color,
      sw,
      rough: 0.5,
    });
}

/** Little burst rays around (x, y): `n` dashes from r0 to r1 between angles. */
export function burst(
  pen: Pen,
  x: number,
  y: number,
  r0: number,
  r1: number,
  angles: number[],
  color = INK,
  sw = 1.7
) {
  dashes(
    pen,
    angles.map((a) => [
      [x + Math.cos(a) * r0, y + Math.sin(a) * r0],
      [x + Math.cos(a) * r1, y + Math.sin(a) * r1],
    ]),
    color,
    sw
  );
}

/** A curved arc stroke (motion lines, swap arrows), centre and radius. */
export function arcPath(
  cx: number,
  cy: number,
  r: number,
  a0: number,
  a1: number
) {
  const n = Math.max(4, Math.round((Math.abs(a1 - a0) * r) / 4));
  const pts: string[] = [];
  for (let i = 0; i <= n; i++) {
    const a = a0 + ((a1 - a0) * i) / n;
    pts.push(
      `${i ? "L" : "M"}${r2(cx + Math.cos(a) * r)},${r2(cy + Math.sin(a) * r)}`
    );
  }
  return pts.join(" ");
}

/** An arrow head at `tip` pointing along angle `a`. */
export function arrowHead(
  pen: Pen,
  tip: P2,
  a: number,
  size: number,
  pal: { main: string; light: string; line: string }
) {
  const [x, y] = tip;
  const back = (da: number): P2 => [
    x - Math.cos(a + da) * size,
    y - Math.sin(a + da) * size,
  ];
  blob(pen, poly([tip, back(0.55), back(-0.55)]), {
    fill: pal.main,
    light: pal.light,
    stroke: pal.line,
    sw: 1.3,
    gap: 1.8,
    rough: 0.5,
  });
}

// ---------------------------------------------------------------- hands

/**
 * A round cartoon mitten (palm + thumb), fingers up, at (x, y), rotated by
 * `rot`; `flip` mirrors it (thumb on the other side).
 */
export function mitten(
  pen: Pen,
  x: number,
  y: number,
  s: number,
  rot: number,
  pal: { main: string; light: string; line: string },
  flip = false
) {
  place(pen, x, y, s, rot, () => {
    pen.ctx.save();
    if (flip) pen.ctx.scale(-1, 1);
    // thumb
    blob(pen, "M-6,2 Q-14,-1 -13,-7 Q-12,-11 -8,-8 L-4,-3 Z", {
      fill: pal.main,
      light: pal.light,
      stroke: pal.line,
      sw: 1.5,
      gap: 2,
    });
    // palm
    blob(pen, "M-7,10 Q-9,-4 -6,-12 Q0,-17 6,-12 Q9,-4 7,10 Q0,13 -7,10 Z", {
      fill: pal.main,
      light: pal.light,
      stroke: pal.line,
      sw: 1.6,
      gap: 2.2,
    });
    for (const fx of [-2.2, 2.2])
      plain(pen, `M${fx},-13 L${fx},-7`, pal.line, 1);
    pen.ctx.restore();
  });
}

/** A fist with the thumb up 👍 at (x, y) (fist centre), rotated by rot. */
export function thumbUp(
  pen: Pen,
  x: number,
  y: number,
  s: number,
  rot: number,
  pal: { main: string; light: string; line: string }
) {
  place(pen, x, y, s, rot, () => {
    blob(pen, "M-4,-5 L-5.5,-17 Q-4,-21 -0.5,-19 Q1.5,-16 2,-6 Z", {
      fill: pal.main,
      light: pal.light,
      stroke: pal.line,
      sw: 1.5,
      gap: 2,
    });
    blob(pen, "M-8,-5 Q-9,6 -5,9 L6,9 Q10,7 9,-1 Q9,-6 4,-6 Z", {
      fill: pal.main,
      light: pal.light,
      stroke: pal.line,
      sw: 1.6,
      gap: 2.2,
    });
    for (const fy of [-1.5, 2.5, 6])
      plain(pen, `M2,${fy} L8.5,${fy}`, pal.line, 1);
  });
}

// ---------------------------------------------------------------- pieces

/** Cream paper of the piece discs and its ring colour. */
const DISC = { fill: "#e9c995", light: "#fbf1dc", line: "#7a5a3a" };

/**
 * A paper piece disc seen a little from above (a short cylinder): `ring`
 * is the side colour around its face. (x, y) = centre of the top face.
 */
export function pieceDisc(
  pen: Pen,
  x: number,
  y: number,
  r: number,
  ring: Pal
) {
  const ry = r * 0.42;
  const h = r * 0.38;
  blob(
    pen,
    `M${x - r},${y} L${x - r},${y + h} A${r},${ry} 0 0 0 ${x + r},${y + h} L${x + r},${y} Z`,
    { fill: ring.main, light: ring.light, stroke: ring.line, sw: 1.6, gap: 2 }
  );
  blob(pen, E(x, y, r, ry), {
    fill: DISC.fill,
    light: DISC.light,
    stroke: ring.line,
    sw: 1.6,
    gap: 3,
    fw: 0.7,
  });
  blob(pen, E(x, y, r * 0.72, ry * 0.72), {
    stroke: ring.main,
    sw: 1.5,
    rough: 0.6,
  });
}

/**
 * A piece disc standing up, seen from the front (a round coin with a thin
 * edge on the right): cream face, side-coloured rings. (x, y) = centre.
 */
export function pieceCoin(
  pen: Pen,
  x: number,
  y: number,
  r: number,
  ring: Pal
) {
  blob(pen, E(x + r * 0.12, y, r, r), {
    fill: ring.dark,
    light: ring.main,
    stroke: ring.line,
    sw: 1.6,
    gap: 2,
  });
  blob(pen, E(x, y, r, r), {
    fill: DISC.fill,
    light: DISC.light,
    stroke: ring.line,
    sw: 1.8,
    gap: 3.2,
    fw: 0.7,
  });
  blob(pen, E(x, y, r * 0.78, r * 0.78), {
    stroke: ring.main,
    sw: 1.8,
    rough: 0.6,
  });
}

/**
 * The 兵 character of the logo (public/favicon.svg), drawn as brush strokes
 * centred on (x, y), `size` ≈ its width. A picture mark like the logo, not
 * text (fonts are not used in the emotes).
 */
export function bingMark(
  pen: Pen,
  x: number,
  y: number,
  size: number,
  color = "#d9432b"
) {
  const k = size / 52;
  const strokes = [
    "M71 30Q59 35 46 37",
    "M47 37L47.5 70",
    "M47.5 50.5L73 49.5",
    "M61.5 50.5L61 70",
    "M35 70.5Q60 68 85 70",
    "M52 78Q47.5 85.5 40 90",
    "M68 78Q74 84.5 80.5 89.5",
  ];
  if (pen.mode === "sil") return;
  pen.ctx.save();
  pen.ctx.translate(x - 60 * k, y - 60 * k);
  pen.ctx.scale(k, k);
  for (const d of strokes) plain(pen, d, color, 6.5);
  pen.ctx.restore();
}

// ---------------------------------------------------------------- crayon symbols

export interface Crayon {
  main: string;
  light: string;
  line: string;
}

export const CRAYONS = {
  red: { main: "#e8643a", light: "#fcd2b2", line: "#8f3a20" },
  blue: { main: "#4d62c4", light: "#d6dcf7", line: "#232b6e" },
  green: { main: "#5aa34a", light: "#d3edc4", line: "#2f6a24" },
  yellow: { main: "#e9a92c", light: "#fde38e", line: "#8a6a20" },
  purple: { main: "#9a62c4", light: "#e7d6f5", line: "#5a2f7e" },
} satisfies Record<string, Crayon>;

/** A chunky crayon stroke along a centre line (outlined, hatched). */
export function crayon(pen: Pen, center: P2[], width: number, c: Crayon) {
  blob(pen, taper(center, width, width), {
    fill: c.main,
    light: c.light,
    stroke: c.line,
    sw: 1.4,
    gap: 1.9,
    rough: 0.7,
  });
}

/** A round crayon dot (the point of ? and !). */
export function crayonDot(
  pen: Pen,
  x: number,
  y: number,
  r: number,
  c: Crayon
) {
  blob(pen, E(x, y, r, r), {
    fill: c.main,
    light: c.light,
    stroke: c.line,
    sw: 1.4,
    gap: 1.9,
    rough: 0.6,
  });
}

/** Points along a smooth curve through `ctrl` (Catmull-Rom). */
export function curve(ctrl: P2[], seg = 5): P2[] {
  const n = ctrl.length;
  const get = (i: number) => ctrl[Math.max(0, Math.min(n - 1, i))]!;
  const out: P2[] = [];
  for (let i = 0; i < n - 1; i++) {
    const [p0, p1, p2, p3] = [get(i - 1), get(i), get(i + 1), get(i + 2)];
    for (let k = 0; k < seg; k++) {
      const t = k / seg;
      const t2 = t * t;
      const t3 = t2 * t;
      const f = (a: number, b: number, c: number, d: number) =>
        0.5 *
        (2 * b +
          (-a + c) * t +
          (2 * a - 5 * b + 4 * c - d) * t2 +
          (-a + 3 * b - 3 * c + d) * t3);
      out.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
    }
  }
  out.push(ctrl[n - 1]!);
  return out;
}

/** A crayon question mark, `h` tall, centred on (x, y). */
export function question(
  pen: Pen,
  x: number,
  y: number,
  h: number,
  c: Crayon,
  rot = 0
) {
  const k = h / 40;
  place(pen, x, y, k, rot, () => {
    crayon(
      pen,
      curve([
        [-9, -10],
        [-7, -17],
        [0, -20],
        [8, -16],
        [9, -8],
        [3, -2],
        [0, 3],
        [0, 7],
      ]),
      6,
      c
    );
    crayonDot(pen, 0.5, 16, 3.6, c);
  });
}

/** A crayon exclamation mark, `h` tall, centred on (x, y). */
export function bang(
  pen: Pen,
  x: number,
  y: number,
  h: number,
  c: Crayon,
  rot = 0
) {
  const k = h / 40;
  place(pen, x, y, k, rot, () => {
    blob(pen, "M-5,-19 Q0,-22 5,-19 L2,7 Q0,9 -2,7 Z", {
      fill: c.main,
      light: c.light,
      stroke: c.line,
      sw: 1.4,
      gap: 1.9,
      rough: 0.6,
    });
    crayonDot(pen, 0, 15, 3.8, c);
  });
}

/** A crayon digit 6, `h` tall, centred on (x, y). */
export function six(
  pen: Pen,
  x: number,
  y: number,
  h: number,
  c: Crayon,
  rot = 0
) {
  const k = h / 40;
  place(pen, x, y, k, rot, () => {
    crayon(
      pen,
      curve([
        [7, -17],
        [-1, -15],
        [-8, -6],
        [-9, 5],
        [-5, 14],
        [3, 15],
        [8, 9],
        [7, 1],
        [0, -1],
        [-7, 4],
      ]),
      6.4,
      c
    );
  });
}

/** A crayon letter Z (sharp corners), `h` tall, centred on (x, y). */
export function zed(
  pen: Pen,
  x: number,
  y: number,
  h: number,
  c: Crayon,
  rot = 0
) {
  const k = h / 20;
  place(pen, x, y, k, rot, () => {
    blob(
      pen,
      poly([
        [-9, -10],
        [9, -10],
        [9, -6],
        [-3, 6.5],
        [9, 6.5],
        [9, 10],
        [-9.5, 10],
        [-9.5, 6],
        [2.5, -6.5],
        [-9, -6.5],
      ]),
      {
        fill: c.main,
        light: c.light,
        stroke: c.line,
        sw: 1.3,
        gap: 1.8,
        rough: 0.5,
      }
    );
  });
}

/** A heart path centred on (x, y), `w` wide. */
export function heartPath(x: number, y: number, w: number) {
  const s = w / 2;
  return `M${x},${y + s * 0.95} C${x - s * 0.3},${y + s * 0.65} ${x - s},${y + s * 0.2} ${x - s},${y - s * 0.3} C${x - s},${y - s * 0.85} ${x - s * 0.35},${y - s * 1.0} ${x},${y - s * 0.55} C${x + s * 0.35},${y - s * 1.0} ${x + s},${y - s * 0.85} ${x + s},${y - s * 0.3} C${x + s},${y + s * 0.2} ${x + s * 0.3},${y + s * 0.65} ${x},${y + s * 0.95} Z`;
}

export function heart(pen: Pen, x: number, y: number, w: number, c: Crayon) {
  blob(pen, heartPath(x, y, w), {
    fill: c.main,
    light: c.light,
    stroke: c.line,
    sw: 1.4,
    gap: 1.8,
    rough: 0.6,
  });
}
