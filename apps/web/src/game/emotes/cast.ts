/**
 * The emotes' cast: the forest set's characters (sets/forest.ts) redrawn
 * with poses and moods — the crowned owl, the little horse, the elephant,
 * the bee, the acorn soldier, the cart, the cannon, the peacock queen —
 * plus the avatars' little robot. Same shapes and pencils as the pieces;
 * each stands on y = 0 and grows upward (negative y), centred on x = 0.
 */
import {
  BLUSH,
  blob,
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
import { acornCup, acornNut } from "../sets/forest";
import type { P2 } from "./props";
import { mug, type Mood } from "./faces";

export { mug, type Mood } from "./faces";
export { cart, cannon, robot, ROBOT_METAL } from "./machines";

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

// ---------------------------------------------------------------- acorn

export interface AcornOpts {
  mood?: Mood;
  /** What the right arm does. */
  arm?: "spear" | "flag" | "scratch" | "down" | "up" | "hold";
  /** Face position nudge (eyes higher for a laughing roll…). */
  faceDy?: number;
  /** The flag's flutter (frame 0–2). */
  wave?: number;
}

const FLAGS = [
  "M37,-76 Q44,-80 51,-75 Q57,-71 63,-74 L60,-60 Q54,-57 48,-61 Q42,-64 35,-61 Z",
  "M37,-76 Q44,-72 51,-76 Q57,-80 63,-76 L61,-62 Q55,-66 49,-62 Q42,-58 35,-61 Z",
  "M37,-76 Q45,-79 52,-77 Q58,-74 62,-78 L60,-63 Q54,-60 48,-62 Q42,-63 35,-61 Z",
];

/** 兵 / 卒 — the acorn soldier (same nut and cup as the forest set's). */
export function acorn(pen: Pen, p: Pal, o: AcornOpts = {}) {
  const arm = o.arm ?? "spear";
  if (arm === "spear") {
    line(
      pen,
      [
        [27, 1],
        [29, -60],
      ],
      { stroke: WOOD.fill, sw: 2.6 }
    );
    blob(pen, "M29,-58 L24.5,-65 L29.5,-76 L34,-64 Z", {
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
        [29, -12],
        [37, -76],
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
    dot(pen, 37, -77.5, 2.2, 2.2, YEL.fill, 1, true);
  }
  acornNut(pen, p);
  const hand = (x: number, y: number) =>
    dot(pen, x, y, 2.8, 2.8, CREAM.fill, 1, true);
  if (arm === "spear") {
    blob(pen, "M19,-22 Q23,-23 27,-26", { stroke: p.line, sw: 1.8 });
    hand(27.5, -25.5);
  } else if (arm === "flag") {
    blob(pen, "M19,-20 Q24,-19 29.5,-21", { stroke: p.line, sw: 1.8 });
    hand(30, -21);
  } else if (arm === "down") {
    blob(pen, "M18.5,-20 Q24,-15 23,-8", { stroke: p.line, sw: 1.8 });
    blob(pen, "M-18.5,-20 Q-24,-15 -23,-8", { stroke: p.line, sw: 1.8 });
  } else if (arm === "hold") {
    // both arms bent in front, hands about (±13, -6) (the caller draws them
    // on top of whatever they hold)
    blob(pen, "M18.5,-20 Q22,-12 14,-6", { stroke: p.line, sw: 1.8 });
    blob(pen, "M-18.5,-20 Q-22,-12 -14,-6", { stroke: p.line, sw: 1.8 });
  } else if (arm === "up") {
    blob(pen, "M19,-24 Q27,-28 29,-37", { stroke: p.line, sw: 1.8 });
    blob(pen, "M-19,-24 Q-27,-28 -29,-37", { stroke: p.line, sw: 1.8 });
    hand(29, -38);
    hand(-29, -38);
  }
  acornCup(pen);
  if (arm === "scratch") {
    // arm up to the side of the cup, scratching
    blob(pen, "M19,-24 Q29,-28 31,-41", { stroke: p.line, sw: 1.8 });
    hand(31, -42);
    for (const [a, b] of [
      [
        [35.5, -48],
        [38.5, -51],
      ],
      [
        [37, -43],
        [41, -44],
      ],
    ] as [P2, P2][])
      blob(pen, `M${a[0]},${a[1]} L${b[0]},${b[1]}`, { stroke: INK, sw: 1.3 });
  }
  mug(pen, 0, -27 + (o.faceDy ?? 0), 0.95, o.mood ?? "happy");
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
