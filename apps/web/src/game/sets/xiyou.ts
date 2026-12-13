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
  plain,
  sidePalette,
  STEEL,
  taper,
  tiara,
  WHITE,
  WOOD,
  YEL,
} from "./kit";
import {
  BLACK_HAIR as HAIR,
  SKIN,
  deep,
  gold,
  hand,
  head,
  side,
  sleeve,
  tone,
} from "./pencils";
import { monkeyKing, cloud, littleMonkey } from "./xiyou-monkeys";

/** Sandy's flame-red hair and beard (「一头红焰发」 in the novel). */
const RED_HAIR = { fill: "#8f3a1e", light: "#c9744a", line: "#4a1a0c" };
/** Pigsy's pink skin. */
const PIG = { fill: "#ee9aa6", light: "#fde0e4", line: "#9a4a58" };
/** The white dragon horse. */
const COAT = { fill: "#c9cfdc", light: "#ffffff", line: "#5f6778" };
/** The dragon horse's horns. */
const HORN = { fill: "#d9a066", light: "#f8e3c4", line: "#7a4e24" };

/** Deeper vermilion vs indigo, like 古风小将. */
const palette = sidePalette({
  r: { main: "#de4a30", light: "#fbc2aa", dark: "#a8301c", line: "#80281a" },
  b: { main: "#3f56b8", light: "#c9d2f4", dark: "#25307e", line: "#1d2560" },
});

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
    tone(SKIN, 1.3, 2)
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
  blob(
    pen,
    "M-38,-43.5 Q0,-46.5 38,-43.5 L38,-40 Q0,-43 -38,-40 Z",
    tone(WOOD, 1.3, 2)
  );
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
      tone(RED_HAIR, 1.2, 1.8)
    );
  blob(
    pen,
    "M-13,-42 C-15,-36 -10,-30 0,-30 C10,-30 15,-36 13,-42 Q8,-38 4,-40 Q0,-37.5 -4,-40 Q-8,-38 -13,-42 Z",
    tone(RED_HAIR, 1.3, 1.8)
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
  blob(pen, "M17,-80 L39,-80 L39,-75.5 L17,-75.5 Z", tone(STEEL, 1.3, 2));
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
  blob(pen, E(0, -17, 9.5, 9), tone(PIG, 1.4, 3.4));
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
      tone(PIG, 1.5, 2.6)
    );
  dot(pen, -7.5, -51.5, 2.9, 3.4, INK);
  dot(pen, 7.5, -51.5, 2.9, 3.4, INK);
  dot(pen, -6.6, -52.8, 1.1, 1.1, "#fff");
  dot(pen, 8.4, -52.8, 1.1, 1.1, "#fff");
  for (const dx of [-13, 13]) dot(pen, dx, -45, 3.8, 2.4, BLUSH, 0.65);
  blob(pen, E(0, -43.5, 7.6, 5.4), tone(PIG, 1.5, 2.4));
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
        tone(COAT, 1.4, 2.6)
      );
      blob(pen, `M${x - 3.8},-5 L${x + 3.8},-5 L${x + 3.9},0 L${x - 3.9},0 Z`, {
        ...gold(1.1, 1.6),
      });
    }
    blob(pen, E(-1.5, -29, 23, 12.5), tone(COAT, 1.9, 3.6));
    blob(
      pen,
      "M7,-35 C5,-46 8,-55 14,-62 L28,-55 C24,-48 22,-42 22,-31 Z",
      tone(COAT, 1.8, 3.6)
    );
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
      tone(WOOD, 1.4, 2)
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
    blob(pen, "M18,-69 L20,-79 L25.5,-70 Z", tone(COAT, 1.4, 2));
    blob(pen, E(23, -61, 14.5, 12.5), tone(COAT, 1.9, 3.6));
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
    side(p, 1.7, 2.8)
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
  blob(pen, E(0, -69, 9.5, 8), tone(HAIR, 1.4, 2));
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
      tone(HAIR, 1.2, 2)
    );
  blob(
    pen,
    "M-18,-46 C-18,-62 18,-62 18,-46 Q13,-53 6,-51 Q0,-58 -6,-51 Q-13,-53 -18,-46 Z",
    tone(HAIR, 1.3, 2)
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
