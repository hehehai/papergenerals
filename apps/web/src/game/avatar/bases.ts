/**
 * The avatar characters (角色): head-and-shoulders portraits in the forest
 * set's colored-pencil look, drawn with the set kit's pen in a 100-unit box
 * centred on (0, 0), y down. Every character shares the same proportions so
 * any expression, hat or pair of glasses fits it: eyes on y = 0 (±9 apart),
 * top of the head near y = -30, chin near y = 22, shoulders below y = 26
 * (cut by the frame). The expression is drawn on top by ./exprs.ts at the
 * character's `face` spot.
 */
import type { AvatarBase } from "@papergenerals/game";
import {
  blob,
  clipped,
  dot,
  E,
  INK,
  line,
  type Pen,
  plain,
  WHITE,
  YEL,
} from "../sets/kit";
import type { Fur } from "./meta";

/** Where and how the expression goes on a character. */
export interface FaceSpot {
  /** Between the eyes. */
  x: number;
  y: number;
  /** Half the distance between the eyes. */
  eyeDx: number;
  /** Eye size (1 = a dot ≈ 3 units wide). */
  s: number;
  /** Mouth centre (top of the mouth line). */
  mouthY: number;
  /** Blush centre: ± blushDx, blushY. */
  blushDx: number;
  blushY: number;
  /** Eye colour (light eyes on dark patches). */
  eyeInk?: string;
  /** A beak instead of a mouth (colour). */
  beak?: string;
  /** Where the sleepy "z" goes (default: above the right eye). */
  zzz?: [number, number];
}

export interface BaseDef {
  /** The character's own colour (no colour picked). */
  natural: Fur;
  draw: (pen: Pen, fur: Fur) => void;
  face: FaceSpot;
}

const SKIN: Fur = { fill: "#f2b48a", light: "#fde3cf", line: "#9a5f3e" };
const HAIR: Fur = { fill: "#6a4630", light: "#a67b5b", line: "#3e271a" };
const PINK_IN = "#f4aeb4";
const NOSE = "#e7808c";
const DARK = "#3a3640";
const DARK_FUR: Fur = { fill: "#3a3640", light: "#6c6876", line: "#1d1b22" };

const STD_FACE: FaceSpot = {
  x: 0,
  y: 0,
  eyeDx: 9,
  s: 1,
  mouthY: 8,
  blushDx: 15,
  blushY: 6,
};

/** Rounded head outline centred on (x, y). */
export const headPath = (x: number, y: number, rx: number, ry: number) =>
  `M${x - rx},${y} C${x - rx},${y - ry * 0.8} ${x - rx * 0.56},${y - ry} ${x},${y - ry} C${x + rx * 0.56},${y - ry} ${x + rx},${y - ry * 0.8} ${x + rx},${y} C${x + rx},${y + ry * 0.76} ${x + rx * 0.6},${y + ry} ${x},${y + ry} C${x - rx * 0.6},${y + ry} ${x - rx},${y + ry * 0.76} ${x - rx},${y} Z`;

/** Shoulders / chest from the neck (y = top) down past the frame. */
const torsoPath = (top = 25, w = 31) =>
  `M${-w - 6},62 C${-w - 5},${top + 15} ${-w * 0.62},${top} 0,${top} C${w * 0.62},${top} ${w + 5},${top + 15} ${w + 6},62 Z`;

const furBlob = (pen: Pen, d: string, f: Fur, sw = 1.9, gap = 3) =>
  blob(pen, d, { fill: f.fill, light: f.light, stroke: f.line, sw, gap });

/** Fur shoulders with a light chest patch. */
function furTorso(pen: Pen, f: Fur, patch = true) {
  furBlob(pen, torsoPath(), f);
  if (patch) blob(pen, E(0, 44, 13, 16), { light: WHITE, op: 0.85 });
}

/** A T-shirt collar in colour `c` on skin shoulders. */
function shirt(pen: Pen, c: Fur, stripes = false) {
  const d = torsoPath(24, 32);
  furBlob(pen, d, c);
  if (stripes)
    clipped(pen, d, () => {
      for (const y of [36, 44, 52])
        plain(pen, `M-45,${y} Q0,${y + 3} 45,${y}`, WHITE, 3.4);
    });
  // neckline
  blob(pen, "M-9,24.5 Q0,34 9,24.5 Q0,27 -9,24.5 Z", {
    fill: SKIN.fill,
    light: SKIN.light,
    stroke: c.line,
    sw: 1.4,
    gap: 2.4,
  });
}

/** Two triangular cat-like ears; inner pink when `inner`. */
function pointyEars(
  pen: Pen,
  f: Fur,
  {
    spread = 1,
    tall = 1,
    inner = PINK_IN as string | null,
    tip = null as string | null,
  } = {}
) {
  for (const s of [-1, 1]) {
    const ox = s * 24;
    const oy = -6;
    const ax = s * 22 * spread;
    const ay = -33 * tall;
    const ix = s * 6;
    const iy = -21;
    const d = `M${ox},${oy} Q${ax + s * 2},${ay + 8} ${ax},${ay} Q${ax - s * 7},${ay + 6} ${ix},${iy} Z`;
    furBlob(pen, d, f, 1.7, 2.4);
    if (tip)
      clipped(pen, d, () =>
        blob(pen, E(ax, ay + 1, 8, 8), { fill: tip, light: tip, gap: 1.6 })
      );
    if (inner) {
      const cx = (ox + ax + ix) / 3;
      const cy = (oy + ay + iy) / 3 + 1;
      const m = (px: number, py: number) =>
        `${cx + (px - cx) * 0.52},${cy + (py - cy) * 0.52}`;
      blob(pen, `M${m(ox, oy)} L${m(ax, ay)} L${m(ix, iy)} Z`, {
        light: inner,
      });
    }
  }
}

function roundEars(pen: Pen, f: Fur, inner: string, r = 9.5, dx = 19, y = -20) {
  for (const s of [-1, 1]) {
    furBlob(pen, E(s * dx, y, r, r), f, 1.7, 2.6);
    dot(pen, s * dx, y + 1, r * 0.55, r * 0.55, inner, 0.9);
  }
}

function whiskers(pen: Pen, c: string) {
  for (const s of [-1, 1])
    plain(
      pen,
      `M${s * 15},6 L${s * 25},4.2 M${s * 15},8.6 L${s * 24},10`,
      c,
      0.9
    );
}

// ---------------------------------------------------------------- characters

const cat: BaseDef = {
  natural: { fill: "#a89482", light: "#efe4d6", line: "#5a4838" },
  face: STD_FACE,
  draw(pen, f) {
    furTorso(pen, f);
    pointyEars(pen, f);
    const head = headPath(0, 2, 26, 23);
    furBlob(pen, head, f);
    clipped(pen, head, () => {
      plain(
        pen,
        "M0,-21 L0,-14 M-6,-20.5 L-4.5,-14.5 M6,-20.5 L4.5,-14.5",
        f.line,
        1.6
      );
      for (const s of [-1, 1])
        plain(
          pen,
          `M${s * 26},-1 L${s * 21},0 M${s * 26},4 L${s * 21.5},4.4`,
          f.line,
          1.4
        );
    });
    blob(pen, head, { stroke: f.line, sw: 1.9 });
    dot(pen, 0, 4.6, 2.1, 1.5, NOSE);
    whiskers(pen, f.line);
  },
};

const owl: BaseDef = {
  natural: { fill: "#a8794e", light: "#f0d9b8", line: "#5e3f22" },
  face: {
    ...STD_FACE,
    eyeDx: 10.5,
    s: 1.05,
    mouthY: 6,
    blushDx: 19,
    blushY: 9,
    beak: "#f0a02a",
  },
  draw(pen, f) {
    const body =
      "M-30,62 C-34,30 -33,4 -28,-14 C-24,-28 -12,-30 0,-30 C12,-30 24,-28 28,-14 C33,4 34,30 30,62 Z";
    // ear tufts
    for (const s of [-1, 1])
      furBlob(
        pen,
        `M${s * 15},-27 Q${s * 24},-38 ${s * 30},-41 Q${s * 29},-30 ${s * 26},-18 Z`,
        f,
        1.6,
        2.2
      );
    furBlob(pen, body, f);
    // belly + scallops
    blob(pen, E(0, 40, 17, 18), { light: f.light, stroke: f.line, sw: 1.2 });
    for (const [x, y] of [
      [-7, 32],
      [7, 32],
      [0, 39],
      [-9, 44],
      [9, 44],
      [0, 50],
    ] as const)
      plain(pen, `M${x - 3},${y} Q${x},${y + 3} ${x + 3},${y}`, f.line, 1.1);
    // wings
    for (const s of [-1, 1])
      blob(
        pen,
        `M${s * 27},14 Q${s * 37},30 ${s * 31},54 Q${s * 23},40 ${s * 24},18 Z`,
        {
          fill: f.line,
          light: f.fill,
          stroke: f.line,
          sw: 1.4,
          gap: 2.4,
        }
      );
    // face discs
    for (const s of [-1, 1])
      blob(pen, E(s * 10.5, 0, 10.5, 10.5), {
        light: WHITE,
        stroke: f.line,
        sw: 1.3,
      });
  },
};

const bear: BaseDef = {
  natural: { fill: "#a8774a", light: "#ead2b4", line: "#5c3c20" },
  face: { ...STD_FACE, mouthY: 9.5 },
  draw(pen, f) {
    furTorso(pen, f);
    roundEars(pen, f, "#f3c4a0");
    furBlob(pen, headPath(0, 2, 27, 24), f);
    blob(pen, E(0, 8.5, 9.5, 7), { light: "#fbeedd", stroke: f.line, sw: 1.2 });
    dot(pen, 0, 5.6, 3, 2.2, DARK);
    dot(pen, 0.8, 5, 0.9, 0.7, "#fff");
  },
};

const bunny: BaseDef = {
  natural: { fill: "#e3dccf", light: "#fffdf7", line: "#6a5d50" },
  face: STD_FACE,
  draw(pen, f) {
    furTorso(pen, f);
    for (const s of [-1, 1]) {
      const ear = `M${s * 6},-18 C${s * 2},-34 ${s * 4},-46 ${s * 11},-46 C${s * 18},-46 ${s * 19},-32 ${s * 15},-17 Z`;
      furBlob(pen, ear, f, 1.7, 2.6);
      blob(
        pen,
        `M${s * 8.5},-21 C${s * 6},-33 ${s * 7.5},-41 ${s * 11},-41 C${s * 14.5},-41 ${s * 15},-31 ${s * 12.6},-21 Z`,
        {
          light: PINK_IN,
        }
      );
    }
    furBlob(pen, headPath(0, 3, 25, 22), f);
    dot(pen, 0, 4.6, 2, 1.5, NOSE);
    plain(pen, "M0,6 L0,7.6", f.line, 1);
  },
};

const frog: BaseDef = {
  natural: { fill: "#7fae5a", light: "#cde8ad", line: "#4f7a34" },
  face: { x: 0, y: -10, eyeDx: 12, s: 1, mouthY: 6, blushDx: 18, blushY: 6 },
  draw(pen, f) {
    furTorso(pen, f);
    const head =
      "M-30,6 C-31,-8 -24,-15 -14,-16 C-4,-17 4,-17 14,-16 C24,-15 31,-8 30,6 C29,20 16,24 0,24 C-16,24 -29,20 -30,6 Z";
    for (const s of [-1, 1]) furBlob(pen, E(s * 12, -10, 10, 9.5), f, 1.8, 2.6);
    furBlob(pen, head, f);
    clipped(pen, head, () => {
      for (const s of [-1, 1])
        blob(pen, E(s * 12, -10, 10, 9.5), { light: f.light, op: 0.9 });
    });
    for (const s of [-1, 1]) {
      blob(pen, E(s * 12, -10, 7, 6.6), {
        light: WHITE,
        stroke: f.line,
        sw: 1,
      });
      plain(pen, `M${s * 2.5},-1 L${s * 2},0.5`, f.line, 1.1);
    }
    for (const [x, y, r] of [
      [-20, 12, 2.2],
      [22, 9, 1.8],
      [17, 16, 1.4],
    ] as const)
      dot(pen, x, y, r, r, f.line, 0.35);
  },
};

const panda: BaseDef = {
  natural: { fill: "#7fae5a", light: "#cde8ad", line: "#4f7a34" },
  face: { ...STD_FACE, eyeInk: "#fffdf7", mouthY: 9.5 },
  draw(pen, f) {
    // white chest, black shoulders, a scarf in the chosen colour
    const t = torsoPath();
    blob(pen, t, { light: WHITE, stroke: DARK_FUR.line, sw: 1.9 });
    clipped(pen, t, () => {
      for (const s of [-1, 1])
        blob(pen, E(s * 34, 50, 16, 26), {
          fill: DARK_FUR.fill,
          light: DARK_FUR.light,
          gap: 2.4,
        });
    });
    blob(pen, t, { stroke: DARK_FUR.line, sw: 1.9 });
    blob(pen, "M-20,22 Q0,32 20,22 L21,30 Q0,40 -21,30 Z", {
      fill: f.fill,
      light: f.light,
      stroke: f.line,
      sw: 1.5,
      gap: 2.6,
    });
    blob(pen, "M8,30 L5,44 L12,46 L15,31 Z", {
      fill: f.fill,
      light: f.light,
      stroke: f.line,
      sw: 1.3,
      gap: 2.4,
    });
    roundEars(pen, DARK_FUR, "#6c6876", 9, 20, -19);
    blob(pen, headPath(0, 2, 27, 24), {
      light: WHITE,
      fill: "#e6e1d8",
      stroke: DARK_FUR.line,
      sw: 1.9,
      gap: 4.2,
    });
    for (const s of [-1, 1])
      blob(
        pen,
        `M${s * 4},-2 C${s * 4},-8 ${s * 10},-9 ${s * 14},-5 C${s * 17},-1 ${s * 15},6 ${s * 10},6 C${s * 6},6 ${s * 4},3 ${s * 4},-2 Z`,
        {
          fill: DARK_FUR.fill,
          light: DARK_FUR.light,
          gap: 1.8,
        }
      );
    dot(pen, 0, 6, 2.8, 2, DARK);
  },
};

const fox: BaseDef = {
  natural: { fill: "#ec7f3a", light: "#fdd2a8", line: "#93441a" },
  face: { ...STD_FACE, mouthY: 9 },
  draw(pen, f) {
    furTorso(pen, f);
    pointyEars(pen, f, {
      spread: 1.12,
      tall: 1.08,
      inner: "#fbe2c8",
      tip: DARK,
    });
    const head =
      "M-29,4 C-30,-12 -18,-22 0,-22 C18,-22 30,-12 29,4 L24,8 L27,12 C20,20 10,24 0,24 C-10,24 -20,20 -27,12 L-24,8 Z";
    furBlob(pen, head, f);
    clipped(pen, head, () =>
      blob(pen, "M-30,6 C-20,0 -8,2 0,8 C8,2 20,0 30,6 L30,30 L-30,30 Z", {
        light: WHITE,
        op: 0.95,
      })
    );
    blob(pen, head, { stroke: f.line, sw: 1.9 });
    dot(pen, 0, 6, 2.6, 1.9, DARK);
  },
};

const dog: BaseDef = {
  natural: { fill: "#d6ad78", light: "#fbebd2", line: "#7a5a3a" },
  face: { ...STD_FACE, mouthY: 9.5 },
  draw(pen, f) {
    furTorso(pen, f);
    const head = headPath(0, 2, 25, 23);
    furBlob(pen, head, f);
    clipped(pen, head, () =>
      blob(pen, E(-10, -2, 8.5, 9), {
        fill: f.line,
        light: f.fill,
        gap: 2.2,
        op: 0.7,
      })
    );
    blob(pen, head, { stroke: f.line, sw: 1.9 });
    // floppy ears
    for (const s of [-1, 1])
      blob(
        pen,
        `M${s * 15},-18 C${s * 27},-22 ${s * 34},-14 ${s * 33},0 C${s * 32},10 ${s * 26},12 ${s * 23},6 C${s * 21},-2 ${s * 20},-10 ${s * 15},-18 Z`,
        {
          fill: f.line,
          light: f.fill,
          stroke: f.line,
          sw: 1.6,
          gap: 2.4,
        }
      );
    blob(pen, E(0, 8.5, 9, 6.6), { light: "#fff6e8", stroke: f.line, sw: 1.1 });
    dot(pen, 0, 5.4, 3.2, 2.3, DARK);
    dot(pen, 0.9, 4.8, 1, 0.7, "#fff");
  },
};

const chick: BaseDef = {
  natural: { fill: "#f0bf2c", light: "#fdeb9a", line: "#9a7414" },
  face: { ...STD_FACE, y: 1, mouthY: 6, beak: "#ef7d2a" },
  draw(pen, f) {
    const body =
      "M-31,62 C-36,30 -32,-6 -22,-18 C-15,-27 -7,-28 0,-28 C7,-28 15,-27 22,-18 C32,-6 36,30 31,62 Z";
    // head tuft
    for (const [x, r] of [
      [-4, -0.4],
      [1, 0],
      [6, 0.45],
    ] as const)
      blob(
        pen,
        `M${x - 2.5},-26 Q${x + Math.sin(r) * 6 - 3},-36 ${x + Math.sin(r) * 9},-39 Q${x + 4},-33 ${x + 2.5},-26 Z`,
        {
          fill: f.fill,
          light: f.light,
          stroke: f.line,
          sw: 1.4,
          gap: 2,
        }
      );
    furBlob(pen, body, f);
    for (const s of [-1, 1])
      blob(
        pen,
        `M${s * 26},22 Q${s * 38},28 ${s * 36},44 Q${s * 27},40 ${s * 23},30 Z`,
        {
          fill: f.fill,
          light: f.light,
          stroke: f.line,
          sw: 1.5,
          gap: 2.2,
        }
      );
    blob(pen, E(0, 44, 14, 14), { light: WHITE, op: 0.6 });
  },
};

const bunkid: BaseDef = {
  natural: { fill: "#e8643a", light: "#fcd2b2", line: "#8f3a20" },
  face: { ...STD_FACE, y: 1, mouthY: 9 },
  draw(pen, f) {
    shirt(pen, f);
    // neck
    blob(pen, "M-6,18 L-6,27 Q0,30 6,27 L6,18 Z", {
      fill: SKIN.fill,
      light: SKIN.light,
      stroke: SKIN.line,
      sw: 1.3,
      gap: 2.6,
    });
    // hair buns + ribbons
    for (const s of [-1, 1]) {
      furBlob(pen, E(s * 19, -24, 9.5, 9), HAIR, 1.6, 2.2);
      blob(pen, `M${s * 12},-20 L${s * 8},-25 L${s * 9},-16 Z`, {
        fill: f.fill,
        light: f.light,
        stroke: f.line,
        sw: 1.1,
        gap: 1.6,
      });
    }
    // back hair
    furBlob(pen, headPath(0, 0, 25, 23), HAIR, 1.7, 2.4);
    // ears
    for (const s of [-1, 1]) furBlob(pen, E(s * 23.5, 3, 4, 5), SKIN, 1.3, 2.2);
    // face
    furBlob(pen, headPath(0, 4, 22, 19), SKIN, 1.6, 4);
    // bangs
    blob(
      pen,
      "M-23,0 C-24,-14 -14,-22 0,-22 C14,-22 24,-14 23,0 C18,-6 14,-10 10,-11 C8,-6 4,-8 2,-12 C-2,-7 -8,-8 -10,-12 C-14,-8 -19,-5 -23,0 Z",
      {
        fill: HAIR.fill,
        light: HAIR.light,
        stroke: HAIR.line,
        sw: 1.6,
        gap: 2.2,
      }
    );
  },
};

const hatkid: BaseDef = {
  natural: { fill: "#4d62c4", light: "#d6dcf7", line: "#232b6e" },
  face: { ...STD_FACE, y: 2, mouthY: 10, blushY: 8, zzz: [-33, -16] },
  draw(pen, f) {
    shirt(pen, { fill: YEL.fill, light: YEL.light, line: YEL.line }, true);
    blob(pen, "M-6,18 L-6,27 Q0,30 6,27 L6,18 Z", {
      fill: SKIN.fill,
      light: SKIN.light,
      stroke: SKIN.line,
      sw: 1.3,
      gap: 2.6,
    });
    // ears + hair tufts at the sides
    for (const s of [-1, 1]) {
      furBlob(pen, E(s * 23, 5, 4, 5), SKIN, 1.3, 2.2);
      blob(
        pen,
        `M${s * 21},-8 L${s * 25},-2 L${s * 22},-1 L${s * 24},4 L${s * 20},2 Z`,
        {
          fill: HAIR.fill,
          light: HAIR.light,
          stroke: HAIR.line,
          sw: 1.2,
          gap: 1.8,
        }
      );
    }
    furBlob(pen, headPath(0, 4, 22, 20), SKIN, 1.6, 4);
    // freckles
    for (const s of [-1, 1])
      for (const [dx, dy] of [
        [0, 0],
        [2.4, 1.2],
        [-1.6, 1.8],
      ] as const)
        dot(pen, s * 13 + dx, 4.5 + dy, 0.55, 0.55, SKIN.line, 0.7);
    // cap: crown, brim, button
    const crown =
      "M-23,-6 C-24,-22 -13,-30 0,-30 C13,-30 24,-22 23,-6 Q0,-11 -23,-6 Z";
    furBlob(pen, crown, f, 1.8, 2.8);
    plain(
      pen,
      "M0,-29 L0,-8 M-12,-26 Q-9,-16 -10,-8 M12,-26 Q9,-16 10,-8",
      f.line,
      1
    );
    blob(
      pen,
      "M-24,-7 Q-2,-13 21,-7 Q34,-4 37,-1 Q24,-2 14,-3 Q-6,-4 -24,-3 Z",
      {
        fill: f.line,
        light: f.fill,
        stroke: f.line,
        sw: 1.5,
        gap: 2,
      }
    );
    dot(pen, 0, -29.5, 2.4, 1.6, f.line, 1, true);
  },
};

const robot: BaseDef = {
  natural: { fill: "#9aa0aa", light: "#e3e7ee", line: "#555a66" },
  face: { ...STD_FACE, y: 1, mouthY: 9.5, blushDx: 14, blushY: 7 },
  draw(pen, f) {
    // body + chest panel
    const body = "M-30,62 L-30,34 Q-30,26 -22,26 L22,26 Q30,26 30,34 L30,62 Z";
    furBlob(pen, body, f);
    blob(
      pen,
      "M-11,34 L11,34 Q13,34 13,36 L13,46 Q13,48 11,48 L-11,48 Q-13,48 -13,46 L-13,36 Q-13,34 -11,34 Z",
      {
        light: "#fff6dc",
        stroke: f.line,
        sw: 1.2,
      }
    );
    dot(pen, -6, 41, 2.4, 2.4, "#e8643a");
    dot(pen, 1, 41, 2.4, 2.4, YEL.fill);
    dot(pen, 8, 41, 2.4, 2.4, "#5aa05a");
    // neck
    blob(pen, "M-7,20 L7,20 L7,27 L-7,27 Z", {
      fill: f.line,
      light: f.fill,
      stroke: f.line,
      sw: 1.2,
      gap: 1.8,
    });
    // antenna
    line(
      pen,
      [
        [0, -24],
        [0, -34],
      ],
      { stroke: f.line, sw: 1.8 }
    );
    dot(pen, 0, -36, 3.6, 3.6, "#e8643a", 1, true);
    dot(pen, 1, -37, 1.1, 1.1, "#fff");
    // ear bolts
    for (const s of [-1, 1]) {
      blob(
        pen,
        `M${s * 24},-6 L${s * 29},-6 Q${s * 31},-6 ${s * 31},-4 L${s * 31},6 Q${s * 31},8 ${s * 29},8 L${s * 24},8 Z`,
        {
          fill: f.line,
          light: f.fill,
          stroke: f.line,
          sw: 1.3,
          gap: 1.8,
        }
      );
    }
    // head
    const head =
      "M-19,-24 L19,-24 Q25,-24 25,-18 L25,15 Q25,21 19,21 L-19,21 Q-25,21 -25,15 L-25,-18 Q-25,-24 -19,-24 Z";
    furBlob(pen, head, f);
    // face screen
    blob(
      pen,
      "M-15,-13 L15,-13 Q19,-13 19,-9 L19,12 Q19,16 15,16 L-15,16 Q-19,16 -19,12 L-19,-9 Q-19,-13 -15,-13 Z",
      {
        light: "#fffaf0",
        stroke: f.line,
        sw: 1.3,
      }
    );
    for (const x of [-19, 19]) dot(pen, x * 0.92, -19, 1.1, 1.1, f.line);
    plain(pen, "M-13,-10 Q-9,-12 -5,-11", "#ffffff", 1.6);
  },
};

export const AVATAR_BASE_DEFS: Record<AvatarBase, BaseDef> = {
  cat,
  owl,
  bear,
  bunny,
  frog,
  panda,
  fox,
  dog,
  chick,
  bunkid,
  hatkid,
  robot,
};

export { INK };
