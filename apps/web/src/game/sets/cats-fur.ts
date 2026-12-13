/** 喵喵军团 — fur pencils, faces and markings, paws and tails. */
import {
  BLUSH,
  blob,
  clipped,
  dot,
  E,
  INK,
  type Pen,
  plain,
  taper,
} from "./kit";
import { type Tone, tone } from "./pencils";

export const SNOW: Tone = {
  fill: "#e3dccf",
  light: "#fffdf7",
  line: "#5e5246",
};
export const SILVER: Tone = {
  fill: "#8f909e",
  light: "#e2e3ea",
  line: "#43444f",
};
export const GINGER: Tone = {
  fill: "#e8963a",
  light: "#fdd9a6",
  line: "#8a4f1c",
};
export const COAL: Tone = {
  fill: "#34323c",
  light: "#6f6c7a",
  line: "#1a1820",
};
export const BISQUE: Tone = {
  fill: "#dcb47e",
  light: "#fbecd2",
  line: "#7a5a3a",
};
export const CARDBOARD: Tone = {
  fill: "#b88a52",
  light: "#e9cfa2",
  line: "#6e4e26",
};
const EAR_PINK = "#f4aeb4";
const NOSE_PINK = "#e7808c";

interface HeadOpts {
  /** Fur of the left / right ear (calico ears differ). */
  earL?: Tone;
  earR?: Tone;
  /** Extra fur marks, drawn clipped inside the head. */
  marks?: () => void;
  /** Gold eyes with slit pupils (black cats). */
  gold?: boolean;
  /** Closed happy eyes. */
  joy?: boolean;
  /** Ear spread: 1 = normal. */
  ears?: number;
}

/**
 * A cat head centred on (x, y) (between the eyes): ears, round head, fur
 * marks, eyes, blush, pink nose, ω mouth and whiskers.
 */
export function catHead(
  pen: Pen,
  x: number,
  y: number,
  rx: number,
  ry: number,
  fur: Tone,
  o: HeadOpts = {}
) {
  const k = o.ears ?? 1;
  for (const s of [-1, 1]) {
    const f = (s < 0 ? o.earL : o.earR) ?? fur;
    const ox = x + s * rx * 0.96;
    const oy = y - ry * 0.15;
    const ax = x + s * rx * 0.82 * k;
    const ay = y - ry * 1.55;
    const ix = x + s * rx * 0.18;
    const iy = y - ry * 0.9;
    blob(
      pen,
      `M${ox},${oy} Q${ax + s * 1},${ay + ry * 0.4} ${ax},${ay} Q${ax - s * rx * 0.25},${ay + ry * 0.3} ${ix},${iy} Z`,
      tone(f, 1.6, 2.4)
    );
    const cx = (ox + ax + ix) / 3;
    const cy = (oy + ay + iy) / 3;
    const m = (px: number, py: number) =>
      `${cx + (px - cx) * 0.55},${cy + (py - cy) * 0.55 + ry * 0.06}`;
    blob(pen, `M${m(ox, oy)} L${m(ax, ay)} L${m(ix, iy)} Z`, {
      light: EAR_PINK,
    });
  }
  const head = `M${x - rx},${y + ry * 0.05} C${x - rx},${y - ry * 0.75} ${x - rx * 0.55},${y - ry * 1.02} ${x},${y - ry * 1.02} C${x + rx * 0.55},${y - ry * 1.02} ${x + rx},${y - ry * 0.75} ${x + rx},${y + ry * 0.05} C${x + rx},${y + ry * 0.75} ${x + rx * 0.6},${y + ry} ${x},${y + ry} C${x - rx * 0.6},${y + ry} ${x - rx},${y + ry * 0.75} ${x - rx},${y + ry * 0.05} Z`;
  if (o.marks) {
    blob(pen, head, { fill: fur.fill, light: fur.light, gap: 3.4 });
    clipped(pen, head, o.marks);
    blob(pen, head, { stroke: fur.line, sw: 1.9 });
  } else blob(pen, head, tone(fur, 1.9, 3.4));
  const s = rx / 18;
  const dark = fur === COAL;
  const ink = dark ? "#f3e9e0" : INK;
  const ex = rx * 0.42;
  for (const dx of [-ex, ex]) {
    if (o.joy)
      plain(
        pen,
        `M${x + dx - 3 * s},${y + 1 * s} Q${x + dx},${y - 3.6 * s} ${x + dx + 3 * s},${y + 1 * s}`,
        ink,
        1.8 * s
      );
    else if (o.gold) {
      dot(pen, x + dx, y, 3.6 * s, 4 * s, "#f2cf4a");
      dot(pen, x + dx, y, 1.5 * s, 3.3 * s, INK);
      dot(pen, x + dx + 1.2 * s, y - 1.6 * s, 1.1 * s, 1.1 * s, "#fff");
    } else {
      dot(pen, x + dx, y, 2.9 * s, 3.5 * s, INK);
      dot(pen, x + dx + 1 * s, y - 1.5 * s, 1.15 * s, 1.15 * s, "#fff");
    }
  }
  for (const dx of [-rx * 0.68, rx * 0.68])
    dot(pen, x + dx, y + 5 * s, 3.6 * s, 2.3 * s, BLUSH, dark ? 0.8 : 0.6);
  dot(pen, x, y + 3.6 * s, 1.9 * s, 1.3 * s, NOSE_PINK);
  plain(
    pen,
    `M${x - 3.2 * s},${y + 5.6 * s} Q${x - 1.6 * s},${y + 8.2 * s} ${x},${y + 5.2 * s} Q${x + 1.6 * s},${y + 8.2 * s} ${x + 3.2 * s},${y + 5.6 * s}`,
    ink,
    1.3 * s
  );
  for (const side of [-1, 1])
    plain(
      pen,
      `M${x + side * rx * 0.58},${y + 4 * s} L${x + side * rx * 0.94},${y + 2.6 * s} M${x + side * rx * 0.58},${y + 6.2 * s} L${x + side * rx * 0.92},${y + 7.2 * s}`,
      dark ? "#d8d0c8" : fur.line,
      0.8
    );
}

/** A fur paw (little oval with toe lines). */
export function paw(pen: Pen, x: number, y: number, fur: Tone, r = 4.2) {
  blob(pen, E(x, y, r, r * 0.8), tone(fur, 1.3, 2.6));
  plain(
    pen,
    `M${x - r * 0.3},${y + r * 0.1} L${x - r * 0.3},${y + r * 0.6} M${x + r * 0.3},${y + r * 0.1} L${x + r * 0.3},${y + r * 0.6}`,
    fur.line,
    0.8
  );
}

/** A fluffy tail along a centre line. */
export function tail(pen: Pen, pts: [number, number][], fur: Tone, w = 7) {
  blob(pen, taper(pts, w, w * 0.8), tone(fur, 1.6, 2.6));
}

/** Tabby stripes on the forehead and cheeks of a head at (x, y). */
export const tabby =
  (pen: Pen, x: number, y: number, rx: number, ry: number, c: string) => () => {
    plain(
      pen,
      `M${x},${y - ry * 0.95} L${x},${y - ry * 0.55} M${x - rx * 0.28},${y - ry * 0.95} L${x - rx * 0.2},${y - ry * 0.6} M${x + rx * 0.28},${y - ry * 0.95} L${x + rx * 0.2},${y - ry * 0.6}`,
      c,
      1.7
    );
    for (const s of [-1, 1])
      plain(
        pen,
        `M${x + s * rx},${y - ry * 0.1} L${x + s * rx * 0.78},${y - ry * 0.02} M${x + s * rx},${y + ry * 0.2} L${x + s * rx * 0.8},${y + ry * 0.22}`,
        c,
        1.5
      );
  };
