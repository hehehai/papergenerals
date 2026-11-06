/**
 * 水墨神魔 — gods and mythical beasts of old Chinese tales (《山海经》 and
 * folk belief, public domain), drawn as our own chibi characters with an
 * ink-wash mood: dark ink outlines, grey washes, a little 朱砂 / 石青.
 * Only the mood (dark, ink, spirits) is borrowed; every design is original
 * (docs/套装与贴纸开发.md §6, IP 安全):
 * 帅/将 山神 (an old mountain spirit, three-peak hat, 灵芝 staff, cloud
 * beard) · 仕/士 门神小将 (folk door guardian, big brows, 锏) · 相/象 白泽 (the
 * wise beast: a side-colour coat, long white locks, big horns) · 马 麒麟 (scales, one horn,
 * flame mane) · 车 镇宅石狮 (stone lion in a silk drape, with an embroidered ball) · 炮 宝葫芦
 * (a gourd puffing an ink cloud) · 兵/卒 灯笼精 (a little lantern spirit) ·
 * 后 (chess queen) 九尾狐仙 (a white fox, nine tails fanned out, tiara).
 * Robes, armour, mane, scales, tails, the gourd and the lantern take the
 * side colour (朱砂 / 石青, outlined in near-black ink), so red vs blue
 * still reads at a glance.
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
  type Pal,
  type Pen,
  plain,
  sidePalette,
  taper,
  tiara,
  WHITE,
  YEL,
} from "./kit";

type Tone = { fill: string; light: string; line: string };
const SKIN: Tone = { fill: "#e9b38f", light: "#fbe5d2", line: "#5a3a2a" };
/** Ink wash (hats, smoke, stone shadows). */
const WASH: Tone = { fill: "#5d5864", light: "#d8d5dc", line: "#26222b" };
/** White fur / beards (a cool grey pencil on paper white). */
const SNOW: Tone = { fill: "#b9bcc6", light: "#ffffff", line: "#3a3a46" };
/** Stone. */
const STONE: Tone = { fill: "#9c9a9e", light: "#e6e3e6", line: "#3c3a40" };
/** 灵芝 (lingzhi mushroom) and old wood. */
const LINGZHI: Tone = { fill: "#b8743a", light: "#f2cf9c", line: "#4e2c14" };
const WOODY: Tone = { fill: "#6b5340", light: "#c9ab88", line: "#33241a" };
const GOLD = { fill: YEL.fill, light: YEL.light, stroke: "#5a4410" };

/** 朱砂 vs 石青, outlined in ink-dark lines. */
const palette = sidePalette({
  r: { main: "#cf4630", light: "#f8c6b4", dark: "#93271a", line: "#3d1d18" },
  b: { main: "#3d63aa", light: "#cbd8f0", dark: "#233f78", line: "#18213a" },
});

// ---------------------------------------------------------------- helpers

const side = (p: Pal, sw = 2.1) => ({
  fill: p.main,
  light: p.light,
  stroke: p.line,
  sw,
});
const deep = (p: Pal, sw = 1.6) => ({
  fill: p.dark,
  light: p.main,
  stroke: p.line,
  sw,
  gap: 2,
});
const tone = (c: Tone, sw = 1.7, gap = 3) => ({
  fill: c.fill,
  light: c.light,
  stroke: c.line,
  sw,
  gap,
});
const gold = (sw = 1.3, gap = 1.8) => ({ ...GOLD, sw, gap });

/** A soft ink-wash puddle under the feet (part of the paper). */
function inkPool(pen: Pen, w = 26) {
  blob(pen, E(0, -2, w, 3.4), {
    fill: WASH.light,
    light: "#ebe8ee",
    gap: 4,
    fw: 0.8,
  });
}

/** A 祥云 scroll line inside a shape. */
function scroll(pen: Pen, x: number, y: number, s: number, c: string, w = 1.5) {
  plain(
    pen,
    `M${x - 6 * s},${y + 4} C${x - 8 * s},${y - 3} ${x + 2 * s},${y - 6} ${x + 4 * s},${y - 1} C${x + 5 * s},${y + 3} ${x - 1 * s},${y + 4} ${x - 1 * s},${y}`,
    c,
    w
  );
}

/** Curly mane / fur: a ring of round bumps around (x, y). */
function curls(rx: number, ry: number, x: number, y: number, n: number) {
  let d = "";
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2;
    const px = x + Math.cos(a) * rx;
    const py = y + Math.sin(a) * ry;
    if (i === 0) d = `M${px.toFixed(2)},${py.toFixed(2)}`;
    else {
      const m = a - Math.PI / n;
      const k = 1.22;
      d += ` Q${(x + Math.cos(m) * rx * k).toFixed(2)},${(y + Math.sin(m) * ry * k).toFixed(2)} ${px.toFixed(2)},${py.toFixed(2)}`;
    }
  }
  return `${d} Z`;
}

// ---------------------------------------------------------------- 帅 / 将

/** 帅 / 将 — 山神: three-peak hat, cloud beard, 灵芝 staff. */
const mountainSage: Body = (pen, p) => {
  inkPool(pen, 28);
  // gnarled staff with a 灵芝 on top
  blob(
    pen,
    taper(
      [
        [-27, -1],
        [-28, -30],
        [-26, -55],
        [-28, -74],
      ],
      3.6,
      3
    ),
    tone(WOODY, 1.3, 2)
  );
  group(pen, -28, -78, -0.2, () => {
    blob(
      pen,
      "M-11,2 C-14,-5 -9,-12 0,-12 C9,-12 14,-5 11,2 C7,0 3,1 0,3 C-3,1 -7,0 -11,2 Z",
      tone(LINGZHI, 1.4, 2)
    );
    plain(pen, "M-7,-1 Q0,-9 7,-1 M-4,-2 Q0,-6 4,-2", LINGZHI.line, 1);
  });
  // long robe
  const robe =
    "M-12,-34 C-18,-24 -23,-11 -24,-1.5 Q0,2.5 24,-1.5 C23,-11 18,-24 12,-34 Q0,-31 -12,-34 Z";
  blob(pen, robe, side(p));
  clipped(pen, robe, () => {
    blob(pen, "M-26,-7 Q0,-3 26,-7 L26,4 L-26,4 Z", deep(p, 0));
    scroll(pen, -12, -13, 1, p.light);
    scroll(pen, 12, -11, -1, p.light);
  });
  // sleeves: one to the staff, one tucked
  blob(
    pen,
    taper(
      [
        [-11, -32],
        [-19, -33],
        [-25, -37],
      ],
      8,
      8
    ),
    { ...side(p, 1.7), gap: 2.8 }
  );
  blob(pen, E(-26.5, -38, 3.6, 3.4), tone(SKIN, 1.3, 2.4));
  blob(
    pen,
    "M10,-32 C19,-30 24,-21 23,-12 Q17.5,-9 12.5,-13 C13,-19 12,-24 8,-27 Z",
    { ...side(p, 1.7), gap: 2.8 }
  );
  // head, big cloud beard, drooping white brows
  blob(pen, E(0, -50, 18.5, 17), tone(SKIN, 1.9, 4.6));
  blob(
    pen,
    "M-15,-45 C-19,-38 -16,-29 -11,-27 C-10,-21 -4,-17 0,-19 C4,-17 10,-21 11,-27 C16,-29 19,-38 15,-45 Q8,-40 4,-43 Q0,-40 -4,-43 Q-8,-40 -15,-45 Z",
    tone(SNOW, 1.6, 3.6)
  );
  plain(pen, "M-5,-34 Q-3,-29 -5,-24 M4,-33 Q6,-28 4,-23", SNOW.line, 1);
  for (const s of [-1, 1])
    blob(
      pen,
      `M${s * 3.5},-56 Q${s * 10},-58.5 ${s * 15},-55 Q${s * 18},-51 ${s * 16},-48 Q${s * 13},-53 ${s * 4},-53.5 Z`,
      tone(SNOW, 1.1, 2)
    );
  // three-peak mountain hat (ink wash, snowy tips)
  blob(
    pen,
    "M-17,-60 L-13,-73 L-8,-66 L0,-82 L8,-66 L13,-73 L17,-60 Q0,-64 -17,-60 Z",
    tone(WASH, 1.8, 2.2)
  );
  blob(pen, "M-3.2,-75.5 L0,-82 L3.2,-75.5 Q0,-77 -3.2,-75.5 Z", {
    light: WHITE,
    stroke: WASH.line,
    sw: 1,
  });
  blob(
    pen,
    "M-18.5,-61.5 Q0,-66 18.5,-61.5 L18.5,-57.5 Q0,-62 -18.5,-57.5 Z",
    deep(p, 1.3)
  );
  dot(pen, 0, -63.5, 2, 2, YEL.fill);
  face(pen, 0, -46.5, 0.84, "joy");
};

// ---------------------------------------------------------------- 仕 / 士

/** 仕 / 士 — 门神小将: puffed armour, big brows, a 锏 held up. */
const doorGuard: Body = (pen, p) => {
  inkPool(pen, 22);
  // the 锏 (a square iron bar with a guard and a grip)
  group(pen, 22, -40, 0.18, () => {
    blob(
      pen,
      "M-2.2,-4 L-2.2,-38 L0,-41 L2.2,-38 L2.2,-4 Z",
      tone(WASH, 1.3, 2)
    );
    for (const y of [-12, -20, -28])
      plain(pen, `M-2.2,${y} L2.2,${y}`, WASH.line, 1.1);
    blob(pen, "M-5,-5.5 L5,-5.5 L4.4,-2.5 L-4.4,-2.5 Z", gold(1.1, 1.6));
    blob(pen, "M-1.5,-2.5 L-1.5,6 L1.5,6 L1.5,-2.5 Z", tone(WOODY, 1));
  });
  for (const x of [-6, 6])
    blob(
      pen,
      `M${x - 4},-10 L${x - 4.2},-1 Q${x},1 ${x + 4.8},-1 L${x + 4},-10 Z`,
      tone(WASH, 1.3, 2)
    );
  // round armoured body
  const body =
    "M-14,-33 C-20,-25 -20,-12 -15,-7 Q0,-3.5 15,-7 C20,-12 20,-25 14,-33 Q0,-30 -14,-33 Z";
  blob(pen, body, side(p));
  clipped(pen, body, () => {
    for (const y of [-27, -21.5, -16])
      for (let x = -18; x <= 18; x += 5)
        plain(
          pen,
          `M${x - 2.5},${y} Q${x},${y + 3} ${x + 2.5},${y}`,
          p.dark,
          1.1
        );
  });
  blob(pen, "M-17,-13 Q0,-9.5 17,-13 L17,-9 Q0,-5.5 -17,-9 Z", gold(1.2, 1.8));
  blob(pen, E(0, -22, 5, 5), gold(1.2, 1.6));
  scroll(pen, 0, -22, 0.5, YEL.line, 1.1);
  // cloud-shaped shoulder guards
  for (const s of [-1, 1])
    blob(
      pen,
      `M${s * 8},-34 C${s * 14},-39 ${s * 24},-37 ${s * 23},-29 C${s * 26},-26 ${s * 23},-21 ${s * 19},-23 C${s * 16},-26 ${s * 11},-28 ${s * 8},-30 Z`,
      deep(p, 1.5)
    );
  blob(pen, E(22, -40, 3.6, 3.4), tone(SKIN, 1.3, 2.4));
  blob(pen, E(-19, -20, 3.4, 3.2), tone(SKIN, 1.3, 2.4));
  // head + helmet with a pompom
  blob(pen, E(0, -49, 18, 16.5), tone(SKIN, 1.9, 4.6));
  blob(
    pen,
    "M-19,-52 C-20,-64 -10,-70 0,-70 C10,-70 20,-64 19,-52 Q0,-56.5 -19,-52 Z",
    side(p, 1.9)
  );
  blob(
    pen,
    "M-20.5,-54 Q0,-59 20.5,-54 L20.5,-50 Q0,-55 -20.5,-50 Z",
    gold(1.2, 1.8)
  );
  blob(pen, curls(5, 4.6, 0, -74, 8), deep(p, 1.3));
  // big brave brows + face
  plain(
    pen,
    "M-12,-49.5 Q-8,-53.5 -3.5,-49.5 M12,-49.5 Q8,-53.5 3.5,-49.5",
    INK,
    2.6
  );
  face(pen, 0, -43.5, 0.86);
};

// ---------------------------------------------------------------- 相 / 象

/** 相 / 象 — 白泽: a sitting white beast with a curly mane and little horns. */
const baize: Body = (pen, p) => {
  inkPool(pen, 26);
  // curly tail behind
  blob(
    pen,
    taper(
      [
        [14, -12],
        [24, -14],
        [29, -22],
        [26, -30],
        [20, -29],
      ],
      6,
      4
    ),
    tone(SNOW, 1.4, 2.6)
  );
  blob(pen, curls(5, 5, 22, -31, 7), deep(p, 1.2));
  // sitting body: a side-colour coat with cloud scrolls
  const coat =
    "M-17,-30 C-22,-20 -22,-8 -17,-2 Q0,1 17,-2 C22,-8 22,-20 17,-30 Z";
  blob(pen, coat, side(p, 1.9));
  clipped(pen, coat, () => {
    scroll(pen, -11, -17, 1, p.light);
    scroll(pen, 12, -21, -1, p.light);
  });
  // white socks
  for (const x of [-7, 7])
    blob(
      pen,
      `M${x - 4.5},-12 L${x - 4.8},-1.5 Q${x},1 ${x + 4.8},-1.5 L${x + 4.5},-12 Z`,
      tone(SNOW, 1.5, 3)
    );
  // long white locks flowing down both sides of the head
  for (const s of [-1, 1])
    blob(
      pen,
      taper(
        [
          [s * 12, -60],
          [s * 19, -52],
          [s * 21, -42],
          [s * 19, -32],
          [s * 22, -26],
        ],
        9,
        4
      ),
      tone(SNOW, 1.5, 3)
    );
  // big curling horns
  for (const s of [-1, 1])
    blob(
      pen,
      taper(
        [
          [s * 7, -60],
          [s * 12, -70],
          [s * 12, -79],
          [s * 7, -85],
        ],
        5,
        1.8
      ),
      gold(1.2, 1.5)
    );
  // white face, goat beard
  blob(pen, E(0, -49, 16, 14.5), tone(SNOW, 1.8, 4));
  blob(pen, "M-4.5,-37 Q0,-27 4.5,-37 Q0,-35 -4.5,-37 Z", tone(SNOW, 1.2, 2));
  blob(
    pen,
    "M-11,-59 C-9,-66 -2,-67 0,-62 C2,-67 9,-66 11,-59 Q0,-61 -11,-59 Z",
    tone(SNOW, 1.2, 2.4)
  );
  // a third eye of wisdom (a little 石青 / 朱砂 jewel)
  blob(pen, E(0, -58, 2.2, 3), {
    fill: p.dark,
    light: p.main,
    stroke: p.line,
    sw: 1,
  });
  face(pen, 0, -47.5, 0.82);
};

// ---------------------------------------------------------------- 马

/** 马 — 麒麟: a scaly deer-horse with one horn and a flame mane. */
const qilin: Body = (pen, p) =>
  group(pen, -3, 0, 0, () => {
    inkPool(pen, 30);
    // flame tail
    blob(
      pen,
      "M-20,-33 C-30,-38 -38,-32 -36,-24 C-40,-22 -40,-14 -35,-12 C-33,-18 -30,-20 -26,-20 C-29,-24 -27,-28 -22,-28 Z",
      deep(p, 1.5)
    );
    // legs + split hooves
    for (const x of [-16, -7, 7, 16]) {
      blob(
        pen,
        `M${x - 3.2},-22 L${x - 3},-3 L${x + 3},-3 L${x + 3.2},-22 Z`,
        tone(SNOW, 1.4, 2.6)
      );
      blob(
        pen,
        `M${x - 3.8},-5 L${x + 3.8},-5 L${x + 3.9},0 L${x - 3.9},0 Z`,
        tone(WASH, 1.1, 1.6)
      );
    }
    // scaly body (side colour)
    const body = E(-1.5, -29, 23, 12.5);
    blob(pen, body, side(p, 2));
    clipped(pen, body, () => {
      for (let row = 0; row < 4; row++)
        for (let x = -26 + (row % 2) * 3; x <= 22; x += 6)
          plain(
            pen,
            `M${x - 3},${-38 + row * 6} Q${x},${-34.5 + row * 6} ${x + 3},${-38 + row * 6}`,
            p.dark,
            1.1
          );
    });
    // curly belly flames
    blob(
      pen,
      "M-16,-19 Q-10,-14 -4,-18 Q2,-13 8,-18 Q13,-14 18,-20 Q8,-22 -16,-19 Z",
      gold(1.1, 1.6)
    );
    // neck (side colour) + flame mane
    blob(
      pen,
      "M7,-35 C5,-46 8,-55 14,-62 L28,-55 C24,-48 22,-42 22,-31 Z",
      side(p, 1.8)
    );
    blob(
      pen,
      "M15,-70 C9,-70 6,-66 8,-62 C3,-61 1,-56 4,-53 C-1,-51 -1,-45 3,-43 C1,-40 3,-36 7,-36 C8,-48 11,-58 18,-65 Z",
      deep(p, 1.4)
    );
    // one horn
    blob(
      pen,
      taper(
        [
          [21, -72],
          [19, -80],
          [15, -86],
        ],
        4,
        1.4
      ),
      gold(1.1, 1.4)
    );
    blob(pen, "M17,-69 L18,-78 L24,-71 Z", tone(SNOW, 1.4, 2));
    blob(pen, E(23, -61, 14.5, 12.5), tone(SNOW, 1.9, 3.6));
    blob(pen, E(34.5, -55.5, 9.5, 8), tone(SNOW, 1.7, 3));
    dot(pen, 38.5, -57, 1.4, 1.2, INK);
    face(pen, 22, -61, 0.74);
  });

// ---------------------------------------------------------------- 车

/** 车 — 镇宅石狮: a sitting stone lion, curly mane, a paw on its ball. */
const stoneLion: Body = (pen, p) => {
  // stone plinth
  blob(pen, "M-24,-9 L24,-9 L25,0 L-25,0 Z", tone(STONE, 1.6, 3));
  plain(pen, "M-22,-5 L22,-5", STONE.line, 1);
  // embroidered ball (绣球) under the right paw, with ribbons
  blob(pen, E(16, -16, 9, 8.5), side(p, 1.7));
  clipped(pen, E(16, -16, 9, 8.5), () => {
    plain(pen, "M8,-19 Q16,-12 24,-19 M8,-13 Q16,-20 24,-13", p.light, 1.4);
  });
  blob(pen, "M24,-12 Q31,-8 30,-2 Q27,-6 23,-9 Z", gold(1, 1.4));
  // body (stone)
  blob(
    pen,
    "M-17,-36 C-22,-26 -22,-14 -18,-9 Q0,-7 18,-9 C21,-14 22,-26 17,-36 Z",
    tone(STONE, 1.9, 3.6)
  );
  for (const x of [-8, 8])
    blob(
      pen,
      `M${x - 4.5},-26 L${x - 4.8},-10 Q${x},-8 ${x + 4.8},-10 L${x + 4.5},-26 Z`,
      tone(STONE, 1.5, 3)
    );
  blob(pen, E(11, -24, 5, 4), tone(STONE, 1.3, 2.4));
  // a big side-colour silk drape (红绸) over the body, knotted on the chest
  blob(
    pen,
    "M-18,-34 C-21,-26 -21,-17 -19,-11 L-9,-14 C-7,-20 -3,-24 0,-25 C3,-24 7,-20 9,-14 L19,-11 C21,-17 21,-26 18,-34 Z",
    side(p, 1.8)
  );
  clipped(
    pen,
    "M-18,-34 C-21,-26 -21,-17 -19,-11 L-9,-14 C-7,-20 -3,-24 0,-25 C3,-24 7,-20 9,-14 L19,-11 C21,-17 21,-26 18,-34 Z",
    () => {
      scroll(pen, -13, -22, 1, p.light);
      scroll(pen, 13, -22, -1, p.light);
    }
  );
  // a side-colour ribbon with a bell round the neck
  blob(pen, "M-15,-37 Q0,-31 15,-37 L15,-33 Q0,-27 -15,-33 Z", deep(p, 1.2));
  blob(pen, E(0, -29, 3.4, 3.4), gold(1.1, 1.4));
  // the big curly mane (side colour)
  const mane = curls(24, 22, 0, -54, 14);
  blob(pen, mane, { ...side(p, 2), gap: 2.6 });
  clipped(pen, mane, () => {
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      scroll(pen, Math.cos(a) * 19, -54 + Math.sin(a) * 18, 0.5, p.dark, 1.2);
    }
  });
  // stone face, round brows, little ears
  for (const s of [-1, 1])
    blob(pen, E(s * 15, -66, 4.4, 3.8), tone(STONE, 1.3, 2.4));
  blob(pen, E(0, -53, 15.5, 14), tone(STONE, 1.8, 4));
  plain(
    pen,
    "M-11,-58.5 Q-7,-62 -3,-58.5 M11,-58.5 Q7,-62 3,-58.5",
    WASH.line,
    1.8
  );
  blob(pen, E(0, -48.5, 5, 3.6), tone(WASH, 1.2, 2));
  face(pen, 0, -52, 0.8, "joy");
};

// ---------------------------------------------------------------- 炮

/** 炮 — 宝葫芦: a gourd with a face, puffing a swirl of ink cloud. */
const gourd: Body = (pen, p) => {
  inkPool(pen, 22);
  // the ink cloud swirling out of the mouth, up and to the right
  blob(
    pen,
    "M3,-66 C6,-74 14,-78 20,-74 C24,-82 36,-82 38,-73 C46,-72 47,-62 40,-59 C42,-52 34,-48 29,-52 C25,-48 18,-50 18,-55 C13,-55 10,-60 12,-63 C8,-62 5,-63 3,-66 Z",
    tone(WASH, 1.6, 3)
  );
  plain(pen, "M24,-66 C21,-71 28,-74 30,-70 C31,-67 27,-66 27,-68", WHITE, 1.5);
  // gourd: two bulbs and a waist
  const body =
    "M-6,-56 C-15,-57 -17,-68 -9,-72 L9,-72 C17,-68 15,-57 6,-56 C10,-51 21,-47 22,-30 C23,-12 12,-2 0,-2 C-12,-2 -23,-12 -22,-30 C-21,-47 -10,-51 -6,-56 Z";
  blob(pen, body, side(p));
  clipped(pen, body, () => {
    scroll(pen, -11, -18, 1, p.light);
    scroll(pen, 12, -14, -1, p.light);
  });
  // waist cord + tassel
  blob(
    pen,
    "M-8,-57.5 Q0,-54 8,-57.5 L8.5,-53.5 Q0,-50 -8.5,-53.5 Z",
    gold(1.1, 1.6)
  );
  blob(
    pen,
    "M-8,-54 C-14,-50 -17,-44 -16,-38 Q-13,-41 -12,-36 Q-10,-41 -9,-37 C-9,-43 -8,-48 -6,-52 Z",
    deep(p, 1.1)
  );
  // stopper (the gourd is open: the cloud comes out)
  blob(pen, "M-6,-72 L-5,-77 Q0,-79 5,-77 L6,-72 Z", tone(WOODY, 1.3, 2));
  dot(pen, -10, -32, 3, 5, WHITE, 0.6);
  face(pen, 0, -24, 0.98);
};

// ---------------------------------------------------------------- 兵 / 卒

/** 兵 / 卒 — 灯笼精: a little paper lantern spirit with a flame on top. */
const lanternSpirit: Body = (pen, p) => {
  inkPool(pen, 18);
  // little legs
  for (const x of [-6, 6])
    blob(
      pen,
      `M${x - 2.6},-14 L${x - 3},-1.5 Q${x},0.8 ${x + 3.4},-1.5 L${x + 2.6},-14 Z`,
      tone(WASH, 1.2, 2)
    );
  // bottom cap + tassel stub
  blob(pen, "M-11,-18 L11,-18 L9,-12 L-9,-12 Z", gold(1.2, 1.6));
  // lantern body (side colour) with its ribs
  const body = E(0, -38, 21, 19);
  blob(pen, body, side(p));
  clipped(pen, body, () => {
    for (const k of [-0.62, -0.25, 0.25, 0.62])
      plain(pen, `M${k * 13},-57 Q${k * 21},-38 ${k * 13},-19`, p.dark, 1.2);
  });
  // stubby arms
  for (const s of [-1, 1])
    blob(
      pen,
      taper(
        [
          [s * 19, -34],
          [s * 26, -30],
          [s * 28, -24],
        ],
        4.2,
        3.6
      ),
      deep(p, 1.2)
    );
  // top cap + flame with a blue / red heart
  blob(pen, "M-10,-56 L10,-56 L8,-61 L-8,-61 Z", gold(1.2, 1.6));
  blob(
    pen,
    "M0,-61 C-7,-63 -8,-70 -4,-75 C-3,-72 -1,-72 0,-80 C3,-75 8,-71 6,-65 C5,-62 3,-61 0,-61 Z",
    { fill: "#f59f00", light: "#fff3bf", stroke: "#7a4a00", sw: 1.3, gap: 1.8 }
  );
  dot(pen, 0, -65, 1.8, 2.6, p.main, 0.9);
  dot(pen, -11, -45, 3, 5, WHITE, 0.55);
  face(pen, 0, -37, 0.9);
};

// ---------------------------------------------------------------- 后

/** 后 (chess queen) — 九尾狐仙: a sitting white fox, nine tails fanned out. */
const ninetails: Body = (pen, p) => {
  inkPool(pen, 22);
  // nine tails fanned behind like a peacock's train, white tips
  for (let i = 0; i < 9; i++) {
    const a = Math.PI * (1.08 + (0.84 * i) / 8);
    const tx = Math.cos(a) * 37;
    const ty = -38 + Math.sin(a) * 40;
    const tail = taper(
      [
        [0, -22],
        [tx * 0.45, -22 + (ty + 22) * 0.4],
        [tx * 0.85, ty * 0.92 - 2],
        [tx, ty],
      ],
      9,
      15
    );
    blob(pen, tail, { ...side(p, 1.5), gap: 2.4 });
    blob(pen, E(tx, ty, 5, 5), {
      light: WHITE,
      fill: "#d6d8e0",
      stroke: SNOW.line,
      sw: 1.2,
      gap: 3,
    });
  }
  // sitting white body + chest ruff
  blob(
    pen,
    "M-13,-34 C-19,-24 -19,-10 -14,-2 Q0,1 14,-2 C19,-10 19,-24 13,-34 Z",
    tone(SNOW, 1.9, 3.8)
  );
  blob(
    pen,
    "M-10,-33 Q-12,-25 -6,-21 Q-3,-24 0,-19 Q3,-24 6,-21 Q12,-25 10,-33 Z",
    { light: WHITE, stroke: SNOW.line, sw: 1.2 }
  );
  for (const x of [-6, 6])
    blob(
      pen,
      `M${x - 3.8},-14 L${x - 4},-1.5 Q${x},0.8 ${x + 4},-1.5 L${x + 3.8},-14 Z`,
      tone(SNOW, 1.4, 2.6)
    );
  // a side-colour sash with a bell
  blob(
    pen,
    "M-13,-35 Q0,-29 13,-35 L13,-31.5 Q0,-25.5 -13,-31.5 Z",
    deep(p, 1.1)
  );
  // head: pointy ears, fox face, the tiara between the ears
  for (const s of [-1, 1]) {
    blob(
      pen,
      `M${s * 6},-60 L${s * 15},-75 L${s * 18},-56 Z`,
      tone(SNOW, 1.5, 2.4)
    );
    blob(pen, `M${s * 9},-60 L${s * 14.5},-70 L${s * 15.5},-58 Z`, {
      fill: "#f0a0a8",
      light: "#ffe3e6",
      sw: 0,
    });
  }
  blob(
    pen,
    "M-17,-52 C-18,-61 -9,-65 0,-65 C9,-65 18,-61 17,-52 C17,-44 9,-38 0,-37 C-9,-38 -17,-44 -17,-52 Z",
    tone(SNOW, 1.8, 4)
  );
  // red / blue 花钿 marks under the eyes
  for (const s of [-1, 1])
    plain(pen, `M${s * 12},-47 Q${s * 14},-45 ${s * 12.5},-43`, p.main, 1.6);
  tiara(pen, 0, -63, 6.5);
  face(pen, 0, -50, 0.8);
  dot(pen, 0, -45.6, 1.4, 1, INK);
};

export default defineSet({
  id: "inkspirits",
  bodies: {
    K: mountainSage,
    A: doorGuard,
    B: baize,
    N: qilin,
    R: stoneLion,
    C: gourd,
    P: lanternSpirit,
    Q: ninetails,
  },
  palette,
  // a deep 小锣 for the mountain god, a war drum for the door guard, the
  // lion's roar, a bell for the fox.
  sounds: { K: "gong", A: "wardrum", R: "roar", Q: "bell" },
  anchors: {
    K: {
      top: [0, -66],
      eyes: [0, -46.5],
      mouth: [0, -40],
      neck: [0, -30],
      head: 38,
    },
    A: {
      top: [0, -68],
      eyes: [0, -43.5],
      mouth: [0, -37],
      neck: [0, -31],
      head: 38,
    },
    B: {
      top: [0, -66],
      eyes: [0, -47.5],
      mouth: [0, -41],
      neck: [0, -32],
      head: 34,
    },
    N: {
      top: [20, -73],
      eyes: [19, -61],
      mouth: [31, -52],
      neck: [15, -42],
      head: 26,
    },
    R: {
      top: [0, -70],
      eyes: [0, -52],
      mouth: [0, -46],
      neck: [0, -34],
      head: 34,
    },
    C: {
      top: [0, -50],
      eyes: [0, -24],
      mouth: [0, -18],
      neck: [0, -12],
      head: 40,
    },
    P: {
      top: [0, -60],
      eyes: [0, -37],
      mouth: [0, -31],
      neck: [0, -22],
      head: 36,
    },
    Q: {
      top: [0, -66],
      eyes: [0, -50],
      mouth: [0, -44],
      neck: [0, -33],
      head: 34,
    },
  },
});
