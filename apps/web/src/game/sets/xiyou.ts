/**
 * 西游取经 — the pilgrims of the classic novel 《西游记》 (public domain, 16th
 * century), drawn from scratch in our chibi colored-pencil look. Characters
 * come from the novel's text only, never from a film, TV series, cartoon or
 * game design (see docs/套装与贴纸开发.md §6, IP 安全):
 * 帅/将 唐僧 (毗卢帽, 袈裟, 锡杖 — the master everybody protects, like the
 * general) · 仕/士 沙僧 (挑担, big wooden beads, flame-red hair and beard) · 相/象 猪八戒 (big
 * floppy ears, 九齿钉耙) · 马 白龙马 (a white horse with little dragon horns) ·
 * 车 孙悟空 (直裰 + 虎皮裙 + 金箍 + 金箍棒 "iron with gold bands at both ends",
 * the strongest piece of xiangqi) · 炮 筋斗云 (leaps over pieces like the
 * cannon) · 兵/卒 花果山小猴 (holding a peach) · 后 (chess queen) 女儿国国王
 * (tiara, high bun, round fan).
 * Robes, the cloud, saddle cloth and luggage take the side colour (朱红 /
 * 靛蓝), so red vs blue reads at a glance.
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
  BLUSH,
  line,
  type Pal,
  type Pen,
  plain,
  sidePalette,
  STEEL,
  taper,
  tiara,
  WHITE,
  WOOD,
  YEL,
} from "./kit";

const SKIN = { fill: "#efb48c", light: "#fde4cc", line: "#8a5a3c" };
const HAIR = { fill: "#3a2e2c", light: "#5e4c46", line: "#241c1a" };
/** Sandy's flame-red hair and beard (「一头红焰发」 in the novel). */
const RED_HAIR = { fill: "#8f3a1e", light: "#c9744a", line: "#4a1a0c" };
/** Monkey fur and the bare face patch. */
const FUR = { fill: "#a86b38", light: "#e6c08e", line: "#62401e" };
const MUZZLE = { fill: "#eebd94", light: "#fdebd8", line: "#8a5a3c" };
/** Pigsy's pink skin. */
const PIG = { fill: "#ee9aa6", light: "#fde0e4", line: "#9a4a58" };
/** The white dragon horse. */
const COAT = { fill: "#c9cfdc", light: "#ffffff", line: "#5f6778" };
/** Tiger-skin skirt. */
const TIGER = { fill: "#ec9a2e", light: "#fde2b0", line: "#8a5410" };
/** The dragon horse's horns. */
const HORN = { fill: "#d9a066", light: "#f8e3c4", line: "#7a4e24" };
/** Peach. */
const PEACH = { fill: "#f08c96", light: "#ffe3dc", line: "#a0485a" };
const LEAF = { fill: "#6faa4c", light: "#cde8ad", line: "#3f6a2c" };

/** Deeper vermilion vs indigo, like 古风小将. */
const palette = sidePalette({
  r: { main: "#de4a30", light: "#fbc2aa", dark: "#a8301c", line: "#80281a" },
  b: { main: "#3f56b8", light: "#c9d2f4", dark: "#25307e", line: "#1d2560" },
});

// ---------------------------------------------------------------- helpers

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
const gold = (sw = 1.4, gap = 2.2) => ({
  fill: YEL.fill,
  light: YEL.light,
  stroke: YEL.line,
  sw,
  gap,
});
const tone = (c: { fill: string; light: string; line: string }, sw = 1.6) => ({
  fill: c.fill,
  light: c.light,
  stroke: c.line,
  sw,
  gap: 3,
});

function head(pen: Pen, x: number, y: number, rx: number, ry: number) {
  blob(pen, E(x, y, rx, ry), { ...tone(SKIN, 1.9), gap: 4.6, fw: 0.8 });
}

function hand(pen: Pen, x: number, y: number, r = 3.6, c: typeof SKIN = SKIN) {
  blob(pen, E(x, y, r, r * 0.95), { ...tone(c, 1.4), gap: 2.4, fw: 0.8 });
}

function sleeve(
  pen: Pen,
  p: Pal,
  pts: [number, number][],
  w0: number,
  w1: number
) {
  blob(pen, taper(pts, w0, w1), { ...side(p, 1.6), gap: 2.8 });
}

/**
 * A chibi monkey head centred on (x, y), `s` = scale (1 ≈ 46 units wide with
 * the ears): fur, round ears, a heart-shaped bare face, a cute face.
 */
function monkeyHead(pen: Pen, x: number, y: number, s = 1) {
  const k = (v: number) => v * s;
  for (const d of [-1, 1]) {
    blob(pen, E(x + d * k(19.5), y + k(1), k(6.5), k(7)), tone(FUR, 1.5));
    blob(pen, E(x + d * k(19.5), y + k(1.5), k(3.6), k(4.2)), {
      fill: MUZZLE.fill,
      light: MUZZLE.light,
      gap: 2,
    });
  }
  blob(pen, E(x, y, k(19), k(17.5)), { ...tone(FUR, 1.9), gap: 2.8 });
  // a little tuft on top
  blob(
    pen,
    `M${x - k(4)},${y - k(16.5)} Q${x - k(3)},${y - k(22)} ${x + k(1)},${y - k(21)} Q${x - k(0.5)},${y - k(19)} ${x + k(4)},${y - k(16.8)} Z`,
    tone(FUR, 1.2)
  );
  blob(
    pen,
    `M${x - k(14.5)},${y + k(1)} C${x - k(15.5)},${y - k(10)} ${x - k(4)},${y - k(12)} ${x},${y - k(6)} ` +
      `C${x + k(4)},${y - k(12)} ${x + k(15.5)},${y - k(10)} ${x + k(14.5)},${y + k(1)} ` +
      `C${x + k(14.5)},${y + k(11)} ${x + k(7)},${y + k(15)} ${x},${y + k(15)} ` +
      `C${x - k(7)},${y + k(15)} ${x - k(14.5)},${y + k(11)} ${x - k(14.5)},${y + k(1)} Z`,
    { ...tone(MUZZLE, 1.3), gap: 4.4, fw: 0.7 }
  );
  face(pen, x, y + k(2), 0.82 * s);
}

/** A curly monkey tail starting at (x, y), curling out to the left. */
function monkeyTail(pen: Pen, x: number, y: number, s = 1) {
  const k = (v: number) => v * s;
  blob(
    pen,
    taper(
      [
        [x, y],
        [x - k(10), y + k(2)],
        [x - k(19), y - k(3)],
        [x - k(22), y - k(13)],
        [x - k(17), y - k(20)],
        [x - k(11), y - k(17)],
      ],
      k(4.6),
      k(3.2)
    ),
    tone(FUR, 1.4)
  );
}

// ---------------------------------------------------------------- 帅 / 将

/** 帅 / 将 — 唐僧: 毗卢帽 (five-leaf hat), 袈裟 over a long robe, 锡杖. */
const monk: Body = (pen, p) => {
  // 锡杖 (ringed staff) in his right hand
  line(
    pen,
    [
      [27, 0],
      [27, -76],
    ],
    { stroke: WOOD.fill, sw: 2.6 }
  );
  blob(
    pen,
    "M27,-75 C20,-76 19,-86 23,-90 C25,-93 29,-93 31,-90 C35,-86 34,-76 27,-75 Z M27,-78 C23,-79 22.5,-85 25,-88 Q27,-90 29,-88 C31.5,-85 31,-79 27,-78 Z",
    gold(1.3, 1.8)
  );
  dot(pen, 27, -94, 2, 2, YEL.fill, 1, true);
  for (const s of [-1, 1])
    blob(pen, E(27 + s * 7, -80, 2.8, 2.8), { stroke: YEL.line, sw: 1.4 });
  // ribbons of the hat hanging behind the shoulders
  for (const s of [-1, 1])
    blob(
      pen,
      taper(
        [
          [s * 15, -62],
          [s * 21, -52],
          [s * 22, -40],
          [s * 24, -30],
        ],
        4.2,
        3
      ),
      deep(p, 1.2)
    );
  // long robe
  const robe =
    "M-12,-33 C-18,-24 -23,-11 -24,-1.5 Q0,2.5 24,-1.5 C23,-11 18,-24 12,-33 Q0,-30 -12,-33 Z";
  blob(pen, robe, side(p, 2));
  // 袈裟: a deeper drape over the left shoulder with a gold patchwork grid
  const kasaya =
    "M-12.5,-32 C-17,-24 -21,-12 -22.5,-3 Q-4,-0.5 19,-4 C17,-12 12,-20 8,-26 L-1,-33 Z";
  blob(pen, kasaya, deep(p, 1.6));
  clipped(pen, kasaya, () => {
    for (const x of [-15, -7, 1, 9])
      plain(pen, `M${x},-34 L${x + 3},0`, YEL.fill, 1.4);
    for (const y of [-24, -14])
      plain(pen, `M-26,${y + 3} L24,${y - 4}`, YEL.fill, 1.4);
  });
  // gold ring clasp on the chest
  blob(pen, `${E(7, -24, 3.6, 3.6)} ${E(7, -24, 1.8, 1.8)}`, gold(1.2, 1.6));
  // right sleeve up to the staff, left hand raised in front (合十)
  sleeve(
    pen,
    p,
    [
      [11, -31],
      [18, -31],
      [24, -36],
    ],
    7.5,
    7.5
  );
  hand(pen, 26.5, -37.5, 3.5);
  sleeve(
    pen,
    p,
    [
      [-11, -31],
      [-15, -24],
      [-7, -22],
    ],
    7.5,
    7.5
  );
  blob(
    pen,
    "M-4.5,-21 C-6,-25 -5.5,-31 -3.5,-33.5 Q-1.5,-31 -1.5,-25 Q-2,-22 -4.5,-21 Z",
    { ...tone(SKIN, 1.3), gap: 2 }
  );
  // head (shaved, under the hat) + little ears
  for (const s of [-1, 1]) blob(pen, E(s * 19, -46, 3.4, 4.5), tone(SKIN, 1.3));
  head(pen, 0, -47, 19.5, 17.5);
  // 毗卢帽: side-colour band and five gold leaves, the middle one tallest
  blob(
    pen,
    "M-19,-53 C-19.5,-58 -17,-61 -14,-61.5 Q0,-63.5 14,-61.5 C17,-61 19.5,-58 19,-53 Q0,-57.5 -19,-53 Z",
    side(p, 1.6)
  );
  const leaves: [number, number, number][] = [
    [-15, -61.5, 0.42],
    [-8, -63, 0.2],
    [0, -63.5, 0],
    [8, -63, -0.2],
    [15, -61.5, -0.42],
  ];
  leaves.forEach(([x, y, r], i) => {
    const h = i === 2 ? 15 : i % 2 ? 12.5 : 10;
    group(pen, x, y, -r, () => {
      blob(
        pen,
        `M-4.2,1 C-5.5,-${h * 0.4} -3.5,-${h * 0.85} 0,-${h} C3.5,-${h * 0.85} 5.5,-${h * 0.4} 4.2,1 Z`,
        gold(1.2, 1.7)
      );
      dot(pen, 0, -h * 0.5, 1.5, 1.6, p.dark);
    });
  });
  face(pen, 0, -43, 0.9, "joy");
};

// ---------------------------------------------------------------- 仕 / 士

/** 仕 / 士 — 沙僧: carries the luggage on a pole, big wooden beads, a beard. */
const sandy: Body = (pen, p) => {
  // bundles hanging from both ends of the shoulder pole
  for (const s of [-1, 1]) {
    for (const dx of [-3, 3])
      line(
        pen,
        [
          [s * 33, -41],
          [s * 33 + dx, -27],
        ],
        { stroke: WOOD.line, sw: 1 }
      );
    const bx = s * 33;
    blob(
      pen,
      `M${bx - 10},-25 C${bx - 12},-15 ${bx - 10},-5 ${bx},-3.5 C${bx + 10},-5 ${bx + 12},-15 ${bx + 10},-25 Q${bx},-29 ${bx - 10},-25 Z`,
      deep(p, 1.6)
    );
    blob(
      pen,
      `M${bx - 4},-26.5 L${bx - 6},-31.5 Q${bx},-29.5 ${bx + 6},-31.5 L${bx + 4},-26.5 Z`,
      deep(p, 1.2)
    );
    plain(pen, `M${bx - 7},-14 Q${bx},-11 ${bx + 7},-14`, p.light, 1.2);
  }
  // shoulder pole (扁担)
  blob(pen, "M-38,-43.5 Q0,-46.5 38,-43.5 L38,-40 Q0,-43 -38,-40 Z", {
    fill: WOOD.fill,
    light: WOOD.light,
    stroke: WOOD.line,
    sw: 1.3,
    gap: 2,
  });
  // boots + robe
  for (const x of [-5.5, 5.5])
    blob(
      pen,
      `M${x - 3.8},-9 L${x - 4},-1 Q${x},1 ${x + 4.5},-1 L${x + 3.8},-9 Z`,
      tone(HAIR, 1.3)
    );
  const robe =
    "M-12,-32 C-16,-23 -18,-13 -17,-6 Q0,-3 17,-6 C18,-13 16,-23 12,-32 Q0,-29 -12,-32 Z";
  blob(pen, robe, side(p, 2));
  blob(pen, "M-17,-16 Q0,-12.5 17,-16 L17,-12 Q0,-8.5 -17,-12 Z", deep(p, 1.2));
  // both arms up to the pole
  for (const s of [-1, 1]) {
    sleeve(
      pen,
      p,
      [
        [s * 11, -30],
        [s * 18, -33],
        [s * 21, -39],
      ],
      7,
      6
    );
    hand(pen, s * 21.5, -42, 3.4);
  }
  // big wooden prayer beads
  for (let i = 0; i <= 8; i++) {
    const t = Math.PI * (0.12 + (0.76 * i) / 8);
    const r = i === 4 ? 3.6 : 2.7;
    blob(pen, E(Math.cos(t) * 12.5, -36 + Math.sin(t) * 8, r, r), {
      fill: WOOD.fill,
      light: "#c08a5a",
      stroke: WOOD.line,
      sw: 1.1,
      gap: 1.6,
    });
  }
  // head: bald on top, flame-red hair at the sides and a round beard (the
  // novel gives him 「一头红焰发」)
  head(pen, 0, -51, 19, 17);
  for (const s of [-1, 1])
    blob(
      pen,
      `M${s * 18},-58 C${s * 23},-55 ${s * 22.5},-47 ${s * 20},-43 C${s * 22},-40 ${s * 19},-37 ${s * 16},-39 L${s * 15},-50 Z`,
      { ...tone(RED_HAIR, 1.2), gap: 1.8 }
    );
  blob(
    pen,
    "M-13,-42 C-15,-36 -10,-30 0,-30 C10,-30 15,-36 13,-42 Q8,-38 4,-40 Q0,-37.5 -4,-40 Q-8,-38 -13,-42 Z",
    { ...tone(RED_HAIR, 1.3), gap: 1.8 }
  );
  dot(pen, -5, -63, 2.6, 1.6, WHITE, 0.7);
  // face (mouth hidden in the beard)
  for (const dx of [-6.5, 6.5]) {
    dot(pen, dx, -50, 2.6, 3.2, INK);
    dot(pen, dx + 0.9, -51.3, 1, 1, "#fff");
    dot(pen, dx * 1.75, -45.5, 3.4, 2.2, BLUSH, 0.6);
  }
  plain(
    pen,
    "M-9.5,-56.5 Q-6.5,-58 -3.5,-56.5 M9.5,-56.5 Q6.5,-58 3.5,-56.5",
    INK,
    1.5
  );
  plain(pen, "M-2.6,-40.5 Q0,-38.5 2.6,-40.5", "#c2414b", 1.5);
};

// ---------------------------------------------------------------- 相 / 象

/** 相 / 象 — 猪八戒: pig head with big floppy ears, round belly, 九齿钉耙. */
const pigsy: Body = (pen, p) => {
  // the nine-tooth rake, upright on his right
  line(
    pen,
    [
      [28, 0],
      [28, -78],
    ],
    { stroke: WOOD.fill, sw: 2.6 }
  );
  blob(pen, "M17,-80 L39,-80 L39,-75.5 L17,-75.5 Z", {
    fill: STEEL.fill,
    light: STEEL.light,
    stroke: STEEL.line,
    sw: 1.3,
    gap: 2,
  });
  for (let i = 0; i < 9; i++) {
    const x = 18 + i * 2.5;
    blob(pen, `M${x - 0.9},-80 L${x},-86.5 L${x + 0.9},-80 Z`, {
      fill: STEEL.fill,
      light: STEEL.light,
      stroke: STEEL.line,
      sw: 1,
    });
  }
  blob(pen, E(28, -74, 3, 2.4), gold(1.1, 1.6));
  // boots + a big round robe
  for (const x of [-7, 7])
    blob(
      pen,
      `M${x - 4.2},-8 L${x - 4.4},-1 Q${x},1 ${x + 4.8},-1 L${x + 4.2},-8 Z`,
      tone(HAIR, 1.3)
    );
  const robe =
    "M-13,-34 C-22,-30 -26,-18 -23,-9 Q-12,-3 0,-4 Q12,-3 23,-9 C26,-18 22,-30 13,-34 Q0,-31 -13,-34 Z";
  blob(pen, robe, side(p, 2));
  // round belly peeking out + sash
  blob(pen, E(0, -17, 9.5, 9), { ...tone(PIG, 1.4), gap: 3.4 });
  plain(pen, "M-1,-16 Q0,-14.5 1,-16", PIG.line, 1.1);
  blob(
    pen,
    "M-23,-25 Q-12,-21 -6,-24 L-6,-20.5 Q-12,-17.5 -23.5,-21.5 Z",
    deep(p, 1.1)
  );
  blob(
    pen,
    "M6,-24 Q12,-21 23,-25 L23.5,-21.5 Q12,-17.5 6,-20.5 Z",
    deep(p, 1.1)
  );
  // arms: one holding the rake, one patting the belly
  sleeve(
    pen,
    p,
    [
      [13, -32],
      [20, -34],
      [25, -38],
    ],
    7.5,
    6.5
  );
  hand(pen, 28, -40, 3.6, PIG);
  sleeve(
    pen,
    p,
    [
      [-13, -32],
      [-20, -26],
      [-13, -18],
    ],
    7.5,
    6.5
  );
  hand(pen, -10.5, -17, 3.6, PIG);
  // head, big floppy ears in front, snout
  blob(pen, E(0, -50, 20, 18), { ...tone(PIG, 1.9), gap: 4.2, fw: 0.8 });
  for (const s of [-1, 1])
    blob(
      pen,
      `M${s * 7},-63 C${s * 14},-71 ${s * 25},-70 ${s * 27},-62 C${s * 28},-55 ${s * 25},-48 ${s * 21},-44 C${s * 19},-50 ${s * 14},-57 ${s * 7},-63 Z`,
      { ...tone(PIG, 1.5), gap: 2.6 }
    );
  dot(pen, -7.5, -51.5, 2.9, 3.4, INK);
  dot(pen, 7.5, -51.5, 2.9, 3.4, INK);
  dot(pen, -6.6, -52.8, 1.1, 1.1, "#fff");
  dot(pen, 8.4, -52.8, 1.1, 1.1, "#fff");
  for (const dx of [-13, 13]) dot(pen, dx, -45, 3.8, 2.4, BLUSH, 0.65);
  blob(pen, E(0, -43.5, 7.6, 5.4), { ...tone(PIG, 1.5), gap: 2.4 });
  dot(pen, -2.6, -43.5, 1.3, 1.9, PIG.line);
  dot(pen, 2.6, -43.5, 1.3, 1.9, PIG.line);
  plain(pen, "M-4.5,-36 Q0,-33 4.5,-36", INK, 1.5);
};

// ---------------------------------------------------------------- 马

/** 马 — 白龙马: a white horse with little dragon horns. */
const dragonHorse: Body = (pen, p) =>
  group(pen, -3, 0, 0, () => {
    // tail, a swishy side-colour plume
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
        7,
        2.6
      ),
      deep(p, 1.5)
    );
    for (const x of [-17, -8, 7, 16]) {
      blob(
        pen,
        `M${x - 3.4},-22 L${x - 3.2},-2 L${x + 3.2},-2 L${x + 3.4},-22 Z`,
        { ...tone(COAT, 1.4), gap: 2.6 }
      );
      blob(pen, `M${x - 3.8},-5 L${x + 3.8},-5 L${x + 3.9},0 L${x - 3.9},0 Z`, {
        ...gold(1.1, 1.6),
      });
    }
    blob(pen, E(-1.5, -29, 23, 12.5), { ...tone(COAT, 1.9), gap: 3.6 });
    blob(pen, "M7,-35 C5,-46 8,-55 14,-62 L28,-55 C24,-48 22,-42 22,-31 Z", {
      ...tone(COAT, 1.8),
      gap: 3.6,
    });
    // a big saddle cloth with cloud scrolls and a gold hem, saddle on top
    const cloth = "M-19,-39 Q-3,-42.5 12,-39 L14.5,-17 Q-2,-12 -20,-17 Z";
    blob(pen, cloth, side(p, 1.8));
    clipped(pen, cloth, () => {
      for (const [cx, cy] of [
        [-10, -29],
        [4, -27],
      ] as const)
        plain(
          pen,
          `M${cx - 4},${cy + 2} C${cx - 5},${cy - 4} ${cx + 3},${cy - 5} ${cx + 3},${cy} C${cx + 3},${cy + 3} ${cx - 1},${cy + 3} ${cx - 1},${cy}`,
          p.light,
          1.4
        );
    });
    blob(
      pen,
      "M-20,-19.5 Q-2,-14.5 14.3,-19.5 L14.5,-17 Q-2,-12 -20,-17 Z",
      gold(1, 1.6)
    );
    blob(
      pen,
      "M-14,-39.5 Q-14,-46 -9,-43.5 Q-2,-41 4,-43.5 Q9,-46 9.5,-39.5 Q-2,-41.5 -14,-39.5 Z",
      { fill: WOOD.fill, light: WOOD.light, stroke: WOOD.line, sw: 1.4, gap: 2 }
    );
    // mane (side colour)
    blob(
      pen,
      "M16,-71 L9,-69 L11,-64 L4,-61 L7.5,-56 L2,-52 L6,-48 L2,-43 L8,-39 C8,-50 11,-59 18,-65 Z",
      deep(p, 1.3)
    );
    // little dragon horns sweeping back (deer-like, with one branch)
    for (const dx of [0, 6])
      blob(
        pen,
        taper(
          [
            [18 + dx, -70],
            [16 + dx, -77],
            [11 + dx, -83],
            [6 + dx, -85],
          ],
          3.6,
          1.6
        ),
        tone(HORN, 1.1)
      );
    blob(
      pen,
      taper(
        [
          [21, -79],
          [24, -84],
          [24, -88],
        ],
        2.6,
        1.4
      ),
      tone(HORN, 1)
    );
    blob(pen, "M18,-69 L20,-79 L25.5,-70 Z", { ...tone(COAT, 1.4), gap: 2 });
    blob(pen, E(23, -61, 14.5, 12.5), { ...tone(COAT, 1.9), gap: 3.6 });
    blob(pen, E(34.5, -55.5, 9.5, 8), {
      fill: "#e8b9c4",
      light: "#fde6ec",
      stroke: COAT.line,
      sw: 1.7,
      gap: 3,
    });
    dot(pen, 38.5, -57, 1.4, 1.2, INK);
    blob(
      pen,
      "M14,-71 Q20,-75 26,-71 Q21,-69 19,-66 Q17,-69 14,-71 Z",
      deep(p, 1.1)
    );
    face(pen, 22, -61, 0.74);
  });

// ---------------------------------------------------------------- 车

/** 车 — 孙悟空: 直裰 + 虎皮裙, 金箍 on the head, 金箍棒 upright. */
const monkeyKing: Body = (pen, p) => {
  monkeyTail(pen, -12, -12, 1.05);
  // the staff: dark iron with a gold band at each end
  blob(pen, "M24.4,2 L24.4,-84 L28.6,-84 L28.6,2 Z", {
    fill: "#4a4550",
    light: "#8d8794",
    stroke: "#2a262e",
    sw: 1.3,
    gap: 2,
  });
  for (const [y0, y1] of [
    [-91, -80],
    [-4, 6],
  ] as const)
    blob(
      pen,
      `M23.4,${y1} L23.4,${y0} Q26.5,${y0 - 1.6} 29.6,${y0} L29.6,${y1} Q26.5,${y1 + 1.6} 23.4,${y1} Z`,
      gold(1.3, 1.6)
    );
  // legs + feet (fur)
  for (const x of [-6, 6])
    blob(
      pen,
      `M${x - 3.6},-11 L${x - 4},-1.5 Q${x},1 ${x + 4.6},-1.5 L${x + 3.6},-11 Z`,
      tone(FUR, 1.3)
    );
  // 直裰 (monk's robe) and the tiger-skin skirt tied over it
  const robe =
    "M-12,-33 C-15.5,-24 -17,-14 -16,-7 Q0,-4 16,-7 C17,-14 15.5,-24 12,-33 Q0,-30 -12,-33 Z";
  blob(pen, robe, side(p, 2));
  blob(pen, "M-1,-33 L4,-33 L-3,-21 Z", {
    light: WHITE,
    stroke: p.line,
    sw: 1.1,
  });
  const skirt =
    "M-15.5,-19 Q0,-15.5 15.5,-19 L17,-8 L12,-10 L8,-6 L3,-9.5 L-2,-6 L-7,-9.5 L-12,-6 L-17,-8.5 Z";
  blob(pen, skirt, tone(TIGER, 1.4));
  clipped(pen, skirt, () => {
    for (const x of [-11, -3, 5, 12])
      plain(pen, `M${x},-18 Q${x + 1.5},-14 ${x - 0.5},-11`, INK, 1.6);
  });
  blob(
    pen,
    "M-15.8,-21.5 Q0,-18 15.8,-21.5 L15.6,-18 Q0,-14.5 -15.6,-18 Z",
    deep(p, 1.2)
  );
  // left fist on the hip, right hand gripping the staff
  sleeve(
    pen,
    p,
    [
      [-11, -31],
      [-18, -25],
      [-15.5, -19],
    ],
    7,
    5.6
  );
  hand(pen, -14.5, -18, 3.4, MUZZLE);
  sleeve(
    pen,
    p,
    [
      [11, -31],
      [18, -33],
      [23, -38],
    ],
    7,
    5.6
  );
  hand(pen, 26.5, -40, 3.8, MUZZLE);
  // head + the golden headband (金箍)
  monkeyHead(pen, 0, -50, 1);
  blob(
    pen,
    "M-18.6,-56 Q0,-67 18.6,-56 L18.9,-52.5 Q0,-63.5 -18.9,-52.5 Z",
    gold(1.3, 1.8)
  );
  dot(pen, 0, -62, 1.5, 1.5, YEL.line);
  plain(pen, "M-10.5,-53 L-4,-50.5 M10.5,-53 L4,-50.5", INK, 1.5);
};

// ---------------------------------------------------------------- 炮

/** 炮 — 筋斗云: a big curly cloud that somersaults over other pieces. */
const cloud: Body = (pen, p) => {
  // two speed trails streaming out behind (to the left)
  for (const [y, len, w] of [
    [-40, 1, 7],
    [-22, 0.8, 6],
  ] as const)
    blob(
      pen,
      taper(
        [
          [-20, y],
          [-30, y + 1],
          [-38 * len - 2, y - 1],
          [-44 * len, y - 5],
        ],
        w,
        2.4
      ),
      deep(p, 1.4)
    );
  // the cloud: round puffs on top, a scalloped base sitting on the ground
  const body =
    "M-24,-30 C-36,-33 -36,-50 -24,-50 C-25,-64 -8,-70 -1,-60 C3,-75 25,-76 27,-60 C39,-63 46,-48 36,-40 C46,-34 43,-17 32,-17 " +
    "C33,-7 23,-1 16,-6 C12,0 2,1 -2,-5 C-7,1 -18,0 -19,-7 C-30,-5 -35,-18 -26,-22 C-30,-25 -29,-29 -24,-30 Z";
  blob(pen, body, { ...side(p, 2.1), gap: 3 });
  clipped(pen, body, () => {
    // 祥云 scrolls
    for (const [cx, cy, s] of [
      [-22, -40, 1],
      [28, -49, -1],
      [-4, -61, 1],
      [22, -12, -1],
      [-16, -13, 1],
    ] as const)
      plain(
        pen,
        `M${cx - 6 * s},${cy + 4} C${cx - 8 * s},${cy - 3} ${cx + 2 * s},${cy - 6} ${cx + 4 * s},${cy - 1} C${cx + 5 * s},${cy + 3} ${cx - 1 * s},${cy + 4} ${cx - 1 * s},${cy}`,
        p.dark,
        1.7
      );
  });
  dot(pen, -16, -54, 3, 1.8, WHITE, 0.8);
  face(pen, 5, -34, 1.05, "joy");
};

// ---------------------------------------------------------------- 兵 / 卒

/** 兵 / 卒 — 花果山小猴: a little monkey in a vest holding up a big peach. */
const littleMonkey: Body = (pen, p) => {
  monkeyTail(pen, -10, -10, 0.95);
  for (const x of [-5.5, 5.5])
    blob(
      pen,
      `M${x - 3.4},-10 L${x - 3.8},-1.5 Q${x},1 ${x + 4.4},-1.5 L${x + 3.4},-10 Z`,
      tone(FUR, 1.3)
    );
  // vest + shorts in the side colour
  const vest =
    "M-11,-30 C-13.5,-22 -14.5,-14 -13,-7 Q0,-4.5 13,-7 C14.5,-14 13.5,-22 11,-30 Q0,-27.5 -11,-30 Z";
  blob(pen, vest, side(p, 1.9));
  blob(pen, E(0, -19, 6.5, 7), { ...tone(MUZZLE, 1.2), gap: 3.4 });
  blob(
    pen,
    "M-13.5,-12 Q0,-9 13.5,-12 L13.4,-8.5 Q0,-5.5 -13.4,-8.5 Z",
    deep(p, 1.1)
  );
  // arms up holding the peach over the head-side
  sleeve(
    pen,
    p,
    [
      [-10, -28],
      [-16, -24],
      [-14, -17],
    ],
    6,
    5
  );
  hand(pen, -13, -15.5, 3.2, MUZZLE);
  sleeve(
    pen,
    p,
    [
      [10, -28],
      [17, -33],
      [21, -40],
    ],
    6,
    5
  );
  // the peach
  group(pen, 24, -54, 0.15, () => {
    blob(
      pen,
      "M0,9 C-11,8 -14,-3 -8,-9 C-5,-12 -1,-11 0,-9 C1,-11 5,-12 8,-9 C14,-3 11,8 0,9 Z",
      { ...tone(PEACH, 1.5), gap: 2.6 }
    );
    plain(pen, "M0,-9 Q-2,0 0,8", PEACH.line, 1.1);
    dot(pen, -5, -3, 3, 2, WHITE, 0.6);
    for (const s of [-1, 1])
      blob(
        pen,
        `M0,-9 C${s * 4},-14 ${s * 9},-14 ${s * 11},-11 C${s * 8},-8 ${s * 4},-8 0,-9 Z`,
        { ...tone(LEAF, 1.1), gap: 1.8 }
      );
  });
  hand(pen, 21, -42.5, 3.2, MUZZLE);
  monkeyHead(pen, 0, -46, 0.9);
};

// ---------------------------------------------------------------- 后

/** 后 (chess queen) — 女儿国国王: tiara on a high bun, long robe, round fan. */
const queen: Body = (pen, p) => {
  // the round fan (团扇) in her right hand
  line(
    pen,
    [
      [27, -31],
      [27, -44],
    ],
    { stroke: WOOD.fill, sw: 2 }
  );
  blob(pen, E(27, -55, 10, 10.5), {
    fill: "#f3c96b",
    light: "#fff4d6",
    stroke: YEL.line,
    sw: 1.5,
    gap: 3.6,
  });
  // a little plum blossom painted on the fan
  for (let i = 0; i < 5; i++) {
    const t = (i / 5) * Math.PI * 2 - Math.PI / 2;
    dot(
      pen,
      27 + Math.cos(t) * 3.4,
      -55 + Math.sin(t) * 3.4,
      2.3,
      2.3,
      p.main,
      0.9
    );
  }
  dot(pen, 27, -55, 1.4, 1.4, YEL.fill);
  // long robe with a cape behind
  blob(
    pen,
    "M-12,-31 C-19,-24 -24,-12 -25.5,-2 Q0,2 25.5,-2 C24,-12 19,-24 12,-31 Z",
    { ...deep(p, 1.9), gap: 2.8 }
  );
  const dress =
    "M-11,-31 C-15,-22 -19,-10 -20,-1 Q0,2.5 20,-1 C19,-10 15,-22 11,-31 Q0,-28 -11,-31 Z";
  blob(pen, dress, side(p, 1.9));
  clipped(pen, dress, () => {
    blob(pen, "M-24,-5 Q0,-1.5 24,-5 L24,4 L-24,4 Z", gold(0, 2));
    plain(pen, "M0,-28 L0,-2", p.dark, 1.2);
  });
  blob(
    pen,
    "M-13,-19 Q0,-15.5 13,-19 L13.4,-15 Q0,-11.5 -13.4,-15 Z",
    gold(1.2, 2)
  );
  blob(pen, "M-6,-30.5 Q0,-24 6,-30.5 Q0,-27.5 -6,-30.5 Z", {
    light: WHITE,
    stroke: p.line,
    sw: 1.1,
  });
  // wide sleeves: one hanging, one raised to the fan
  blob(
    pen,
    "M-10,-30 C-19,-28 -24,-19 -24,-10 Q-18.5,-6.5 -13.5,-10 C-13.5,-17 -12,-22 -8,-25 Z",
    { ...side(p, 1.7), gap: 2.8 }
  );
  sleeve(
    pen,
    p,
    [
      [10, -29],
      [17, -30],
      [24, -33],
    ],
    7.5,
    8.5
  );
  hand(pen, 26.5, -33, 3.2);
  // head, hair, high bun with the tiara and two hairpins
  blob(pen, E(0, -69, 9.5, 8), { ...tone(HAIR, 1.4), gap: 2 });
  line(
    pen,
    [
      [4, -70],
      [14, -74],
    ],
    { stroke: YEL.fill, sw: 1.8 }
  );
  dot(pen, 14.5, -74.5, 2, 2, YEL.fill, 1, true);
  plain(pen, "M12,-73 L12,-67", YEL.line, 0.9);
  dot(pen, 12, -66, 1.5, 1.5, WHITE);
  head(pen, 0, -46, 18.5, 17);
  for (const s of [-1, 1])
    blob(
      pen,
      taper(
        [
          [s * 16, -53],
          [s * 19.5, -43],
          [s * 18.5, -34],
          [s * 20.5, -26],
        ],
        5.4,
        3
      ),
      { ...tone(HAIR, 1.2), gap: 2 }
    );
  blob(
    pen,
    "M-18,-46 C-18,-62 18,-62 18,-46 Q13,-53 6,-51 Q0,-58 -6,-51 Q-13,-53 -18,-46 Z",
    { ...tone(HAIR, 1.3), gap: 2 }
  );
  tiara(pen, 0, -60, 7.5);
  dot(pen, 0, -51.5, 1.3, 1.3, "#d6343e");
  face(pen, 0, -42, 0.86);
  for (const s of [-1, 1])
    plain(pen, `M${s * 8.4},-43.9 L${s * 10.8},-44.9`, INK, 1.1);
};

export default defineSet({
  id: "xiyou",
  bodies: {
    K: monk,
    A: sandy,
    B: pigsy,
    N: dragonHorse,
    R: monkeyKing,
    C: cloud,
    P: littleMonkey,
    Q: queen,
  },
  palette,
  // 木鱼 for the monk, 铃 for Sandy, a 小锣 when the Monkey King strikes, a
  // whoosh of the cloud, 叮咚 for the queen.
  sounds: { K: "woodblock", A: "bell", R: "gong", C: "whistle", Q: "dingdong" },
  anchors: {
    K: {
      top: [0, -63],
      eyes: [0, -43],
      mouth: [0, -37],
      neck: [0, -30],
      head: 40,
    },
    A: {
      top: [0, -67],
      eyes: [0, -50],
      mouth: [0, -42],
      neck: [0, -32],
      head: 40,
    },
    B: {
      top: [0, -67],
      eyes: [0, -51],
      mouth: [0, -40],
      neck: [0, -33],
      head: 42,
    },
    N: {
      top: [20, -73],
      eyes: [19, -61],
      mouth: [31, -52],
      neck: [15, -42],
      head: 26,
    },
    R: {
      top: [0, -67],
      eyes: [0, -48],
      mouth: [0, -42],
      neck: [0, -32],
      head: 40,
    },
    C: {
      top: [0, -66],
      eyes: [4, -35],
      mouth: [4, -29],
      neck: [4, -22],
      head: 46,
    },
    P: {
      top: [0, -61],
      eyes: [0, -44],
      mouth: [0, -39],
      neck: [0, -29],
      head: 36,
    },
    Q: {
      top: [0, -70],
      eyes: [0, -42],
      mouth: [0, -36.5],
      neck: [0, -29],
      head: 38,
    },
  },
});
