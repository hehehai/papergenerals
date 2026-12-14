/** 古风小将 — the field army: cavalry, chariot, siege engine and infantry. */
import {
  type Body,
  blob,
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
  WOOD,
  YEL,
} from "./kit";
import {
  BLACK_HAIR as HAIR,
  deep,
  gold,
  hand,
  head,
  side,
  sleeve,
  tone,
} from "./pencils";

/** Cream horse coat and a grey stone. */
const COAT = { fill: "#dcc6a4", light: "#fff7ea", line: "#7a5a40" };
const STONE = { fill: "#8d8a90", light: "#d7d4da", line: "#4e4b52" };

/** A little tassel (缨): a bushy tuft hanging from (x, y). */
function tassel(pen: Pen, p: Pal, x: number, y: number, s = 1) {
  const k = (v: number) => v * s;
  blob(
    pen,
    `M${x - k(1.6)},${y} C${x - k(5)},${y + k(3)} ${x - k(6)},${y + k(9)} ${x - k(4)},${y + k(12)} ` +
      `Q${x - k(2)},${y + k(10)} ${x},${y + k(13)} Q${x + k(2)},${y + k(10)} ${x + k(4)},${y + k(12)} ` +
      `C${x + k(6)},${y + k(9)} ${x + k(5)},${y + k(3)} ${x + k(1.6)},${y} Z`,
    deep(p, 1.2, 1.8)
  );
}

// ---------------------------------------------------------------- 马

/** 马 — 战马 facing right: cream coat, saddle, side-colour trappings. */
export const warhorse: Body = (pen, p) =>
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
      deep(p, 1.5, 2)
    );
    // legs + hooves
    for (const x of [-17, -8, 7, 16]) {
      blob(
        pen,
        `M${x - 3.4},-22 L${x - 3.2},-2 L${x + 3.2},-2 L${x + 3.4},-22 Z`,
        tone(COAT, 1.4, 2.6)
      );
      blob(
        pen,
        `M${x - 3.8},-5 L${x + 3.8},-5 L${x + 3.9},0 L${x - 3.9},0 Z`,
        tone(HAIR, 1.1, 1.6)
      );
    }
    // body
    blob(pen, E(-1.5, -29, 23, 12.5), tone(COAT, 1.9, 3.6));
    // neck
    blob(
      pen,
      "M7,-35 C5,-46 8,-55 14,-62 L28,-55 C24,-48 22,-42 22,-31 Z",
      tone(COAT, 1.8, 3.6)
    );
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
      tone(WOOD, 1.4, 2)
    );
    // mane
    blob(
      pen,
      "M16,-71 L9,-69 L11,-64 L4,-61 L7.5,-56 L2,-52 L6,-48 L2,-43 L8,-39 C8,-50 11,-59 18,-65 Z",
      deep(p, 1.3, 1.8)
    );
    // chest strap with a tassel (缨)
    plain(pen, "M9,-38 Q17,-33 25,-36", WOOD.line, 1.6);
    tassel(pen, p, 20, -35, 0.85);
    // ear, head, muzzle
    blob(pen, "M14.5,-70 L16,-82 L22.5,-72 Z", tone(COAT, 1.4, 2));
    // plume between the ears
    group(pen, 21, -73, 0.25, () =>
      blob(
        pen,
        "M-1.6,0 C-6,-2 -7,-8 -3.5,-12 C-2,-9.5 0,-10.5 1,-13 C4,-10 6,-5 1.6,0 Z",
        deep(p, 1.3, 1.8)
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
    // forelock
    blob(
      pen,
      "M15,-71 Q20,-75 25,-71 Q21,-69 19,-66 Q17,-69 15,-71 Z",
      deep(p, 1.1, 1.6)
    );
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
export const chariot: Body = (pen, p) =>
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
      tone(WOOD, 1.4, 2.2)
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
    blob(
      pen,
      "M-26,-60.5 L13,-60.5 L13,-56.5 L-26,-56.5 Z",
      tone(WOOD, 1.3, 2)
    );
    blob(pen, "M-27,-50 L14,-50 L12,-24 Q-7,-21 -25,-24 Z", side(p, 2));
    blob(pen, "M-28,-52 L15,-52 L14.5,-47 L-27.5,-47 Z", deep(p, 1.5, 2));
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
    blob(
      pen,
      `${E(wx, wy, 15.2, 15.2)} ${E(wx, wy, 11.8, 11.8)}`,
      tone(WOOD, 1.5, 2)
    );
    blob(pen, E(wx, wy, 4.4, 4.4), gold(1.2, 1.6));
    dot(pen, wx, wy, 1.4, 1.4, YEL.line);
  });

// ---------------------------------------------------------------- 炮

/** 炮 — 投石机 (catapult): lacquered base with a face, arm, a big stone. */
export const catapult: Body = (pen, p) => {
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
    tone(WOOD, 1.5, 2.2)
  );
  group(pen, 15, -70, -0.78, () =>
    blob(pen, "M-7,-2 Q-7,4 0,4 Q7,4 7,-2 Z", tone(WOOD, 1.4, 2))
  );
  blob(
    pen,
    "M9,-78 C8,-85 14,-89 20,-87.5 C27,-86 29,-79 26,-74 C23,-70 15,-70 12,-72.5 C10,-74 9,-76 9,-78 Z",
    tone(STONE, 1.6, 2.6)
  );
  plain(pen, "M14,-82 Q17,-84 19,-82 M20,-77 Q22,-78 23,-76", STONE.line, 1);
  // frame post with a padded crossbar the arm rests on
  blob(pen, "M-0.5,-34 L1,-56 L5,-56 L6.5,-34 Z", tone(WOOD, 1.4, 2));
  blob(pen, E(3, -57, 6.5, 3.6), deep(p, 1.3, 1.8));
  // winch rope from the arm to the base
  plain(pen, "M-15,-38 Q-18,-36 -21,-34", "#b39b74", 1.4);
  // wheels
  for (const x of [-15, 14]) {
    blob(pen, E(x, -8, 8, 8), tone(WOOD, 1.6, 2.4));
    plain(pen, `M${x - 6},-8 L${x + 6},-8 M${x},-14 L${x},-2`, WOOD.line, 1.2);
    dot(pen, x, -8, 2.2, 2.2, YEL.fill);
  }
  // lacquered base box
  blob(pen, "M-27,-34 Q0,-37 27,-34 L25,-12 Q0,-8.5 -25,-12 Z", side(p, 2));
  blob(
    pen,
    "M-28.5,-36.5 Q0,-39.5 28.5,-36.5 L28,-32 Q0,-35 -28,-32 Z",
    deep(p, 1.4, 2)
  );
  // pivot peg
  blob(pen, E(-20, -34.5, 3.6, 3.6), gold(1.1, 1.6));
  face(pen, 0, -24, 0.86);
};

// ---------------------------------------------------------------- 兵 / 卒

/** 兵 / 卒 — 小兵: tasseled spear, round shield, little helmet. */
export const soldier: Body = (pen, p) => {
  // spear
  line(
    pen,
    [
      [24, 1],
      [26.8, -72],
    ],
    { stroke: WOOD.fill, sw: 2.6 }
  );
  blob(
    pen,
    "M26.8,-71 L22.8,-76 L27.2,-85.5 L31.3,-75.5 Z",
    tone(STEEL, 1.4, 2.2)
  );
  tassel(pen, p, 26.8, -72.5, 0.95);
  // boots + tunic
  for (const x of [-5.5, 5.5])
    blob(
      pen,
      `M${x - 3.8},-9 L${x - 4},-1 Q${x},1 ${x + 4.5},-1 L${x + 3.8},-9 Z`,
      tone(HAIR, 1.3, 2)
    );
  const tunic =
    "M-11,-31 C-13.5,-23 -14.5,-14 -13,-7 Q0,-4.5 13,-7 C14.5,-14 13.5,-23 11,-31 Q0,-28.5 -11,-31 Z";
  blob(pen, tunic, side(p, 1.9));
  blob(
    pen,
    "M-13.5,-15 Q0,-12 13.5,-15 L13.6,-11.5 Q0,-8.5 -13.6,-11.5 Z",
    tone(WOOD, 1.1, 1.8)
  );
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
      tone(HAIR, 1.1, 1.6)
    );
  group(pen, 0, -68.5, 0.18, () => {
    blob(
      pen,
      "M-1.5,0 C-5,-1.5 -6,-6.5 -3,-9.5 C-1.5,-7.5 0,-8.5 1,-10.5 C3.5,-8 5.5,-3.5 1.5,0 Z",
      deep(p, 1.2, 1.6)
    );
  });
  blob(
    pen,
    "M-19,-51 C-19.5,-63 -10,-69 0,-69 C10,-69 19.5,-63 19,-51 Q0,-55 -19,-51 Z",
    tone(STEEL, 1.8, 2.6)
  );
  blob(
    pen,
    "M-20,-53 Q0,-57.5 20,-53 L20,-49.5 Q0,-54 -20,-49.5 Z",
    side(p, 1.3)
  );
  dot(pen, -6, -63, 2.2, 1.5, WHITE, 0.8);
  face(pen, 0, -42.5, 0.86);
};
