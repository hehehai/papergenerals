/**
 * 龙与骑士 — a generic storybook medieval kingdom, drawn as our own chibi
 * characters (docs/套装与贴纸开发.md §6, IP 安全): no house sigils or real /
 * fictional coats of arms (shields and cloths only carry simple chevrons,
 * diamonds and stars), no throne of swords, no specific dragon, wizard or
 * knight from any book, film, show or game.
 * 帅/将 国王 (big crown, ermine-trimmed cape, orb sceptre, round beard) ·
 * 仕/士 骑士卫兵 (open helm with a plume, kite shield with a chevron) ·
 * 相/象 小魔法师 (starry pointed hat, crystal staff) · 马 披甲战马 (caparison,
 * steel face plate, plume) · 车 城堡塔楼 (the chess rook's own tower:
 * battlements, a banner, a door) · 炮 小龙 (a baby dragon: the red side puffs
 * fire, the blue side puffs frost) · 兵/卒 小侍从 (pot helmet, wooden sword) ·
 * 后 (chess queen) 王后 (tiara, braid, long gown, a rose).
 * Cloaks, tunics, the caparison, the tower and the dragon take the side
 * colour, so red vs blue reads at a glance.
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
  WOOD,
  YEL,
} from "./kit";

type Tone = { fill: string; light: string; line: string };
const SKIN: Tone = { fill: "#efb48c", light: "#fde4cc", line: "#8a5a3c" };
const HAIR: Tone = { fill: "#8a5a2e", light: "#d9a86c", line: "#4e3018" };
const BEARD: Tone = { fill: "#a8743c", light: "#ecc58a", line: "#5a3a18" };
const STEELT: Tone = { fill: STEEL.fill, light: STEEL.light, line: STEEL.line };
const WOODT: Tone = { fill: WOOD.fill, light: WOOD.light, line: WOOD.line };
const BOOT: Tone = { fill: "#5a4636", light: "#9c8470", line: "#2e2218" };
/** The horse's coat, the dragon's belly. */
const COAT: Tone = { fill: "#c9a77c", light: "#fbefdc", line: "#6e5034" };
const BELLY: Tone = { fill: "#e7c47c", light: "#fff2cc", line: "#7a5a20" };
const FIRE: Tone = { fill: "#f08c00", light: "#ffe066", line: "#a0420a" };
const FROST: Tone = { fill: "#74c0fc", light: "#e7f5ff", line: "#1c5a8a" };
const ROSE: Tone = { fill: "#e64980", light: "#ffd6e7", line: "#8a1f48" };

/** Storybook red vs royal blue. */
const palette = sidePalette({
  r: { main: "#d9472f", light: "#fbc4ae", dark: "#a12e1c", line: "#7a2418" },
  b: { main: "#3e5bc0", light: "#cdd6f6", dark: "#26338a", line: "#1c2462" },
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
const gold = (sw = 1.3, gap = 1.8) => ({
  fill: YEL.fill,
  light: YEL.light,
  stroke: YEL.line,
  sw,
  gap,
});
const tone = (c: Tone, sw = 1.6, gap = 3) => ({
  fill: c.fill,
  light: c.light,
  stroke: c.line,
  sw,
  gap,
});

function head(pen: Pen, x: number, y: number, rx: number, ry: number) {
  blob(pen, E(x, y, rx, ry), { ...tone(SKIN, 1.9, 4.6), fw: 0.8 });
}
function hand(pen: Pen, x: number, y: number, r = 3.5) {
  blob(pen, E(x, y, r, r * 0.95), { ...tone(SKIN, 1.4, 2.4), fw: 0.8 });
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
function boots(pen: Pen, dx = 6) {
  for (const x of [-dx, dx])
    blob(
      pen,
      `M${x - 4},-10 L${x - 4.2},-1 Q${x},1 ${x + 4.8},-1 L${x + 4},-10 Z`,
      tone(BOOT, 1.3, 2)
    );
}
/** White fur trim with little black ermine tails. */
function ermine(pen: Pen, d: string, spots: [number, number][]) {
  blob(pen, d, {
    fill: "#d9d6dc",
    light: WHITE,
    stroke: "#5a5660",
    sw: 1.3,
    gap: 3.4,
  });
  for (const [x, y] of spots) dot(pen, x, y, 0.9, 1.6, INK);
}

// ---------------------------------------------------------------- 帅 / 将

/** 帅 / 将 — 国王: big crown, ermine-trimmed cape, orb sceptre, round beard. */
const king: Body = (pen, p) => {
  // cape flaring behind
  blob(
    pen,
    "M-12,-34 C-21,-27 -26,-13 -26.5,-2 Q0,2 26.5,-2 C26,-13 21,-27 12,-34 Z",
    { ...deep(p, 1.9), gap: 2.8 }
  );
  ermine(pen, "M-27,-6 Q0,-1 27,-6 L26.5,-1 Q0,3 -26.5,-1 Z", [
    [-20, -3],
    [-8, -1.5],
    [5, -1.5],
    [18, -3],
  ]);
  boots(pen);
  // robe
  const robe =
    "M-12,-33 C-15,-24 -16,-14 -15,-8 Q0,-5 15,-8 C16,-14 15,-24 12,-33 Q0,-30 -12,-33 Z";
  blob(pen, robe, side(p));
  plain(pen, "M0,-31 L0,-8", p.dark, 1.2);
  blob(
    pen,
    "M-15.5,-17 Q0,-13.5 15.5,-17 L15.5,-13 Q0,-9.5 -15.5,-13 Z",
    gold(1.2, 1.8)
  );
  // ermine collar
  ermine(
    pen,
    "M-13,-35 Q0,-29 13,-35 Q15,-30 11,-27 Q0,-23 -11,-27 Q-15,-30 -13,-35 Z",
    [
      [-8, -29],
      [0, -27],
      [8, -29],
    ]
  );
  // sceptre (gold rod, orb with a cross-free star tip)
  line(
    pen,
    [
      [24, -14],
      [26, -62],
    ],
    { stroke: YEL.line, sw: 2.6 }
  );
  blob(pen, E(26, -66, 5, 5), gold(1.3, 1.6));
  dot(pen, 24.5, -67.5, 1.5, 1.5, WHITE, 0.9);
  dot(pen, 26, -73, 1.8, 1.8, YEL.fill, 1, true);
  sleeve(
    pen,
    p,
    [
      [11, -31],
      [18, -31],
      [23, -36],
    ],
    7.5,
    6.5
  );
  hand(pen, 25, -37);
  sleeve(
    pen,
    p,
    [
      [-11, -31],
      [-18, -25],
      [-15, -18],
    ],
    7.5,
    6.5
  );
  hand(pen, -14.5, -17);
  // head, round beard, big crown
  head(pen, 0, -49, 19, 17.5);
  blob(
    pen,
    "M-15,-46 C-17,-37 -10,-29 0,-29 C10,-29 17,-37 15,-46 Q9,-40 4,-42 Q0,-39 -4,-42 Q-9,-40 -15,-46 Z",
    tone(BEARD, 1.4, 2)
  );
  for (const s of [-1, 1])
    blob(
      pen,
      `M${s * 18},-56 C${s * 21},-52 ${s * 20},-46 ${s * 17},-44 L${s * 15},-52 Z`,
      tone(BEARD, 1.1, 1.8)
    );
  blob(
    pen,
    "M-17,-60 L-19,-77 L-10,-68 L-4,-81 L0,-72 L4,-81 L10,-68 L19,-77 L17,-60 Q0,-64 -17,-60 Z",
    gold(1.5, 2)
  );
  blob(
    pen,
    "M-17.5,-62 Q0,-66 17.5,-62 L17.5,-57.5 Q0,-61.5 -17.5,-57.5 Z",
    deep(p, 1.2)
  );
  for (const x of [-10, 0, 10]) dot(pen, x, -60.5, 1.6, 1.6, WHITE, 0.9);
  for (const [x, y] of [
    [-19, -78],
    [-4, -82],
    [4, -82],
    [19, -78],
  ] as const)
    dot(pen, x, y, 1.7, 1.7, YEL.fill, 1, true);
  dot(pen, 0, -69, 2, 2.2, p.main);
  face(pen, 0, -49, 0.86, "joy");
  plain(pen, "M-3.5,-41.5 Q0,-43 3.5,-41.5", BEARD.line, 1.3);
};

// ---------------------------------------------------------------- 仕 / 士

/** 仕 / 士 — 骑士卫兵: open helm with a plume, kite shield with a chevron. */
const knight: Body = (pen, p) => {
  // sword held up behind the shield arm
  group(pen, 22, -38, 0.12, () => {
    blob(
      pen,
      "M-1.8,-4 L-1.8,-30 L0,-34 L1.8,-30 L1.8,-4 Z",
      tone(STEELT, 1.3, 2)
    );
    blob(pen, "M-6,-5.5 L6,-5.5 L5.4,-2.5 L-5.4,-2.5 Z", gold(1.1, 1.6));
    blob(pen, "M-1.4,-2.5 L-1.4,4.5 L1.4,4.5 L1.4,-2.5 Z", tone(WOODT, 1));
  });
  boots(pen, 5.5);
  // tabard over mail
  blob(
    pen,
    "M-12,-32 C-14,-24 -15,-14 -14,-8 Q0,-5 14,-8 C15,-14 14,-24 12,-32 Q0,-29 -12,-32 Z",
    tone(STEELT, 1.8, 2.4)
  );
  const tabard = "M-9,-31 L9,-31 L10,-8 L5,-6 L0,-8 L-5,-6 L-10,-8 Z";
  blob(pen, tabard, side(p, 1.6));
  blob(
    pen,
    "M-13.5,-16 Q0,-13 13.5,-16 L13.5,-12.5 Q0,-9.5 -13.5,-12.5 Z",
    tone(WOODT, 1.1, 1.8)
  );
  sleeve(
    pen,
    p,
    [
      [10, -29],
      [17, -31],
      [21, -36],
    ],
    6.5,
    5.5
  );
  hand(pen, 22.5, -37.5, 3.3);
  // kite shield with a chevron
  const shield =
    "M-30,-36 Q-17,-40 -6,-36 C-6,-22 -10,-12 -18,-5 C-26,-12 -30,-22 -30,-36 Z";
  blob(pen, shield, side(p, 1.9));
  clipped(pen, shield, () =>
    blob(pen, "M-31,-20 L-18,-30 L-5,-20 L-5,-14 L-18,-24 L-31,-14 Z", {
      fill: YEL.fill,
      light: YEL.light,
      gap: 1.8,
    })
  );
  plain(pen, "M-30,-36 Q-17,-40 -6,-36", YEL.line, 1.4);
  // head in an open helm, plume on top
  group(pen, 2, -74, 0.15, () =>
    blob(
      pen,
      "M-2,0 C-9,-2 -11,-8 -7,-12 C-4,-9 -2,-10 0,-13 C2,-10 4,-9 7,-11 C10,-7 8,-2 2,0 Z",
      deep(p, 1.4)
    )
  );
  blob(
    pen,
    "M-20,-44 C-21,-60 -12,-72 0,-72 C12,-72 21,-60 20,-44 C20,-36 15,-31 12,-31 L-12,-31 C-15,-31 -20,-36 -20,-44 Z",
    tone(STEELT, 1.9, 2.6)
  );
  blob(pen, E(0, -47, 14, 13), { ...tone(SKIN, 1.6, 4.4), fw: 0.8 });
  plain(pen, "M0,-72 L0,-60", STEEL.line, 1.4);
  dot(pen, -9, -64, 2.4, 1.6, WHITE, 0.8);
  face(pen, 0, -46, 0.8);
};

// ---------------------------------------------------------------- 相 / 象

/** 相 / 象 — 小魔法师: starry pointed hat, a crystal staff, a starry robe. */
const wizard: Body = (pen, p) => {
  // staff with a glowing crystal
  blob(
    pen,
    taper(
      [
        [-25, 0],
        [-26, -40],
        [-25, -68],
      ],
      3.4,
      3
    ),
    tone(WOODT, 1.3, 2)
  );
  blob(pen, "M-25,-68 L-30,-75 L-25,-85 L-20,-75 Z", {
    fill: "#9775fa",
    light: "#e5dbff",
    stroke: "#4c2c99",
    sw: 1.4,
    gap: 2,
  });
  dot(pen, -26.5, -77, 1.4, 2.4, WHITE, 0.9);
  for (const [x, y] of [
    [-33, -82],
    [-17, -86],
  ] as const)
    dot(pen, x, y, 1.6, 1.6, YEL.fill, 1, true);
  // long robe with gold stars
  const robe =
    "M-12,-33 C-17,-24 -21,-11 -22,-1.5 Q0,2.5 22,-1.5 C21,-11 17,-24 12,-33 Q0,-30 -12,-33 Z";
  blob(pen, robe, side(p));
  clipped(pen, robe, () => {
    for (const [x, y] of [
      [-12, -10],
      [9, -18],
      [3, -6],
      [-6, -24],
      [14, -5],
    ] as const)
      plain(
        pen,
        `M${x},${y - 2.6} L${x},${y + 2.6} M${x - 2.6},${y} L${x + 2.6},${y}`,
        YEL.fill,
        1.4
      );
  });
  blob(
    pen,
    "M-15,-18 Q0,-14.5 15,-18 L15,-14 Q0,-10.5 -15,-14 Z",
    deep(p, 1.1)
  );
  sleeve(
    pen,
    p,
    [
      [-11, -31],
      [-18, -33],
      [-23, -38],
    ],
    7.5,
    8.5
  );
  hand(pen, -25, -38, 3.3);
  sleeve(
    pen,
    p,
    [
      [11, -31],
      [18, -26],
      [14, -19],
    ],
    7.5,
    8.5
  );
  hand(pen, 13, -18, 3.2);
  // head, hair tufts, the tall bent hat
  head(pen, 0, -47, 18.5, 16.5);
  for (const s of [-1, 1])
    blob(
      pen,
      `M${s * 17},-52 C${s * 21},-48 ${s * 20},-42 ${s * 17},-40 L${s * 14},-49 Z`,
      tone(HAIR, 1.1, 1.8)
    );
  const hat =
    "M-17,-57 C-12,-66 -8,-76 -2,-86 C2,-92 9,-94 15,-90 C10,-89 6,-86 5,-80 C6,-72 10,-64 17,-57 Z";
  blob(pen, hat, side(p, 1.9));
  clipped(pen, hat, () => {
    for (const [x, y] of [
      [-3, -70],
      [6, -62],
      [2, -80],
    ] as const)
      dot(pen, x, y, 1.8, 1.8, YEL.fill);
  });
  blob(
    pen,
    "M-24,-56 Q0,-62 24,-56 Q22,-52 0,-53.5 Q-22,-52 -24,-56 Z",
    deep(p, 1.5)
  );
  dot(pen, 15.5, -90.5, 2.4, 2.4, YEL.fill, 1, true);
  face(pen, 0, -44, 0.86, "joy");
};

// ---------------------------------------------------------------- 马

/** 马 — 披甲战马: caparison in the side colour, steel face plate, plume. */
const warhorse: Body = (pen, p) =>
  group(pen, -3, 0, 0, () => {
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
      tone(HAIR, 1.5, 2)
    );
    for (const x of [-17, -8, 7, 16]) {
      blob(
        pen,
        `M${x - 3.4},-14 L${x - 3.2},-2 L${x + 3.2},-2 L${x + 3.4},-14 Z`,
        tone(COAT, 1.4, 2.6)
      );
      blob(
        pen,
        `M${x - 3.8},-5 L${x + 3.8},-5 L${x + 3.9},0 L${x - 3.9},0 Z`,
        tone(BOOT, 1.1, 1.6)
      );
    }
    blob(pen, E(-1.5, -29, 23, 12.5), tone(COAT, 1.9, 3.6));
    blob(
      pen,
      "M7,-35 C5,-46 8,-55 14,-62 L28,-55 C24,-48 22,-42 22,-31 Z",
      tone(COAT, 1.8, 3.6)
    );
    // caparison: a long side-colour cloth with diamonds and a scalloped hem
    const cloth =
      "M-26,-38 Q-2,-44 22,-36 L24,-14 Q20,-11 17,-14 Q13,-11 9,-14 Q5,-11 1,-14 Q-3,-11 -7,-14 Q-11,-11 -15,-14 Q-19,-11 -23,-14 Q-26,-12 -27,-15 Z";
    blob(pen, cloth, side(p, 1.8));
    clipped(pen, cloth, () => {
      for (const x of [-16, -2, 12])
        blob(pen, `M${x},-33 L${x + 4},-27 L${x},-21 L${x - 4},-27 Z`, {
          fill: YEL.fill,
          light: YEL.light,
          gap: 1.6,
        });
    });
    blob(
      pen,
      "M-12,-41 Q-12,-47 -7,-45 Q-1,-42 5,-45 Q10,-47 10,-40 Q-1,-42 -12,-41 Z",
      tone(WOODT, 1.4, 2)
    );
    // mane
    blob(
      pen,
      "M16,-71 L9,-69 L11,-64 L4,-61 L7.5,-56 L2,-52 L6,-48 L2,-43 L8,-39 C8,-50 11,-59 18,-65 Z",
      tone(HAIR, 1.3, 1.8)
    );
    // neck armour in the side colour
    blob(
      pen,
      "M8,-38 C7,-47 10,-54 15,-60 L25,-54 C22,-48 21,-43 21,-36 Z",
      deep(p, 1.5)
    );
    blob(pen, "M14.5,-70 L16,-81 L22.5,-72 Z", tone(COAT, 1.4, 2));
    // plume
    group(pen, 21, -74, 0.25, () =>
      blob(
        pen,
        "M-1.6,0 C-6,-2 -7,-8 -3.5,-12 C-2,-9.5 0,-10.5 1,-13 C4,-10 6,-5 1.6,0 Z",
        deep(p, 1.3)
      )
    );
    blob(pen, E(23, -61, 14.5, 12.5), tone(COAT, 1.9, 3.6));
    blob(pen, E(34.5, -55.5, 9.5, 8), {
      fill: "#e8b9a4",
      light: "#fde6dc",
      stroke: COAT.line,
      sw: 1.7,
      gap: 3,
    });
    dot(pen, 38.5, -57, 1.4, 1.2, INK);
    // a small steel crest on the forehead
    blob(
      pen,
      "M17,-71 Q22,-73 26,-69 L24,-64 Q20,-66 17,-71 Z",
      tone(STEELT, 1.2, 2)
    );
    face(pen, 22, -60, 0.74);
  });

// ---------------------------------------------------------------- 车

/** 车 — 城堡塔楼: a round tower with battlements, a banner and a door. */
const tower: Body = (pen, p) => {
  // banner on top
  line(
    pen,
    [
      [0, -70],
      [0, -92],
    ],
    { stroke: WOOD.fill, sw: 2.2 }
  );
  blob(
    pen,
    "M0,-91 Q9,-93 17,-89 L13,-85 L17,-81 Q9,-84 0,-82 Z",
    gold(1.2, 1.6)
  );
  // walls (side-colour bricks)
  const wall = "M-19,-58 L19,-58 L22,-2 Q0,1 -22,-2 Z";
  blob(pen, wall, side(p));
  clipped(pen, wall, () => {
    for (let r = 0; r < 7; r++) {
      const y = -52 + r * 7.5;
      plain(pen, `M-24,${y} L24,${y}`, p.dark, 1);
      for (let x = -20 + (r % 2) * 5; x < 24; x += 10)
        plain(pen, `M${x},${y} L${x},${y + 7.5}`, p.dark, 1);
    }
  });
  // battlements
  blob(
    pen,
    "M-24,-58 L-24,-71 L-15,-71 L-15,-65 L-5,-65 L-5,-71 L5,-71 L5,-65 L15,-65 L15,-71 L24,-71 L24,-58 Q0,-55 -24,-58 Z",
    deep(p, 1.8)
  );
  // face in a window band, arched door
  blob(pen, "M-15,-50 Q0,-54 15,-50 L15,-30 Q0,-27 -15,-30 Z", {
    light: "#fff6e0",
    stroke: p.line,
    sw: 1.4,
  });
  face(pen, 0, -40, 0.86);
  blob(
    pen,
    "M-8,-1 L-8,-14 C-8,-22 8,-22 8,-14 L8,-1 Z",
    tone(WOODT, 1.6, 2.4)
  );
  plain(pen, "M0,-20 L0,-1", WOOD.line, 1.2);
  dot(pen, 4, -9, 1.2, 1.2, YEL.fill);
};

// ---------------------------------------------------------------- 炮

/** 炮 — 小龙: a sitting baby dragon; red puffs fire, blue puffs frost. */
const babyDragon: Body = (pen, p, s) => {
  const puff = s === "r" ? FIRE : FROST;
  // tail curling round the front
  blob(
    pen,
    taper(
      [
        [-12, -10],
        [-22, -6],
        [-28, -10],
        [-26, -17],
      ],
      7,
      3
    ),
    side(p, 1.6)
  );
  dot(pen, -27, -19, 2.4, 2.4, p.dark, 1, true);
  // wings
  for (const k of [-1, 1])
    blob(
      pen,
      `M${k * 9},-38 C${k * 16},-52 ${k * 28},-56 ${k * 31},-50 C${k * 27},-48 ${k * 27},-44 ${k * 29},-41 C${k * 24},-41 ${k * 22},-37 ${k * 23},-34 C${k * 18},-36 ${k * 14},-34 ${k * 9},-30 Z`,
      deep(p, 1.5)
    );
  // round body, belly plates, feet
  blob(
    pen,
    "M-15,-36 C-21,-26 -20,-10 -14,-3 Q0,0 14,-3 C20,-10 21,-26 15,-36 Z",
    side(p)
  );
  const belly =
    "M-8,-33 C-11,-24 -11,-12 -7,-5 Q0,-3 7,-5 C11,-12 11,-24 8,-33 Z";
  blob(pen, belly, tone(BELLY, 1.4, 3));
  clipped(pen, belly, () => {
    for (const y of [-27, -20, -13])
      plain(pen, `M-11,${y} Q0,${y + 2.5} 11,${y}`, BELLY.line, 1);
  });
  for (const x of [-8, 8]) blob(pen, E(x, -2.5, 5, 3), side(p, 1.4));
  // head, spikes, little horns
  for (const [x, y] of [
    [-6, -68],
    [0, -70],
    [6, -68],
  ] as const)
    blob(
      pen,
      `M${x - 3},${y + 3} L${x},${y - 3} L${x + 3},${y + 3} Z`,
      deep(p, 1.1)
    );
  for (const k of [-1, 1])
    blob(
      pen,
      taper(
        [
          [k * 10, -62],
          [k * 14, -68],
          [k * 17, -70],
        ],
        3.6,
        1.4
      ),
      tone(BELLY, 1.1, 1.6)
    );
  blob(pen, E(0, -50, 17, 15), side(p, 1.9));
  blob(pen, E(0, -44, 9.5, 6.5), tone(BELLY, 1.3, 3));
  dot(pen, -3, -45, 1, 1.4, INK);
  dot(pen, 3, -45, 1, 1.4, INK);
  face(pen, 0, -53, 0.78);
  // a puff of fire / frost out to the side (part of the paper)
  group(pen, 13, -45, -0.35, () => {
    blob(
      pen,
      "M0,0 C6,-4 12,-6 16,-3 C20,-8 28,-6 28,0 C33,2 32,9 26,9 C24,14 16,13 14,9 C9,10 4,6 0,0 Z",
      tone(puff, 1.4, 2.2)
    );
    if (s === "r") plain(pen, "M8,1 Q14,-2 20,2 Q24,4 22,6", "#e8590c", 1.4);
    else
      plain(
        pen,
        "M18,-1 L18,7 M14,3 L22,3 M15,0 L21,6 M21,0 L15,6",
        WHITE,
        1.3
      );
  });
};

// ---------------------------------------------------------------- 兵 / 卒

/** 兵 / 卒 — 小侍从: a pot helmet, a tunic and a wooden sword. */
const squire: Body = (pen, p) => {
  group(pen, 20, -26, -0.35, () => {
    blob(pen, "M-2,-2 L-2,-30 L0,-33 L2,-30 L2,-2 Z", tone(WOODT, 1.3, 2));
    blob(pen, "M-6,-3 L6,-3 L6,0 L-6,0 Z", tone(WOODT, 1.1, 1.6));
    blob(pen, "M-1.5,0 L-1.5,6 L1.5,6 L1.5,0 Z", tone(BOOT, 1));
  });
  boots(pen, 5.5);
  const tunic =
    "M-11,-30 C-13.5,-22 -14.5,-14 -13,-7 Q0,-4.5 13,-7 C14.5,-14 13.5,-22 11,-30 Q0,-27.5 -11,-30 Z";
  blob(pen, tunic, side(p, 1.9));
  clipped(pen, tunic, () =>
    blob(pen, "M-3,-29 L3,-29 L3,-6 L-3,-6 Z", {
      fill: YEL.fill,
      light: YEL.light,
      gap: 1.8,
    })
  );
  blob(
    pen,
    "M-13.5,-15 Q0,-12 13.5,-15 L13.6,-11.5 Q0,-8.5 -13.6,-11.5 Z",
    tone(WOODT, 1.1, 1.8)
  );
  sleeve(
    pen,
    p,
    [
      [10, -28],
      [16, -25],
      [19, -22],
    ],
    6,
    5.4
  );
  hand(pen, 19.5, -21.5, 3.2);
  sleeve(
    pen,
    p,
    [
      [-10, -28],
      [-16, -23],
      [-14, -17],
    ],
    6,
    5.4
  );
  hand(pen, -13.5, -16, 3.1);
  head(pen, 0, -45, 18, 16.5);
  for (const s of [-1, 1])
    blob(
      pen,
      `M${s * 17},-49 C${s * 19},-45 ${s * 18},-40 ${s * 15},-38 L${s * 13},-46 Z`,
      tone(HAIR, 1.1, 1.8)
    );
  // the pot helmet (kettle hat) with a wide brim
  blob(
    pen,
    "M-14,-55 C-14,-66 -7,-71 0,-71 C7,-71 14,-66 14,-55 Z",
    tone(STEELT, 1.8, 2.4)
  );
  blob(
    pen,
    "M-23,-54 Q0,-60 23,-54 Q22,-50 0,-52 Q-22,-50 -23,-54 Z",
    tone(STEELT, 1.6, 2)
  );
  dot(pen, -6, -64, 2.2, 1.5, WHITE, 0.8);
  face(pen, 0, -42.5, 0.86);
};

// ---------------------------------------------------------------- 后

/** 后 (chess queen) — 王后: tiara, a long braid, an ermine-trimmed gown, a rose. */
const queen: Body = (pen, p) => {
  // braid over the shoulder, down the back
  blob(
    pen,
    taper(
      [
        [-14, -50],
        [-20, -38],
        [-21, -26],
        [-19, -16],
      ],
      7,
      4
    ),
    tone(HAIR, 1.3, 2)
  );
  for (const y of [-40, -32, -24])
    plain(pen, `M-24,${y} Q-20,${y + 2.5} -16,${y}`, HAIR.line, 1);
  dot(pen, -19, -14, 2.6, 2.2, p.main, 1, true);
  const gown =
    "M-11,-31 C-16,-22 -21,-10 -23,-1 Q0,2.5 23,-1 C21,-10 16,-22 11,-31 Q0,-28 -11,-31 Z";
  blob(pen, gown, side(p));
  clipped(pen, gown, () => {
    plain(pen, "M-6,-20 Q-9,-10 -10,0 M6,-20 Q9,-10 10,0", p.dark, 1.2);
  });
  ermine(pen, "M-24,-5 Q0,-1 24,-5 L23.5,0 Q0,3.5 -23.5,0 Z", [
    [-16, -2.5],
    [-4, -1],
    [8, -1],
    [18, -2.5],
  ]);
  blob(
    pen,
    "M-13,-21 Q0,-17.5 13,-21 L13.3,-17 Q0,-13.5 -13.3,-17 Z",
    gold(1.2, 1.8)
  );
  // a rose held up
  sleeve(
    pen,
    p,
    [
      [10, -29],
      [17, -30],
      [21, -34],
    ],
    6.5,
    5.5
  );
  line(
    pen,
    [
      [23, -30],
      [24, -44],
    ],
    { stroke: "#4f7a34", sw: 1.8 }
  );
  blob(
    pen,
    "M24,-44 C18,-45 18,-52 22,-54 C24,-56 28,-55 29,-52 C31,-48 29,-44 24,-44 Z",
    tone(ROSE, 1.3, 1.8)
  );
  plain(pen, "M22,-50 Q25,-52 27,-49", ROSE.line, 1);
  hand(pen, 22.5, -35, 3.2);
  sleeve(
    pen,
    p,
    [
      [-10, -29],
      [-15, -23],
      [-11, -17],
    ],
    6.5,
    5.5
  );
  hand(pen, -10, -16.5, 3.1);
  head(pen, 0, -46, 18, 16.5);
  blob(
    pen,
    "M-18,-46 C-18,-62 18,-62 18,-46 Q13,-53 6,-51 Q0,-57 -6,-51 Q-13,-53 -18,-46 Z",
    tone(HAIR, 1.3, 2)
  );
  tiara(pen, 0, -59.5, 7.5);
  face(pen, 0, -42, 0.86);
  for (const k of [-1, 1])
    plain(pen, `M${k * 8.4},-43.9 L${k * 10.8},-44.9`, INK, 1.1);
};

export default defineSet({
  id: "knights",
  bodies: {
    K: king,
    A: knight,
    B: wizard,
    N: warhorse,
    R: tower,
    C: babyDragon,
    P: squire,
    Q: queen,
  },
  palette,
  sounds: { K: "bell", A: "drum", B: "dingdong", C: "roar", Q: "bell" },
  anchors: {
    K: {
      top: [0, -64],
      eyes: [0, -49],
      mouth: [0, -43],
      neck: [0, -32],
      head: 40,
    },
    A: {
      top: [0, -71],
      eyes: [0, -46],
      mouth: [0, -40],
      neck: [0, -31],
      head: 34,
    },
    B: {
      top: [0, -60],
      eyes: [0, -44],
      mouth: [0, -38],
      neck: [0, -31],
      head: 38,
      // the pointed hat: themes skip their hats
      hat: true,
    },
    N: {
      top: [20, -73],
      eyes: [19, -60],
      mouth: [31, -52],
      neck: [15, -42],
      head: 26,
    },
    R: {
      top: [0, -71],
      eyes: [0, -40],
      mouth: [0, -34],
      neck: [0, -28],
      head: 34,
    },
    C: {
      top: [0, -66],
      eyes: [0, -53],
      mouth: [0, -44],
      neck: [0, -34],
      head: 34,
    },
    P: {
      top: [0, -70],
      eyes: [0, -42.5],
      mouth: [0, -36.5],
      neck: [0, -29],
      head: 36,
    },
    Q: {
      top: [0, -66],
      eyes: [0, -42],
      mouth: [0, -36.5],
      neck: [0, -29],
      head: 36,
    },
  },
});
