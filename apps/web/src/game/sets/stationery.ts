/**
 * 文具英雄 — a squad of caped heroes from the pencil case, drawn from scratch
 * in our chibi colored-pencil look. The theme only borrows the generic
 * superhero kit (a cape, a small eye-band mask, the hands-on-hips pose) and
 * puts it on stationery whose powers come from what it is:
 * 帅/将 铅笔队长 (a colored pencil, the sharpened tip as his helmet) ·
 * 仕/士 橡皮盾卫 (an eraser with a block of eraser for a shield) ·
 * 相/象 尺子博士 (a ruler in round goggles, with a protractor) ·
 * 马 回形针飞马 (a paperclip-bent horse with paperclip wings) ·
 * 车 订书机战车 (a stapler on tank tracks, jaw open) ·
 * 炮 弹弓手 (a rubber-band slingshot with a paper ball) ·
 * 兵/卒 小图钉 (a push pin standing on its needle) ·
 * 后 (chess queen) 彩虹蜡笔女侠 (a crayon with a tiara, a crayon-wrapper
 * skirt and a rainbow-drawing crayon wand).
 * Chest badges are sticky notes with stationery doodles (a paper plane, a
 * paperclip), our own mark.
 * IP 安全 (docs/套装与贴纸开发.md §6): no web patterns, no pointy bat ears,
 * no letter in a chest diamond, no round star shield, no glowing chest
 * reactor, no hammer, no big green brute, no claws, no letter-A badge; the
 * queen avoids the star-diadem + red-and-blue + lasso combination. Bodies,
 * capes and masks take the side colour (朱红 / 靛蓝), so red vs blue reads at
 * a glance and no classic costume colours show up.
 */
import {
  type Body,
  blob,
  clipped,
  defineSet,
  dot,
  E,
  face,
  group,
  INK,
  line,
  type Pal,
  type Pen,
  plain,
  sidePalette,
  STEEL,
  taper,
  tiara,
  WHITE,
  YEL,
} from "./kit";

/** Boots and stick arms (the mascot look), white cartoon gloves. */
const BOOT = { fill: "#4a4352", light: "#7a7286", line: "#2b2430" };
const GLOVE = { fill: "#d8d2c8", light: WHITE, line: "#6e6658" };
/** Pencil wood, pink eraser, white eraser, sticky-note yellow. */
const WOODEN = { fill: "#e0b47c", light: "#fbe6c4", line: "#8a6236" };
const PINK = { fill: "#ee8fa0", light: "#fddce2", line: "#a24a5c" };
const RUBBER = { fill: "#d9d2c6", light: WHITE, line: "#7a7064" };
const NOTE = { fill: "#f2cf4a", light: "#fff3a8", line: "#9a7a1c" };
/** Dark machine grey (tracks, the stapler's base), rubber band tan. */
const IRON = { fill: "#5f6372", light: "#a9adba", line: "#33363f" };
const BAND = { fill: "#e0b46a", light: "#fbe8c0", line: "#9a6a2c" };
/** Glass of the goggles, brass rims. */
const GLASS = "#e4f2fa";
const BRASS = { fill: "#c99a3a", light: "#f4dc9a", line: "#7a5a1c" };
/** The queen's rainbow (the same on both sides, a small accent). */
const RAINBOW = ["#ef6a5a", "#f3c03e", "#6cbb6a", "#5a9ee0"];

/** Bright pencil vermilion vs ballpoint indigo. */
const palette = sidePalette({
  r: { main: "#e2483a", light: "#fcc6b6", dark: "#ac2c22", line: "#80241c" },
  b: { main: "#4058c4", light: "#d0d8f6", dark: "#283896", line: "#1e2a6c" },
});

// ---------------------------------------------------------------- helpers

type Tone = { fill: string; light: string; line: string };

const side = (p: Pal, sw = 2) => ({
  fill: p.main,
  light: p.light,
  stroke: p.line,
  sw,
});
const deep = (p: Pal, sw = 1.5) => ({
  fill: p.dark,
  light: p.main,
  stroke: p.line,
  sw,
  gap: 2,
});
/** The mask: the side's darkest pencils, so it reads on the body colour. */
const dark = (p: Pal, sw = 1.2) => ({
  fill: p.line,
  light: p.dark,
  stroke: p.line,
  sw,
  gap: 1.6,
});
const tone = (c: Tone, sw = 1.6) => ({
  fill: c.fill,
  light: c.light,
  stroke: c.line,
  sw,
  gap: 3,
});

/**
 * The hero cape behind the body: from the shoulders (`top` half-width at
 * y) flaring to a wavy hem (`bottom` half-width at `foot`).
 */
function cape(
  pen: Pen,
  p: Pal,
  y: number,
  top: number,
  bottom: number,
  foot = -2
) {
  const h = foot - y;
  const b = bottom;
  blob(
    pen,
    `M${-top},${y} C${-top - 4},${y + h * 0.35} ${-b + 2},${foot - h * 0.3} ${-b},${foot} ` +
      `Q${-b * 0.75},${foot - 3.5} ${-b * 0.5},${foot} Q${-b * 0.25},${foot - 3.5} 0,${foot} ` +
      `Q${b * 0.25},${foot - 3.5} ${b * 0.5},${foot} Q${b * 0.75},${foot - 3.5} ${b},${foot} ` +
      `C${b - 2},${foot - h * 0.3} ${top + 4},${y + h * 0.35} ${top},${y} Q0,${y - 3} ${-top},${y} Z`,
    { ...deep(p, 1.8), gap: 2.6 }
  );
}

function boots(pen: Pen, xs: number[], y = -9) {
  for (const x of xs)
    blob(
      pen,
      `M${x - 3.8},${y} L${x - 4.4},-1.5 Q${x},1 ${x + 4.8},-1.5 L${x + 3.8},${y} Z`,
      tone(BOOT, 1.3)
    );
}

/** A stick arm along a centre line. */
function arm(pen: Pen, pts: [number, number][], w = 3.4) {
  blob(pen, taper(pts, w, w * 0.9), { ...tone(BOOT, 1.1), gap: 1.6 });
}

function glove(pen: Pen, x: number, y: number, r = 3.5) {
  blob(pen, E(x, y, r, r * 0.95), { ...tone(GLOVE, 1.3), gap: 2.4 });
}

/**
 * The eye-band mask: a band across the eyes with two eye holes (the eyes
 * stay visible) and two tails fluttering out on side `d`. Draw `face` on
 * top at the same (x, y, s).
 */
function mask(pen: Pen, p: Pal, x: number, y: number, s = 1, d = 1) {
  const k = (v: number) => v * s;
  for (const [ty, ey] of [
    [-4, -1],
    [3, 5],
  ] as const)
    blob(
      pen,
      taper(
        [
          [x + d * k(12), y + k(ty * 0.3)],
          [x + d * k(18), y + k(ty * 0.7)],
          [x + d * k(23), y + k(ey + ty * 0.4)],
        ],
        k(3.6),
        k(2.2)
      ),
      dark(p, 1)
    );
  blob(
    pen,
    `M${x - k(14.5)},${y - k(1)} C${x - k(14)},${y - k(7)} ${x - k(5)},${y - k(7.5)} ${x},${y - k(4.5)} ` +
      `C${x + k(5)},${y - k(7.5)} ${x + k(14)},${y - k(7)} ${x + k(14.5)},${y - k(1)} ` +
      `C${x + k(14.5)},${y + k(4)} ${x + k(9)},${y + k(4.8)} ${x + k(4.5)},${y + k(3)} Q${x},${y + k(1.2)} ${x - k(4.5)},${y + k(3)} ` +
      `C${x - k(9)},${y + k(4.8)} ${x - k(14.5)},${y + k(4)} ${x - k(14.5)},${y - k(1)} Z`,
    dark(p, 1.2)
  );
  for (const dx of [-7.2, 7.2]) dot(pen, x + k(dx), y, k(4.3), k(4.6), WHITE);
}

/** A sticky-note chest badge at (x, y) with a little doodle on it. */
function badge(pen: Pen, x: number, y: number, s: number, doodle: string) {
  group(pen, x, y, 0.08, () => {
    pen.ctx.scale(s, s);
    blob(pen, "M-5,-5 L5,-5 L5,2.4 L2.4,5 L-5,5 Z", {
      ...tone(NOTE, 1.1 / s),
      gap: 1.6,
    });
    plain(pen, "M5,2.4 L2.4,2.4 L2.4,5", NOTE.line, 0.7);
    plain(pen, doodle, INK, 0.85);
  });
}
const PLANE = "M-3.6,0.6 L3.6,-3 L0.4,3.4 L-0.6,1 Z M-0.6,1 L3.6,-3";
const CLIP =
  "M-1.2,2.6 L-1.2,-1.8 Q-1.2,-3.4 0.4,-3.4 Q2,-3.4 2,-1.8 L2,2.8 Q2,4.2 0.4,4.2 Q-2.6,4.2 -2.6,2.6 L-2.6,-2.6";

// ---------------------------------------------------------------- 帅 / 将

/** 帅 / 将 — 铅笔队长: a colored pencil, the sharpened tip as his helmet. */
const captain: Body = (pen, p) => {
  cape(pen, p, -60, 13, 28);
  boots(pen, [-6, 6]);
  // eraser end + metal ferrule (his belt)
  blob(
    pen,
    "M-13.5,-15 L-13.5,-10 Q-13.5,-6 -9.5,-6 L9.5,-6 Q13.5,-6 13.5,-10 L13.5,-15 Z",
    tone(PINK, 1.5)
  );
  blob(pen, "M-16,-23 L16,-23 L16,-14 L-16,-14 Z", {
    ...tone(STEEL as Tone, 1.5),
    gap: 2.2,
  });
  plain(pen, "M-15,-20 L15,-20 M-15,-17 L15,-17", STEEL.line, 0.9);
  // the painted shaft, one shaded facet on the right
  const shaft = "M-16,-64 L16,-64 L16,-22.5 L-16,-22.5 Z";
  blob(pen, shaft, side(p, 2));
  clipped(pen, shaft, () => {
    blob(pen, "M9,-66 L18,-66 L18,-20 L9,-20 Z", {
      fill: p.dark,
      gap: 2.2,
    });
    plain(pen, "M-11,-62 L-11,-25", WHITE, 1.4);
  });
  // sharpened wood with a wavy paint edge, the colored lead on top
  blob(pen, "M-16,-63 L-4.4,-80 L4.4,-80 L16,-63 Z", tone(WOODEN, 1.6));
  blob(
    pen,
    "M-16,-63 Q-13,-68.5 -10.7,-64.8 Q-8,-69.5 -5.3,-65.3 Q-2.7,-70 0,-65.3 Q2.7,-70 5.3,-65.3 Q8,-69.5 10.7,-64.8 Q13,-68.5 16,-63 Z",
    side(p, 1.4)
  );
  blob(pen, "M-4.6,-79.5 L0,-88 L4.6,-79.5 Q0,-78 -4.6,-79.5 Z", deep(p, 1.3));
  // hands on hips (the hero stance)
  for (const s of [-1, 1]) {
    arm(pen, [
      [s * 15, -39],
      [s * 23.5, -33],
      [s * 19.5, -26],
    ]);
    glove(pen, s * 18, -25.5);
  }
  badge(pen, 0, -31, 0.95, PLANE);
  mask(pen, p, 0, -48, 0.8);
  face(pen, 0, -48, 0.8);
};

// ---------------------------------------------------------------- 仕 / 士

/** 仕 / 士 — 橡皮盾卫: an eraser in a side-colour sleeve, eraser shield. */
const eraser: Body = (pen, p) => {
  cape(pen, p, -58, 13, 28);
  boots(pen, [-6, 6]);
  // white eraser body, the top-left corner rubbed round
  blob(
    pen,
    "M-17,-60 Q-17,-73 -5,-73 L13,-73 Q17,-73 17,-69 L17,-12 Q17,-8.5 13,-8.5 L-13,-8.5 Q-17,-8.5 -17,-12 Z",
    { ...tone(RUBBER, 1.9), gap: 4.4, fw: 0.8 }
  );
  // the paper sleeve
  const sleeve = "M-18.5,-45 Q0,-47 18.5,-45 L18.5,-11.5 Q0,-9.5 -18.5,-11.5 Z";
  blob(pen, sleeve, side(p, 1.9));
  clipped(pen, sleeve, () => {
    blob(pen, "M-20,-24 Q0,-26 20,-24 L20,-20 Q0,-22 -20,-20 Z", {
      fill: p.dark,
      light: p.main,
      gap: 1.8,
    });
  });
  badge(pen, 8, -35, 0.95, CLIP);
  // right fist on the hip
  arm(pen, [
    [17, -40],
    [25, -33],
    [21, -26],
  ]);
  glove(pen, 19.5, -25);
  // the shield: a pink eraser block, one corner rubbed off, crumbs
  arm(pen, [
    [-17, -40],
    [-23, -35],
    [-26, -31],
  ]);
  group(pen, -27, -29, -0.12, () => {
    const block =
      "M-11,-10 Q-11,-15 -5,-15 L9,-15 Q12,-15 12,-12 L12,12 Q12,15 9,15 L-8,15 Q-11,15 -11,12 Z";
    blob(pen, block, { ...tone(PINK, 1.8), gap: 2.6 });
    clipped(pen, block, () => {
      blob(pen, "M-12,-2 L13,-5 L13,4 L-12,7 Z", {
        fill: p.dark,
        light: p.main,
        gap: 1.8,
      });
    });
    dot(pen, -5, -10, 3, 1.6, WHITE, 0.85);
  });
  for (const [x, y] of [
    [-36, -6],
    [-31, -4],
  ] as const)
    dot(pen, x, y, 1.4, 1.1, PINK.fill, 0.9);
  mask(pen, p, 0, -59, 0.85, -1);
  face(pen, 0, -59, 0.85);
};

// ---------------------------------------------------------------- 相 / 象

/** 相 / 象 — 尺子博士: a ruler in round goggles, holding a protractor. */
const ruler: Body = (pen, p) => {
  cape(pen, p, -62, 12, 27);
  boots(pen, [-6, 6]);
  // the ruler, a hanging hole at the top and ticks along its left edge
  const body =
    "M-15,-82 Q-15,-87 -10,-87 L10,-87 Q15,-87 15,-82 L15,-12 Q15,-8.5 11,-8.5 L-11,-8.5 Q-15,-8.5 -15,-12 Z";
  blob(pen, body, { ...side(p, 2), gap: 3.6 });
  clipped(pen, body, () => {
    for (let i = 0; i < 19; i++) {
      const y = -13 - i * 3.9;
      if (y < -46 && y > -70) continue;
      plain(pen, `M-15,${y} L${i % 5 ? -11.5 : -8},${y}`, p.line, 1);
    }
  });
  blob(pen, E(0, -80.5, 2.6, 2.6), { light: WHITE, stroke: p.line, sw: 1.1 });
  // shirt pocket with two pens
  blob(pen, "M3,-44 L3.5,-48 L5,-36 Z", { stroke: "#5a8f3c", sw: 2 });
  line(
    pen,
    [
      [7.5, -35],
      [8, -45],
    ],
    { stroke: YEL.fill, sw: 2.2 }
  );
  blob(pen, "M1,-38 L12,-38 L12,-28 Q6.5,-26 1,-28 Z", deep(p, 1.2));
  // left fist on the hip, right hand raising the protractor
  arm(pen, [
    [-15, -40],
    [-23, -34],
    [-19.5, -27],
  ]);
  glove(pen, -18, -26.5);
  arm(pen, [
    [15, -42],
    [22, -46],
    [25, -54],
  ]);
  const pro = "M15,-57 A12,12 0 0 1 39,-57 Z";
  blob(pen, pro, {
    fill: NOTE.fill,
    light: "#fff7cc",
    stroke: NOTE.line,
    sw: 1.4,
    gap: 4.4,
  });
  plain(pen, "M21,-57 A6,6 0 0 1 33,-57", NOTE.line, 0.9);
  for (let i = 1; i < 6; i++) {
    const t = Math.PI * (1 + i / 6);
    plain(
      pen,
      `M${27 + Math.cos(t) * 12},${-57 + Math.sin(t) * 12} L${27 + Math.cos(t) * 9.5},${-57 + Math.sin(t) * 9.5}`,
      NOTE.line,
      0.9
    );
  }
  glove(pen, 25.5, -56);
  // goggles: strap, brass rims, glass
  blob(pen, "M-16,-61.5 L16,-61.5 L16,-57 L-16,-57 Z", {
    ...tone(BOOT, 1.1),
    gap: 1.6,
  });
  for (const dx of [-6.2, 6.2])
    blob(pen, E(dx, -59, 6.2, 6.2), {
      light: GLASS,
      stroke: BRASS.line,
      sw: 2.2,
    });
  plain(pen, "M-0.5,-60 Q0,-61.5 0.5,-60", BRASS.line, 1.6);
  face(pen, 0, -59, 0.85);
  for (const dx of [-8.5, 3.8]) dot(pen, dx, -62.5, 1.2, 0.8, WHITE, 0.9);
};

// ---------------------------------------------------------------- 马

/** A paperclip, `len` long, along +x from (0, 0); `wash` = paper inside. */
function paperclip(pen: Pen, len: number, color: Tone, sw = 2.4) {
  const l = len;
  blob(
    pen,
    `M2,-8 L${l - 6},-8 C${l + 1},-8 ${l + 1},8 ${l - 6},8 L-2,8 C-8,8 -8,-8 -2,-8 Z`,
    { light: WHITE, op: 0.85 }
  );
  blob(
    pen,
    `M${l * 0.3},-2.5 L${l - 12},-2.5 C${l - 7},-2.5 ${l - 7},3.5 ${l - 12},3.5 L2,3.5 ` +
      `C-4,3.5 -4,-8 2,-8 L${l - 6},-8 C${l + 1},-8 ${l + 1},8 ${l - 6},8 L${l * 0.22},8`,
    { stroke: color.line, sw }
  );
  plain(
    pen,
    `M2,-7.2 L${l - 6},-7.2 M${l * 0.3},-1.8 L${l - 12},-1.8`,
    WHITE,
    0.7
  );
}

/** 马 — 回形针飞马: a horse bent from a coated paperclip, paperclip wings. */
const pegasus: Body = (pen, p) =>
  group(pen, -2, 0, 0, () => {
    // far wing
    group(pen, -10, -43, -2.0, () => paperclip(pen, 30, STEEL as Tone, 2));
    // tail
    blob(
      pen,
      taper(
        [
          [-22, -34],
          [-31, -33],
          [-36, -25],
          [-33, -15],
          [-37, -9],
        ],
        6.5,
        2.6
      ),
      deep(p, 1.4)
    );
    // wire legs with a bend, boots for hooves
    for (const [x, k] of [
      [-17, -1],
      [-8, 1],
      [7, -1],
      [16, 1],
    ] as const) {
      blob(
        pen,
        taper(
          [
            [x, -24],
            [x + k * 2.5, -14],
            [x, -6],
          ],
          6.4,
          5.6
        ),
        { ...side(p, 1.5), gap: 2.4 }
      );
      blob(
        pen,
        `M${x - 3.8},-6 L${x - 4.2},-1.2 Q${x},1 ${x + 4.6},-1.2 L${x + 3.8},-6 Z`,
        tone(BOOT, 1.2)
      );
    }
    // body + neck, with the white glint of the coated wire running along
    blob(pen, E(-1.5, -30, 23, 12.5), side(p, 1.9));
    blob(
      pen,
      "M7,-36 C5,-46 8,-55 14,-62 L28,-55 C24,-48 22,-42 22,-31 Z",
      side(p, 1.8)
    );
    plain(
      pen,
      "M-19,-29 C-19,-38 -6,-40 4,-39 C8,-46 10,-52 14,-57",
      WHITE,
      1.4
    );
    // a little cape over the back, tied at the chest
    blob(
      pen,
      "M10,-44 C2,-46 -10,-46 -18,-41 C-22,-35 -22,-26 -19,-21 Q-15,-24 -12,-21 Q-8,-25 -4,-22 C-3,-30 3,-37 12,-39 Z",
      { ...deep(p, 1.5), gap: 2.4 }
    );
    blob(pen, E(13, -42, 3, 3), deep(p, 1.1));
    // mane (dark wire curls)
    blob(
      pen,
      "M16,-71 L9,-69 L11,-64 L4,-61 L7.5,-56 L2,-52 L6,-48 L5,-45 L10,-46 C9,-53 12,-60 18,-65 Z",
      { ...tone(BOOT, 1.2), gap: 1.8 }
    );
    // near wing, a bigger paperclip
    group(pen, -4, -44, -2.15, () => paperclip(pen, 38, STEEL as Tone));
    // ears + head + muzzle
    blob(pen, "M17,-69 L19,-78 L24.5,-70 Z", side(p, 1.4));
    blob(pen, E(23, -61, 14.5, 12.5), side(p, 1.9));
    blob(pen, E(34.5, -55.5, 9.5, 8), {
      fill: p.light,
      light: WHITE,
      stroke: p.line,
      sw: 1.7,
      gap: 3,
    });
    dot(pen, 38.5, -57, 1.4, 1.2, INK);
    mask(pen, p, 22, -62, 0.74, -1);
    face(pen, 22, -62, 0.74);
  });

// ---------------------------------------------------------------- 车

/** 车 — 订书机战车: a stapler on tank tracks, its jaw open. */
const stapler: Body = (pen, p) =>
  group(pen, 4, 0, 0, () => {
    // cape streaming off the back
    blob(
      pen,
      "M-30,-44 C-38,-42 -44,-34 -46,-22 Q-41,-24 -38,-20 Q-35,-25 -31,-23 C-31,-30 -28,-36 -24,-40 Z",
      { ...deep(p, 1.6), gap: 2.4 }
    );
    // tracks and wheels
    const track =
      "M-32,-15 L32,-15 Q40,-15 40,-7.5 Q40,0 32,0 L-32,0 Q-40,0 -40,-7.5 Q-40,-15 -32,-15 Z";
    blob(pen, track, { ...tone(IRON, 1.7), gap: 2.4 });
    for (const x of [-29, -14.5, 0, 14.5, 29])
      blob(pen, E(x, -7.5, 5, 5), { ...tone(STEEL as Tone, 1.2), gap: 2 });
    // the base plate with the anvil at the front
    blob(
      pen,
      "M-36,-23 L33,-23 Q37,-23 37,-19 L37,-15 L-36,-15 Z",
      tone(IRON, 1.5)
    );
    blob(pen, "M24,-26 L35,-26 L35,-23 L24,-23 Z", {
      ...tone(STEEL as Tone, 1.1),
      gap: 1.6,
    });
    // a staple in the open jaw
    blob(pen, "M27,-26 L27,-33 L33,-33 L33,-26", {
      stroke: STEEL.line,
      sw: 1.6,
    });
    // hinge
    blob(pen, E(-31, -26, 5, 5), tone(STEEL as Tone, 1.4));
    // the top arm, lifted, side colour
    group(pen, -31, -26, -0.32, () => {
      blob(pen, "M4,0 L66,0 L66,4.5 L4,4.5 Z", {
        ...tone(STEEL as Tone, 1.1),
        gap: 1.8,
      });
      const top =
        "M-5,1 L-5,-14 Q-5,-25 8,-25 L56,-25 Q71,-23 71,-10 L71,-2 Q71,3 65,3 L0,3 Q-5,3 -5,1 Z";
      blob(pen, top, side(p, 2));
      clipped(pen, top, () => {
        blob(pen, "M-6,-4 L72,-4 L72,4 L-6,4 Z", {
          fill: p.dark,
          light: p.main,
          gap: 1.8,
        });
        plain(pen, "M6,-21 L56,-21", WHITE, 1.4);
      });
      mask(pen, p, 44, -12, 0.95, -1);
      face(pen, 44, -12, 0.95, "joy");
    });
  });

// ---------------------------------------------------------------- 炮

/** 炮 — 弹弓手: a Y-shaped slingshot pulling back a paper-ball shot. */
const slingshot: Body = (pen, p) => {
  cape(pen, p, -46, 12, 27);
  boots(pen, [-6, 6]);
  // the Y frame
  const frame =
    "M-14,-8.5 L-14,-36 C-14,-44 -18,-54 -23.5,-71 Q-25,-78 -19,-78 Q-15,-78 -14,-73 C-11,-61 -6,-55 0,-55 " +
    "C6,-55 11,-61 14,-73 Q15,-78 19,-78 Q25,-78 23.5,-71 C18,-54 14,-44 14,-36 L14,-8.5 Q0,-6 -14,-8.5 Z";
  blob(pen, frame, side(p, 2));
  clipped(pen, frame, () => {
    blob(pen, "M-16,-21 Q0,-23 16,-21 L16,-6 L-16,-6 Z", {
      fill: p.dark,
      light: p.main,
      gap: 1.8,
    });
    for (const y of [-17, -12])
      plain(pen, `M-14,${y + 1} L14,${y - 1}`, p.line, 0.9);
  });
  // the rubber band, pulled back from both fork tips to the pouch
  for (const sd of [-1, 1])
    blob(pen, E(sd * 19.5, -74, 4.2, 3), { ...tone(BAND, 1.1), gap: 1.6 });
  for (const [x0, y0] of [
    [-19.5, -73],
    [19.5, -73],
  ] as const)
    blob(
      pen,
      taper(
        [
          [x0, y0],
          [(x0 + 25) / 2, (y0 - 52) / 2],
          [25, -52],
        ],
        2.8,
        2.4
      ),
      { ...tone(BAND, 1), gap: 1.4 }
    );
  // left fist on the hip, right hand pulling the pouch back
  arm(pen, [
    [-14, -32],
    [-22, -27],
    [-19, -20],
  ]);
  glove(pen, -17.5, -19.5);
  arm(pen, [
    [13, -34],
    [19, -40],
    [23, -46],
  ]);
  // the crumpled paper ball in the pouch
  group(pen, 29, -52, 0, () => {
    blob(
      pen,
      "M-7,-2 L-7.5,-8 L-3,-12.5 L3,-12.5 L7.5,-8.5 L8,-2.5 L4,1.5 L-2,2 Z",
      { light: WHITE, fill: "#d8d2c6", stroke: "#6e6658", sw: 1.3, gap: 4 }
    );
    plain(pen, "M-4,-8 L0,-5 L4.5,-8 M-0.5,-5 L0.5,-1", "#9a9284", 0.8);
    blob(pen, "M-8,-3 Q0,4 8,-3 L7,1.5 Q0,6.5 -7,1.5 Z", {
      ...tone(BAND, 1.2),
      gap: 1.8,
    });
  });
  glove(pen, 24, -47.5);
  mask(pen, p, 0, -36, 0.85, -1);
  face(pen, 0, -36, 0.85);
};

// ---------------------------------------------------------------- 兵 / 卒

/** 兵 / 卒 — 小图钉: a flat-headed thumbtack standing on its pin. */
const pushpin: Body = (pen, p) => {
  cape(pen, p, -50, 12, 22, -14);
  // the steel pin
  blob(pen, "M-2.6,-26 L0,0 L2.6,-26 Z", {
    ...tone(STEEL as Tone, 1.3),
    gap: 1.5,
  });
  plain(pen, "M-0.8,-24 L-0.2,-6", WHITE, 0.8);
  // the round head, its rim showing a little underneath
  blob(pen, E(1.5, -45, 23, 22), deep(p, 1.8));
  blob(pen, E(0, -47, 23, 22), { ...side(p, 2), gap: 3 });
  clipped(pen, E(0, -47, 23, 22), () =>
    plain(pen, "M-15,-62 A19,19 0 0 0 -19,-38", WHITE, 1.8)
  );
  plain(pen, "M13,-33 A18,17 0 0 0 16,-58", p.dark, 1.4);
  dot(pen, -11, -61, 3.6, 2.2, WHITE, 0.85);
  // waving: one fist up
  arm(
    pen,
    [
      [-21, -40],
      [-27, -33],
      [-24, -26],
    ],
    3.2
  );
  glove(pen, -22.5, -25, 3.3);
  arm(
    pen,
    [
      [21, -50],
      [27, -56],
      [27, -63],
    ],
    3.2
  );
  glove(pen, 27, -65, 3.4);
  mask(pen, p, 0, -47, 0.9, -1);
  face(pen, 0, -47, 0.9);
};

// ---------------------------------------------------------------- 后

/** 后 (chess queen) — 彩虹蜡笔女侠: a crayon with a tiara and a rainbow. */
const queen: Body = (pen, p) => {
  cape(pen, p, -66, 12, 30, -1);
  // the rainbow she is drawing, out of her crayon wand
  RAINBOW.forEach((c, i) => {
    const r = 18 - i * 2.9;
    blob(
      pen,
      `M${32 - r},-45 A${r},${r} 0 0 1 ${32 + r * 0.6},${-45 - r * 0.8}`,
      { stroke: c, sw: 2.9 }
    );
  });
  // the wrapper flaring into a skirt, zigzag print
  const skirt =
    "M-14,-38 L14,-38 C16,-26 20,-13 22.5,-3 Q0,1.5 -22.5,-3 C-20,-13 -16,-26 -14,-38 Z";
  blob(pen, skirt, side(p, 1.9));
  clipped(pen, skirt, () => {
    let d = "M-24,-14";
    for (let i = 0; i < 12; i++)
      d += ` L${-24 + (i + 1) * 4},${i % 2 ? -14 : -18}`;
    plain(pen, d, p.dark, 1.5);
    blob(pen, "M-26,-6 Q0,-2 26,-6 L26,4 L-26,4 Z", {
      fill: p.dark,
      light: p.main,
      gap: 1.8,
    });
  });
  // the crayon body, two wrapper bands, the blunt wax tip
  const body = "M-14,-73 L14,-73 L14,-37 L-14,-37 Z";
  blob(pen, body, side(p, 2));
  clipped(pen, body, () => {
    for (const y of [-71, -41])
      blob(pen, `M-16,${y} L16,${y} L16,${y + 3.2} L-16,${y + 3.2} Z`, {
        fill: p.dark,
        light: p.main,
        gap: 1.6,
      });
    plain(pen, "M-10,-67 L-10,-44", WHITE, 1.3);
  });
  blob(
    pen,
    "M-14,-73 L-9.5,-81 Q-5,-87 0,-87 Q5,-87 9.5,-81 L14,-73 Q0,-75 -14,-73 Z",
    deep(p, 1.6)
  );
  tiara(pen, 0, -78, 6.5);
  // left fist on the hip, right hand up with the little crayon wand
  arm(pen, [
    [-14, -46],
    [-22, -40],
    [-18.5, -33],
  ]);
  glove(pen, -17, -32.5);
  arm(pen, [
    [14, -48],
    [21, -45],
    [26, -42],
  ]);
  group(pen, 30, -46, 0.75, () => {
    blob(pen, "M-2.4,4 L-2.4,-5 L0,-9 L2.4,-5 L2.4,4 Z", {
      ...tone(NOTE, 1.1),
      gap: 1.6,
    });
  });
  glove(pen, 27.5, -42.5, 3.3);
  mask(pen, p, 0, -57, 0.82, -1);
  face(pen, 0, -57, 0.82);
  for (const s of [-1, 1])
    plain(pen, `M${s * 8.5},-59.5 L${s * 11},-60.8`, INK, 1.1);
};

export default defineSet({
  id: "stationery",
  bodies: {
    K: captain,
    A: eraser,
    B: ruler,
    N: pegasus,
    R: stapler,
    C: slingshot,
    P: pushpin,
    Q: queen,
  },
  palette,
  // a whistle for the captain, a boing for the slingshot, a ding for the
  // stapler, a bell for the queen
  sounds: { K: "whistle", C: "spring", R: "woodblock", Q: "bell" },
  anchors: {
    K: {
      top: [0, -66],
      eyes: [0, -48],
      mouth: [0, -43],
      neck: [0, -35],
      head: 34,
    },
    A: {
      top: [0, -73],
      eyes: [0, -59],
      mouth: [0, -54],
      neck: [0, -46],
      head: 36,
    },
    B: {
      top: [0, -87],
      eyes: [0, -59],
      mouth: [0, -54],
      neck: [0, -46],
      head: 32,
    },
    N: {
      top: [20, -72],
      eyes: [20, -62],
      mouth: [31, -52],
      neck: [13, -44],
      head: 26,
    },
    R: {
      top: [8, -64],
      eyes: [8, -51],
      mouth: [9, -46],
      neck: [10, -38],
      head: 30,
    },
    C: {
      top: [0, -55],
      eyes: [0, -36],
      mouth: [0, -31],
      neck: [0, -25],
      head: 30,
    },
    P: {
      top: [0, -69],
      eyes: [0, -47],
      mouth: [0, -42],
      neck: [0, -28],
      head: 40,
    },
    Q: {
      top: [0, -87],
      eyes: [0, -57],
      mouth: [0, -52],
      neck: [0, -44],
      head: 30,
    },
  },
});
