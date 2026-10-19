/**
 * 太空探险 — little friends from the galaxy, in the forest set's
 * colored-pencil look: 帅/将 alien king (big eyes, antennae, little cape) ·
 * 仕/士 astronaut with a shiny visor · 相/象 Saturn with a ring and a face ·
 * 马 rocket with a flame · 车 flying saucer with a tractor beam · 炮 laser
 * cannon shooting a sparkly star · 兵/卒 little robot with an antenna ·
 * 后 (chess queen) moon queen in a starry gown with a star wand.
 * Skin, suits, hulls and the planet take the side colour (orange / ballpoint
 * blue), so red vs blue reads at a glance on the board.
 */
import {
  BLUSH,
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
  STEEL,
  taper,
  WHITE,
  YEL,
} from "./kit";

/** Helmet / dome glass and the tractor beam. */
const GLASS = { fill: "#7fb0d6", light: "#e3f2fc", line: "#3f6a8c" };
const BEAM = { fill: "#f2cf5b", light: "#fff6c8", line: "#c9a43a" };
/** Saturn's sandy ring. */
const RING = { fill: "#d9a441", light: "#fbe7b0", line: "#8a6a20" };

/** Rounded rectangle as an SVG path. */
const rr = (x0: number, y0: number, x1: number, y1: number, r: number) =>
  `M${x0 + r},${y0} L${x1 - r},${y0} Q${x1},${y0} ${x1},${y0 + r} L${x1},${y1 - r} Q${x1},${y1} ${x1 - r},${y1} L${x0 + r},${y1} Q${x0},${y1} ${x0},${y1 - r} L${x0},${y0 + r} Q${x0},${y0} ${x0 + r},${y0} Z`;

/** A five-point star (centre, outer radius, inner radius ratio). */
function star(cx: number, cy: number, r: number, k = 0.48, rot = 0) {
  let d = "";
  for (let i = 0; i < 10; i++) {
    const a = rot - Math.PI / 2 + (i * Math.PI) / 5;
    const rad = i % 2 ? r * k : r;
    d += `${i ? "L" : "M"}${(cx + Math.cos(a) * rad).toFixed(2)},${(cy + Math.sin(a) * rad).toFixed(2)} `;
  }
  return d + "Z";
}

/** A four-point sparkle ✦. */
function sparkle(cx: number, cy: number, r: number) {
  const k = r * 0.28;
  return `M${cx},${cy - r} Q${cx + k},${cy - k} ${cx + r},${cy} Q${cx + k},${cy + k} ${cx},${cy + r} Q${cx - k},${cy + k} ${cx - r},${cy} Q${cx - k},${cy - k} ${cx},${cy - r} Z`;
}

/** Gold antenna ball / button (sticks out of the silhouette). */
function knob(pen: Pen, x: number, y: number, r: number) {
  blob(pen, E(x, y, r, r), {
    fill: YEL.fill,
    light: YEL.light,
    stroke: YEL.line,
    sw: 1.3,
    gap: 1.8,
  });
}

// ---------------------------------------------------------------- 帅 / 将

/** 帅 / 将 — alien king: huge eyes, two antennae, a tiny crown and cape. */
const alien: Body = (pen, p) => {
  // cape behind the body
  blob(
    pen,
    "M-12,-38 C-20,-28 -27,-12 -28,-1 Q0,3 28,-1 C27,-12 20,-28 12,-38 Z",
    { fill: p.dark, light: p.light, stroke: p.line, sw: 1.7, gap: 2.6 }
  );
  plain(pen, "M-27,-3 Q0,1 27,-3", YEL.fill, 2.4);
  // stubby legs
  for (const s of [-1, 1])
    blob(
      pen,
      `M${s * 3},-14 L${s * 3},-1 Q${s * 8},1 ${s * 12},-1 L${s * 11},-14 Z`,
      {
        fill: p.main,
        light: p.light,
        stroke: p.line,
        sw: 1.5,
        gap: 2.4,
      }
    );
  // little body
  const body =
    "M-13,-38 C-17,-28 -17,-14 -12,-9 Q0,-5 12,-9 C17,-14 17,-28 13,-38 Z";
  blob(pen, body, { fill: p.main, light: p.light, stroke: p.line, sw: 1.8 });
  clipped(pen, body, () => dot(pen, 0, -20, 8, 10, p.light, 0.85));
  // arms
  for (const s of [-1, 1])
    blob(pen, `M${s * 13},-31 Q${s * 20},-27 ${s * 22},-19`, {
      stroke: p.line,
      sw: 3.4,
      rough: 0.6,
    });
  // gold cape clasp
  blob(pen, E(0, -36, 3.4, 3), {
    fill: YEL.fill,
    light: YEL.light,
    stroke: YEL.line,
    sw: 1.1,
    gap: 1.6,
  });
  // antennae (behind the head) with gold balls
  for (const s of [-1, 1]) {
    blob(pen, `M${s * 8},-70 Q${s * 10},-80 ${s * 17},-84`, {
      stroke: p.line,
      sw: 2.4,
      rough: 0.6,
    });
    knob(pen, s * 18, -85, 3.4);
  }
  // the big head, wide on top, narrow chin
  const head =
    "M-25,-59 C-26,-73 -13,-79 0,-79 C13,-79 26,-73 25,-59 C24,-47 12,-38 0,-37 C-12,-38 -24,-47 -25,-59 Z";
  blob(pen, head, { fill: p.main, light: p.light, stroke: p.line, sw: 2.1 });
  // tiny crown on top
  blob(
    pen,
    "M-8,-76 L-9.5,-86 L-4.5,-81 L0,-89 L4.5,-81 L9.5,-86 L8,-76 Q0,-74 -8,-76 Z",
    {
      fill: YEL.fill,
      light: YEL.light,
      stroke: YEL.line,
      sw: 1.4,
      gap: 1.8,
    }
  );
  dot(pen, 0, -80, 1.5, 1.5, "#e0503c");
  // big tilted alien eyes
  for (const s of [-1, 1])
    group(pen, s * 9.5, -60, s * 0.38, () => {
      dot(pen, 0, 0, 5.4, 7.4, INK);
      dot(pen, s * 1.4, -3, 2.1, 2.4, "#fff");
      dot(pen, -s * 1.5, 3, 1, 1, "#fff");
    });
  for (const s of [-1, 1]) dot(pen, s * 16, -49, 3.8, 2.4, BLUSH, 0.6);
  plain(pen, "M-4,-48 Q0,-44 4,-48", INK, 1.6);
};

// ---------------------------------------------------------------- 仕 / 士

/** 仕 / 士 — astronaut waving, face behind a shiny visor. */
const astronaut: Body = (pen, p) => {
  // air tank on the back (peeks out at the sides)
  blob(pen, rr(-20, -46, 20, -18, 4), {
    fill: STEEL.fill,
    light: STEEL.light,
    stroke: STEEL.line,
    sw: 1.5,
    gap: 2.6,
  });
  // legs with boots
  for (const s of [-1, 1]) {
    blob(pen, rr(s > 0 ? 2 : -12, -18, s > 0 ? 12 : -2, -4, 2), {
      fill: p.main,
      light: p.light,
      stroke: p.line,
      sw: 1.5,
      gap: 2.6,
    });
    blob(
      pen,
      `M${s * 1},-6 L${s * 13},-6 Q${s * 15},-1 ${s * 13},0 L${s * 1},0 Z`,
      {
        fill: p.dark,
        light: p.light,
        stroke: p.line,
        sw: 1.4,
        gap: 1.8,
      }
    );
  }
  // arms: the left one down, the right one waving
  blob(
    pen,
    taper(
      [
        [-15, -36],
        [-21, -29],
        [-23, -20],
      ],
      8.5,
      7
    ),
    {
      fill: p.main,
      light: p.light,
      stroke: p.line,
      sw: 1.5,
      gap: 2.6,
    }
  );
  blob(
    pen,
    taper(
      [
        [15, -36],
        [22, -42],
        [25, -50],
      ],
      8.5,
      7
    ),
    {
      fill: p.main,
      light: p.light,
      stroke: p.line,
      sw: 1.5,
      gap: 2.6,
    }
  );
  for (const [x, y] of [
    [-23.5, -18],
    [25.5, -52],
  ] as const)
    blob(pen, E(x, y, 4.6, 4.4), {
      light: WHITE,
      fill: STEEL.light,
      stroke: STEEL.line,
      sw: 1.3,
      gap: 2,
    });
  // suit
  const suit =
    "M-16,-40 C-19,-30 -18,-19 -15,-14 L15,-14 C18,-19 19,-30 16,-40 Q0,-44 -16,-40 Z";
  blob(pen, suit, { fill: p.main, light: p.light, stroke: p.line, sw: 1.9 });
  // chest panel with buttons + belt
  blob(pen, rr(-7, -33, 7, -22, 2), {
    light: WHITE,
    stroke: STEEL.line,
    sw: 1.2,
    rough: 0.5,
  });
  dot(pen, -3.2, -29.5, 1.6, 1.6, "#e0503c");
  dot(pen, 1, -29.5, 1.6, 1.6, YEL.fill);
  dot(pen, 4.2, -29.5, 1.2, 1.2, "#5fae8c");
  plain(pen, "M-4,-25 L4,-25", STEEL.line, 1.2);
  plain(pen, "M-16,-17 Q0,-15 16,-17", p.dark, 2);
  // neck ring
  blob(pen, "M-13,-42 Q0,-46 13,-42 L13,-38 Q0,-41 -13,-38 Z", {
    fill: STEEL.fill,
    light: STEEL.light,
    stroke: STEEL.line,
    sw: 1.3,
    gap: 1.8,
  });
  // helmet antenna
  line(
    pen,
    [
      [13, -72],
      [18, -82],
    ],
    { stroke: STEEL.line, sw: 1.8 }
  );
  dot(pen, 18.5, -83, 2.4, 2.4, "#e0503c", 1, true);
  // helmet shell + glass visor
  blob(pen, E(0, -59, 22, 20), {
    fill: p.main,
    light: p.light,
    stroke: p.line,
    sw: 2.1,
  });
  const visor = E(0, -58, 16.5, 13.5);
  blob(pen, visor, {
    light: GLASS.light,
    fill: GLASS.fill,
    stroke: GLASS.line,
    sw: 1.6,
    gap: 5,
    fw: 0.8,
  });
  face(pen, 0, -58, 0.72);
  // the visor's shine
  clipped(pen, visor, () => {
    plain(pen, "M-12,-62 Q-10,-69 -3,-70.5", "#ffffff", 2.6);
    plain(pen, "M8,-68 L10.5,-66.5", "#ffffff", 2);
    dot(pen, 11, -50, 2.2, 1.4, "#ffffff", 0.9);
  });
};

// ---------------------------------------------------------------- 相 / 象

/** One half of Saturn's ring band (back = upper half, front = lower half). */
function ringHalf(pen: Pen, front: boolean) {
  const [R1, r1, R2, r2] = [42, 11, 29.5, 6];
  const s = front ? 0 : 1;
  const d = `M${-R1},0 A${R1},${r1} 0 0 ${s} ${R1},0 L${R2},0 A${R2},${r2} 0 0 ${1 - s} ${-R2},0 Z`;
  blob(pen, d, {
    fill: RING.fill,
    light: RING.light,
    stroke: RING.line,
    sw: 1.6,
    gap: 2.4,
    angle: 60,
  });
  if (front) plain(pen, `M${-36},2.6 A36,8.4 0 0 0 36,2.6`, RING.line, 0.9);
}

/** 相 / 象 — Saturn with its ring, a smiley face and two little feet. */
const saturn: Body = (pen, p) => {
  const tilt = -0.2;
  group(pen, 0, -41, tilt, () => ringHalf(pen, false));
  // little feet
  for (const s of [-1, 1])
    blob(
      pen,
      `M${s * 5},-18 L${s * 6},-4 Q${s * 6},0 ${s * 11},0 Q${s * 16},0 ${s * 15},-4 L${s * 15},-18 Z`,
      {
        fill: p.dark,
        light: p.light,
        stroke: p.line,
        sw: 1.5,
        gap: 2.2,
      }
    );
  // the planet with soft bands
  const ball = E(0, -41, 27, 27);
  blob(pen, ball, { fill: p.main, light: p.light, stroke: p.line, sw: 2.1 });
  clipped(pen, ball, () => {
    blob(pen, "M-30,-62 Q0,-58 30,-64 L30,-58 Q0,-52 -30,-56 Z", {
      light: p.light,
      fill: p.dark,
      gap: 2.4,
    });
    blob(pen, "M-30,-24 Q0,-20 30,-28 L30,-14 L-30,-14 Z", {
      light: p.light,
      fill: p.dark,
      gap: 2.4,
    });
    plain(pen, "M-17,-60 Q-12,-65 -5,-66", "#ffffff", 2.4);
  });
  group(pen, 0, -41, tilt, () => ringHalf(pen, true));
  face(pen, 0, -47, 0.95);
  // a tiny star resting on the ring's tip
  blob(pen, sparkle(37.5, -41.5, 6), {
    fill: YEL.fill,
    light: YEL.light,
    stroke: YEL.line,
    sw: 1.1,
    gap: 1.6,
  });
};

// ---------------------------------------------------------------- 马

/** 马 — little rocket blasting off on a puffy flame. */
const rocket: Body = (pen, p) => {
  // flame (touches the ground)
  blob(
    pen,
    "M-11,-22 C-15,-12 -10,-5 -7,-2 L-3.5,-8 L0,1 L3.5,-8 L7,-2 C10,-5 15,-12 11,-22 Z",
    { fill: "#f08a3a", light: YEL.light, stroke: "#c0602a", sw: 1.5, gap: 2.2 }
  );
  blob(pen, "M-6,-22 C-8,-15 -4,-10 0,-7 C4,-10 8,-15 6,-22 Z", {
    light: "#fffbe6",
    fill: YEL.fill,
    gap: 3,
  });
  // side fins
  for (const s of [-1, 1])
    blob(
      pen,
      `M${s * 12},-46 C${s * 22},-40 ${s * 27},-30 ${s * 26},-17 L${s * 13},-25 Z`,
      {
        fill: p.dark,
        light: p.light,
        stroke: p.line,
        sw: 1.6,
        gap: 2.2,
      }
    );
  // nozzle
  blob(pen, "M-9,-27 L9,-27 L11,-20 L-11,-20 Z", {
    fill: STEEL.fill,
    light: STEEL.light,
    stroke: STEEL.line,
    sw: 1.4,
    gap: 1.8,
  });
  // body
  const body =
    "M-15,-25 C-18,-46 -14,-68 0,-89 C14,-68 18,-46 15,-25 Q0,-21 -15,-25 Z";
  blob(pen, body, { fill: p.main, light: p.light, stroke: p.line, sw: 2.1 });
  clipped(pen, body, () => {
    // nose cone
    blob(pen, "M-20,-71 Q0,-76 20,-71 L20,-95 L-20,-95 Z", {
      light: p.light,
      fill: p.dark,
      gap: 2.2,
    });
    plain(pen, "M-20,-71 Q0,-76 20,-71", p.line, 1.5);
    // shine
    plain(pen, "M-9,-60 Q-11,-50 -10,-40", "#ffffff", 2.2);
  });
  // porthole
  blob(pen, E(0, -62, 5.6, 5.6), {
    light: GLASS.light,
    fill: GLASS.fill,
    stroke: STEEL.line,
    sw: 1.9,
    gap: 3.6,
  });
  plain(pen, "M-2.8,-63 Q-2,-65.5 0.5,-66", "#ffffff", 1.3);
  // middle fin (front)
  blob(pen, "M-2.4,-36 L2.4,-36 L2.6,-21 L-2.6,-21 Z", {
    fill: p.dark,
    light: p.light,
    stroke: p.line,
    sw: 1.3,
    gap: 1.6,
  });
  face(pen, 0, -45, 0.78);
};

// ---------------------------------------------------------------- 车

/** 车 — flying saucer with a glass dome, rim lights and a tractor beam. */
const ufo: Body = (pen, p) => {
  // the beam down to the ground
  blob(pen, "M-13,-32 L-27,0 L27,0 L13,-32 Z", {
    light: BEAM.light,
    fill: BEAM.fill,
    stroke: BEAM.line,
    sw: 1.2,
    gap: 6,
    fw: 0.8,
    angle: 90,
  });
  for (const [x, y, r] of [
    [-8, -10, 3],
    [9, -18, 2.2],
    [2, -6, 1.8],
  ] as const)
    blob(pen, sparkle(x, y, r), {
      light: "#ffffff",
      stroke: BEAM.line,
      sw: 0.8,
    });
  // glass dome with antenna
  line(
    pen,
    [
      [0, -74],
      [0, -81],
    ],
    { stroke: STEEL.line, sw: 1.8 }
  );
  dot(pen, 0, -83, 2.6, 2.6, "#e0503c", 1, true);
  const dome = "M-19,-50 C-19,-67 -9,-75 0,-75 C9,-75 19,-67 19,-50 Z";
  blob(pen, dome, {
    light: GLASS.light,
    fill: GLASS.fill,
    stroke: GLASS.line,
    sw: 1.7,
    gap: 5,
    fw: 0.8,
  });
  plain(pen, "M-12,-56 Q-12,-66 -5,-70", "#ffffff", 2.4);
  // under-belly
  blob(pen, "M-28,-38 Q0,-24 28,-38 Q0,-30 -28,-38 Z", {
    fill: p.dark,
    light: p.light,
    stroke: p.line,
    sw: 1.5,
    gap: 2,
  });
  // the disc
  const disc =
    "M-42,-41 C-39,-51 -20,-56 0,-56 C20,-56 39,-51 42,-41 C39,-33 20,-30 0,-30 C-20,-30 -39,-33 -42,-41 Z";
  blob(pen, disc, { fill: p.main, light: p.light, stroke: p.line, sw: 2.1 });
  clipped(pen, disc, () => {
    plain(pen, "M-41,-38 Q0,-30 41,-38", p.dark, 1.6);
  });
  // rim lights
  for (const x of [-33, -23, 23, 33]) {
    dot(pen, x, -37.5 + Math.abs(x) * 0.02, 3.6, 3.6, YEL.light, 0.9);
    dot(pen, x, -37.5 + Math.abs(x) * 0.02, 2.2, 2.2, YEL.fill);
  }
  face(pen, 0, -45, 0.82);
};

// ---------------------------------------------------------------- 炮

/** The laser gun along +x (local coords), its muzzle at x ≈ 33. */
function laserGun(pen: Pen, p: Pal) {
  // steel end cap with a little knob
  blob(pen, E(-24, 0, 4, 4), {
    fill: STEEL.fill,
    light: STEEL.light,
    stroke: STEEL.line,
    sw: 1.3,
    gap: 1.8,
  });
  blob(pen, rr(-23, -11, -15, 11, 3), {
    fill: STEEL.fill,
    light: STEEL.light,
    stroke: STEEL.line,
    sw: 1.5,
    gap: 2,
  });
  // muzzle: steel tube + a wide flared emitter dish
  blob(pen, rr(12, -6.5, 26, 6.5, 2), {
    fill: STEEL.fill,
    light: STEEL.light,
    stroke: STEEL.line,
    sw: 1.5,
    gap: 2,
  });
  blob(pen, "M24,-5 L33,-13 Q36,0 33,13 L24,5 Z", {
    fill: p.dark,
    light: p.light,
    stroke: p.line,
    sw: 1.5,
    gap: 2,
  });
  // the body capsule
  const body =
    "M-18,0 C-18,-12 -10,-15 0,-15 C12,-15 17,-10 17,0 C17,10 12,15 0,15 C-10,15 -18,12 -18,0 Z";
  blob(pen, body, { fill: p.main, light: p.light, stroke: p.line, sw: 2.1 });
  clipped(pen, body, () => {
    for (const x of [7, 11.5])
      blob(pen, `M${x},-16 L${x + 2.6},-16 L${x + 2.6},16 L${x},16 Z`, {
        light: YEL.light,
        fill: YEL.fill,
        gap: 1.6,
      });
    plain(pen, "M-13,-8 Q-8,-12 -1,-12", "#ffffff", 2.2);
  });
}

/** 炮 — friendly laser cannon puffing out a sparkly star. */
const laser: Body = (pen, p) => group(pen, -3, 0, 0, () => laserAt0(pen, p));

const laserAt0 = (pen: Pen, p: Pal) => {
  const tilt = -0.36;
  // pedestal
  blob(pen, "M-23,0 C-23,-11 -14,-18 -4,-18 C6,-18 15,-11 15,0 Q-4,3 -23,0 Z", {
    fill: p.dark,
    light: p.light,
    stroke: p.line,
    sw: 1.8,
    gap: 2.4,
  });
  blob(pen, rr(-9, -30, 1, -15, 2), {
    fill: STEEL.fill,
    light: STEEL.light,
    stroke: STEEL.line,
    sw: 1.4,
    gap: 2,
  });
  // the star burst at the muzzle (touches it) + two sparkles
  const [mx, my] = [-4 + Math.cos(tilt) * 38, -40 + Math.sin(tilt) * 38];
  blob(pen, star(mx + 2, my - 1, 10.5, 0.5, 0.2), {
    fill: YEL.fill,
    light: YEL.light,
    stroke: YEL.line,
    sw: 1.5,
    gap: 1.8,
  });
  blob(pen, sparkle(mx + 1, my - 15, 5), {
    fill: YEL.fill,
    light: "#fffbe6",
    stroke: YEL.line,
    sw: 1.1,
    gap: 1.6,
  });
  blob(pen, sparkle(mx + 12, my + 7, 4), {
    fill: YEL.fill,
    light: "#fffbe6",
    stroke: YEL.line,
    sw: 1,
    gap: 1.6,
  });
  dot(pen, mx + 1, my - 1, 1.6, 1.6, "#ffffff", 0.9);
  group(pen, -4, -40, tilt, () => laserGun(pen, p));
  face(pen, -5, -39, 0.7);
};

// ---------------------------------------------------------------- 兵 / 卒

/** 兵 / 卒 — little robot with a screen face and an antenna. */
const robot: Body = (pen, p) => {
  // legs + feet
  for (const s of [-1, 1]) {
    blob(pen, rr(s > 0 ? 3 : -9, -16, s > 0 ? 9 : -3, -4, 1.5), {
      fill: STEEL.fill,
      light: STEEL.light,
      stroke: STEEL.line,
      sw: 1.3,
      gap: 2,
    });
    blob(
      pen,
      `M${s * 1},-5 L${s * 12},-5 Q${s * 14},0 ${s * 12},0 L${s * 1},0 Z`,
      {
        fill: p.dark,
        light: p.light,
        stroke: p.line,
        sw: 1.4,
        gap: 1.8,
      }
    );
  }
  // arms with round hands
  for (const s of [-1, 1]) {
    blob(pen, `M${s * 14},-30 Q${s * 21},-28 ${s * 22},-19`, {
      stroke: STEEL.line,
      sw: 3,
      rough: 0.6,
    });
    blob(pen, E(s * 22.5, -17, 4, 4), {
      fill: STEEL.fill,
      light: STEEL.light,
      stroke: STEEL.line,
      sw: 1.3,
      gap: 1.8,
    });
  }
  // body
  const body = rr(-15, -37, 15, -13, 5);
  blob(pen, body, { fill: p.main, light: p.light, stroke: p.line, sw: 1.9 });
  // chest: a heart light + two dials
  blob(pen, rr(-8, -32, 8, -19, 2.5), {
    light: p.light,
    stroke: p.line,
    sw: 1.1,
    rough: 0.5,
  });
  plain(pen, "M-4,-26 L-1,-28 L1.5,-23.5 L4,-27", p.dark, 1.3);
  dot(pen, -11, -18, 1.3, 1.3, YEL.fill);
  dot(pen, 11, -18, 1.3, 1.3, "#5fae8c");
  // neck
  blob(pen, rr(-5, -41, 5, -36, 1), {
    fill: STEEL.fill,
    light: STEEL.light,
    stroke: STEEL.line,
    sw: 1.2,
    gap: 1.6,
  });
  // antenna
  line(
    pen,
    [
      [0, -68],
      [0, -77],
    ],
    { stroke: STEEL.line, sw: 2 }
  );
  knob(pen, 0, -79.5, 3.6);
  // ear bolts
  for (const s of [-1, 1])
    blob(pen, rr(s > 0 ? 18 : -23, -60, s > 0 ? 23 : -18, -48, 2), {
      fill: STEEL.fill,
      light: STEEL.light,
      stroke: STEEL.line,
      sw: 1.3,
      gap: 1.8,
    });
  // head + screen face
  blob(pen, rr(-20, -69, 20, -40, 6), {
    fill: p.main,
    light: p.light,
    stroke: p.line,
    sw: 2.1,
  });
  blob(pen, rr(-15, -64, 15, -45, 5), {
    light: "#f4fbff",
    fill: GLASS.light,
    stroke: p.line,
    sw: 1.3,
    gap: 4,
    rough: 0.5,
  });
  face(pen, 0, -56, 0.78);
};

// ---------------------------------------------------------------- 后

/** 后 (chess queen) — moon queen: alien in a starry gown, crescent crown, star wand. */
const moonQueen: Body = (pen, p) => {
  // star wand held up on the right (behind the arm)
  line(
    pen,
    [
      [19, -24],
      [27, -60],
    ],
    { stroke: YEL.line, sw: 2.2 }
  );
  blob(pen, star(28, -66, 8.5, 0.5, 0.15), {
    fill: BEAM.fill,
    light: BEAM.light,
    stroke: BEAM.line,
    sw: 1.4,
    gap: 1.8,
  });
  // the gown: long and flared, starry
  const gown =
    "M-10,-40 C-15,-30 -23,-15 -29,-2 Q-15,2 0,0.5 Q15,2 29,-2 C23,-15 15,-30 10,-40 Z";
  blob(pen, gown, {
    fill: p.dark,
    light: p.main,
    stroke: p.line,
    sw: 2,
    gap: 2.8,
  });
  clipped(pen, gown, () => {
    blob(pen, "M-32,-8 Q0,-3 32,-8 L32,4 L-32,4 Z", {
      fill: p.line,
      light: p.dark,
      gap: 2,
    });
    plain(pen, "M-32,-8 Q0,-3 32,-8", YEL.fill, 2);
    for (const [x, y, r] of [
      [-12, -16, 2.6],
      [8, -24, 2.2],
      [14, -12, 2.6],
      [-3, -30, 1.8],
      [-17, -26, 1.6],
    ] as const)
      blob(pen, sparkle(x, y, r), { light: WHITE });
  });
  blob(pen, gown, { stroke: p.line, sw: 2 });
  // arms: one on the waist, one up to the wand
  for (const pts of [
    [
      [-10, -36],
      [-17, -30],
      [-14, -22],
    ],
    [
      [10, -36],
      [16, -32],
      [20, -26],
    ],
  ] as [number, number][][])
    blob(pen, taper(pts, 5.4, 4.6), {
      fill: p.main,
      light: p.light,
      stroke: p.line,
      sw: 1.4,
      gap: 2.4,
    });
  // gold ruff collar
  blob(
    pen,
    "M-16,-42 Q-14,-36 -9,-38 Q-5,-34 0,-37 Q5,-34 9,-38 Q14,-36 16,-42 Q0,-45 -16,-42 Z",
    { fill: YEL.fill, light: YEL.light, stroke: YEL.line, sw: 1.3, gap: 2.2 }
  );
  // antennae with star tips
  for (const s of [-1, 1]) {
    blob(pen, `M${s * 7},-66 Q${s * 9},-75 ${s * 16},-78`, {
      stroke: p.line,
      sw: 2.2,
      rough: 0.6,
    });
    blob(pen, star(s * 17, -79, 4.4, 0.5), {
      fill: YEL.fill,
      light: YEL.light,
      stroke: YEL.line,
      sw: 1.1,
      gap: 1.6,
    });
  }
  // head (a little smaller than the king's)
  const head =
    "M-21,-56 C-22,-68 -11,-73 0,-73 C11,-73 22,-68 21,-56 C20,-46 10,-39 0,-38.5 C-10,-39 -20,-46 -21,-56 Z";
  blob(pen, head, { fill: p.main, light: p.light, stroke: p.line, sw: 2 });
  // crescent-moon crown
  blob(
    pen,
    "M-11,-73 C-12,-84 -4,-90 4,-89 C-1,-86 -4,-81 -2.5,-76 C-1,-72 4,-71 9,-73.5 C5,-70 -6,-69 -11,-73 Z",
    { fill: YEL.fill, light: YEL.light, stroke: YEL.line, sw: 1.4, gap: 1.8 }
  );
  dot(pen, 5, -79, 1.6, 1.6, WHITE, 1, true);
  // big eyes with lashes
  for (const s of [-1, 1])
    group(pen, s * 8, -57, s * 0.32, () => {
      dot(pen, 0, 0, 4.6, 6.2, INK);
      dot(pen, s * 1.2, -2.6, 1.8, 2, "#fff");
      dot(pen, -s * 1.3, 2.6, 0.9, 0.9, "#fff");
      plain(
        pen,
        `M${s * 3.6},${-4.6} L${s * 6},${-6.4} M${s * 4.6},${-2.6} L${s * 7},${-3.6}`,
        INK,
        1
      );
    });
  for (const s of [-1, 1]) dot(pen, s * 14, -47.5, 3.4, 2.2, BLUSH, 0.6);
  plain(pen, "M-3.4,-46 Q0,-42.8 3.4,-46", INK, 1.5);
};

export default defineSet({
  id: "space",
  bodies: {
    K: alien,
    A: astronaut,
    B: saturn,
    N: rocket,
    R: ufo,
    C: laser,
    P: robot,
    Q: moonQueen,
  },
  sounds: {
    K: "beep",
    A: "bell",
    B: "bubble",
    N: "whistle",
    R: "beep",
    C: "spring",
    P: "beep",
    Q: "bell",
  },
  anchors: {
    K: {
      top: [0, -77],
      eyes: [0, -59],
      mouth: [0, -50],
      neck: [0, -36],
      head: 50,
    },
    A: {
      top: [0, -78],
      eyes: [0, -58],
      mouth: [0, -54],
      neck: [0, -40],
      head: 44,
    },
    B: {
      top: [0, -67],
      eyes: [0, -47],
      mouth: [0, -42],
      neck: [0, -30],
      head: 50,
    },
    N: {
      top: [0, -80],
      eyes: [0, -45],
      mouth: [0, -40],
      neck: [0, -32],
      head: 28,
    },
    R: {
      top: [0, -74],
      eyes: [0, -45],
      mouth: [0, -40],
      neck: [0, -32],
      head: 38,
    },
    C: {
      top: [-8, -54],
      eyes: [-8, -39],
      mouth: [-8, -34],
      neck: [-8, -24],
      head: 34,
    },
    P: {
      top: [0, -69],
      eyes: [0, -56],
      mouth: [0, -51],
      neck: [0, -38],
      head: 40,
    },
    Q: {
      top: [0, -73],
      eyes: [0, -57],
      mouth: [0, -46],
      neck: [0, -40],
      head: 42,
    },
  },
});
