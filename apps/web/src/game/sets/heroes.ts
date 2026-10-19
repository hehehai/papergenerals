/**
 * 古风小将 — a chibi (Q 版, big head, small body) ancient Chinese army in the
 * forest set's colored-pencil look. Original generic characters, no
 * historical / novel / game likenesses:
 * 帅/将 大将军 (plumed helmet, cape, armour, little sword) · 仕/士 谋士
 * (feather fan, 纶巾 headscarf) · 相/象 文官 (乌纱帽 with its wide wings,
 * holding open bamboo slips) · 马 战马 (saddle, saddle cloth, tassels) ·
 * 车 wooden war chariot with a banner · 炮 投石机 (the original 砲 was a
 * stone thrower) · 兵/卒 小兵 (spear with a tassel, round shield, helmet) ·
 * 后 (chess queen) 巾帼女将 (翎子 feathers, pompoms, battle skirt).
 * Armour, robes, banners and trappings take the side colour (a deeper
 * 朱红 / 靛蓝 than the default palette), so red vs blue reads at a glance.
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
  WHITE,
  WOOD,
  YEL,
} from "./kit";

/** Warm skin, black hair, the official's black gauze hat, bamboo slips. */
const SKIN = { fill: "#efb48c", light: "#fde4cc", line: "#8a5a3c" };
const HAIR = { fill: "#3a2e2c", light: "#5e4c46", line: "#241c1a" };
const GAUZE = { fill: "#2f2a36", light: "#6a6276", line: "#1d1a22" };
const BAMBOO = { fill: "#b9a24e", light: "#f1e6b0", line: "#6f5e24" };
/** Cream horse coat and a grey stone. */
const COAT = { fill: "#dcc6a4", light: "#fff7ea", line: "#7a5a40" };
const STONE = { fill: "#8d8a90", light: "#d7d4da", line: "#4e4b52" };

/** Deeper vermilion vs indigo: the classic 红 / 黑 feeling, still red / blue. */
const palette = sidePalette({
  r: { main: "#de4a30", light: "#fbc2aa", dark: "#a8301c", line: "#80281a" },
  b: { main: "#3f56b8", light: "#c9d2f4", dark: "#25307e", line: "#1d2560" },
});

// ---------------------------------------------------------------- helpers

/** A chibi head: skin oval with a light pencil wash. */
function head(pen: Pen, x: number, y: number, rx: number, ry: number) {
  blob(pen, E(x, y, rx, ry), {
    fill: SKIN.fill,
    light: SKIN.light,
    stroke: SKIN.line,
    sw: 1.9,
    gap: 4.6,
    fw: 0.8,
  });
}

/** A round hand (skin). */
function hand(pen: Pen, x: number, y: number, r = 3.6) {
  blob(pen, E(x, y, r, r * 0.95), {
    fill: SKIN.fill,
    light: SKIN.light,
    stroke: SKIN.line,
    sw: 1.4,
    gap: 2.4,
    fw: 0.8,
  });
}

/** A sleeve / arm in the side colour along a centre line. */
function sleeve(
  pen: Pen,
  p: Pal,
  pts: [number, number][],
  w0: number,
  w1: number
) {
  blob(pen, taper(pts, w0, w1), {
    fill: p.main,
    light: p.light,
    stroke: p.line,
    sw: 1.6,
    gap: 2.8,
  });
}

/** Side-colour blob with the usual outline. */
const side = (p: Pal, sw = 2) => ({
  fill: p.main,
  light: p.light,
  stroke: p.line,
  sw,
});

/** Gold trim. */
const gold = (sw = 1.4, gap = 2.2) => ({
  fill: YEL.fill,
  light: YEL.light,
  stroke: YEL.line,
  sw,
  gap,
});

/** A little tassel (缨): a bushy tuft hanging from (x, y). */
function tassel(pen: Pen, p: Pal, x: number, y: number, s = 1) {
  const k = (v: number) => v * s;
  blob(
    pen,
    `M${x - k(1.6)},${y} C${x - k(5)},${y + k(3)} ${x - k(6)},${y + k(9)} ${x - k(4)},${y + k(12)} ` +
      `Q${x - k(2)},${y + k(10)} ${x},${y + k(13)} Q${x + k(2)},${y + k(10)} ${x + k(4)},${y + k(12)} ` +
      `C${x + k(6)},${y + k(9)} ${x + k(5)},${y + k(3)} ${x + k(1.6)},${y} Z`,
    { fill: p.dark, light: p.main, stroke: p.line, sw: 1.2, gap: 1.8 }
  );
}

// ---------------------------------------------------------------- 帅 / 将

/** 帅 / 将 — 大将军: plumed helmet, cape, armour, a little sword held up. */
const general: Body = (pen, p) => {
  // plume (红缨 / 蓝缨) on top of the helmet, leaning back a little
  group(pen, 0, -75.5, -0.14, () => {
    blob(
      pen,
      "M-2,0 C-10,-1.5 -12.5,-6.5 -8,-11 C-5,-8 -3,-9.5 -1,-12 C1,-9.5 3,-8.5 6,-10.5 C10.5,-6.5 8,-1.5 2,0 Z",
      { fill: p.dark, light: p.main, stroke: p.line, sw: 1.5, gap: 2 }
    );
  });
  // cape, flaring behind the body
  blob(
    pen,
    "M-12,-33 C-20,-26 -25,-13 -25.5,-3 Q-19.5,0 -14,-3 Q-7,0 0,-3 Q7,0 14,-3 Q19.5,0 25.5,-3 C25,-13 20,-26 12,-33 Z",
    { fill: p.dark, light: p.main, stroke: p.line, sw: 1.9, gap: 2.8 }
  );
  // boots
  for (const x of [-6, 6])
    blob(
      pen,
      `M${x - 4},-10 L${x - 4.2},-1 Q${x},1 ${x + 4.8},-1 L${x + 4},-10 Z`,
      {
        fill: HAIR.fill,
        light: HAIR.light,
        stroke: HAIR.line,
        sw: 1.4,
        gap: 2,
      }
    );
  // armour (torso + skirt)
  const torso =
    "M-12,-32 C-15,-24 -16,-14 -14,-7.5 Q0,-4.5 14,-7.5 C16,-14 15,-24 12,-32 Q0,-29 -12,-32 Z";
  blob(pen, torso, side(p, 2));
  clipped(pen, torso, () => {
    for (const y of [-27, -21.5])
      for (let x = -14; x <= 14; x += 4.6)
        plain(
          pen,
          `M${x - 2.3},${y} Q${x},${y + 2.8} ${x + 2.3},${y}`,
          p.dark,
          1.1
        );
    for (let x = -12; x <= 12; x += 4)
      plain(pen, `M${x},-11.5 L${x},-7`, p.dark, 1.1);
  });
  // belt + 护心镜 (round chest mirror)
  blob(pen, "M-15,-16 Q0,-12.5 15,-16 L15,-12 Q0,-8.5 -15,-12 Z", gold(1.3, 2));
  blob(pen, E(0, -23.5, 4.6, 4.6), gold(1.3, 1.8));
  dot(pen, -1.2, -25, 1.3, 1.3, WHITE, 0.9);
  // arms: one on the hip, one holding the sword up
  sleeve(
    pen,
    p,
    [
      [-12, -30],
      [-18, -23],
      [-15.5, -16],
    ],
    7,
    5.6
  );
  hand(pen, -14.5, -14.5, 3.3);
  group(pen, 22, -41, 0.3, () => {
    blob(pen, "M-1.8,-4 L-1.8,-25 L0,-29.5 L1.8,-25 L1.8,-4 Z", {
      fill: STEEL.fill,
      light: STEEL.light,
      stroke: STEEL.line,
      sw: 1.3,
      gap: 2,
    });
    blob(pen, "M-5.5,-5.5 L5.5,-5.5 L5,-2.5 L-5,-2.5 Z", gold(1.2, 1.6));
    blob(pen, "M-1.4,-2.5 L-1.4,4.5 L1.4,4.5 L1.4,-2.5 Z", {
      fill: WOOD.fill,
      light: WOOD.light,
      stroke: WOOD.line,
      sw: 1.1,
    });
  });
  sleeve(
    pen,
    p,
    [
      [12, -30],
      [18, -33],
      [21, -37],
    ],
    7,
    5.6
  );
  hand(pen, 22, -40, 3.5);
  // pauldrons
  for (const s of [-1, 1])
    blob(pen, E(s * 12.5, -30.5, 6.4, 4.4), {
      fill: p.dark,
      light: p.main,
      stroke: p.line,
      sw: 1.5,
      gap: 2.2,
    });
  // head
  head(pen, 0, -48, 20, 18);
  // helmet: ear flaps, dome, gold brim, front ornament, finial
  for (const s of [-1, 1])
    blob(
      pen,
      `M${s * 18.5},-53 C${s * 25},-49 ${s * 25.5},-40 ${s * 22.5},-34.5 L${s * 17.5},-36.5 C${s * 19.5},-41 ${s * 19.5},-47 ${s * 16.5},-52 Z`,
      { fill: p.main, light: p.light, stroke: p.line, sw: 1.5, gap: 2.4 }
    );
  blob(
    pen,
    "M-21,-53 C-22,-66 -12,-73 0,-73 C12,-73 22,-66 21,-53 Q0,-57 -21,-53 Z",
    side(p, 2)
  );
  plain(pen, "M-11,-56 Q-12,-66 -4,-71 M11,-56 Q12,-66 4,-71", p.dark, 1.2);
  blob(
    pen,
    "M-22,-55.5 Q0,-60.5 22,-55.5 L22,-51 Q0,-56 -22,-51 Z",
    gold(1.3, 2)
  );
  blob(
    pen,
    "M-4.2,-57.5 Q-3,-63 0,-67 Q3,-63 4.2,-57.5 Q0,-59 -4.2,-57.5 Z",
    gold(1.2, 1.8)
  );
  dot(pen, 0, -61.5, 1.5, 1.6, p.dark);
  blob(pen, "M-2.6,-72 L-1.6,-76.5 L1.6,-76.5 L2.6,-72 Z", gold(1.1, 1.6));
  // a brave little face
  face(pen, 0, -43.5, 0.9);
  plain(pen, "M-10.6,-49.6 L-4.4,-48.2 M10.6,-49.6 L4.4,-48.2", INK, 1.6);
};

// ---------------------------------------------------------------- 仕 / 士

/** Feather tips along the top of the 羽扇 (handle at the origin, pointing up). */
const FAN_TIPS: [number, number][] = Array.from({ length: 7 }, (_, i) => {
  const t = Math.PI * (1.08 + (0.84 * i) / 6);
  return [
    Math.round(Math.cos(t) * 14.5 * 10) / 10,
    Math.round((-27 + Math.sin(t) * 14) * 10) / 10,
  ];
});

/** The 羽扇 outline: narrow at the handle, a scalloped row of feathers on top. */
function featherFan() {
  let d = `M0,-8 C-7,-10 ${FAN_TIPS[0]![0] + 1},-18 ${FAN_TIPS[0]![0]},${FAN_TIPS[0]![1]}`;
  for (let i = 1; i < FAN_TIPS.length; i++) {
    const [x0, y0] = FAN_TIPS[i - 1]!;
    const [x1, y1] = FAN_TIPS[i]!;
    // bulge outward from the fan's centre
    const mx = (x0 + x1) / 2;
    const my = (y0 + y1) / 2;
    const l = Math.hypot(mx, my + 27) || 1;
    d += ` Q${mx + (mx / l) * 4.2},${my + ((my + 27) / l) * 4.2} ${x1},${y1}`;
  }
  const [xe] = FAN_TIPS[FAN_TIPS.length - 1]!;
  return `${d} C${xe - 1},-18 7,-10 0,-8 Z`;
}

/** 仕 / 士 — 谋士: wide-sleeved robe, 纶巾 headscarf, feather fan. */
const strategist: Body = (pen, p) =>
  group(pen, -3, 0, 0, () => {
    // headscarf ribbons fluttering behind
    for (const [dy, len] of [
      [0, 1],
      [5, 0.8],
    ] as const)
      blob(
        pen,
        taper(
          [
            [-12, -62 + dy],
            [-21, -58 + dy],
            [-27 * len, -50 + dy],
            [-31 * len, -42 + dy * 0.6],
          ],
          4.2,
          3.2
        ),
        { fill: p.dark, light: p.main, stroke: p.line, sw: 1.3, gap: 2 }
      );
    // long robe
    const robe =
      "M-11,-33 C-17,-24 -22,-11 -23.5,-1.5 Q0,2.5 23.5,-1.5 C22,-11 17,-24 11,-33 Q0,-30 -11,-33 Z";
    blob(pen, robe, side(p, 2));
    // hem band
    clipped(pen, robe, () =>
      blob(pen, "M-26,-6 Q0,-2 26,-6 L26,4 L-26,4 Z", {
        fill: p.dark,
        light: p.main,
        gap: 2,
      })
    );
    // 交领 (right-over-left collar) + sash
    blob(pen, "M-6,-32.5 L-2.6,-32.5 L1.6,-26 Z", {
      light: WHITE,
      stroke: p.line,
      sw: 1.1,
    });
    blob(pen, "M4.5,-33 L8.5,-31.5 L-5.5,-12.5 L-9,-14.5 Z", {
      light: WHITE,
      stroke: p.line,
      sw: 1.2,
    });
    blob(pen, "M-14.5,-18 Q0,-14.5 14.5,-18 L14.8,-14 Q0,-10.5 -14.8,-14 Z", {
      fill: p.dark,
      light: p.main,
      stroke: p.line,
      sw: 1.2,
      gap: 1.8,
    });
    blob(pen, "M3,-13 Q2,-7 4.5,-3 M5.5,-13 Q6.5,-8 9,-5", {
      stroke: p.dark,
      sw: 1.6,
    });
    // left wide sleeve hanging, hands tucked in
    blob(
      pen,
      "M-10,-31.5 C-20,-29 -26,-19 -25.5,-9 Q-19.5,-5.5 -14,-9.5 C-14,-17 -12.5,-22 -8,-26 Z",
      { fill: p.main, light: p.light, stroke: p.line, sw: 1.7, gap: 2.8 }
    );
    plain(pen, "M-24.5,-10.5 Q-19.5,-8 -14.8,-10.5", p.dark, 1.3);
    // feather fan (羽扇) in the right hand, held up beside the face
    group(pen, 24.5, -31, 0.18, () => {
      line(
        pen,
        [
          [0, 2],
          [0, -9],
        ],
        { stroke: WOOD.fill, sw: 2.2 }
      );
      blob(pen, featherFan(), {
        fill: "#d3ccbf",
        light: WHITE,
        stroke: "#7d766a",
        sw: 1.5,
        gap: 4.4,
        angle: 80,
        fw: 0.7,
      });
      for (const [x, y] of FAN_TIPS)
        plain(
          pen,
          `M0,-9 Q${x * 0.45},${(y - 9) * 0.5} ${x * 0.86},${y * 0.93}`,
          "#a39b8e",
          0.9
        );
      plain(pen, "M0,-9 L0,-40", "#8f877a", 1.3);
      blob(
        pen,
        "M-4.5,-10.5 Q0,-6 4.5,-10.5 L4,-6.5 Q0,-3.5 -4,-6.5 Z",
        gold(1.1, 1.6)
      );
    });
    sleeve(
      pen,
      p,
      [
        [10, -30.5],
        [17, -29],
        [22.5, -31],
      ],
      8.5,
      9.5
    );
    hand(pen, 24.5, -32.5, 3.4);
    // head, hair, 纶巾 headscarf with its knot
    head(pen, 0, -47.5, 19.5, 17.5);
    blob(
      pen,
      "M-19,-50 C-20,-62 -10,-66.5 0,-66.5 C10,-66.5 20,-62 19,-50 C15,-55 8,-57.5 1,-55.5 C-5,-57.5 -14,-55.5 -19,-50 Z",
      { fill: HAIR.fill, light: HAIR.light, stroke: HAIR.line, sw: 1.5, gap: 2 }
    );
    blob(
      pen,
      "M-17,-58.5 C-18,-70 -8,-76 2,-75 C12,-74 19,-68 17,-58.5 Q0,-63 -17,-58.5 Z",
      { fill: p.dark, light: p.main, stroke: p.line, sw: 1.8, gap: 2.4 }
    );
    plain(pen, "M-5,-61 Q-2,-68 4,-73 M6,-61 Q8,-67 11,-71", p.line, 1.1);
    blob(pen, E(-1, -75.5, 4.2, 3), {
      fill: p.dark,
      light: p.main,
      stroke: p.line,
      sw: 1.3,
    });
    face(pen, 0, -44, 0.88, "joy");
  });

// ---------------------------------------------------------------- 相 / 象

/** 相 / 象 — 文官: round-collared robe, 乌纱帽 with wide wings, bamboo slips. */
const official: Body = (pen, p) => {
  // robe
  const robe =
    "M-11.5,-33 C-17.5,-24 -22,-11 -23,-1.5 Q0,2.5 23,-1.5 C22,-11 17.5,-24 11.5,-33 Q0,-30 -11.5,-33 Z";
  blob(pen, robe, side(p, 2));
  clipped(pen, robe, () => {
    plain(pen, "M-6,-7 L-7,1 M6,-7 L7,1", p.dark, 1.2);
  });
  // round collar (圆领) with a white under-collar
  blob(pen, "M-7.5,-32.5 Q0,-25 7.5,-32.5 Q0,-28.5 -7.5,-32.5 Z", {
    light: WHITE,
    stroke: p.line,
    sw: 1.1,
  });
  // jade belt
  blob(
    pen,
    "M-16.5,-11.5 Q0,-6 16.5,-11.5 L16.5,-8 Q0,-2.5 -16.5,-8 Z",
    gold(1.2, 1.8)
  );
  for (const x of [-10, -3.5, 3.5, 10])
    dot(pen, x, -6.6 - (x * x) / 60, 1.3, 1.3, "#5fae8c");
  // sleeves coming round to the front
  sleeve(
    pen,
    p,
    [
      [-11, -31],
      [-19, -25],
      [-15, -19],
    ],
    8,
    8.5
  );
  sleeve(
    pen,
    p,
    [
      [11, -31],
      [19, -25],
      [15, -19],
    ],
    8,
    8.5
  );
  // open bamboo slips held in both hands
  group(pen, 0, -21, -0.06, () => {
    blob(pen, "M-16,-8 L11,-8 L11,7 L-16,7 Z", {
      fill: BAMBOO.fill,
      light: BAMBOO.light,
      stroke: BAMBOO.line,
      sw: 1.4,
      gap: 3.6,
      angle: 90,
      fw: 0.6,
    });
    for (let x = -12.5; x <= 8; x += 3.5)
      plain(pen, `M${x},-7.6 L${x},6.6`, BAMBOO.line, 0.9);
    plain(pen, "M-16,-5.8 L11,-5.8 M-16,4.8 L11,4.8", "#a0704a", 0.6);
    // a couple of written columns
    for (const x of [-14.2, -10.7, -3.7])
      plain(
        pen,
        `M${x},-4 L${x},-2.4 M${x},-1 L${x},0.8 M${x},2 L${x},3.4`,
        INK,
        0.9
      );
    // the rolled-up end
    blob(
      pen,
      "M11,-8.5 Q16.5,-8.5 16.5,-0.5 Q16.5,7.5 11,7.5 Q8.5,-0.5 11,-8.5 Z",
      {
        fill: BAMBOO.fill,
        light: BAMBOO.light,
        stroke: BAMBOO.line,
        sw: 1.3,
        gap: 2,
        angle: 0,
      }
    );
  });
  hand(pen, -16, -20.5, 3.4);
  hand(pen, 16.5, -22, 3.4);
  // head + hair at the temples
  head(pen, 0, -46, 19.5, 17.5);
  for (const s of [-1, 1])
    blob(
      pen,
      `M${s * 19},-50 C${s * 19.5},-56 ${s * 16},-60 ${s * 12},-60 L${s * 14},-53 C${s * 16},-51 ${s * 18},-48 ${s * 19},-46 Z`,
      {
        fill: HAIR.fill,
        light: HAIR.light,
        stroke: HAIR.line,
        sw: 1.2,
        gap: 1.8,
      }
    );
  // 乌纱帽: the two long wings, the back hump, the front cap
  for (const s of [-1, 1])
    blob(
      pen,
      `M${s * 10},-68 L${s * 36},-71.5 Q${s * 42},-71 ${s * 41.5},-67.5 Q${s * 41},-64 ${s * 36},-64.5 L${s * 10},-63 Z`,
      {
        fill: GAUZE.fill,
        light: GAUZE.light,
        stroke: GAUZE.line,
        sw: 1.4,
        gap: 2,
      }
    );
  blob(pen, "M-11,-66 C-12,-79 12,-79 11,-66 Z", {
    fill: GAUZE.fill,
    light: GAUZE.light,
    stroke: GAUZE.line,
    sw: 1.7,
    gap: 2.2,
  });
  blob(
    pen,
    "M-16.5,-58.5 C-17,-63 -16,-68 -13,-69 Q0,-71.5 13,-69 C16,-68 17,-63 16.5,-58.5 Q0,-62.5 -16.5,-58.5 Z",
    {
      fill: GAUZE.fill,
      light: GAUZE.light,
      stroke: GAUZE.line,
      sw: 1.8,
      gap: 2.2,
    }
  );
  blob(pen, E(0, -63.5, 2.6, 2.2), gold(1, 1.4));
  face(pen, 0, -43, 0.9);
};

// ---------------------------------------------------------------- 马

/** 马 — 战马 facing right: cream coat, saddle, side-colour trappings. */
const warhorse: Body = (pen, p) =>
  group(pen, -3, 0, 0, () => {
    // tail
    blob(
      pen,
      taper(
        [
          [-22, -34],
          [-31, -32],
          [-35, -24],
          [-34, -14],
        ],
        6.5,
        3
      ),
      {
        fill: p.dark,
        light: p.main,
        stroke: p.line,
        sw: 1.5,
        gap: 2,
      }
    );
    // legs + hooves
    for (const x of [-17, -8, 7, 16]) {
      blob(
        pen,
        `M${x - 3.4},-22 L${x - 3.2},-2 L${x + 3.2},-2 L${x + 3.4},-22 Z`,
        {
          fill: COAT.fill,
          light: COAT.light,
          stroke: COAT.line,
          sw: 1.4,
          gap: 2.6,
        }
      );
      blob(pen, `M${x - 3.8},-5 L${x + 3.8},-5 L${x + 3.9},0 L${x - 3.9},0 Z`, {
        fill: HAIR.fill,
        light: HAIR.light,
        stroke: HAIR.line,
        sw: 1.1,
        gap: 1.6,
      });
    }
    // body
    blob(pen, E(-1.5, -29, 23, 12.5), {
      fill: COAT.fill,
      light: COAT.light,
      stroke: COAT.line,
      sw: 1.9,
      gap: 3.6,
    });
    // neck
    blob(pen, "M7,-35 C5,-46 8,-55 14,-62 L28,-55 C24,-48 22,-42 22,-31 Z", {
      fill: COAT.fill,
      light: COAT.light,
      stroke: COAT.line,
      sw: 1.8,
      gap: 3.6,
    });
    // saddle cloth (障泥) with a gold hem, saddle on top
    blob(
      pen,
      "M-17,-38.5 Q-3,-42 11,-38.5 L13.5,-20 Q-2,-15 -18.5,-20 Z",
      side(p, 1.8)
    );
    blob(
      pen,
      "M-18.5,-22.5 Q-2,-17.5 13.3,-22.5 L13.5,-20 Q-2,-15 -18.5,-20 Z",
      gold(1, 1.6)
    );
    blob(
      pen,
      "M-14,-39 Q-14,-46 -9,-43.5 Q-2,-41 4,-43.5 Q9,-46 9.5,-39 Q-2,-41 -14,-39 Z",
      {
        fill: WOOD.fill,
        light: WOOD.light,
        stroke: WOOD.line,
        sw: 1.4,
        gap: 2,
      }
    );
    // mane
    blob(
      pen,
      "M16,-71 L9,-69 L11,-64 L4,-61 L7.5,-56 L2,-52 L6,-48 L2,-43 L8,-39 C8,-50 11,-59 18,-65 Z",
      { fill: p.dark, light: p.main, stroke: p.line, sw: 1.3, gap: 1.8 }
    );
    // chest strap with a tassel (缨)
    plain(pen, "M9,-38 Q17,-33 25,-36", WOOD.line, 1.6);
    tassel(pen, p, 20, -35, 0.85);
    // ear, head, muzzle
    blob(pen, "M14.5,-70 L16,-82 L22.5,-72 Z", {
      fill: COAT.fill,
      light: COAT.light,
      stroke: COAT.line,
      sw: 1.4,
      gap: 2,
    });
    // plume between the ears
    group(pen, 21, -73, 0.25, () =>
      blob(
        pen,
        "M-1.6,0 C-6,-2 -7,-8 -3.5,-12 C-2,-9.5 0,-10.5 1,-13 C4,-10 6,-5 1.6,0 Z",
        {
          fill: p.dark,
          light: p.main,
          stroke: p.line,
          sw: 1.3,
          gap: 1.8,
        }
      )
    );
    blob(pen, E(23, -61, 14.5, 12.5), {
      fill: COAT.fill,
      light: COAT.light,
      stroke: COAT.line,
      sw: 1.9,
      gap: 3.6,
    });
    blob(pen, E(34.5, -55.5, 9.5, 8), {
      fill: "#e8b9a4",
      light: "#fde6dc",
      stroke: COAT.line,
      sw: 1.7,
      gap: 3,
    });
    dot(pen, 38.5, -57, 1.4, 1.2, INK);
    // forelock
    blob(pen, "M15,-71 Q20,-75 25,-71 Q21,-69 19,-66 Q17,-69 15,-71 Z", {
      fill: p.dark,
      light: p.main,
      stroke: p.line,
      sw: 1.1,
      gap: 1.6,
    });
    // bridle
    plain(
      pen,
      "M29,-49 Q31,-58 28,-63 M27.5,-50 Q34,-48 41,-52",
      WOOD.line,
      1.4
    );
    dot(pen, 28.5, -55, 1.6, 1.6, YEL.fill);
    face(pen, 22, -61, 0.74);
  });

// ---------------------------------------------------------------- 车

/** 车 — wooden war chariot (side view) with a banner. */
const chariot: Body = (pen, p) =>
  group(pen, -4, 0, 0, () => {
    // banner pole + flag (serrated border)
    line(
      pen,
      [
        [-20, -50],
        [-20, -84.5],
      ],
      { stroke: WOOD.fill, sw: 2.4 }
    );
    dot(pen, -20, -85, 2, 2, YEL.fill, 1, true);
    const flag =
      "M-20,-82.5 Q-6,-85.5 8,-81.5 Q6,-74 9,-66.5 Q-6,-69.5 -20,-65.5 Z";
    blob(pen, flag, side(p, 1.6));
    blob(
      pen,
      "M8,-81.5 L11,-79.5 L8.5,-77 L11.5,-74.5 L8.8,-72 L12,-69.5 L9,-66.5 Q7,-74 8,-81.5 Z",
      { fill: p.dark, light: p.dark, stroke: p.line, sw: 1.1, gap: 1.6 }
    );
    blob(pen, E(-5.5, -74.5, 4.2, 4), gold(1.1, 1.6));
    // shaft (辕) curving forward and up
    blob(
      pen,
      taper(
        [
          [10, -26],
          [24, -26],
          [34, -30],
          [40, -38],
          [41, -45],
        ],
        4.4,
        3.2
      ),
      {
        fill: WOOD.fill,
        light: WOOD.light,
        stroke: WOOD.line,
        sw: 1.4,
        gap: 2.2,
      }
    );
    dot(pen, 41, -46, 2.4, 2.4, YEL.fill, 1, true);
    // box (舆) with its railing
    for (const x of [-22, -12, -2, 8])
      line(
        pen,
        [
          [x, -48],
          [x, -58],
        ],
        { stroke: WOOD.fill, sw: 2 }
      );
    blob(pen, "M-26,-60.5 L13,-60.5 L13,-56.5 L-26,-56.5 Z", {
      fill: WOOD.fill,
      light: WOOD.light,
      stroke: WOOD.line,
      sw: 1.3,
      gap: 2,
    });
    blob(pen, "M-27,-50 L14,-50 L12,-24 Q-7,-21 -25,-24 Z", side(p, 2));
    blob(pen, "M-28,-52 L15,-52 L14.5,-47 L-27.5,-47 Z", {
      fill: p.dark,
      light: p.main,
      stroke: p.line,
      sw: 1.5,
      gap: 2,
    });
    face(pen, -6.5, -41, 0.84);
    // big spoked wheel with a bronze hub cap
    const wx = -6;
    const wy = -15.5;
    blob(pen, E(wx, wy, 15.2, 15.2), {
      light: "#f3e2c4",
      stroke: WOOD.line,
      sw: 1.8,
    });
    for (let a = 0; a < 6; a++) {
      const t = (a * Math.PI) / 6 + 0.12;
      plain(
        pen,
        `M${wx + Math.cos(t) * 12.6},${wy + Math.sin(t) * 12.6} L${wx - Math.cos(t) * 12.6},${wy - Math.sin(t) * 12.6}`,
        WOOD.fill,
        1.5
      );
    }
    blob(pen, `${E(wx, wy, 15.2, 15.2)} ${E(wx, wy, 11.8, 11.8)}`, {
      fill: WOOD.fill,
      light: WOOD.light,
      stroke: WOOD.line,
      sw: 1.5,
      gap: 2,
    });
    blob(pen, E(wx, wy, 4.4, 4.4), gold(1.2, 1.6));
    dot(pen, wx, wy, 1.4, 1.4, YEL.line);
  });

// ---------------------------------------------------------------- 炮

/** 炮 — 投石机 (catapult): lacquered base with a face, arm, a big stone. */
const catapult: Body = (pen, p) => {
  // throwing arm (behind the frame post), spoon and stone
  blob(
    pen,
    taper(
      [
        [-20, -33],
        [-3, -51],
        [13, -68],
      ],
      5,
      4
    ),
    {
      fill: WOOD.fill,
      light: WOOD.light,
      stroke: WOOD.line,
      sw: 1.5,
      gap: 2.2,
    }
  );
  group(pen, 15, -70, -0.78, () =>
    blob(pen, "M-7,-2 Q-7,4 0,4 Q7,4 7,-2 Z", {
      fill: WOOD.fill,
      light: WOOD.light,
      stroke: WOOD.line,
      sw: 1.4,
      gap: 2,
    })
  );
  blob(
    pen,
    "M9,-78 C8,-85 14,-89 20,-87.5 C27,-86 29,-79 26,-74 C23,-70 15,-70 12,-72.5 C10,-74 9,-76 9,-78 Z",
    {
      fill: STONE.fill,
      light: STONE.light,
      stroke: STONE.line,
      sw: 1.6,
      gap: 2.6,
    }
  );
  plain(pen, "M14,-82 Q17,-84 19,-82 M20,-77 Q22,-78 23,-76", STONE.line, 1);
  // frame post with a padded crossbar the arm rests on
  blob(pen, "M-0.5,-34 L1,-56 L5,-56 L6.5,-34 Z", {
    fill: WOOD.fill,
    light: WOOD.light,
    stroke: WOOD.line,
    sw: 1.4,
    gap: 2,
  });
  blob(pen, E(3, -57, 6.5, 3.6), {
    fill: p.dark,
    light: p.main,
    stroke: p.line,
    sw: 1.3,
    gap: 1.8,
  });
  // winch rope from the arm to the base
  plain(pen, "M-15,-38 Q-18,-36 -21,-34", "#b39b74", 1.4);
  // wheels
  for (const x of [-15, 14]) {
    blob(pen, E(x, -8, 8, 8), {
      fill: WOOD.fill,
      light: WOOD.light,
      stroke: WOOD.line,
      sw: 1.6,
      gap: 2.4,
    });
    plain(pen, `M${x - 6},-8 L${x + 6},-8 M${x},-14 L${x},-2`, WOOD.line, 1.2);
    dot(pen, x, -8, 2.2, 2.2, YEL.fill);
  }
  // lacquered base box
  blob(pen, "M-27,-34 Q0,-37 27,-34 L25,-12 Q0,-8.5 -25,-12 Z", side(p, 2));
  blob(pen, "M-28.5,-36.5 Q0,-39.5 28.5,-36.5 L28,-32 Q0,-35 -28,-32 Z", {
    fill: p.dark,
    light: p.main,
    stroke: p.line,
    sw: 1.4,
    gap: 2,
  });
  // pivot peg
  blob(pen, E(-20, -34.5, 3.6, 3.6), gold(1.1, 1.6));
  face(pen, 0, -24, 0.86);
};

// ---------------------------------------------------------------- 兵 / 卒

/** 兵 / 卒 — 小兵: tasseled spear, round shield, little helmet. */
const soldier: Body = (pen, p) => {
  // spear
  line(
    pen,
    [
      [24, 1],
      [26.8, -72],
    ],
    { stroke: WOOD.fill, sw: 2.6 }
  );
  blob(pen, "M26.8,-71 L22.8,-76 L27.2,-85.5 L31.3,-75.5 Z", {
    fill: STEEL.fill,
    light: STEEL.light,
    stroke: STEEL.line,
    sw: 1.4,
    gap: 2.2,
  });
  tassel(pen, p, 26.8, -72.5, 0.95);
  // boots + tunic
  for (const x of [-5.5, 5.5])
    blob(
      pen,
      `M${x - 3.8},-9 L${x - 4},-1 Q${x},1 ${x + 4.5},-1 L${x + 3.8},-9 Z`,
      {
        fill: HAIR.fill,
        light: HAIR.light,
        stroke: HAIR.line,
        sw: 1.3,
        gap: 2,
      }
    );
  const tunic =
    "M-11,-31 C-13.5,-23 -14.5,-14 -13,-7 Q0,-4.5 13,-7 C14.5,-14 13.5,-23 11,-31 Q0,-28.5 -11,-31 Z";
  blob(pen, tunic, side(p, 1.9));
  blob(pen, "M-13.5,-15 Q0,-12 13.5,-15 L13.6,-11.5 Q0,-8.5 -13.6,-11.5 Z", {
    fill: WOOD.fill,
    light: WOOD.light,
    stroke: WOOD.line,
    sw: 1.1,
    gap: 1.8,
  });
  // arm holding the spear
  sleeve(
    pen,
    p,
    [
      [10, -28],
      [17, -27],
      [24, -30],
    ],
    6,
    5.4
  );
  hand(pen, 25.5, -30.5, 3.4);
  // round shield
  blob(pen, E(-15, -22, 14, 14.5), side(p, 1.9));
  blob(pen, E(-15, -22, 9.5, 10), { stroke: p.dark, sw: 1.5 });
  for (const [dx, dy] of [
    [0, -12],
    [0, 12],
    [-11.5, 0],
    [11.5, 0],
  ] as const)
    dot(pen, -15 + dx, -22 + dy, 1.3, 1.3, YEL.line);
  blob(pen, E(-15, -22, 4.2, 4.2), gold(1.2, 1.6));
  // head + helmet with a tiny tassel
  head(pen, 0, -46, 18.5, 17);
  for (const s of [-1, 1])
    blob(
      pen,
      `M${s * 18},-49 C${s * 18.5},-53 ${s * 17},-55 ${s * 14},-56 L${s * 13},-51 C${s * 15},-49.5 ${s * 16.5},-47 ${s * 17.5},-44 Z`,
      {
        fill: HAIR.fill,
        light: HAIR.light,
        stroke: HAIR.line,
        sw: 1.1,
        gap: 1.6,
      }
    );
  group(pen, 0, -68.5, 0.18, () => {
    blob(
      pen,
      "M-1.5,0 C-5,-1.5 -6,-6.5 -3,-9.5 C-1.5,-7.5 0,-8.5 1,-10.5 C3.5,-8 5.5,-3.5 1.5,0 Z",
      {
        fill: p.dark,
        light: p.main,
        stroke: p.line,
        sw: 1.2,
        gap: 1.6,
      }
    );
  });
  blob(
    pen,
    "M-19,-51 C-19.5,-63 -10,-69 0,-69 C10,-69 19.5,-63 19,-51 Q0,-55 -19,-51 Z",
    {
      fill: STEEL.fill,
      light: STEEL.light,
      stroke: STEEL.line,
      sw: 1.8,
      gap: 2.6,
    }
  );
  blob(
    pen,
    "M-20,-53 Q0,-57.5 20,-53 L20,-49.5 Q0,-54 -20,-49.5 Z",
    side(p, 1.3)
  );
  dot(pen, -6, -63, 2.2, 1.5, WHITE, 0.8);
  face(pen, 0, -42.5, 0.86);
};

// ---------------------------------------------------------------- 后

/** Pheasant-tail feathers (翎子): long, barred brown, curling outwards. */
const PLUME = { fill: "#b07a3a", light: "#f3d9a8", line: "#6a4418" };

/** 后 (chess queen) — 巾帼女将: two long 翎子 on her helmet, battle skirt. */
const heroine: Body = (pen, p) => {
  // 翎子: two long feathers arching up and out from the helmet
  for (const s of [-1, 1]) {
    const pts: [number, number][] = [
      [s * 5, -68],
      [s * 9, -79],
      [s * 17, -88],
      [s * 28, -92.5],
      [s * 38, -91],
      [s * 44, -85],
    ];
    blob(pen, taper(pts, 3.4, 1.1), {
      fill: PLUME.fill,
      light: PLUME.light,
      stroke: PLUME.line,
      sw: 1.1,
      gap: 1.6,
    });
  }
  // long battle skirt (战裙) with a cape behind
  blob(
    pen,
    "M-12,-30 C-19,-24 -24,-12 -25.5,-3 Q-19.5,0 -14,-3 Q-7,0 0,-3 Q7,0 14,-3 Q19.5,0 25.5,-3 C24,-12 19,-24 12,-30 Z",
    { fill: p.dark, light: p.main, stroke: p.line, sw: 1.9, gap: 2.8 }
  );
  const skirt =
    "M-13,-14 C-16,-9 -18,-5 -19,-1 Q0,2.5 19,-1 C18,-5 16,-9 13,-14 Q0,-11 -13,-14 Z";
  blob(pen, skirt, side(p, 1.8));
  clipped(pen, skirt, () => {
    for (let x = -15; x <= 15; x += 5)
      plain(pen, `M${x * 0.75},-12 L${x},0`, p.dark, 1.1);
    blob(pen, "M-22,-4 Q0,0 22,-4 L22,3 L-22,3 Z", gold(0, 2));
  });
  // armour bodice
  const torso =
    "M-11,-31 C-13,-25 -14,-18 -13,-13 Q0,-10 13,-13 C14,-18 13,-25 11,-31 Q0,-28 -11,-31 Z";
  blob(pen, torso, side(p, 1.9));
  clipped(pen, torso, () => {
    for (const y of [-26, -21])
      for (let x = -12; x <= 12; x += 4.4)
        plain(
          pen,
          `M${x - 2.2},${y} Q${x},${y + 2.6} ${x + 2.2},${y}`,
          p.dark,
          1
        );
  });
  blob(
    pen,
    "M-14,-16 Q0,-12.5 14,-16 L14,-12.5 Q0,-9 -14,-12.5 Z",
    gold(1.2, 2)
  );
  blob(pen, E(0, -23, 3.8, 3.8), gold(1.2, 1.8));
  // arms on the hips
  for (const s of [-1, 1]) {
    sleeve(
      pen,
      p,
      [
        [s * 11, -29],
        [s * 17, -22],
        [s * 14, -15],
      ],
      6.4,
      5.2
    );
    hand(pen, s * 13, -14, 3.1);
    blob(pen, E(s * 11.5, -29.5, 5.6, 4), {
      fill: p.dark,
      light: p.main,
      stroke: p.line,
      sw: 1.4,
      gap: 2.2,
    });
  }
  head(pen, 0, -47, 18.5, 17);
  // long side locks framing the face
  for (const s of [-1, 1])
    blob(
      pen,
      taper(
        [
          [s * 16.5, -54],
          [s * 19.5, -44],
          [s * 18.5, -35],
          [s * 20.5, -27],
        ],
        5.4,
        3
      ),
      { fill: HAIR.fill, light: HAIR.light, stroke: HAIR.line, sw: 1.2, gap: 2 }
    );
  // fringe
  blob(
    pen,
    "M-18,-47 C-18,-61 18,-61 18,-47 Q14,-53 8,-50 Q4,-55 0,-50.5 Q-4,-55 -8,-50 Q-14,-53 -18,-47 Z",
    { fill: HAIR.fill, light: HAIR.light, stroke: HAIR.line, sw: 1.3, gap: 2 }
  );
  // helmet: a little phoenix crown — side-colour cap, gold band, pompoms
  blob(
    pen,
    "M-16,-56 C-16,-66 -8,-71 0,-71 C8,-71 16,-66 16,-56 Q0,-60 -16,-56 Z",
    side(p, 1.8)
  );
  blob(
    pen,
    "M-17.5,-57.5 Q0,-62 17.5,-57.5 L17.5,-53.5 Q0,-58 -17.5,-53.5 Z",
    gold(1.2, 1.8)
  );
  for (const [x, y, r] of [
    [-11, -64, 3],
    [11, -64, 3],
    [0, -72.5, 3.6],
  ] as const)
    blob(pen, E(x, y, r, r), {
      fill: p.dark,
      light: p.main,
      stroke: p.line,
      sw: 1.2,
      gap: 1.6,
    });
  dot(pen, 0, -60, 1.6, 1.6, "#d6343e");
  // face: lashes, blush
  face(pen, 0, -42.5, 0.86);
  for (const s of [-1, 1])
    plain(pen, `M${s * 8.4},-44.4 L${s * 10.8},-45.4`, INK, 1.1);
};

export default defineSet({
  id: "heroes",
  bodies: {
    K: general,
    A: strategist,
    B: official,
    N: warhorse,
    R: chariot,
    C: catapult,
    P: soldier,
    Q: heroine,
  },
  palette,
  // 擂鼓 for the general, a 叮 of inspiration for the strategist, 鸣锣开道 for
  // the official; horse / chariot / catapult / soldier keep their own voices.
  sounds: { K: "wardrum", A: "bell", B: "gong", Q: "gong" },
  anchors: {
    K: {
      top: [0, -72],
      eyes: [0, -43.5],
      mouth: [0, -37],
      neck: [0, -31],
      head: 44,
    },
    A: {
      top: [-3, -73],
      eyes: [-3, -44],
      mouth: [-3, -38],
      neck: [-3, -31],
      head: 40,
    },
    B: {
      top: [0, -70],
      eyes: [0, -43],
      mouth: [0, -37],
      neck: [0, -30],
      head: 40,
    },
    N: {
      top: [20, -73],
      eyes: [19, -61],
      mouth: [31, -52],
      neck: [15, -42],
      head: 26,
    },
    R: {
      top: [-10, -60],
      eyes: [-10.5, -41],
      mouth: [-10.5, -36],
      neck: [-10.5, -31],
      head: 40,
    },
    C: {
      top: [0, -38],
      eyes: [0, -24],
      mouth: [0, -19],
      neck: [0, -14],
      head: 46,
    },
    P: {
      top: [0, -68],
      eyes: [0, -42.5],
      mouth: [0, -36.5],
      neck: [0, -29],
      head: 40,
    },
    Q: {
      top: [0, -70],
      eyes: [0, -42.5],
      mouth: [0, -37],
      neck: [0, -29],
      head: 38,
    },
  },
});
