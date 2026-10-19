/**
 * 海洋派对 — friends from the sea, in the forest set's colored-pencil look:
 * 帅/将 octopus captain · 仕/士 jellyfish · 相/象 sea turtle · 马 seahorse ·
 * 车 crab with big claws · 炮 puffed-up pufferfish · 兵/卒 clownfish ·
 * 后 (chess queen) mermaid queen with a trident.
 * Every animal's main body takes the side colour (orange / ballpoint blue),
 * so red vs blue reads at a glance on the board.
 */
import {
  BLUSH,
  type Body,
  blob,
  CREAM,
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
  taper,
  tiara,
  WHITE,
  YEL,
} from "./kit";

/** Sea-green skin (turtle), seaweed and the captain's navy cap. */
const SEA = { fill: "#5fae8c", light: "#cdeedd", line: "#2f6a52" };
const WEED = { fill: "#4f9a50", light: "#bfe3a8", line: "#2f6430" };
const NAVY = { fill: "#3a3f5c", light: "#8e94b8", line: "#22263a" };

/** Just eyes + blush + mouth, for faces that are not on one blob. */
function eyes(pen: Pen, x: number, y: number, s = 1) {
  for (const dx of [-6.5 * s, 6.5 * s]) {
    dot(pen, x + dx, y, 2.8 * s, 3.4 * s, INK);
    dot(pen, x + dx + 0.9 * s, y - 1.4 * s, 1.05 * s, 1.05 * s, "#fff");
  }
}

// ---------------------------------------------------------------- 帅 / 将

/** 帅 / 将 — octopus captain in a peaked cap. */
const octopus: Body = (pen, p) => {
  // four chunky tentacles, tips curling outward (outer pair first)
  const tentacle = (bx: number, dir: number, curl: number) => {
    const pts: [number, number][] = [
      [bx, -33],
      [bx + dir * 1, -21],
      [bx + dir * 3 * curl, -11],
      [bx + dir * 7 * curl, -4.5],
      [bx + dir * 12 * curl, -3.5],
      [bx + dir * 14.5 * curl, -8],
      [bx + dir * 12 * curl, -11.5],
    ];
    blob(pen, taper(pts, 11, 4), {
      fill: p.main,
      light: p.light,
      stroke: p.line,
      sw: 1.7,
      gap: 3,
      rough: 0.7,
    });
    // suckers along the underside
    for (const [k, y] of [
      [1.5, -16],
      [4, -9],
      [8.5, -6],
    ] as const)
      dot(pen, bx + dir * k * curl, y, 1.5, 1.2, p.light, 1);
  };
  tentacle(-15, -1, 1);
  tentacle(15, 1, 1);
  tentacle(-5, -1, 0.6);
  tentacle(5, 1, 0.6);
  // mantle (the big head)
  blob(
    pen,
    "M-25,-30 C-30,-52 -20,-70 0,-70 C20,-70 30,-52 25,-30 Q0,-23 -25,-30 Z",
    { fill: p.main, light: p.light, stroke: p.line, sw: 2.1 }
  );
  // spots on the mantle
  for (const [x, y, r] of [
    [-16, -52, 2.6],
    [-19, -42, 1.8],
    [17, -50, 2.2],
  ] as const)
    dot(pen, x, y, r, r * 0.85, p.dark, 0.55);
  face(pen, 0, -42, 1.05);
  // peaked captain's cap, tilted a little
  group(pen, 0, -64, -0.1, () => {
    blob(pen, "M-19,-4 C-27,-8 -26,-19 -10,-21 L10,-21 C26,-19 27,-8 19,-4 Z", {
      light: WHITE,
      fill: "#c9cfdc",
      stroke: NAVY.line,
      sw: 1.7,
      gap: 3.2,
    });
    blob(pen, "M-18,-6 L18,-6 L17,1 L-17,1 Z", {
      fill: NAVY.fill,
      light: NAVY.light,
      stroke: NAVY.line,
      sw: 1.5,
      gap: 2,
    });
    // visor
    blob(pen, "M-15,0 Q0,7 16,0 Q0,3.5 -15,0 Z", {
      fill: INK,
      light: NAVY.fill,
      stroke: NAVY.line,
      sw: 1.5,
      gap: 1.6,
    });
    // gold anchor badge
    blob(pen, E(0, -12, 4.4, 4.2), {
      fill: YEL.fill,
      light: YEL.light,
      stroke: YEL.line,
      sw: 1.2,
      gap: 1.8,
    });
    plain(pen, "M0,-14.6 L0,-9.4 M-2.2,-11.2 Q0,-8.6 2.2,-11.2", YEL.line, 1);
  });
};

// ---------------------------------------------------------------- 仕 / 士

/** 仕 / 士 — jellyfish with frilly arms and trailing tentacles. */
const jellyfish: Body = (pen, p) => {
  // trailing tentacles (thin, wavy) reach the ground
  for (const [x, k] of [
    [-18, 1],
    [-9, -1],
    [9, 1],
    [18, -1],
  ] as const) {
    const pts: [number, number][] = [];
    for (let i = 0; i <= 12; i++)
      pts.push([
        x + Math.sin(i * 0.9) * 2.6 * k + (x / 18) * i * 0.5,
        -46 + i * 3.8,
      ]);
    line(pen, pts, { stroke: p.line, sw: 1.9, rough: 0.5 });
  }
  // frilly oral arms in the middle
  for (const s of [-1, 1]) {
    const arm = taper(
      [
        [s * 4, -47],
        [s * 7, -38],
        [s * 3, -29],
        [s * 7, -19],
        [s * 4, -9],
      ],
      9,
      4
    );
    blob(pen, arm, {
      fill: p.main,
      light: p.light,
      stroke: p.line,
      sw: 1.5,
      gap: 3.4,
    });
    for (const y of [-40, -31, -22])
      plain(pen, `M${s * 2},${y} q${s * 3},2 ${s * 6},0`, p.line, 1.1);
  }
  // the bell
  const bell =
    "M-26,-46 C-28,-72 -14,-86 0,-86 C14,-86 28,-72 26,-46 Q20,-41 13,-46 Q6.5,-41 0,-46 Q-6.5,-41 -13,-46 Q-20,-41 -26,-46 Z";
  blob(pen, bell, { fill: p.main, light: p.light, stroke: p.line, sw: 2.1 });
  // inner glow + rim line
  clipped(pen, bell, () => {
    dot(pen, 0, -46, 24, 9, p.light, 0.75);
  });
  plain(pen, "M-17,-76 Q-12,-81 -6,-82", "#ffffff", 2.4);
  face(pen, 0, -62, 1);
};

// ---------------------------------------------------------------- 相 / 象

/** 相 / 象 — sea turtle with a domed shell, looking at you. */
const turtle: Body = (pen, p) =>
  // drawn around x = 8: shifted so shell + head stay centred on the canvas
  group(pen, -8, 0, 0, () => turtleAt0(pen, p));

const turtleAt0 = (pen: Pen, p: Pal) => {
  // back flipper + tail
  blob(pen, "M-30,-12 C-40,-12 -44,-4 -38,-1 C-32,1 -26,-4 -24,-8 Z", {
    fill: SEA.fill,
    light: SEA.light,
    stroke: SEA.line,
    sw: 1.6,
    gap: 2.4,
  });
  // head on a neck, raised to the right
  blob(
    pen,
    "M22,-22 C26,-34 30,-44 40,-46 C52,-48 58,-38 54,-30 C51,-24 42,-23 36,-22 C33,-18 30,-14 26,-12 Z",
    { fill: SEA.fill, light: SEA.light, stroke: SEA.line, sw: 1.8, gap: 2.6 }
  );
  // front flipper reaching forward
  blob(pen, "M14,-12 C24,-10 36,-6 40,0 C32,2 20,1 10,-4 Z", {
    fill: SEA.fill,
    light: SEA.light,
    stroke: SEA.line,
    sw: 1.6,
    gap: 2.4,
  });
  // shell rim
  blob(
    pen,
    "M-34,-14 Q-2,-6 32,-14 Q34,-8 30,-5 Q-2,2 -32,-5 Q-36,-9 -34,-14 Z",
    {
      fill: p.dark,
      light: p.light,
      stroke: p.line,
      sw: 1.7,
      gap: 2.4,
    }
  );
  // shell dome
  const shell =
    "M-32,-13 C-32,-42 -14,-58 2,-58 C20,-58 34,-42 30,-13 Q-1,-6 -32,-13 Z";
  blob(pen, shell, { fill: p.main, light: p.light, stroke: p.line, sw: 2.1 });
  // shell plates
  clipped(pen, shell, () => {
    plain(
      pen,
      "M-8,-48 L8,-48 L13,-36 L6,-25 L-10,-25 L-15,-36 Z",
      p.dark,
      1.6
    );
    plain(
      pen,
      "M-8,-48 L-14,-58 M8,-48 L14,-58 M13,-36 L32,-38 M-15,-36 L-34,-38 M6,-25 L10,-12 M-10,-25 L-14,-12",
      p.dark,
      1.4
    );
  });
  // face on the head
  dot(pen, 44, -40, 2.6, 3.2, INK);
  dot(pen, 44.9, -41.3, 1, 1, "#fff");
  dot(pen, 51, -39, 2.2, 2.8, INK);
  dot(pen, 51.7, -40.1, 0.8, 0.8, "#fff");
  dot(pen, 40, -34, 3, 2, BLUSH, 0.6);
  plain(pen, "M45,-33 Q48.5,-30 52,-33", INK, 1.4);
};

// ---------------------------------------------------------------- 马

/** 马 — seahorse with a curly tail and a little crown fin. */
const seahorse: Body = (pen, p) => {
  // dorsal fin on the back
  blob(pen, "M-14,-52 C-26,-54 -32,-42 -24,-32 C-19,-37 -16,-44 -12,-46 Z", {
    fill: YEL.fill,
    light: YEL.light,
    stroke: YEL.line,
    sw: 1.3,
    gap: 2,
  });
  for (const y of [-48, -43, -38])
    plain(pen, `M-15,${y + 2} L-25,${y}`, YEL.line, 0.9);
  // body + curly tail
  const body = taper(
    [
      [-1, -60],
      [-7, -50],
      [-6, -38],
      [1, -28],
      [3, -18],
      [-1, -9],
      [-8, -6],
      [-11, -11],
      [-7, -14],
    ],
    28,
    5.5
  );
  blob(pen, body, { fill: p.main, light: p.light, stroke: p.line, sw: 2 });
  // belly ridges
  clipped(pen, body, () => {
    for (const y of [-52, -46, -40, -34, -28, -22])
      plain(pen, `M-2,${y} Q6,${y + 1.5} 12,${y - 1}`, p.dark, 1.3);
  });
  // snout
  blob(pen, "M8,-71 L23,-68.5 Q28,-69 28.5,-64.5 Q28,-60 23,-60.5 L8,-59 Z", {
    fill: p.main,
    light: p.light,
    stroke: p.line,
    sw: 1.7,
    gap: 2.2,
  });
  // head
  blob(pen, E(1, -68, 14, 12), {
    fill: p.main,
    light: p.light,
    stroke: p.line,
    sw: 1.9,
  });
  // crown fin (coronet)
  blob(pen, "M-7,-77 L-6,-86 L-1,-80 L3,-88 L6,-79 L10,-83 L9,-75 Z", {
    fill: p.dark,
    light: p.main,
    stroke: p.line,
    sw: 1.4,
    gap: 2,
  });
  face(pen, 3, -69, 0.72);
};

// ---------------------------------------------------------------- 车

/** One big crab claw, pointing up from its wrist at (0, 0). */
function claw(pen: Pen, p: Pal) {
  // pincer: a round claw with a notch on top
  const r = 11.5;
  const a0 = (-122 * Math.PI) / 180;
  const a1 = (-62 * Math.PI) / 180;
  const cy = -14;
  const d = `M1,${cy - 3} L${(Math.cos(a0) * (r + 3)).toFixed(2)},${(cy + Math.sin(a0) * (r + 3)).toFixed(2)} A${r},${r} 0 1 0 ${(Math.cos(a1) * (r + 2)).toFixed(2)},${(cy + Math.sin(a1) * (r + 2)).toFixed(2)} Z`;
  blob(pen, d, { fill: p.main, light: p.light, stroke: p.line, sw: 1.9 });
  dot(pen, -4, cy + 3, 2.4, 1.8, p.light, 0.9);
}

/** 车 — crab walking sideways, big claws up. */
const crab: Body = (pen, p) => {
  // legs (3 a side) to the ground
  for (const s of [-1, 1])
    for (const [x0, y0, x1, y1, x2] of [
      [18, -22, 30, -24, 36],
      [20, -17, 32, -15, 34],
      [18, -13, 26, -8, 27],
    ] as const)
      blob(pen, `M${s * x0},${y0} L${s * x1},${y1} L${s * x2},0`, {
        stroke: p.line,
        sw: 3.2,
        rough: 0.6,
      });
  // arms up to the claws
  for (const s of [-1, 1])
    blob(pen, `M${s * 18},-32 Q${s * 27},-38 ${s * 29},-50`, {
      stroke: p.line,
      sw: 4,
      rough: 0.6,
    });
  for (const s of [-1, 1])
    group(pen, s * 29.5, -48, s * 0.22, () => {
      if (s < 0) pen.ctx.scale(-1, 1);
      claw(pen, p);
    });
  // eye stalks
  for (const s of [-1, 1]) {
    blob(pen, `M${s * 6},-40 L${s * 8},-52`, { stroke: p.line, sw: 2.2 });
    blob(pen, E(s * 8.5, -55, 5, 5.2), {
      light: WHITE,
      stroke: p.line,
      sw: 1.5,
      rough: 0.6,
    });
    dot(pen, s * 8.5 + s * 0.8, -54.4, 2.6, 2.9, INK);
    dot(pen, s * 8.5 + s * 0.8 + 0.8, -55.6, 0.9, 0.9, "#fff");
  }
  // shell
  blob(
    pen,
    "M-27,-26 C-28,-40 -14,-46 0,-46 C14,-46 28,-40 27,-26 C25,-15 14,-11 0,-11 C-14,-11 -25,-15 -27,-26 Z",
    {
      fill: p.main,
      light: p.light,
      stroke: p.line,
      sw: 2.1,
    }
  );
  // shell bumps + face
  for (const x of [-15, 0, 15])
    plain(pen, `M${x - 3},-41 Q${x},-44 ${x + 3},-41`, p.dark, 1.4);
  for (const dx of [-12, 12]) dot(pen, dx, -25, 4, 2.5, BLUSH, 0.6);
  plain(pen, "M-5,-25 Q0,-19 5,-25", INK, 1.7);
};

// ---------------------------------------------------------------- 炮

/** 炮 — pufferfish, all puffed up with spikes. */
const puffer: Body = (pen, p) => {
  const cx = 0;
  const cy = -34;
  const R = 27;
  // tail fin on the left
  blob(pen, `M-24,${cy} L-38,${cy - 10} Q-34,${cy} -38,${cy + 10} Z`, {
    fill: YEL.fill,
    light: YEL.light,
    stroke: YEL.line,
    sw: 1.5,
    gap: 2,
  });
  // spikes all around
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2 + 0.2;
    if (Math.cos(a) < -0.85) continue; // the tail is there
    const c = Math.cos(a);
    const s = Math.sin(a);
    const t = Math.PI / 2;
    const b = 3.2;
    blob(
      pen,
      `M${cx + c * (R - 2) + Math.cos(a + t) * b},${cy + s * (R - 2) + Math.sin(a + t) * b} L${cx + c * (R + 7)},${cy + s * (R + 7)} L${cx + c * (R - 2) - Math.cos(a + t) * b},${cy + s * (R - 2) - Math.sin(a + t) * b} Z`,
      { fill: p.dark, light: p.light, stroke: p.line, sw: 1.2, gap: 1.6 }
    );
  }
  const ball = E(cx, cy, R, R - 1);
  blob(pen, ball, { fill: p.main, light: p.light, stroke: p.line, sw: 2.1 });
  // pale belly
  clipped(pen, ball, () => {
    blob(pen, E(cx + 2, cy + 22, 26, 15), {
      light: CREAM.light,
      fill: CREAM.fill,
      gap: 3.6,
    });
    for (const [x, y] of [
      [-12, -48],
      [10, -52],
      [-4, -56],
      [16, -42],
    ] as const)
      dot(pen, x, y, 1.7, 1.7, p.dark, 0.7);
  });
  // face: big eyes, puffed cheeks, pursed "o" mouth
  eyes(pen, 0, cy - 6, 1.15);
  for (const dx of [-14, 14]) dot(pen, dx, cy + 1, 4.6, 3, BLUSH, 0.65);
  plain(
    pen,
    `M0,${cy + 1.5} m-2.4,0 a2.4,2.8 0 1,0 4.8,0 a2.4,2.8 0 1,0 -4.8,0`,
    INK,
    1.6
  );
  // two bubbles (touching the spikes, so the cut-out stays one piece)
  blob(pen, E(25, -66, 5, 5), {
    light: "#eef7ff",
    stroke: "#6f8fb0",
    sw: 1.3,
    rough: 0.6,
  });
  blob(pen, E(32, -74, 3.2, 3.2), {
    light: "#eef7ff",
    stroke: "#6f8fb0",
    sw: 1.2,
    rough: 0.6,
  });
  plain(pen, "M23,-68 Q24,-70 26,-70", "#ffffff", 1.2);
};

// ---------------------------------------------------------------- 兵 / 卒

/** 兵 / 卒 — clownfish swimming over a tuft of sea grass. */
const clownfish: Body = (pen, p) => {
  // sea grass it swims over (also its feet on the ground)
  for (const [x, h, k] of [
    [-8, 26, -1],
    [0, 32, 1],
    [8, 22, 1],
  ] as const)
    blob(
      pen,
      taper(
        [
          [x, 0],
          [x + k * 3, -h * 0.35],
          [x - k * 2, -h * 0.7],
          [x + k * 2, -h],
        ],
        5,
        2.4
      ),
      { fill: WEED.fill, light: WEED.light, stroke: WEED.line, sw: 1.3, gap: 2 }
    );
  group(pen, 0, -40, -0.12, () => {
    // tail fin
    blob(pen, "M-24,0 L-40,-13 Q-35,0 -40,13 Z", {
      fill: p.main,
      light: p.light,
      stroke: p.line,
      sw: 1.6,
      gap: 2.2,
    });
    plain(pen, "M-38,-11 Q-34,0 -38,11", INK, 1.6);
    // dorsal + belly fins
    blob(pen, "M-14,-16 C-8,-28 8,-28 12,-17 Z", {
      fill: p.main,
      light: p.light,
      stroke: p.line,
      sw: 1.6,
      gap: 2.2,
    });
    blob(pen, "M-6,15 C-4,23 4,23 6,15 Z", {
      fill: p.main,
      light: p.light,
      stroke: p.line,
      sw: 1.4,
      gap: 2,
    });
    const body =
      "M-26,0 C-24,-14 -8,-19 6,-18 C20,-17 30,-9 30,0 C30,9 20,17 6,18 C-8,19 -24,14 -26,0 Z";
    blob(pen, body, { fill: p.main, light: p.light, stroke: p.line, sw: 2 });
    // the white stripes with ink edges
    clipped(pen, body, () => {
      for (const [x, w] of [
        [12, 5],
        [-4, 6],
        [-19, 4],
      ] as const) {
        const d = `M${x - w},-22 Q${x - w - 3},0 ${x - w},22 L${x + w},22 Q${x + w - 3},0 ${x + w},-22 Z`;
        blob(pen, d, { light: WHITE });
        plain(pen, `M${x - w},-22 Q${x - w - 3},0 ${x - w},22`, INK, 1.6);
        plain(pen, `M${x + w},-22 Q${x + w - 3},0 ${x + w},22`, INK, 1.6);
      }
    });
    blob(pen, body, { stroke: p.line, sw: 2 });
    // one big side eye, blush, smile
    blob(pen, E(20, -4, 5.4, 5.6), {
      light: WHITE,
      stroke: INK,
      sw: 1.3,
      rough: 0.5,
    });
    dot(pen, 21, -3.6, 3, 3.4, INK);
    dot(pen, 22, -5, 1.1, 1.1, "#fff");
    dot(pen, 17, 5, 3.4, 2.2, BLUSH, 0.7);
    plain(pen, "M24,5 Q27,7.5 29.5,4.5", INK, 1.5);
  });
};

// ---------------------------------------------------------------- 后

const SKIN = { fill: "#efc09c", light: "#fdeadb", line: "#9a5e3c" };
const SHELL = { fill: "#f08c9c", light: "#fde0e4", line: "#a8485a" };

/** 后 (chess queen) — mermaid queen with a tiara and a gold trident. */
const mermaid: Body = (pen, p) => {
  // long hair behind (side colour, darker)
  blob(
    pen,
    "M-14,-60 C-16,-75 16,-75 14,-60 C19,-49 19,-37 16,-29 L9,-35 L-9,-35 L-16,-29 C-19,-37 -19,-49 -14,-60 Z",
    { fill: p.dark, light: p.main, stroke: p.line, sw: 1.8, gap: 2.4 }
  );
  // the trident, held up on the left
  line(
    pen,
    [
      [-25, -2],
      [-25, -64],
    ],
    { stroke: YEL.line, sw: 2.6 }
  );
  blob(pen, "M-32,-74 L-32,-66 Q-25,-61 -18,-66 L-18,-74", {
    stroke: YEL.line,
    sw: 2.4,
  });
  for (const x of [-32, -25, -18])
    blob(
      pen,
      `M${x - 2.6},${x === -25 ? -76 : -73} L${x},${x === -25 ? -83 : -79} L${x + 2.6},${x === -25 ? -76 : -73} Z`,
      {
        fill: YEL.fill,
        light: YEL.light,
        stroke: YEL.line,
        sw: 1.2,
        gap: 1.6,
      }
    );
  line(
    pen,
    [
      [-25, -66],
      [-25, -77],
    ],
    { stroke: YEL.line, sw: 2.4 }
  );
  // the tail: from the waist down, curling to a fin on the right
  const tail = taper(
    [
      [0, -33],
      [1, -22],
      [-2, -12],
      [4, -6],
      [16, -6],
      [26, -11],
      [31, -18],
    ],
    21,
    6
  );
  blob(pen, tail, { fill: p.main, light: p.light, stroke: p.line, sw: 2.1 });
  clipped(pen, tail, () => {
    for (const [x, y] of [
      [-6, -28],
      [2, -28],
      [-8, -20],
      [0, -20],
      [8, -20],
      [-4, -12],
      [4, -12],
      [12, -10],
      [20, -10],
    ] as const)
      plain(
        pen,
        `M${x - 3.5},${y - 1} Q${x},${y + 3} ${x + 3.5},${y - 1}`,
        p.dark,
        1.2
      );
  });
  // tail fin
  blob(
    pen,
    "M30,-17 C27,-27 32,-34 40,-35 C37,-29 36,-24 33,-19 C38,-23 45,-23 48,-19 C42,-16 36,-15 30,-17 Z",
    { fill: p.dark, light: p.main, stroke: p.line, sw: 1.7, gap: 2.2 }
  );
  plain(pen, "M33,-20 L38,-31 M34,-19 L44,-20", p.line, 1);
  // torso
  blob(pen, "M-9,-46 C-11,-41 -11,-36 -11,-31 L11,-31 C11,-36 11,-41 9,-46 Z", {
    fill: SKIN.fill,
    light: SKIN.light,
    stroke: SKIN.line,
    sw: 1.5,
    gap: 5.5,
  });
  // frilly fin belt where the tail starts
  blob(
    pen,
    "M-12,-34 Q-8,-28 -4,-32 Q0,-27 4,-32 Q8,-28 12,-34 Q0,-31 -12,-34 Z",
    { fill: p.dark, light: p.main, stroke: p.line, sw: 1.4, gap: 2 }
  );
  // shell top
  for (const sx of [-4.6, 4.6]) {
    blob(pen, E(sx, -40, 4.4, 3.6), {
      fill: SHELL.fill,
      light: SHELL.light,
      stroke: SHELL.line,
      sw: 1.1,
      gap: 1.8,
    });
  }
  // arms: one up to the trident, one resting on the tail
  blob(
    pen,
    taper(
      [
        [-8, -44],
        [-16, -42],
        [-23, -46],
      ],
      5,
      4.2
    ),
    {
      fill: SKIN.fill,
      light: SKIN.light,
      stroke: SKIN.line,
      sw: 1.3,
      gap: 5.5,
    }
  );
  dot(pen, -24.5, -46, 3, 3, SKIN.light, 1, true);
  blob(
    pen,
    taper(
      [
        [8, -44],
        [13, -37],
        [12, -30],
      ],
      5,
      4.2
    ),
    {
      fill: SKIN.fill,
      light: SKIN.light,
      stroke: SKIN.line,
      sw: 1.3,
      gap: 5.5,
    }
  );
  // head
  blob(pen, E(0, -57, 11.5, 12), {
    fill: SKIN.fill,
    light: SKIN.light,
    stroke: SKIN.line,
    sw: 1.7,
    gap: 6,
  });
  // fringe
  blob(
    pen,
    "M-12.5,-58 C-12,-71 12,-71 12.5,-58 Q8,-63 3,-61 Q0,-65 -3,-61 Q-8,-63 -12.5,-58 Z",
    { fill: p.dark, light: p.main, stroke: p.line, sw: 1.5, gap: 2.2 }
  );
  face(pen, 0, -54, 0.62);
  tiara(pen, 0, -67.5, 7);
};

export default defineSet({
  id: "ocean",
  bodies: {
    K: octopus,
    A: jellyfish,
    B: turtle,
    N: seahorse,
    R: crab,
    C: puffer,
    P: clownfish,
    Q: mermaid,
  },
  sounds: {
    K: "bubble",
    A: "bell",
    B: "drum",
    N: "whistle",
    R: "woodblock",
    C: "spring",
    P: "bubble",
    Q: "bell",
  },
  anchors: {
    K: {
      top: [0, -68],
      eyes: [0, -42],
      mouth: [0, -36],
      neck: [0, -29],
      head: 48,
    },
    A: {
      top: [0, -84],
      eyes: [0, -62],
      mouth: [0, -56],
      neck: [0, -46],
      head: 50,
    },
    B: {
      top: [-6, -56],
      eyes: [39, -40],
      mouth: [40, -33],
      neck: [22, -26],
      head: 22,
    },
    N: {
      top: [1, -80],
      eyes: [3, -69],
      mouth: [10, -64],
      neck: [-5, -54],
      head: 24,
    },
    R: {
      top: [0, -44],
      eyes: [0, -55],
      mouth: [0, -24],
      neck: [0, -14],
      head: 50,
    },
    C: {
      top: [0, -62],
      eyes: [0, -40],
      mouth: [0, -33],
      neck: [0, -20],
      head: 50,
    },
    P: {
      top: [2, -60],
      eyes: [18, -44],
      mouth: [24, -38],
      neck: [10, -30],
      head: 34,
    },
    Q: {
      top: [0, -69],
      eyes: [0, -54],
      mouth: [0, -50],
      neck: [0, -44],
      head: 24,
    },
  },
});
