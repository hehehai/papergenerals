/**
 * 森林套装 — the colored-pencil cartoon characters from the design mockups
 * (docs/design/mockups/doodles.js): 帅/将 crowned owl · 仕/士 bee guard ·
 * 相/象 little elephant · 马 little horse · 车 little cart · 炮 little
 * cannon · 兵/卒 acorn soldier · 后 (chess queen) peacock queen. The
 * default set (loaded eagerly).
 */
import {
  type Body,
  blob,
  type Pal,
  type Pen,
  CREAM,
  clipped,
  dot,
  defineSet,
  E,
  face,
  group,
  INK,
  LEAF,
  line,
  plain,
  STEEL,
  tiara,
  BLUSH,
  WHITE,
  WOOD,
  YEL,
} from "./kit";

/** The acorn soldier's cup (壳斗): warm tan, the same on both sides. */
export const ACORN_CUP = { fill: "#bb8a52", light: "#f3dfba", line: "#6a4525" };

/** The criss-cross scales on the cup. */
const SCALE_LINE = "#80562e";

/** Acorn nut (the body, side colour): an egg, round on top, a soft point below. */
export const ACORN_NUT =
  "M0,-3 C-6,-3 -11,-7 -15,-12 C-20,-19 -22,-30 -20.5,-39 C-19,-46 -11,-49 0,-49 C11,-49 19,-46 20.5,-39 C22,-30 20,-19 15,-12 C11,-7 6,-3 0,-3 Z";

/** The cup: a wide, low bowl with a scalloped rim, 48 units across. */
export const ACORN_CAP = (() => {
  let d = "M-24.5,-44 C-26.5,-55 -15,-63.5 0,-63.5 C15,-63.5 26.5,-55 24.5,-44";
  for (let i = 0; i < 6; i++) {
    const x0 = 24.5 - i * (49 / 6);
    const x1 = x0 - 49 / 6;
    d += ` Q${(x0 + x1) / 2},${-37.5} ${x1},-44`;
  }
  return `${d} Z`;
})();

/**
 * The acorn's cup with its criss-cross scales and a little curly stalk on
 * top (shared with the emotes' acorn soldier).
 */
export function acornCup(pen: Pen) {
  blob(pen, "M-1,-62 C-1.5,-67 0.5,-71 5,-73.5", {
    stroke: ACORN_CUP.line,
    sw: 3.4,
  });
  blob(pen, ACORN_CAP, {
    fill: ACORN_CUP.fill,
    light: ACORN_CUP.light,
    stroke: ACORN_CUP.line,
    sw: 2,
    gap: 2.6,
  });
  // criss-cross scales (the cup's texture, the acorn's mark)
  clipped(pen, ACORN_CAP, () => {
    for (let k = -40; k <= 40; k += 7.5) {
      plain(pen, `M${k - 14},-38 L${k + 14},-66`, SCALE_LINE, 1.05);
      plain(pen, `M${k + 14},-38 L${k - 14},-66`, SCALE_LINE, 1.05);
    }
  });
}

/** The acorn nut (side colour), its shine and two little brown boots. */
export function acornNut(pen: Pen, p: Pal) {
  for (const s of [-1, 1])
    blob(pen, E(s * 8, -2.6, 5.6, 3.2), {
      fill: WOOD.fill,
      light: WOOD.light,
      stroke: WOOD.line,
      sw: 1.4,
      gap: 2,
    });
  blob(pen, ACORN_NUT, {
    fill: p.main,
    light: p.light,
    stroke: p.line,
    sw: 1.9,
  });
  dot(pen, -12.5, -33, 2.2, 4.6, WHITE, 0.75);
}

/** 兵 / 卒 — acorn soldier with a spear (round nut, scaly cup, curly stalk). */
const acorn: Body = (pen, p) => {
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
  acornNut(pen, p);
  // little arm holding the spear
  blob(pen, "M19,-22 Q23,-23 27,-26", { stroke: p.line, sw: 1.8 });
  dot(pen, 27.5, -25.5, 2.7, 2.7, CREAM.fill, 1, true);
  acornCup(pen);
  face(pen, 0, -27, 0.95);
};

/** 马 — little horse facing right. */
const horse: Body = (pen, p) => {
  // tail
  blob(pen, "M-22,-30 C-35,-34 -38,-21 -31,-12", {
    stroke: p.dark,
    sw: 3.4,
    rough: 0.6,
  });
  for (const x of [-17, -8, 7, 15])
    blob(
      pen,
      `M${x - 3.2},-21 L${x - 3.2},-1 L${x + 3.2},-1 L${x + 3.2},-21 Z`,
      {
        fill: p.main,
        light: p.light,
        stroke: p.line,
        sw: 1.5,
        gap: 2.4,
      }
    );
  if (pen.mode === "art")
    for (const x of [-17, -8, 7, 15]) {
      pen.ctx.fillStyle = p.dark;
      pen.ctx.beginPath();
      pen.ctx.roundRect(x - 3.7, -4.5, 7.4, 4.5, 1.5);
      pen.ctx.fill();
    }
  blob(pen, E(-2, -28, 23, 13), {
    fill: p.main,
    light: p.light,
    stroke: p.line,
    sw: 1.9,
  });
  // neck + head
  blob(
    pen,
    "M6,-34 C4,-48 6,-60 13,-68 C19,-76 33,-76 36.5,-67 C38.5,-60 33,-55.5 27,-56 C23,-50 22,-42 22,-34 Z",
    { fill: p.main, light: p.light, stroke: p.line, sw: 1.9 }
  );
  // ear
  blob(pen, "M14,-71 L17,-84 L23.5,-72 Z", {
    fill: p.main,
    light: p.light,
    stroke: p.line,
    sw: 1.5,
    gap: 2.2,
  });
  // mane
  blob(
    pen,
    "M13,-70 L5,-66 L9,-61 L2,-56 L6,-51 L1,-45 L6,-40 L10,-50 L10,-62 Z",
    {
      fill: p.dark,
      light: p.dark,
      stroke: p.line,
      sw: 1.3,
      gap: 2,
    }
  );
  // nostril + face (on the head)
  dot(pen, 33.5, -61.5, 1.4, 1.2, INK);
  face(pen, 24, -66, 0.78);
};

/** 车 — little cart with a flag. */
const cart: Body = (pen, p) => {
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
  face(pen, 0, -34, 1);
};

/** 炮 — little cannon with a puff of smoke. */
const cannon: Body = (pen, p) => {
  // cannonballs (tucked against the wheel so the cut-out stays one piece)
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
  // puff of smoke at the muzzle
  blob(
    pen,
    "M20,-50 q-3,-8 5,-9 q1,-8 9,-5 q8,-3 8,6 q6,4 0,9 q-5,5 -11,1 q-8,3 -11,-2 Z",
    { light: "#ffffff", stroke: "#8f8898", sw: 1.4, rough: 0.7 }
  );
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
    face(pen, -4, -1.5, 0.88);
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
};

/** 帅 / 将 — crowned owl. */
const owl: Body = (pen, p) => {
  blob(pen, "M-25,0 C-31,-30 -26,-64 0,-66 C26,-64 31,-30 25,0 Q0,5 -25,0 Z", {
    fill: p.main,
    light: p.light,
    stroke: p.line,
    sw: 2.1,
  });
  // ear tufts
  for (const s of [-1, 1])
    blob(pen, `M${s * 24},-58 L${s * 28},-75 L${s * 14},-64 Z`, {
      fill: p.dark,
      light: p.main,
      stroke: p.line,
      sw: 1.6,
      gap: 2,
    });
  // belly with little feather ticks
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
  // wings
  for (const s of [-1, 1])
    blob(pen, `M${s * 24},-36 Q${s * 34},-20 ${s * 22},-6`, {
      stroke: p.line,
      sw: 1.9,
    });
  // big owl eyes
  for (const x of [-10, 10]) {
    blob(pen, E(x, -46, 9.2, 9.2), {
      light: "#fffdf7",
      stroke: p.line,
      sw: 1.6,
      rough: 0.6,
    });
    dot(pen, x + 1, -45, 4.8, 4.8, INK);
    dot(pen, x + 2.5, -47.2, 1.7, 1.7, "#fff");
  }
  blob(pen, "M-4,-38 L4,-38 L0,-31 Z", {
    fill: YEL.fill,
    light: YEL.light,
    stroke: YEL.line,
    sw: 1.3,
    gap: 2,
  });
  for (const x of [-17.5, 17.5]) dot(pen, x, -35.5, 3.8, 2.4, BLUSH, 0.6);
  // crown
  blob(
    pen,
    "M-14,-63 L-15.5,-81 L-7,-72.5 L0,-86 L7,-72.5 L15.5,-81 L14,-63 Q0,-60 -14,-63 Z",
    { fill: YEL.fill, light: YEL.light, stroke: YEL.line, sw: 1.7, gap: 2.4 }
  );
  dot(pen, 0, -69, 2.8, 2.8, "#d6343e");
};

/** 仕 / 士 — bee guard with a spear. */
const bee: Body = (pen, p) => {
  // wings (pale blue pencil, so they read on the white cut-out border)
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
  // antennae
  for (const s of [-1, 1]) {
    blob(pen, `M${s * 5},-59 Q${s * 8},-71 ${s * 13},-73`, {
      stroke: p.line,
      sw: 1.7,
    });
    dot(pen, s * 13.5, -73.5, 2.7, 2.7, p.dark, 1, true);
  }
  // arm holding the spear
  blob(pen, "M18,-28 Q24,-30 24,-36", { stroke: p.line, sw: 1.8 });
  face(pen, 0, -44, 0.95);
};

/** 相 / 象 — little elephant with a sprout. */
const elephant: Body = (pen, p) => {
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
    {
      fill: p.main,
      light: p.light,
      stroke: p.line,
      sw: 2.1,
    }
  );
  // trunk
  blob(
    pen,
    "M-5,-36 C-8,-22 -5,-13 5,-11 C11,-10 13,-16 8,-17 C4,-18 3,-23 5,-36 Z",
    { fill: p.main, light: p.light, stroke: p.line, sw: 1.7, gap: 2.4 }
  );
  // tusks
  for (const s of [-1, 1])
    plain(pen, `M${s * 8},-30 Q${s * 11.5},-24 ${s * 9},-19.5`, "#b8a88e", 2.8);
  // sprout
  blob(pen, "M0,-55 C-2,-63 4,-67 6,-62.5 C10,-67 15,-60.5 8,-57", {
    fill: LEAF.fill,
    light: LEAF.light,
    stroke: LEAF.line,
    sw: 1.4,
    gap: 2,
  });
  face(pen, 0, -41, 0.95);
};

/** 后 (chess queen) — peacock queen: tail fanned out behind, tiara and crest. */
const peacock: Body = (pen, p) => {
  // the fanned tail: scalloped half-disc of side-coloured feathers
  const cx = 0;
  const cy = -30;
  const R = 44;
  const n = 9;
  const a0 = Math.PI + 0.32;
  const a1 = Math.PI * 2 - 0.32;
  const at = (a: number, r: number): [number, number] => [
    cx + Math.cos(a) * r,
    cy + Math.sin(a) * r * 1.02,
  ];
  const f = (v: number) => v.toFixed(2);
  let fan = `M0,-12 L${at(a0, R - 4)
    .map(f)
    .join(",")}`;
  for (let i = 0; i < n; i++) {
    const a = a0 + ((a1 - a0) * (i + 0.5)) / n;
    const b = a0 + ((a1 - a0) * (i + 1)) / n;
    const [qx, qy] = at(a, R + 7);
    const [ex, ey] = at(b, R - 4);
    fan += ` Q${f(qx)},${f(qy)} ${f(ex)},${f(ey)}`;
  }
  fan += " Z";
  blob(pen, fan, {
    fill: p.main,
    light: p.light,
    stroke: p.line,
    sw: 2,
    gap: 4.8,
    fw: 0.8,
  });
  clipped(pen, fan, () => {
    for (let i = 0; i <= n; i++) {
      const a = a0 + ((a1 - a0) * i) / n;
      const [x, y] = at(a, R - 4);
      plain(pen, `M0,-20 L${f(x)},${f(y)}`, p.main, 1.2);
    }
    for (let i = 0; i < n; i++) {
      const a = a0 + ((a1 - a0) * (i + 0.5)) / n;
      const [x, y] = at(a, R - 4);
      dot(pen, x, y, 4.6, 5.4, YEL.fill);
      dot(pen, x, y, 3.2, 3.9, LEAF.fill);
      dot(pen, x, y + 0.4, 1.9, 2.3, p.line);
    }
  });
  blob(pen, fan, { stroke: p.line, sw: 2 });
  // feet
  for (const s of [-1, 1])
    blob(
      pen,
      `M${s * 9},0 L${s * 6},-6 M${s * 6},-1 L${s * 6},-6 M${s * 3},0 L${s * 6},-6`,
      {
        stroke: YEL.line,
        sw: 1.6,
      }
    );
  // body
  const body =
    "M-15,-3 C-21,-19 -14,-37 -7,-47 L7,-47 C14,-37 21,-19 15,-3 Q0,1 -15,-3 Z";
  blob(pen, body, { fill: p.main, light: p.light, stroke: p.line, sw: 2.1 });
  // cream breast with feather ticks
  blob(pen, E(0, -21, 9.5, 14), {
    light: "#fdf2e0",
    stroke: p.line,
    sw: 1.2,
    rough: 0.7,
  });
  for (const [x, y] of [
    [-3.5, -26],
    [3.5, -24],
    [0, -17],
    [-4, -12],
    [4.5, -13],
  ] as const)
    plain(
      pen,
      `M${x - 2.2},${y - 1.2} L${x},${y + 1} L${x + 2.2},${y - 1.2}`,
      p.main,
      1.2
    );
  // folded wings
  for (const s of [-1, 1])
    blob(pen, `M${s * 10},-40 Q${s * 19},-26 ${s * 13},-9`, {
      stroke: p.line,
      sw: 1.8,
    });
  // pearl necklace
  for (let i = -3; i <= 3; i++)
    dot(pen, i * 2.4, -44.4 - Math.abs(i) * 0.6 + 1.6, 1.3, 1.3, WHITE);
  // crest behind the tiara: three gold-tipped feathers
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
  // head
  blob(pen, E(0, -57, 13.5, 12.5), {
    fill: p.main,
    light: p.light,
    stroke: p.line,
    sw: 1.9,
  });
  // white eye patches
  for (const s of [-1, 1]) blob(pen, E(s * 5.6, -58, 5, 4.2), { light: WHITE });
  for (const s of [-1, 1]) {
    dot(pen, s * 5.6, -58, 2.5, 3, INK);
    dot(pen, s * 5.6 + 0.9, -59.3, 0.95, 0.95, "#fff");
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
};

export default defineSet({
  id: "forest",
  bodies: {
    K: owl,
    A: bee,
    B: elephant,
    N: horse,
    R: cart,
    C: cannon,
    P: acorn,
    Q: peacock,
  },
  anchors: {
    K: {
      top: [0, -64],
      eyes: [0, -46],
      mouth: [0, -32],
      neck: [0, -27],
      head: 52,
    },
    A: {
      top: [0, -59],
      eyes: [0, -44],
      mouth: [0, -38],
      neck: [0, -27],
      head: 40,
    },
    B: {
      top: [0, -54],
      eyes: [0, -41],
      mouth: [0, -33],
      neck: [0, -14],
      head: 46,
    },
    N: {
      top: [21, -73],
      eyes: [24, -66],
      mouth: [29, -60],
      neck: [15, -46],
      head: 24,
    },
    R: {
      top: [-6, -55],
      eyes: [0, -34],
      mouth: [0, -29],
      neck: [0, -22],
      head: 54,
    },
    C: {
      top: [-8, -49],
      eyes: [-6, -36],
      mouth: [-5, -31],
      neck: [-6, -22],
      head: 34,
    },
    P: {
      top: [0, -62],
      eyes: [0, -27],
      mouth: [0, -22],
      neck: [0, -13],
      head: 44,
    },
    Q: {
      top: [0, -67],
      eyes: [0, -58],
      mouth: [0, -51],
      neck: [0, -44],
      head: 27,
    },
  },
});
