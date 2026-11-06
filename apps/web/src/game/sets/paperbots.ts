/**
 * 纸盒机器人 / Paper Bots — home-made robots built from cardboard boxes,
 * paper tubes, bottle caps, straws, springs and paper clips, like a
 * kids' recycling craft (fits the site's "paper" look). Our own chibi
 * colored-pencil characters:
 * 帅/将 机器人大王 (a big box body, a gold paper crown whose points are
 * antennas) · 仕/士 护卫机器人 (a cardboard shield for an arm) · 相/象 博士机器人
 * (an old TV-box head, the face on the screen, paper-clip glasses, a pencil) ·
 * 马 弹簧机器马 (box horse on spring legs, cut-paper mane) · 车 履带小车 (a
 * box cart on bottle-cap tracks, a little straw flag) · 炮 弹簧发射器 (a box with
 * a big spring and a crumpled paper ball on top) · 兵/卒 小螺丝机器人 (a small
 * bot with a big screw on its head and a wind-up key) · 后 (chess queen)
 * 机器人女王 (a dome head with the kit tiara, a paper-cup skirt, a star wand).
 * The painted boxes (the biggest part of every robot) take the side colour
 * (朱红 / 靛蓝); heads and tubes are plain kraft cardboard, caps and tape are
 * small fixed-colour accessories.
 *
 * IP 安全 (docs/套装与贴纸开发.md §6): generic cardboard craft robots only — no
 * vehicle-to-robot transforming, no faction emblem or badge of any kind, no
 * red-and-blue flame truck / yellow sports car look, no V-shaped forehead
 * antenna or armoured mecha helmet; no franchise names anywhere.
 */
import {
  type BlobOpts,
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

/** Plain brown cardboard (heads, tubes, flaps). */
const KRAFT = { fill: "#c99a68", light: "#f6e4c2", line: "#74502c" };
const KRAFT_D = { fill: "#a87644", light: "#dcb586", line: "#6a4626" };
/** Bottle caps. */
const CAP_G = { fill: "#4fa36a", light: "#c9ecd2", line: "#2a6040" };
const CAP_W = { fill: "#aab4bf", light: "#ffffff", line: "#5a6470" };
/** Masking tape. */
const TAPE = { fill: "#d8c279", light: "#f6eabd", line: "#a8925a" };
/** The TV screen and glasses. */
const SCREEN = { fill: "#9cc9c4", light: "#eefaf6", line: "#3d6460" };

/** Same deep vermilion vs indigo as 西游取经. */
const palette = sidePalette({
  r: { main: "#de4a30", light: "#fbc2aa", dark: "#a8301c", line: "#80281a" },
  b: { main: "#3f56b8", light: "#c9d2f4", dark: "#25307e", line: "#1d2560" },
});

type Tone = { fill: string; light: string; line: string };

// ---------------------------------------------------------------- helpers

const side = (p: Pal, sw = 2): BlobOpts => ({
  fill: p.main,
  light: p.light,
  stroke: p.line,
  sw,
});
const deep = (p: Pal, sw = 1.5): BlobOpts => ({
  fill: p.dark,
  light: p.main,
  stroke: p.line,
  sw,
  gap: 2,
});
const tone = (c: Tone, sw = 1.6, gap = 3): BlobOpts => ({
  fill: c.fill,
  light: c.light,
  stroke: c.line,
  sw,
  gap,
});
const gold = (sw = 1.4, gap = 2.2) => tone(YEL, sw, gap);

/** The three faces (front, right side, top) of a box. */
interface BoxLook {
  front: BlobOpts;
  right: BlobOpts;
  top: BlobOpts;
}

const painted = (p: Pal, sw = 2): BoxLook => ({
  front: side(p, sw),
  right: deep(p, sw * 0.75),
  top: {
    fill: p.main,
    light: p.light,
    stroke: p.line,
    sw: sw * 0.75,
    gap: 5.5,
    fw: 0.7,
  },
});
const kraft = (sw = 1.9): BoxLook => ({
  front: { ...tone(KRAFT, sw, 6), fw: 0.7 },
  right: tone(KRAFT_D, sw * 0.75, 2.4),
  top: { ...tone(KRAFT, sw * 0.75, 6), fw: 0.6 },
});

/**
 * A box seen a little from the right and above: front rectangle
 * (x0, y0)–(x1, y1) plus the right side and the top, `d` units deep.
 */
function box(
  pen: Pen,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  d: number,
  look: BoxLook
) {
  blob(
    pen,
    `M${x1},${y0} L${x1 + d},${y0 - d} L${x1 + d},${y1 - d} L${x1},${y1} Z`,
    look.right
  );
  blob(
    pen,
    `M${x0},${y0} L${x0 + d},${y0 - d} L${x1 + d},${y0 - d} L${x1},${y0} Z`,
    look.top
  );
  blob(
    pen,
    `M${x0},${y0} L${x1},${y0} L${x1},${y1} L${x0},${y1} Z`,
    look.front
  );
}

/**
 * The corrugated edge of cardboard: a little wave just under (x0..x1, y).
 */
function flutes(pen: Pen, x0: number, x1: number, y: number, c = KRAFT.line) {
  let d = `M${x0},${y}`;
  for (let x = x0; x < x1 - 0.1; x += 3) d += ` q1.5,-2 3,0`;
  plain(pen, d, c, 0.9);
}

/** A strip of masking tape centred on (x, y), torn ends, rotated `rot`. */
function tape(pen: Pen, x: number, y: number, w: number, h: number, rot = 0) {
  const a = w / 2;
  const b = h / 2;
  group(pen, x, y, rot, () =>
    blob(
      pen,
      `M${-a},${-b} L${a},${-b} L${a - 1.2},${-b / 3} L${a + 0.6},${b / 3} L${a},${b} L${-a},${b} L${-a + 1},${b / 3} L${-a - 0.6},${-b / 3} Z`,
      {
        fill: TAPE.fill,
        light: TAPE.light,
        stroke: TAPE.line,
        sw: 0.8,
        gap: 4,
        fw: 0.6,
        op: 0.95,
      }
    )
  );
}

/** A bottle cap seen from the top (buttons, wheels, hands). */
function capTop(pen: Pen, x: number, y: number, r: number, c: Tone = YEL) {
  blob(pen, E(x, y, r, r), tone(c, 1.3, 2));
  plain(pen, E(x, y, r * 0.62, r * 0.62), c.line, 0.9);
}

/** A bottle cap seen from the side (feet, knobs): ridged, bottom at y. */
function capSide(
  pen: Pen,
  x: number,
  y: number,
  w: number,
  h: number,
  c: Tone = YEL
) {
  const a = w / 2;
  blob(
    pen,
    `M${x - a},${y} L${x - a + 0.6},${y - h} Q${x},${y - h - 1.2} ${x + a - 0.6},${y - h} L${x + a},${y} Q${x},${y + 1} ${x - a},${y} Z`,
    tone(c, 1.2, 2)
  );
  for (let i = 1; i < 5; i++) {
    const xi = x - a + (w * i) / 5;
    plain(pen, `M${xi},${y - h + 1} L${xi},${y - 0.8}`, c.line, 0.7);
  }
}

/** A paper-tube arm or leg (kraft, with a rim line at the end). */
function tube(pen: Pen, pts: [number, number][], w: number) {
  blob(pen, taper(pts, w, w), tone(KRAFT, 1.4, 2.6));
}

/** A coil spring between y0 (top) and y1 (bottom), centred on x. */
function spring(
  pen: Pen,
  x: number,
  y0: number,
  y1: number,
  rx: number,
  n: number
) {
  const step = (y1 - y0) / n;
  for (let i = 0; i <= n; i++)
    blob(pen, E(x, y0 + i * step, rx, Math.max(1.4, step * 0.55)), {
      stroke: STEEL.line,
      sw: 1.6,
      rough: 0.5,
    });
  for (let i = 0; i < n; i++)
    plain(
      pen,
      `M${x - rx * 0.6},${y0 + i * step + 1} Q${x},${y0 + i * step + step * 0.6} ${x + rx * 0.6},${y0 + i * step + 1}`,
      STEEL.fill,
      0.9
    );
}

/** A kraft box head with a cute face (centre of the face at fx, fy). */
function boxHead(
  pen: Pen,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  s = 0.82
) {
  box(pen, x0, y0, x1, y1, 4, kraft());
  flutes(pen, x0 + 2, x1 - 2, y0 + 2.2);
  face(pen, (x0 + x1) / 2, (y0 + y1) / 2 + 1, s);
}

// ---------------------------------------------------------------- 帅 / 将

/** 帅 / 将 — 机器人大王: big painted box, gold paper crown with antenna points. */
const king: Body = (pen, p) => {
  // tube legs on bottle-cap feet
  for (const x of [-10, 9]) {
    tube(
      pen,
      [
        [x, -16],
        [x, -4],
      ],
      8.5
    );
    capSide(pen, x, 0, 13, 5);
  }
  // arms: paper tubes with bottle-cap hands, both out like "ta-da"
  tube(
    pen,
    [
      [-20, -40],
      [-29, -34],
      [-32, -24],
    ],
    7
  );
  capTop(pen, -32, -21, 4.6, CAP_G);
  tube(
    pen,
    [
      [18, -40],
      [27, -40],
      [31, -48],
    ],
    7
  );
  capTop(pen, 31.5, -51, 4.6, CAP_G);
  // the big box body
  box(pen, -22, -46, 20, -13, 5, painted(p, 2.1));
  tape(pen, -1, -44, 34, 4.4, 0.03);
  clipped(pen, "M-22,-46 L20,-46 L20,-13 L-22,-13 Z", () =>
    flutes(pen, -21, 19, -16, p.dark)
  );
  // chest buttons: a big cap and two small ones
  capTop(pen, -8, -29, 5.6);
  capTop(pen, 6, -32.5, 3, CAP_W);
  capTop(pen, 6, -24.5, 3, CAP_G);
  // neck + head
  box(pen, -5, -49, 4, -46, 1.5, kraft(1.3));
  boxHead(pen, -17, -73, 15, -49, 0.86);
  // ear knobs
  for (const s of [-1, 1])
    blob(pen, E(s < 0 ? -18.5 : 19.5, -61, 2.4, 4.4), tone(CAP_W, 1.2, 2));
  // the crown: a gold paper band, three antenna points with little balls
  blob(
    pen,
    "M-15,-73 L-15.5,-80 L-10,-76.5 L-5,-83 L0,-77 L5,-83 L10,-76.5 L15.5,-80 L15,-73 Q0,-71.5 -15,-73 Z",
    gold(1.4, 2)
  );
  for (const [x, y] of [
    [-5, -83],
    [5, -83],
  ] as const) {
    line(
      pen,
      [
        [x, y],
        [x, y - 3],
      ],
      { stroke: YEL.line, sw: 1.3 }
    );
    dot(pen, x, y - 4.5, 2.3, 2.3, YEL.fill, 1, true);
  }
  dot(pen, 0, -76.5, 1.8, 1.8, "#d6343e");
};

// ---------------------------------------------------------------- 仕 / 士

/** 仕 / 士 — 护卫机器人: a round cardboard shield for its left arm. */
const guard: Body = (pen, p) => {
  for (const x of [-8, 8]) {
    tube(
      pen,
      [
        [x, -14],
        [x, -4],
      ],
      7.5
    );
    capSide(pen, x, 0, 11.5, 4.6, CAP_W);
  }
  // right arm with a fist up
  tube(
    pen,
    [
      [16, -36],
      [24, -33],
      [26, -24],
    ],
    6.5
  );
  capTop(pen, 26, -21, 4.2, CAP_W);
  box(pen, -16, -40, 14, -13, 4.5, painted(p, 2));
  tape(pen, -1, -27, 4.2, 26, 0);
  // head with a cut-paper crest
  box(pen, -4, -43, 4, -40, 1.5, kraft(1.3));
  for (let i = 0; i < 5; i++) {
    const x = -8 + i * 4;
    blob(
      pen,
      `M${x - 2},-67 L${x - 1.4},-78 Q${x},-80 ${x + 1.4},-78 L${x + 2},-67 Z`,
      deep(p, 1.1)
    );
  }
  boxHead(pen, -14, -67, 12, -43, 0.8);
  // the shield: a cardboard disc, cut corrugated rim, a cap in the middle
  const shield = E(-20, -31, 14, 15.5);
  blob(pen, shield, { ...deep(p, 1.8), gap: 2.4 });
  blob(pen, E(-20, -31, 10, 11.2), { ...side(p, 1.2), gap: 3.2 });
  clipped(pen, shield, () => flutes(pen, -33, -7, -18, p.light));
  capTop(pen, -20, -31, 4.6);
};

// ---------------------------------------------------------------- 相 / 象

/** 相 / 象 — 博士机器人: old TV-box head, face on the screen, glasses, pencil. */
const professor: Body = (pen, p) => {
  for (const x of [-8, 8]) {
    tube(
      pen,
      [
        [x, -14],
        [x, -4],
      ],
      7.5
    );
    capSide(pen, x, 0, 11.5, 4.6, CAP_G);
  }
  // the pencil, held up in the right hand
  group(pen, 27, -42, 0.18, () => {
    blob(pen, "M-2.6,-14 L2.6,-14 L2.6,16 L-2.6,16 Z", gold(1.2, 1.8));
    blob(pen, "M-2.6,16 L2.6,16 L0,23 Z", tone(KRAFT, 1.1, 2));
    dot(pen, 0, 21.8, 0.9, 1.4, INK);
    blob(pen, "M-2.6,-14 L2.6,-14 L2.6,-18 Q0,-20 -2.6,-18 Z", {
      fill: "#e88a9a",
      light: "#fbd5dc",
      stroke: "#9a4a58",
      sw: 1.1,
    });
  });
  tube(
    pen,
    [
      [15, -33],
      [22, -36],
      [25, -42],
    ],
    6.5
  );
  capTop(pen, 25.5, -43, 4, CAP_W);
  tube(
    pen,
    [
      [-16, -33],
      [-22, -28],
      [-22, -20],
    ],
    6.5
  );
  capTop(pen, -22, -18, 4, CAP_W);
  // a painted box body with a pocket full of pens
  box(pen, -16, -38, 14, -13, 4.5, painted(p, 2));
  blob(pen, "M3,-30 L11,-30 L11,-20 L3,-20 Z", {
    light: p.light,
    stroke: p.line,
    sw: 1.1,
  });
  line(
    pen,
    [
      [5.5, -30],
      [5.5, -34],
    ],
    { stroke: "#3a7fcf", sw: 1.4 }
  );
  line(
    pen,
    [
      [8.5, -30],
      [8.5, -33],
    ],
    { stroke: "#d6343e", sw: 1.4 }
  );
  tape(pen, -7, -25, 10, 3.6, -0.5);
  // the TV head: a kraft box, a screen window and two dial knobs
  box(pen, -4, -41, 4, -38, 1.5, kraft(1.3));
  box(pen, -19, -71, 16, -41, 4.5, painted(p, 2));
  flutes(pen, -17, 14, -68.5, p.dark);
  blob(
    pen,
    "M-15,-66 Q-1.5,-67.5 10,-66 Q11.5,-56 10,-46 Q-1.5,-44.5 -15,-46 Q-16.5,-56 -15,-66 Z",
    {
      ...tone(SCREEN, 1.4, 5),
      fw: 0.6,
    }
  );
  for (const y of [-63, -52]) capTop(pen, 13.4, y, 1.9, CAP_W);
  face(pen, -2.5, -55, 0.72);
  // round paper-clip glasses
  for (const dx of [-5.2, 5.2])
    plain(pen, E(-2.5 + dx, -55, 4.6, 4.4), STEEL.line, 1.3);
  plain(pen, "M-3.1,-56 Q-2.5,-57.5 -1.9,-56", STEEL.line, 1.2);
  dot(pen, -10, -63, 2.4, 1.4, WHITE, 0.8);
};

// ---------------------------------------------------------------- 马

/** 马 — 弹簧机器马: a box horse on four spring legs, cut-paper mane and tail. */
const horse: Body = (pen, p) =>
  group(pen, -3, 0, 0, () => {
    // curly paper-strip tail
    blob(
      pen,
      taper(
        [
          [-21, -38],
          [-29, -40],
          [-34, -34],
          [-31, -28],
          [-35, -22],
        ],
        5,
        3
      ),
      deep(p, 1.3)
    );
    // spring legs on bottle-cap hooves (back pair first)
    for (const x of [-15, -4, 4, 14]) {
      spring(pen, x, -24, -6, 3.2, 5);
      capSide(pen, x, 0, 9.5, 5, YEL);
    }
    box(pen, -21, -42, 17, -23, 4, painted(p, 2));
    tape(pen, -2, -32.5, 4, 18, 0);
    // a saddle: one big bottle cap
    capSide(pen, -6, -46, 13, 4, CAP_G);
    // neck tube up to the head
    tube(
      pen,
      [
        [12, -42],
        [16, -50],
        [19, -56],
      ],
      9
    );
    // cut-paper mane: a fringe of strips down the neck and the head
    for (let i = 0; i < 6; i++) {
      const x = 10 + i * 1.6;
      const y = -44 - i * 5;
      blob(
        pen,
        `M${x + 3},${y - 1} L${x - 7},${y - 3} L${x - 6},${y + 1} L${x + 3},${y + 3.5} Z`,
        deep(p, 1)
      );
    }
    // pointy kraft ears
    for (const x of [13, 19])
      blob(
        pen,
        `M${x - 3},-71 Q${x - 1.5},-78 ${x},-82 Q${x + 1.5},-78 ${x + 3},-71 Z`,
        tone(KRAFT, 1.2, 2)
      );
    // the head: a painted box with a long kraft snout
    box(pen, 6, -72, 28, -52, 3.5, painted(p, 1.9));
    box(pen, 26, -63, 39, -50, 2.5, kraft(1.6));
    dot(pen, 35.5, -58.5, 1.4, 1.8, KRAFT.line);
    face(pen, 16.5, -63, 0.7);
  });

// ---------------------------------------------------------------- 车

/** 车 — 履带小车: a painted box cart on bottle-cap tracks, a straw flag. */
const crawler: Body = (pen, p) => {
  // the straw flagpole and a paper flag (plain, no emblem)
  line(
    pen,
    [
      [-15, -42],
      [-15, -80],
    ],
    { stroke: "#e86f8a", sw: 2.2 }
  );
  blob(pen, "M-15,-80 L-1,-76 L-15,-71 Z", deep(p, 1.2));
  // tracks: a dark paper belt round five cap wheels
  const belt =
    "M-21,-18 L21,-18 Q29,-18 29,-9 Q29,0 21,0 L-21,0 Q-29,0 -29,-9 Q-29,-18 -21,-18 Z";
  blob(pen, belt, {
    fill: "#4a4550",
    light: "#8d8794",
    stroke: "#2a262e",
    sw: 1.6,
    gap: 2.2,
  });
  clipped(pen, belt, () => {
    for (let x = -28; x < 30; x += 4)
      plain(pen, `M${x},-18 L${x},-15.5 M${x},-2.5 L${x},0`, "#2a262e", 1);
  });
  for (const x of [-20, -10, 0, 10, 20])
    capTop(pen, x, -9, x % 20 ? 4 : 5, x % 20 ? CAP_W : YEL);
  // body box with headlights and tape
  box(pen, -24, -41, 20, -17, 5, painted(p, 2.1));
  tape(pen, -2, -38, 40, 4, -0.02);
  for (const x of [-16, 12]) capTop(pen, x, -27, 3.8, YEL);
  // the cabin head
  boxHead(pen, -12, -66, 12, -41, 0.8);
  capSide(pen, 2, -66, 8, 3.6, CAP_G);
};

// ---------------------------------------------------------------- 炮

/** 炮 — 弹簧发射器: a box with a big spring, a crumpled paper ball on top. */
const launcher: Body = (pen, p) => {
  // the paper ball up top in a bottle-cap cup on the spring
  spring(pen, 0, -55, -33, 8, 5);
  group(pen, 0, 7, 0, () => {
    blob(
      pen,
      "M-9,-82 C-12,-87 -6,-93 0,-91 C5,-95 12,-89 10,-84 C14,-80 11,-73 6,-74 C3,-70 -5,-70 -7,-74 C-12,-74 -12,-80 -9,-82 Z",
      { ...tone(CAP_W, 1.5, 4), light: WHITE }
    );
    plain(
      pen,
      "M-6,-85 L-1,-82 L3,-86 M-3,-77 L2,-79 L6,-76 M4,-90 L6,-86",
      CAP_W.line,
      0.9
    );
  });
  capSide(pen, 0, -58, 18, 6, YEL);
  // the box, wheels on the side
  box(pen, -21, -33, 17, 0, 5, painted(p, 2.1));
  tape(pen, -2, -30.5, 38, 4, 0.02);
  clipped(pen, "M-21,-33 L17,-33 L17,0 L-21,0 Z", () =>
    flutes(pen, -20, 16, -3, p.dark)
  );
  for (const x of [-24, 21]) capTop(pen, x, -7, 6, CAP_G);
  face(pen, -2, -17, 0.9, "joy");
};

// ---------------------------------------------------------------- 兵 / 卒

/** 兵 / 卒 — 小螺丝机器人: small bot, a big screw on its head, a wind-up key. */
const screwBot: Body = (pen, p) => {
  for (const x of [-7, 7]) {
    tube(
      pen,
      [
        [x, -12],
        [x, -4],
      ],
      7
    );
    capSide(pen, x, 0, 10.5, 4.4, YEL);
  }
  // wind-up key at its back (right)
  line(
    pen,
    [
      [13, -24],
      [22, -24],
    ],
    { stroke: STEEL.line, sw: 2 }
  );
  blob(
    pen,
    "M21,-24 C21,-33 30,-33 27.5,-24 C30,-15 21,-15 21,-24 Z",
    tone(STEEL, 1.3, 2)
  );
  // arms
  tube(
    pen,
    [
      [-13, -28],
      [-20, -24],
      [-20, -17],
    ],
    6
  );
  capTop(pen, -20, -15, 3.8, CAP_W);
  box(pen, -15, -35, 13, -11, 4, painted(p, 1.9));
  tape(pen, -1, -23, 24, 3.8, -0.04);
  // head + the big screw sticking out
  group(pen, 0, 2, 0, () => {
    blob(pen, "M-3,-55 L-3,-66 L3,-66 L3,-55 Z", tone(STEEL, 1.2, 1.8));
    for (let y = -65; y < -55; y += 2.4)
      plain(pen, `M-3.6,${y + 1.4} L3.6,${y}`, STEEL.line, 1);
    blob(
      pen,
      "M-8.5,-66 L-8,-71 L-1.6,-71 L-1.2,-68.6 L1.2,-68.6 L1.6,-71 L8,-71 L8.5,-66 Q0,-65 -8.5,-66 Z",
      tone(STEEL, 1.4, 2)
    );
  });
  boxHead(pen, -13, -55, 11, -35, 0.78);
};

// ---------------------------------------------------------------- 后

/** 后 (chess queen) — 机器人女王: dome head + tiara, paper-cup skirt, star wand. */
const queen: Body = (pen, p) => {
  // the wand: a striped straw with a gold paper star
  line(
    pen,
    [
      [25, -30],
      [25, -60],
    ],
    { stroke: "#e86f8a", sw: 2.2 }
  );
  blob(
    pen,
    "M25,-74 L27.5,-67.5 L34,-67 L29,-62.5 L30.8,-56 L25,-59.6 L19.2,-56 L21,-62.5 L16,-67 L22.5,-67.5 Z",
    gold(1.3, 1.8)
  );
  // arms
  tube(
    pen,
    [
      [-11, -33],
      [-19, -27],
      [-19, -19],
    ],
    6
  );
  capTop(pen, -19, -17, 3.8, CAP_W);
  tube(
    pen,
    [
      [11, -33],
      [18, -35],
      [22, -38],
    ],
    6
  );
  capTop(pen, 24.5, -38, 3.8, CAP_W);
  // the paper-cup skirt: pleats + a cap belt
  const cup = "M-12,-37 L12,-37 L23,-1.5 Q0,1.5 -23,-1.5 Z";
  blob(pen, cup, side(p, 2));
  clipped(pen, cup, () => {
    for (let i = -3; i <= 3; i++)
      plain(pen, `M${i * 3.6},-37 L${i * 6.8},0`, p.dark, 1.1);
    blob(pen, "M-26,-6 Q0,-3 26,-6 L26,2 L-26,2 Z", gold(0, 2));
  });
  blob(pen, "M-13,-40 L13,-40 L13.5,-35.5 L-13.5,-35.5 Z", deep(p, 1.2));
  capTop(pen, 0, -31, 3.6, YEL);
  // neck spring + the dome head
  spring(pen, 0, -45, -40, 4, 2);
  const dome =
    "M-17,-45 L-17,-56 C-17,-77 17,-77 17,-56 L17,-45 Q0,-43 -17,-45 Z";
  blob(pen, dome, { ...tone(KRAFT, 1.9, 6), fw: 0.7 });
  blob(
    pen,
    "M-17,-48.5 Q0,-46.5 17,-48.5 L17,-45 Q0,-43 -17,-45 Z",
    deep(p, 1.2)
  );
  plain(pen, "M-12,-66 Q-8,-71 -2,-72", WHITE, 1.6);
  // little cap earrings
  for (const s of [-1, 1]) capTop(pen, s * 18, -52, 2.6, YEL);
  tiara(pen, 0, -72, 7);
  face(pen, 0, -57, 0.84);
  for (const s of [-1, 1])
    plain(pen, `M${s * 8.4},-59 L${s * 10.8},-60`, INK, 1.1);
};

export default defineSet({
  id: "paperbots",
  bodies: {
    K: king,
    A: guard,
    B: professor,
    N: horse,
    R: crawler,
    C: launcher,
    P: screwBot,
    Q: queen,
  },
  palette,
  // beeps for the bots, boing for the springs, 叮咚 for the queen.
  sounds: {
    K: "beep",
    A: "beep",
    B: "beep",
    N: "spring",
    C: "spring",
    P: "beep",
    Q: "dingdong",
  },
  anchors: {
    K: {
      top: [-1, -81],
      eyes: [-1, -60],
      mouth: [-1, -55],
      neck: [0, -47],
      head: 34,
    },
    A: {
      top: [-1, -73],
      eyes: [-1, -54],
      mouth: [-1, -49],
      neck: [0, -41],
      head: 28,
    },
    B: {
      top: [-1, -73],
      eyes: [-2.5, -55],
      mouth: [-2.5, -50],
      neck: [0, -39],
      head: 36,
    },
    N: {
      top: [14, -73],
      eyes: [14.5, -63],
      mouth: [34, -53],
      neck: [13, -46],
      head: 22,
    },
    R: {
      top: [0, -68],
      eyes: [0, -52],
      mouth: [0, -47],
      neck: [0, -40],
      head: 26,
    },
    C: {
      top: [0, -86],
      eyes: [-2, -17],
      mouth: [-2, -12],
      neck: [-2, -6],
      head: 38,
    },
    P: {
      top: [-1, -58],
      eyes: [-1, -44],
      mouth: [-1, -39.5],
      neck: [0, -35],
      head: 26,
    },
    Q: {
      top: [0, -78],
      eyes: [0, -57],
      mouth: [0, -52],
      neck: [0, -44],
      head: 34,
    },
  },
});
