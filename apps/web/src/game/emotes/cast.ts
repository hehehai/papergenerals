/**
 * The emotes' cast: the forest set's characters (sets/forest.ts) redrawn
 * with poses and moods — the crowned owl, the little horse, the elephant,
 * the bee, the mushroom soldier, the cart, the cannon, the peacock queen —
 * plus the avatars' little robot. Same shapes and pencils as the pieces;
 * each stands on y = 0 and grows upward (negative y), centred on x = 0.
 */
import {
  BLUSH,
  blob,
  blobFill,
  CREAM,
  clipped,
  dot,
  E,
  group,
  INK,
  LEAF,
  line,
  type Pal,
  type Pen,
  plain,
  STEEL,
  taper,
  tiara,
  WHITE,
  WOOD,
  YEL,
} from "../sets/kit";
import type { P2 } from "./props";

const MOUTH_RED = "#c2414b";
const TONGUE = "#f28a96";

export type Mood =
  | "happy"
  | "joy"
  | "wow"
  | "worry"
  | "lol"
  | "cry"
  | "angry"
  | "sleep"
  | "proud"
  | "peek"
  | "hush"
  | "gasp"
  | "tense";

// ---------------------------------------------------------------- faces

function roundEye(pen: Pen, x: number, y: number, s: number) {
  dot(pen, x, y, 3 * s, 3.7 * s, INK);
  dot(pen, x + 1 * s, y - 1.5 * s, 1.15 * s, 1.15 * s, "#fff");
}

/** ^ closed happy eye. */
function arcEye(pen: Pen, x: number, y: number, s: number, up = true) {
  const k = up ? -3.8 : 3.2;
  plain(
    pen,
    `M${x - 3.2 * s},${y + (up ? 1 : -0.6) * s} Q${x},${y + k * s} ${x + 3.2 * s},${y + (up ? 1 : -0.6) * s}`,
    INK,
    1.9 * s
  );
}

/**
 * The cute face of the cast in a mood, centred between the eyes (x, y);
 * `s` scales it (1 ≈ 30 units wide, like sets/kit.ts `face`).
 */
export function mug(
  pen: Pen,
  x: number,
  y: number,
  s = 1,
  mood: Mood = "happy",
  /** Where the pupils look (-1 left … 1 right; "gasp"). */
  look = 0
) {
  const dx = 7.2 * s;
  const blush = (a = 0.6) => {
    for (const bx of [-12.5 * s, 12.5 * s])
      dot(pen, x + bx, y + 5.2 * s, 4 * s, 2.5 * s, BLUSH, a);
  };
  const smile = () =>
    plain(
      pen,
      `M${x - 3.3 * s},${y + 4.2 * s} Q${x},${y + 8 * s} ${x + 3.3 * s},${y + 4.2 * s}`,
      INK,
      1.6 * s
    );
  const openMouth = (w: number, h: number, dy = 4) => {
    blobFill(
      pen,
      `M${x - w * s},${y + dy * s} Q${x},${y + (dy + h * 2) * s} ${x + w * s},${y + dy * s} Z`,
      MOUTH_RED
    );
    dot(pen, x, y + (dy + h * 0.95) * s, w * 0.45 * s, h * 0.32 * s, TONGUE);
  };
  switch (mood) {
    case "happy":
      for (const ex of [-dx, dx]) roundEye(pen, x + ex, y, s);
      blush();
      smile();
      return;
    case "proud":
    case "joy":
      for (const ex of [-dx, dx]) arcEye(pen, x + ex, y, s);
      blush(0.7);
      if (mood === "joy") openMouth(3.4, 3.3);
      else smile();
      return;
    case "hush":
      // giggling behind a hand: ^ ^ eyes, mouth hidden
      for (const ex of [-dx, dx]) arcEye(pen, x + ex, y, s);
      blush(0.75);
      return;
    case "wow":
      for (const ex of [-dx - 0.6 * s, dx + 0.6 * s]) {
        dot(pen, x + ex, y, 4.6 * s, 4.6 * s, WHITE);
        plain(
          pen,
          `M${x + ex + 4.6 * s},${y} A${4.6 * s},${4.6 * s} 0 1 1 ${x + ex - 4.6 * s},${y} A${4.6 * s},${4.6 * s} 0 1 1 ${x + ex + 4.6 * s},${y}`,
          INK,
          1.3 * s
        );
        dot(pen, x + ex, y + 0.3 * s, 1.7 * s, 1.7 * s, INK);
      }
      blush(0.45);
      dot(pen, x, y + 8 * s, 2.4 * s, 3 * s, MOUTH_RED);
      return;
    case "gasp":
      // big wide-open eyes over the hands, brows up
      for (const ex of [-dx - 0.8 * s, dx + 0.8 * s]) {
        const eye = `M${x + ex - 4.6 * s},${y} a${4.6 * s},${5.4 * s} 0 1 0 ${9.2 * s},0 a${4.6 * s},${5.4 * s} 0 1 0 ${-9.2 * s},0`;
        blobFill(pen, eye + " Z", WHITE);
        plain(pen, eye, INK, 1.3 * s);
        dot(pen, x + ex + look * 1.6 * s, y + 0.8 * s, 2.5 * s, 2.9 * s, INK);
        dot(
          pen,
          x + ex + look * 1.6 * s + 0.9 * s,
          y - 0.4 * s,
          0.9 * s,
          0.9 * s,
          "#fff"
        );
      }
      for (const sx of [-1, 1])
        plain(
          pen,
          `M${x + sx * 12 * s},${y - 8.5 * s} Q${x + sx * 8 * s},${y - 11.5 * s} ${x + sx * 4 * s},${y - 9 * s}`,
          INK,
          1.5 * s
        );
      return;
    case "tense":
    case "worry": {
      for (const ex of [-dx, dx]) roundEye(pen, x + ex, y + 0.5 * s, s * 0.85);
      // brows: inner ends up
      for (const sx of [-1, 1])
        plain(
          pen,
          `M${x + sx * 10 * s},${y - 5 * s} L${x + sx * 4.2 * s},${y - 7.6 * s}`,
          INK,
          1.4 * s
        );
      blush(0.45);
      // wobbly mouth
      plain(
        pen,
        `M${x - 4.5 * s},${y + 6.5 * s} q${1.5 * s},${-1.8 * s} ${3 * s},0 q${1.5 * s},${1.8 * s} ${3 * s},0 q${1.5 * s},${-1.8 * s} ${3 * s},0`,
        INK,
        1.4 * s
      );
      return;
    }
    case "lol":
      // > < eyes and a big laugh
      for (const sx of [-1, 1])
        plain(
          pen,
          `M${x + sx * (dx + 3 * s)},${y - 3 * s} L${x + sx * (dx - 2.5 * s)},${y} L${x + sx * (dx + 3 * s)},${y + 3 * s}`,
          INK,
          1.8 * s
        );
      blush(0.8);
      openMouth(5, 4.4, 3.5);
      return;
    case "cry":
      for (const ex of [-dx, dx]) arcEye(pen, x + ex, y + 0.6 * s, s, false);
      blush(0.55);
      blobFill(
        pen,
        `M${x - 4.4 * s},${y + 9 * s} Q${x},${y + 2.6 * s} ${x + 4.4 * s},${y + 9 * s} Q${x},${y + 7.4 * s} ${x - 4.4 * s},${y + 9 * s} Z`,
        MOUTH_RED
      );
      return;
    case "angry":
      for (const ex of [-dx, dx]) roundEye(pen, x + ex, y + 0.8 * s, s * 0.9);
      for (const sx of [-1, 1])
        plain(
          pen,
          `M${x + sx * 11 * s},${y - 7.2 * s} L${x + sx * 3.4 * s},${y - 3.6 * s}`,
          INK,
          2 * s
        );
      blush(0.35);
      plain(
        pen,
        `M${x - 3.6 * s},${y + 7.5 * s} Q${x},${y + 4 * s} ${x + 3.6 * s},${y + 7.5 * s}`,
        INK,
        1.7 * s
      );
      return;
    case "sleep":
      for (const ex of [-dx, dx])
        plain(
          pen,
          `M${x + ex - 3.4 * s},${y} Q${x + ex},${y + 3 * s} ${x + ex + 3.4 * s},${y}`,
          INK,
          1.7 * s
        );
      blush(0.55);
      dot(pen, x + 0.5 * s, y + 6.5 * s, 1.6 * s, 1.3 * s, MOUTH_RED);
      return;
    case "peek":
      // eyes peeking between fingers: just the eyes (hands drawn on top)
      for (const ex of [-dx, dx]) {
        dot(pen, x + ex, y, 2.9 * s, 3.5 * s, INK);
        dot(pen, x + ex + 0.8 * s, y - 1.2 * s, 1 * s, 1 * s, "#fff");
      }
      return;
  }
}

// ---------------------------------------------------------------- owl

export interface OwlOpts {
  eyes?: "normal" | "wow" | "wink" | "joy";
  /** Right wing up holding something (drawn by the caller at ~ (30, -44)). */
  wingUp?: boolean;
  crown?: boolean;
}

/** 帅 / 将 — the crowned owl. */
export function owl(pen: Pen, p: Pal, o: OwlOpts = {}) {
  const eyes = o.eyes ?? "normal";
  blob(pen, "M-25,0 C-31,-30 -26,-64 0,-66 C26,-64 31,-30 25,0 Q0,5 -25,0 Z", {
    fill: p.main,
    light: p.light,
    stroke: p.line,
    sw: 2.1,
  });
  for (const s of [-1, 1])
    blob(pen, `M${s * 24},-58 L${s * 28},-75 L${s * 14},-64 Z`, {
      fill: p.dark,
      light: p.main,
      stroke: p.line,
      sw: 1.6,
      gap: 2,
    });
  blob(pen, E(0, -20, 15, 16), {
    light: "#fdf2e0",
    stroke: p.line,
    sw: 1.3,
    rough: 0.7,
    op: 0.95,
  });
  for (const [x, y] of [
    [-6, -26],
    [5, -24],
    [-2, -16],
    [8, -14],
    [-9, -12],
  ] as const)
    plain(
      pen,
      `M${x - 2.6},${y - 1.5} L${x},${y + 1.1} L${x + 2.6},${y - 1.5}`,
      p.dark,
      1.4
    );
  blob(pen, "M-24,-36 Q-34,-20 -22,-6", { stroke: p.line, sw: 1.9 });
  if (o.wingUp)
    blob(
      pen,
      taper(
        [
          [21, -32],
          [29, -38],
          [31, -46],
        ],
        9,
        7
      ),
      {
        fill: p.main,
        light: p.light,
        stroke: p.line,
        sw: 1.7,
        gap: 2.4,
      }
    );
  else blob(pen, "M24,-36 Q34,-20 22,-6", { stroke: p.line, sw: 1.9 });
  const big = eyes === "wow";
  for (const x of [-10, 10]) {
    const r = big ? 11.2 : 9.2;
    blob(pen, E(x * (big ? 1.08 : 1), -46, r, r), {
      light: "#fffdf7",
      stroke: p.line,
      sw: 1.6,
      rough: 0.6,
    });
    if (eyes === "joy" || (eyes === "wink" && x > 0))
      plain(pen, `M${x - 4.5},-44 Q${x},-51 ${x + 4.5},-44`, INK, 2.2);
    else if (big) {
      dot(pen, x * 1.08, -46, 2.6, 2.6, INK);
      dot(pen, x * 1.08 + 0.9, -47, 0.9, 0.9, "#fff");
    } else {
      dot(pen, x + 1, -45, 4.8, 4.8, INK);
      dot(pen, x + 2.5, -47.2, 1.7, 1.7, "#fff");
    }
  }
  if (big)
    blob(pen, E(0, -30.5, 3.6, 4.4), {
      fill: YEL.fill,
      light: YEL.light,
      stroke: YEL.line,
      sw: 1.3,
      gap: 2,
    });
  else
    blob(pen, "M-4,-38 L4,-38 L0,-31 Z", {
      fill: YEL.fill,
      light: YEL.light,
      stroke: YEL.line,
      sw: 1.3,
      gap: 2,
    });
  for (const x of [-17.5, 17.5]) dot(pen, x, -33.5, 3.8, 2.4, BLUSH, 0.6);
  if (o.crown !== false) {
    blob(
      pen,
      "M-14,-63 L-15.5,-81 L-7,-72.5 L0,-86 L7,-72.5 L15.5,-81 L14,-63 Q0,-60 -14,-63 Z",
      { fill: YEL.fill, light: YEL.light, stroke: YEL.line, sw: 1.7, gap: 2.4 }
    );
    dot(pen, 0, -69, 2.8, 2.8, "#d6343e");
  }
}

// ---------------------------------------------------------------- horse

export interface HorseOpts {
  mood?: Mood;
  /** Rotation of each leg (back, back, front, front) around its hip. */
  legs?: [number, number, number, number];
}

/** 马 — the little horse, facing right. */
export function horse(pen: Pen, p: Pal, o: HorseOpts = {}) {
  const legs = o.legs ?? [0, 0, 0, 0];
  blob(pen, "M-22,-30 C-35,-34 -38,-21 -31,-12", {
    stroke: p.dark,
    sw: 3.4,
    rough: 0.6,
  });
  [-17, -8, 7, 15].forEach((x, i) =>
    group(pen, x, -21, legs[i]!, () => {
      blob(pen, "M-3.2,0 L-3.2,20 L3.2,20 L3.2,0 Z", {
        fill: p.main,
        light: p.light,
        stroke: p.line,
        sw: 1.5,
        gap: 2.4,
      });
      if (pen.mode === "art") {
        pen.ctx.fillStyle = p.dark;
        pen.ctx.beginPath();
        pen.ctx.roundRect(-3.7, 16.5, 7.4, 4.5, 1.5);
        pen.ctx.fill();
      }
    })
  );
  blob(pen, E(-2, -28, 23, 13), {
    fill: p.main,
    light: p.light,
    stroke: p.line,
    sw: 1.9,
  });
  blob(
    pen,
    "M6,-34 C4,-48 6,-60 13,-68 C19,-76 33,-76 36.5,-67 C38.5,-60 33,-55.5 27,-56 C23,-50 22,-42 22,-34 Z",
    { fill: p.main, light: p.light, stroke: p.line, sw: 1.9 }
  );
  blob(pen, "M14,-71 L17,-84 L23.5,-72 Z", {
    fill: p.main,
    light: p.light,
    stroke: p.line,
    sw: 1.5,
    gap: 2.2,
  });
  blob(
    pen,
    "M13,-70 L5,-66 L9,-61 L2,-56 L6,-51 L1,-45 L6,-40 L10,-50 L10,-62 Z",
    { fill: p.dark, light: p.dark, stroke: p.line, sw: 1.3, gap: 2 }
  );
  dot(pen, 33.5, -61.5, 1.4, 1.2, INK);
  mug(pen, 24, -66, 0.78, o.mood ?? "happy");
}

// ---------------------------------------------------------------- elephant

export interface ElephantOpts {
  mood?: Mood;
  armsCrossed?: boolean;
}

/** 相 / 象 — the little elephant with a sprout. */
export function elephant(pen: Pen, p: Pal, o: ElephantOpts = {}) {
  for (const x of [-12, 12])
    blob(pen, `M${x - 6},-10 L${x - 6},0 L${x + 6},0 L${x + 6},-10 Z`, {
      fill: p.main,
      light: p.light,
      stroke: p.line,
      sw: 1.6,
      gap: 2.4,
    });
  for (const s of [-1, 1])
    blob(pen, E(s * 25, -38, 12.5, 16.5), {
      fill: p.dark,
      light: p.main,
      stroke: p.line,
      sw: 1.8,
      gap: 2.6,
    });
  for (const s of [-1, 1]) dot(pen, s * 26, -38, 6.3, 9.5, "#f6a6a6", 0.55);
  blob(
    pen,
    "M-23,-6 C-28,-30 -22,-54 0,-55 C22,-54 28,-30 23,-6 Q0,0 -23,-6 Z",
    { fill: p.main, light: p.light, stroke: p.line, sw: 2.1 }
  );
  blob(
    pen,
    o.armsCrossed
      ? "M-5,-36 C-7,-29 -5,-24 0,-23 C5,-22 7,-26 4,-27.5 C2,-28.5 2,-31 4,-36 Z"
      : "M-5,-36 C-8,-24 -6,-19 0,-17 C5,-16 8,-20 5,-22 C2,-23 2,-27 5,-36 Z",
    { fill: p.main, light: p.light, stroke: p.line, sw: 1.7, gap: 2.4 }
  );
  for (const s of [-1, 1])
    plain(pen, `M${s * 8},-30 Q${s * 11.5},-24 ${s * 9},-19.5`, "#b8a88e", 2.8);
  if (o.armsCrossed) {
    blob(
      pen,
      taper(
        [
          [21, -25],
          [9, -15],
          [-11, -15],
        ],
        8.5,
        7.5
      ),
      {
        fill: p.dark,
        light: p.main,
        stroke: p.line,
        sw: 1.7,
        gap: 2.2,
      }
    );
    blob(
      pen,
      taper(
        [
          [-21, -25],
          [-9, -13.5],
          [11, -13.5],
        ],
        8.5,
        7.5
      ),
      {
        fill: p.main,
        light: p.light,
        stroke: p.line,
        sw: 1.8,
        gap: 3,
      }
    );
  }
  blob(pen, "M0,-55 C-2,-63 4,-67 6,-62.5 C10,-67 15,-60.5 8,-57", {
    fill: LEAF.fill,
    light: LEAF.light,
    stroke: LEAF.line,
    sw: 1.4,
    gap: 2,
  });
  mug(pen, 0, -41, 0.95, o.mood ?? "happy");
}

/** The elephant asleep on its tummy, side view, facing left. */
export function elephantAsleep(pen: Pen, p: Pal) {
  const fur = { fill: p.main, light: p.light, stroke: p.line, sw: 1.9 };
  // tail
  blob(pen, "M33,-16 Q41,-15 40,-7", { stroke: p.line, sw: 1.8 });
  dot(pen, 40, -6, 2.2, 2.2, p.dark, 1, true);
  // back leg tucked under
  blob(pen, E(24, -4, 10, 5.5), { ...fur, sw: 1.6, gap: 2.4 });
  // body
  blob(
    pen,
    "M-8,-2 C-12,-22 4,-34 18,-32 C32,-30 38,-18 34,-4 Q14,1 -8,-2 Z",
    fur
  );
  // front leg stretched forward
  blob(pen, "M-30,-1 L-6,-1 Q-2,-4 -6,-8 L-28,-8 Q-33,-5 -30,-1 Z", {
    ...fur,
    sw: 1.6,
    gap: 2.4,
  });
  // head resting on the front leg
  blob(pen, E(-18, -18, 15, 14), fur);
  // trunk curled on the ground
  blob(
    pen,
    "M-29,-14 C-36,-12 -40,-6 -38,-2 C-36,2 -30,1 -31,-3 C-32,-6 -29,-7 -24,-8 Z",
    { ...fur, sw: 1.6, gap: 2.2 }
  );
  // ear
  blob(pen, E(-8, -18, 8, 11), {
    fill: p.dark,
    light: p.main,
    stroke: p.line,
    sw: 1.7,
    gap: 2.4,
  });
  dot(pen, -8, -18, 4.2, 6.5, "#f6a6a6", 0.55);
  // sprout
  blob(pen, "M-18,-31 C-20,-39 -14,-43 -12,-38.5 C-8,-43 -3,-36.5 -10,-33", {
    fill: LEAF.fill,
    light: LEAF.light,
    stroke: LEAF.line,
    sw: 1.4,
    gap: 2,
  });
  // closed eye, blush
  plain(pen, "M-26.5,-20 Q-23,-17 -19.5,-20", INK, 1.7);
  plain(pen, "M-25.5,-18.6 L-26.8,-16.8", INK, 1.1);
  dot(pen, -24, -13, 3.6, 2.2, BLUSH, 0.6);
}

// ---------------------------------------------------------------- bee

export interface BeeOpts {
  mood?: Mood;
  /** `mouth2`: both hands over the mouth (「不会吧」). */
  hands?: "none" | "face" | "mouth" | "mouth2";
  spear?: boolean;
  /** Pupils' direction (-1 … 1, mood "gasp"). */
  look?: number;
}

/** 仕 / 士 — the bee guard. */
export function bee(pen: Pen, p: Pal, o: BeeOpts = {}) {
  for (const s of [-1, 1])
    blob(pen, E(s * 20, -58, 13, 9), {
      fill: "#8fb6e0",
      light: "#e4f0fb",
      stroke: "#5f7396",
      sw: 1.4,
      rough: 0.7,
      gap: 3.6,
      fw: 0.8,
    });
  if (o.spear) {
    line(
      pen,
      [
        [23, 1],
        [26, -72],
      ],
      { stroke: WOOD.fill, sw: 2.6 }
    );
    blob(pen, "M26,-70 L21.5,-77 L26.5,-88 L31,-76 Z", {
      fill: STEEL.fill,
      light: STEEL.light,
      stroke: STEEL.line,
      sw: 1.4,
      gap: 2.2,
    });
  }
  const body = E(0, -32, 20.5, 28.5);
  blob(pen, body, { fill: YEL.fill, light: YEL.light });
  clipped(pen, body, () => {
    for (const y of [-30, -16])
      blob(
        pen,
        `M-24,${y - 4} Q0,${y} 24,${y - 4} L24,${y + 3.5} Q0,${y + 7.5} -24,${y + 3.5} Z`,
        { fill: p.dark, light: p.main, gap: 2.2 }
      );
  });
  blob(pen, body, { stroke: p.line, sw: 2.1 });
  for (const s of [-1, 1]) {
    blob(pen, `M${s * 5},-59 Q${s * 8},-71 ${s * 13},-73`, {
      stroke: p.line,
      sw: 1.7,
    });
    dot(pen, s * 13.5, -73.5, 2.7, 2.7, p.dark, 1, true);
  }
  mug(pen, 0, -44, 0.95, o.mood ?? "happy", o.look ?? 0);
  // peach hands, so they read on the yellow and striped body
  const glove = {
    fill: "#f0a982",
    light: "#fde3cf",
    stroke: "#9a5f3e",
    sw: 1.5,
    gap: 2.6,
  };
  const eyeDx = 7.2 * 0.95;
  if (o.hands === "face") {
    // both hands over the face; the eyes peek between two fingers
    for (const s of [-1, 1]) {
      const ex = s * eyeDx;
      blob(
        pen,
        taper(
          [
            [s * 19, -18],
            [s * 15, -26],
            [ex + s * 2, -31],
          ],
          6,
          6
        ),
        glove
      );
      for (const fx of [-6.1, -3.1, 3.1, 6.1])
        blob(
          pen,
          taper(
            [
              [ex + fx, -33],
              [ex + fx * 1.1, -51 + Math.abs(fx) * 0.6],
            ],
            2.9,
            2.7
          ),
          { ...glove, sw: 1.2 }
        );
      blob(pen, E(ex, -33, 8, 5.5), glove);
    }
  } else if (o.hands === "mouth2") {
    // both hands pressed over the mouth, fingers up to just under the eyes
    for (const s of [-1, 1]) {
      blob(
        pen,
        taper(
          [
            [s * 19, -16],
            [s * 17, -24],
            [s * 9, -30],
          ],
          6.5,
          6.5
        ),
        glove
      );
      for (const fx of [2, 6.2, 10.4])
        blob(
          pen,
          taper(
            [
              [s * fx, -33],
              [s * (fx + 0.6), -39.5],
            ],
            4,
            3.6
          ),
          { ...glove, sw: 1.3, gap: 2 }
        );
      blob(pen, E(s * 7, -31.5, 8, 6), glove);
    }
  } else if (o.hands === "mouth") {
    blob(
      pen,
      taper(
        [
          [18, -22],
          [12, -30],
          [5, -34],
        ],
        6,
        6
      ),
      glove
    );
    group(pen, 1, -37, -0.2, () => {
      blob(pen, E(0, 0, 7, 5.4), glove);
      for (const fx of [-3.6, 0, 3.6])
        blob(
          pen,
          taper(
            [
              [fx, -2],
              [fx * 1.15, -7],
            ],
            3,
            2.8
          ),
          {
            ...glove,
            sw: 1.1,
          }
        );
    });
  }
}

// ---------------------------------------------------------------- mushroom

export interface MushroomOpts {
  mood?: Mood;
  /** What the right arm does. */
  arm?: "spear" | "flag" | "scratch" | "down" | "up";
  /** Face position nudge (eyes higher for a laughing roll…). */
  faceDy?: number;
  /** The flag's flutter (frame 0–2). */
  wave?: number;
}

const FLAGS = [
  "M33,-76 Q40,-80 47,-75 Q53,-71 59,-74 L56,-60 Q50,-57 44,-61 Q38,-64 31,-61 Z",
  "M33,-76 Q40,-72 47,-76 Q53,-80 59,-76 L57,-62 Q51,-66 45,-62 Q38,-58 31,-61 Z",
  "M33,-76 Q41,-79 48,-77 Q54,-74 58,-78 L56,-63 Q50,-60 44,-62 Q38,-63 31,-61 Z",
];

/** 兵 / 卒 — the mushroom soldier. */
export function mushroom(pen: Pen, p: Pal, o: MushroomOpts = {}) {
  const arm = o.arm ?? "spear";
  if (arm === "spear") {
    line(
      pen,
      [
        [23, 1],
        [26, -60],
      ],
      { stroke: WOOD.fill, sw: 2.6 }
    );
    blob(pen, "M26,-58 L21.5,-65 L26.5,-76 L31,-64 Z", {
      fill: STEEL.fill,
      light: STEEL.light,
      stroke: STEEL.line,
      sw: 1.4,
      gap: 2.2,
    });
  }
  if (arm === "flag") {
    line(
      pen,
      [
        [25, -12],
        [33, -76],
      ],
      { stroke: WOOD.fill, sw: 2.6 }
    );
    blob(pen, FLAGS[(o.wave ?? 0) % 3]!, {
      fill: "#e8643a",
      light: "#fcd2b2",
      stroke: "#8f3a20",
      sw: 1.5,
      gap: 2.2,
    });
    dot(pen, 33, -77.5, 2.2, 2.2, YEL.fill, 1, true);
  }
  blob(pen, "M-15,0 C-19,-20 -15,-38 0,-40 C15,-38 19,-20 15,0 Q0,4 -15,0 Z", {
    fill: CREAM.fill,
    light: CREAM.light,
    stroke: p.line,
    sw: 1.9,
  });
  const hand = (x: number, y: number) =>
    dot(pen, x, y, 2.8, 2.8, CREAM.fill, 1, true);
  if (arm === "spear") {
    blob(pen, "M13,-19 Q19,-21 23.5,-25", { stroke: p.line, sw: 1.8 });
    hand(23.5, -24);
  } else if (arm === "flag") {
    blob(pen, "M13,-19 Q20,-17 25.5,-20", { stroke: p.line, sw: 1.8 });
    hand(26, -20);
  } else if (arm === "down") {
    blob(pen, "M13,-19 Q19,-14 18,-7", { stroke: p.line, sw: 1.8 });
    blob(pen, "M-13,-19 Q-19,-14 -18,-7", { stroke: p.line, sw: 1.8 });
  } else if (arm === "up") {
    blob(pen, "M13,-21 Q22,-26 24,-36", { stroke: p.line, sw: 1.8 });
    blob(pen, "M-13,-21 Q-22,-26 -24,-36", { stroke: p.line, sw: 1.8 });
    hand(24, -37);
    hand(-24, -37);
  }
  blob(
    pen,
    "M-30,-34 C-31,-61 -14,-73 0,-73 C14,-73 31,-61 30,-34 Q0,-25 -30,-34 Z",
    { fill: p.main, light: p.light, stroke: p.line, sw: 2.1 }
  );
  for (const [x, y, r] of [
    [-14, -55, 5.2],
    [5, -64, 4.4],
    [17, -48, 4.2],
    [-1, -46, 3.2],
    [-22, -41, 2.8],
  ] as const)
    dot(pen, x, y, r, r * 0.85, "#fffaf0", 0.95);
  if (arm === "scratch") {
    // arm up to the side of the cap, scratching
    blob(pen, "M13,-21 Q27,-24 31,-36", { stroke: p.line, sw: 1.8 });
    hand(31, -37);
    for (const [a, b] of [
      [
        [35, -43],
        [38, -46],
      ],
      [
        [36.5, -38],
        [40.5, -39],
      ],
    ] as [P2, P2][])
      blob(pen, `M${a[0]},${a[1]} L${b[0]},${b[1]}`, { stroke: INK, sw: 1.3 });
  }
  mug(pen, 0, -20 + (o.faceDy ?? 0), 0.98, o.mood ?? "happy");
}

// ---------------------------------------------------------------- cart

/** 车 — the little cart with a flag. */
export function cart(pen: Pen, p: Pal, mood: Mood = "happy", flag = true) {
  if (flag) {
    line(
      pen,
      [
        [16, -48],
        [16, -80],
      ],
      { stroke: WOOD.fill, sw: 2.4 }
    );
    blob(pen, "M16,-80 Q26,-78 34,-73.5 Q25,-69 16,-67 Z", {
      fill: YEL.fill,
      light: YEL.light,
      stroke: YEL.line,
      sw: 1.4,
      gap: 2.2,
    });
  }
  blob(pen, "M-28,-50 L28,-50 L26,-14 Q0,-10 -26,-14 Z", {
    fill: p.main,
    light: p.light,
    stroke: p.line,
    sw: 2,
  });
  blob(pen, "M-31,-55 L31,-55 L29,-47 L-29,-47 Z", {
    fill: p.dark,
    light: p.main,
    stroke: p.line,
    sw: 1.7,
    gap: 2.4,
  });
  for (const x of [-15, 15]) {
    blob(pen, E(x, -12, 11.5, 11.5), {
      fill: WOOD.fill,
      light: WOOD.light,
      stroke: WOOD.line,
      sw: 1.8,
      gap: 2.6,
    });
    for (let a = 0; a < 3; a++) {
      const t = (a * Math.PI) / 3 + 0.3;
      plain(
        pen,
        `M${x + Math.cos(t) * 9.5},${-12 + Math.sin(t) * 9.5} L${x - Math.cos(t) * 9.5},${-12 - Math.sin(t) * 9.5}`,
        WOOD.line,
        1.3
      );
    }
    dot(pen, x, -12, 3.2, 3.2, WOOD.line);
  }
  mug(pen, 0, -34, 1, mood);
}

// ---------------------------------------------------------------- cannon

/** 炮 — the little cannon (no smoke: the caller adds the bang). */
export function cannon(pen: Pen, p: Pal, mood: Mood = "happy") {
  for (const [x, y] of [
    [14, -5],
    [22.5, -5],
    [18.2, -12.5],
  ] as const)
    blob(pen, E(x, y, 4.6, 4.6), {
      fill: "#555",
      light: "#a4a4ac",
      stroke: "#333",
      sw: 1.3,
      gap: 2,
    });
  group(pen, -2, -36, (-24 * Math.PI) / 180, () => {
    blob(pen, "M-27,-13 Q-31,0 -27,13 L22,11 L22,-11 Z", {
      fill: p.main,
      light: p.light,
      stroke: p.line,
      sw: 2,
    });
    blob(pen, "M-21,-12.8 L-21,12.8 M12,-11.2 L12,11.2", {
      stroke: p.dark,
      sw: 2.4,
    });
    blob(pen, E(24, 0, 5.5, 13), {
      fill: p.dark,
      light: p.dark,
      stroke: p.line,
      sw: 1.7,
      gap: 2,
    });
    dot(pen, 25, 0, 2.5, 8, "#2a1f22");
    mug(pen, -4, -1.5, 0.88, mood);
  });
  blob(pen, E(-6, -16, 15.5, 15.5), {
    fill: WOOD.fill,
    light: WOOD.light,
    stroke: WOOD.line,
    sw: 1.9,
    gap: 2.6,
  });
  for (let a = 0; a < 4; a++) {
    const t = (a * Math.PI) / 4;
    plain(
      pen,
      `M${-6 + Math.cos(t) * 12.5},${-16 + Math.sin(t) * 12.5} L${-6 - Math.cos(t) * 12.5},${-16 - Math.sin(t) * 12.5}`,
      WOOD.line,
      1.3
    );
  }
  dot(pen, -6, -16, 3.8, 3.8, WOOD.line);
}

// ---------------------------------------------------------------- peacock

/** 后 — the peacock queen's body and head (no tail: the caller draws one). */
export function peacockBody(pen: Pen, p: Pal, mood: "happy" | "joy" = "happy") {
  for (const s of [-1, 1])
    blob(
      pen,
      `M${s * 9},0 L${s * 6},-6 M${s * 6},-1 L${s * 6},-6 M${s * 3},0 L${s * 6},-6`,
      { stroke: YEL.line, sw: 1.6 }
    );
  const body =
    "M-15,-3 C-21,-19 -14,-37 -7,-47 L7,-47 C14,-37 21,-19 15,-3 Q0,1 -15,-3 Z";
  blob(pen, body, { fill: p.main, light: p.light, stroke: p.line, sw: 2.1 });
  blob(pen, E(0, -21, 9.5, 14), {
    light: "#fdf2e0",
    stroke: p.line,
    sw: 1.2,
    rough: 0.7,
  });
  for (const s of [-1, 1])
    blob(pen, `M${s * 10},-40 Q${s * 19},-26 ${s * 13},-9`, {
      stroke: p.line,
      sw: 1.8,
    });
  for (let i = -3; i <= 3; i++)
    dot(pen, i * 2.4, -44.4 - Math.abs(i) * 0.6 + 1.6, 1.3, 1.3, WHITE);
  for (const [x, y] of [
    [-6, -82],
    [0, -86],
    [6, -82],
  ] as const) {
    blob(pen, `M0,-67 Q${x * 0.4},${(y - 66) / 2} ${x},${y}`, {
      stroke: p.line,
      sw: 1.3,
    });
    dot(pen, x, y, 2.4, 2.8, p.main, 1, true);
    dot(pen, x, y, 1.2, 1.4, YEL.fill);
  }
  blob(pen, E(0, -57, 13.5, 12.5), {
    fill: p.main,
    light: p.light,
    stroke: p.line,
    sw: 1.9,
  });
  for (const s of [-1, 1]) blob(pen, E(s * 5.6, -58, 5, 4.2), { light: WHITE });
  for (const s of [-1, 1]) {
    if (mood === "joy")
      plain(
        pen,
        `M${s * 5.6 - 2.8},-57 Q${s * 5.6},-61.5 ${s * 5.6 + 2.8},-57`,
        INK,
        1.6
      );
    else {
      dot(pen, s * 5.6, -58, 2.5, 3, INK);
      dot(pen, s * 5.6 + 0.9, -59.3, 0.95, 0.95, "#fff");
    }
  }
  for (const s of [-1, 1]) dot(pen, s * 9.4, -53, 2.8, 1.7, BLUSH, 0.65);
  blob(pen, "M-2.6,-54 L2.6,-54 L0,-49.5 Z", {
    fill: YEL.fill,
    light: YEL.light,
    stroke: YEL.line,
    sw: 1.1,
    gap: 1.6,
  });
  tiara(pen, 0, -67.5, 7);
}

/** A peacock tail feather's eye spot at (x, y). */
export function featherEye(pen: Pen, x: number, y: number, k = 1, p: Pal) {
  dot(pen, x, y, 4.6 * k, 5.4 * k, YEL.fill);
  dot(pen, x, y, 3.2 * k, 3.9 * k, LEAF.fill);
  dot(pen, x, y + 0.4 * k, 1.9 * k, 2.3 * k, p.line);
}

// ---------------------------------------------------------------- robot

const ROBOT = { fill: "#9aa0aa", light: "#e3e7ee", line: "#555a66" };

/** The little robot of the avatars, full body (arms drawn by the caller). */
export function robot(pen: Pen, mood: Mood = "happy") {
  const f = ROBOT;
  const metal = { fill: f.fill, light: f.light, stroke: f.line, sw: 1.9 };
  // legs
  for (const x of [-9, 9])
    blob(pen, `M${x - 4},-14 L${x - 4},0 L${x + 4},0 L${x + 4},-14 Z`, {
      ...metal,
      sw: 1.5,
      gap: 2.2,
    });
  // body + chest panel
  blob(
    pen,
    "M-17,-12 L-17,-34 Q-17,-38 -13,-38 L13,-38 Q17,-38 17,-34 L17,-12 Q17,-9 13,-9 L-13,-9 Q-17,-9 -17,-12 Z",
    metal
  );
  blob(pen, "M-8,-31 L8,-31 L8,-19 L-8,-19 Z", {
    light: "#fff6dc",
    stroke: f.line,
    sw: 1.1,
  });
  dot(pen, -4, -25, 1.9, 1.9, "#e8643a");
  dot(pen, 0.5, -25, 1.9, 1.9, YEL.fill);
  dot(pen, 5, -25, 1.9, 1.9, "#5aa05a");
  // antenna
  line(
    pen,
    [
      [0, -66],
      [0, -74],
    ],
    { stroke: f.line, sw: 1.8 }
  );
  dot(pen, 0, -76, 3.3, 3.3, "#e8643a", 1, true);
  // ear bolts
  for (const s of [-1, 1])
    blob(pen, `M${s * 18},-56 L${s * 22},-56 L${s * 22},-46 L${s * 18},-46 Z`, {
      ...metal,
      fill: f.line,
      sw: 1.3,
      gap: 1.8,
    });
  // head + face screen
  blob(
    pen,
    "M-15,-66 L15,-66 Q19,-66 19,-62 L19,-42 Q19,-38 15,-38 L-15,-38 Q-19,-38 -19,-42 L-19,-62 Q-19,-66 -15,-66 Z",
    metal
  );
  blob(
    pen,
    "M-12,-61 L12,-61 Q15,-61 15,-58 L15,-46 Q15,-43 12,-43 L-12,-43 Q-15,-43 -15,-46 L-15,-58 Q-15,-61 -12,-61 Z",
    { light: "#fffaf0", stroke: f.line, sw: 1.2 }
  );
  mug(pen, 0, -54, 0.62, mood);
}

export const ROBOT_METAL = ROBOT;
