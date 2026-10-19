/**
 * 甜品铺 — sweets from a little pastry shop, in the forest set's
 * colored-pencil look: 帅/将 strawberry-cake king · 仕/士 ice-cream cone ·
 * 相/象 caramel pudding · 马 iced gingerbread pony · 车 chocolate car on
 * biscuit wheels · 炮 popcorn machine · 兵/卒 gummy bear · 后 (chess queen)
 * cupcake queen.
 * Each sweet is strawberry red (red side) or blueberry blue (black side):
 * sponge, scoops, pudding, icing, candy shell, gummy — so the side reads at
 * a glance; cream, biscuit and chocolate are only trims.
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
  LEAF,
  line,
  type Pal,
  type Pen,
  plain,
  sidePalette,
  taper,
  tiara,
  WHITE,
  YEL,
} from "./kit";

/** Strawberry red vs blueberry blue (sponge, scoops, icing, gummy…). */
const PALETTE = sidePalette({
  r: { main: "#e44a52", light: "#fdd2cf", dark: "#b42a37", line: "#8c2330" },
  b: { main: "#4f63c6", light: "#d6dcf7", dark: "#2c3790", line: "#232b6e" },
});

/** Trims: whipped cream, biscuit / waffle, chocolate, caramel, glass. */
const CREAM = { fill: "#f1d6a8", light: WHITE, line: "#9a7650" };
const BISCUIT = { fill: "#d39a52", light: "#f7dca8", line: "#8a5a26" };
const CHOC = { fill: "#6e4129", light: "#b9845d", line: "#3f2414" };
const CARAMEL = { fill: "#b8702a", light: "#eab46a", line: "#74441a" };
const GINGER = { fill: "#b9773f", light: "#e2ad74", line: "#6e4220" };
const GLASS = "#eef6ff";
const STEEL_DARK = { fill: "#6c7080", light: "#c9ccd6", line: "#3d404c" };
/** The fruit on top: a strawberry (red side) or blueberries (black side). */
const STRAW = { fill: "#e0303f", light: "#ff9e9e", line: "#8c1f2c" };
const BLUEB = { fill: "#3b3d96", light: "#8d92d8", line: "#1e2060" };

/** A whipped-cream dollop (swirl) centred on (x, y), `s` = scale. */
function dollop(pen: Pen, x: number, y: number, s = 1) {
  blob(
    pen,
    `M${x - 7 * s},${y + 3 * s} C${x - 9 * s},${y - 3 * s} ${x - 4 * s},${y - 5 * s} ${x - 2 * s},${y - 5 * s} C${x - 2 * s},${y - 9 * s} ${x + 4 * s},${y - 10 * s} ${x + 3 * s},${y - 5 * s} C${x + 8 * s},${y - 5 * s} ${x + 9 * s},${y} ${x + 7 * s},${y + 3 * s} Q${x},${y + 5 * s} ${x - 7 * s},${y + 3 * s} Z`,
    {
      light: CREAM.light,
      fill: CREAM.fill,
      stroke: CREAM.line,
      sw: 1.3,
      gap: 3.4,
    }
  );
  plain(
    pen,
    `M${x - 4 * s},${y} Q${x},${y - 3 * s} ${x + 4 * s},${y}`,
    CREAM.line,
    0.9
  );
}

/** A cherry (with stem) sitting at (x, y) = its bottom. */
function cherry(pen: Pen, x: number, y: number, r = 5) {
  blob(
    pen,
    `M${x},${y - r * 1.6} Q${x + 2},${y - r * 2.6} ${x + 5},${y - r * 3}`,
    {
      stroke: LEAF.line,
      sw: 1.5,
    }
  );
  blob(pen, E(x, y - r, r, r), {
    fill: STRAW.fill,
    light: STRAW.light,
    stroke: STRAW.line,
    sw: 1.4,
    gap: 1.8,
  });
  dot(pen, x - r * 0.35, y - r * 1.35, r * 0.28, r * 0.22, "#fff", 0.9);
}

/** The fruit topping: strawberry (r) or a blueberry cluster (b), bottom at y. */
function fruit(pen: Pen, side: string, x: number, y: number) {
  if (side === "r") {
    // leaves first, the berry overlaps them
    blob(
      pen,
      `M${x - 9},${y - 19} L${x - 3},${y - 22} L${x},${y - 27} L${x + 3},${y - 22} L${x + 9},${y - 19} L${x},${y - 18} Z`,
      {
        fill: LEAF.fill,
        light: LEAF.light,
        stroke: LEAF.line,
        sw: 1.2,
        gap: 1.8,
      }
    );
    blob(
      pen,
      `M${x},${y} C${x - 8},${y - 3} ${x - 12},${y - 12} ${x - 10},${y - 17} C${x - 7},${y - 22} ${x + 7},${y - 22} ${x + 10},${y - 17} C${x + 12},${y - 12} ${x + 8},${y - 3} ${x},${y} Z`,
      {
        fill: STRAW.fill,
        light: STRAW.light,
        stroke: STRAW.line,
        sw: 1.5,
        gap: 2,
      }
    );
    for (const [dx, dy] of [
      [-5, -14],
      [0, -11],
      [5, -14],
      [-3, -6],
      [3, -6],
      [0, -17],
    ] as const)
      dot(pen, x + dx, y + dy, 0.9, 1.2, "#ffe9a0");
    // the leaves' tips show above
    blob(pen, `M${x - 4},${y - 19} L${x},${y - 25} L${x + 4},${y - 19}`, {
      stroke: LEAF.line,
      sw: 1.2,
    });
    return;
  }
  for (const [dx, dy, r] of [
    [-6, -6, 6.2],
    [6, -6, 6.2],
    [0, -15.5, 6.6],
  ] as const) {
    blob(pen, E(x + dx, y + dy, r, r), {
      fill: BLUEB.fill,
      light: BLUEB.light,
      stroke: BLUEB.line,
      sw: 1.4,
      gap: 1.8,
    });
    // the little star-shaped crown of a blueberry
    plain(
      pen,
      `M${x + dx - 1.6},${y + dy - 2.4} L${x + dx + 1.6},${y + dy - 2.4} M${x + dx},${y + dy - 4} L${x + dx},${y + dy - 0.8}`,
      BLUEB.line,
      1
    );
    dot(
      pen,
      x + dx - r * 0.4,
      y + dy + r * 0.25,
      r * 0.22,
      r * 0.16,
      "#fff",
      0.7
    );
  }
  // a mint leaf
  blob(
    pen,
    `M${x + 5},${y - 20} Q${x + 12},${y - 27} ${x + 15},${y - 21} Q${x + 10},${y - 17} ${x + 5},${y - 20} Z`,
    {
      fill: LEAF.fill,
      light: LEAF.light,
      stroke: LEAF.line,
      sw: 1.1,
      gap: 1.8,
    }
  );
}

// ---------------------------------------------------------------- 帅 / 将

/** 帅 / 将 — strawberry layer cake with a little crown on its berry. */
const cake: Body = (pen, p, side) => {
  // cake stand / plate
  blob(pen, "M-34,-6 Q0,-14 34,-6 Q34,1 0,2 Q-34,1 -34,-6 Z", {
    light: WHITE,
    fill: "#cfc8de",
    stroke: "#5f5a78",
    sw: 1.5,
    gap: 3,
  });
  // the cake: sponge in the side colour
  const body = "M-28,-44 L-28,-10 Q0,-2 28,-10 L28,-44 Z";
  blob(pen, body, { fill: p.main, light: p.light, stroke: p.line, sw: 2.1 });
  clipped(pen, body, () => {
    // cream filling with sliced fruit near the bottom
    blob(pen, "M-30,-17 Q0,-11 30,-17 L30,-11 Q0,-5 -30,-11 Z", {
      light: CREAM.light,
      fill: CREAM.fill,
      gap: 4,
    });
    for (const x of [-21, -7, 7, 21])
      dot(
        pen,
        x,
        -12.5 + Math.abs(x) * 0.03,
        3.2,
        2,
        side === "r" ? STRAW.fill : BLUEB.fill,
        0.85
      );
  });
  // top: frosting with cream drips over the edge
  blob(
    pen,
    "M-29,-44 C-29,-50 -15,-53 0,-53 C15,-53 29,-50 29,-44 L29,-38 Q26,-34 23,-38 Q20,-31 16,-37 Q12,-35 9,-39 Q5,-33 1,-38 Q-4,-35 -8,-38 Q-12,-31 -16,-37 Q-20,-34 -23,-38 Q-27,-33 -29,-38 Z",
    {
      light: CREAM.light,
      fill: CREAM.fill,
      stroke: CREAM.line,
      sw: 1.5,
      gap: 3.6,
    }
  );
  dollop(pen, -19, -51, 0.75);
  dollop(pen, 19, -51, 0.75);
  fruit(pen, side, 0, -47);
  // the crown, sitting on the fruit
  group(pen, 1, -71, 0.08, () => {
    blob(pen, "M-9,0 L-10,-11 L-5,-6 L0,-14 L5,-6 L10,-11 L9,0 Z", {
      fill: YEL.fill,
      light: YEL.light,
      stroke: YEL.line,
      sw: 1.4,
      gap: 1.8,
    });
    for (const [x, y] of [
      [-10, -12],
      [0, -15],
      [10, -12],
    ] as const)
      dot(pen, x, y, 1.5, 1.5, YEL.fill, 1, true);
    dot(pen, 0, -4, 1.6, 1.6, p.main);
  });
  face(pen, 0, -26, 1.02);
};

// ---------------------------------------------------------------- 仕 / 士

/** 仕 / 士 — two-scoop ice-cream cone with a cherry. */
const icecream: Body = (pen, p) => {
  // waffle cone
  const cone = "M-17,-36 L0,-1 L17,-36 Z";
  blob(pen, cone, {
    fill: BISCUIT.fill,
    light: BISCUIT.light,
    stroke: BISCUIT.line,
    sw: 1.8,
    gap: 3,
  });
  clipped(pen, cone, () => {
    for (let k = -30; k <= 30; k += 7) {
      plain(pen, `M${k - 12},-40 L${k + 12},0`, BISCUIT.line, 1);
      plain(pen, `M${k + 12},-40 L${k - 12},0`, BISCUIT.line, 1);
    }
  });
  // top scoop (darker) with sprinkles
  const top =
    "M-16,-62 C-17,-75 -8,-80 0,-80 C8,-80 17,-75 16,-62 Q8,-57 0,-58 Q-8,-57 -16,-62 Z";
  blob(pen, top, {
    fill: p.dark,
    light: p.light,
    stroke: p.line,
    sw: 1.8,
    gap: 2.6,
  });
  for (const [x, y, a, c] of [
    [-8, -71, 0.6, YEL.fill],
    [3, -75, -0.4, "#7fc8a9"],
    [9, -67, 0.9, WHITE],
    [-3, -65, -0.8, YEL.fill],
  ] as const)
    plain(
      pen,
      `M${x - Math.cos(a) * 1.8},${y - Math.sin(a) * 1.8} L${x + Math.cos(a) * 1.8},${y + Math.sin(a) * 1.8}`,
      c,
      1.6
    );
  cherry(pen, 1, -78.5, 4.6);
  // big bottom scoop, dripping over the cone
  blob(
    pen,
    "M-24,-44 C-25,-57 -13,-63 0,-63 C13,-63 25,-57 24,-44 Q23,-37 19,-39 Q17,-31 13,-36 Q9,-33 6,-37 Q2,-29 -2,-36 Q-6,-34 -9,-37 Q-13,-31 -16,-38 Q-21,-35 -22,-39 Q-24,-40 -24,-44 Z",
    { fill: p.main, light: p.light, stroke: p.line, sw: 2.1 }
  );
  plain(pen, "M-17,-55 Q-13,-59 -8,-60", "#ffffff", 2.2);
  face(pen, 0, -48, 0.95);
};

// ---------------------------------------------------------------- 相 / 象

/** 相 / 象 — wobbly pudding with a caramel top on a plate. */
const pudding: Body = (pen, p) => {
  blob(pen, "M-34,-5 Q0,-12 34,-5 Q33,1 0,2 Q-33,1 -34,-5 Z", {
    light: WHITE,
    fill: "#cfc8de",
    stroke: "#5f5a78",
    sw: 1.5,
    gap: 3,
  });
  // caramel puddle around the foot
  blob(pen, "M-30,-7 Q-31,-12 -24,-12 L24,-12 Q31,-12 30,-7 Q0,-2 -30,-7 Z", {
    fill: CARAMEL.fill,
    light: CARAMEL.light,
    stroke: CARAMEL.line,
    sw: 1.3,
    gap: 2.4,
  });
  const body =
    "M-17,-56 C-18,-60 18,-60 17,-56 L25,-15 Q26,-8 18,-8 L-18,-8 Q-26,-8 -25,-15 Z";
  blob(pen, body, { fill: p.main, light: p.light, stroke: p.line, sw: 2.1 });
  // caramel top dripping down the sides
  blob(
    pen,
    "M-18,-56 C-18,-62 18,-62 18,-56 L19,-50 Q17,-45 15,-49 Q13,-42 10,-48 Q6,-46 3,-49 Q0,-44 -3,-49 Q-7,-46 -10,-48 Q-13,-41 -16,-48 Q-18,-46 -19,-50 Z",
    {
      fill: CARAMEL.fill,
      light: CARAMEL.light,
      stroke: CARAMEL.line,
      sw: 1.6,
      gap: 2.2,
    }
  );
  plain(pen, "M-20,-30 Q-21,-22 -19,-15", "#ffffff", 2.2);
  dollop(pen, 0, -60, 0.9);
  cherry(pen, 1, -67, 4.6);
  face(pen, 0, -31, 1);
};

// ---------------------------------------------------------------- 马

/** One part of the iced cookie: icing in the side colour, gingerbread rim. */
function iced(pen: Pen, p: Pal, d: string, gap = 3.2) {
  blob(pen, d, {
    light: GINGER.light,
    stroke: GINGER.fill,
    sw: 5.2,
    rough: 0.7,
  });
  blob(pen, d, { fill: p.main, light: p.light, gap, op: 1 });
  plain(pen, d, GINGER.line, 0.9);
}

/** 马 — gingerbread pony cookie flooded with icing, piped white details. */
const pony: Body = (pen, p) => {
  // tail
  iced(
    pen,
    p,
    "M-24,-34 C-36,-38 -40,-26 -34,-16 C-32,-22 -28,-26 -22,-27 Z",
    2.4
  );
  // chunky legs
  for (const x of [-16, -6, 8, 18])
    iced(
      pen,
      p,
      `M${x - 4},-24 L${x - 4.5},-4 Q${x},-0.5 ${x + 4.5},-4 L${x + 4},-24 Z`,
      2.4
    );
  // body
  iced(pen, p, E(0, -30, 25, 13.5));
  // neck + head
  iced(
    pen,
    p,
    "M8,-36 C6,-50 8,-62 15,-70 C21,-78 35,-78 38.5,-69 C40.5,-62 35,-57.5 29,-58 C25,-52 24,-44 24,-36 Z"
  );
  // ear
  iced(pen, p, "M16,-72 L19,-84 L25,-73 Z", 2);
  // piped white icing: mane, hooves, saddle swirls
  plain(
    pen,
    "M14,-70 q-4,3 -2,6 q-4,3 -2,6 q-4,3 -2,6 q-4,3 -2,6 q-3,3 -1,6",
    WHITE,
    2.2
  );
  for (const x of [-16, -6, 8, 18])
    plain(pen, `M${x - 3},-7 q1.5,-2 3,0 q1.5,-2 3,0`, WHITE, 1.8);
  plain(pen, "M-12,-38 q4,4 8,0 q4,4 8,0 q4,4 8,0", WHITE, 2);
  for (const x of [-12, -4, 4]) dot(pen, x + 2, -33, 1.4, 1.4, YEL.light);
  // a gumdrop button and a little bow at the neck
  blob(pen, "M14,-44 L9,-49 L9,-39 Z M14,-44 L19,-49 L19,-39 Z", {
    fill: YEL.fill,
    light: YEL.light,
    stroke: YEL.line,
    sw: 1.1,
    gap: 1.6,
  });
  dot(pen, 35, -63, 1.4, 1.2, INK);
  face(pen, 26, -67, 0.78);
};

// ---------------------------------------------------------------- 车

/** A biscuit wheel with chocolate chips. */
function biscuit(pen: Pen, x: number, y: number, r: number) {
  blob(pen, E(x, y, r, r), {
    fill: BISCUIT.fill,
    light: BISCUIT.light,
    stroke: BISCUIT.line,
    sw: 1.7,
    gap: 2.6,
  });
  plain(pen, E(x, y, r * 0.72, r * 0.72), BISCUIT.line, 0.8);
  for (const [dx, dy] of [
    [-0.4, -0.35],
    [0.38, -0.3],
    [0, 0.42],
    [0.05, -0.02],
  ] as const)
    dot(pen, x + dx * r, y + dy * r, r * 0.13, r * 0.11, CHOC.fill);
}

/** 车 — candy-shelled chocolate-bar car on biscuit wheels. */
const car: Body = (pen, p) => {
  // chocolate cabin with a window
  blob(pen, "M-17,-40 C-16,-58 -8,-60 0,-60 C10,-60 18,-56 20,-40 Z", {
    fill: CHOC.fill,
    light: CHOC.light,
    stroke: CHOC.line,
    sw: 1.8,
    gap: 2.4,
  });
  blob(pen, "M-11,-42 C-10,-53 -5,-54 0,-54 C8,-54 13,-51 14,-42 Z", {
    light: GLASS,
    stroke: CHOC.line,
    sw: 1.2,
  });
  plain(pen, "M-6,-45 L-2,-51", "#ffffff", 1.8);
  dollop(pen, 1, -60, 0.8);
  cherry(pen, 2, -66, 4.4);
  // the car body: a chocolate bar in the side colour
  const body =
    "M-34,-18 C-35,-30 -32,-41 -22,-42 L24,-42 C33,-41 36,-30 35,-18 Q35,-11 28,-11 L-27,-11 Q-34,-11 -34,-18 Z";
  blob(pen, body, { fill: p.main, light: p.light, stroke: p.line, sw: 2.1 });
  clipped(pen, body, () => {
    // the bar's segments
    plain(pen, "M-16,-42 L-16,-11 M17,-42 L17,-11", p.dark, 1.6);
    plain(pen, "M-15,-40 L-15,-12 M18,-40 L18,-12", "#ffffff", 0.9);
    // chocolate drips from the top
    blob(
      pen,
      "M-36,-46 L36,-46 L36,-38 Q33,-34 31,-38 Q27,-32 24,-38 Q16,-35 12,-38 Q5,-33 0,-38 Q-6,-35 -12,-38 Q-18,-32 -23,-38 Q-29,-35 -36,-38 Z",
      { fill: CHOC.fill, light: CHOC.light, gap: 2.2 }
    );
    // headlight
    dot(pen, 31, -24, 2.6, 3.2, YEL.light);
  });
  blob(pen, body, { stroke: p.line, sw: 2.1 });
  biscuit(pen, -20, -10, 10);
  biscuit(pen, 20, -10, 10);
  face(pen, 1, -27, 0.92);
};

// ---------------------------------------------------------------- 炮

/** One popped kernel (a little cloud) centred on (x, y). */
const kernel = (x: number, y: number, r: number) =>
  `M${x - r},${y + r * 0.2} A${r * 0.55},${r * 0.55} 0 0 1 ${x - r * 0.4},${y - r * 0.7} A${r * 0.6},${r * 0.6} 0 0 1 ${x + r * 0.5},${y - r * 0.6} A${r * 0.55},${r * 0.55} 0 0 1 ${x + r},${y + r * 0.3} A${r * 0.6},${r * 0.6} 0 0 1 ${x},${y + r * 0.9} A${r * 0.55},${r * 0.55} 0 0 1 ${x - r},${y + r * 0.2} Z`;

function popcorn(pen: Pen, x: number, y: number, r: number) {
  blob(pen, kernel(x, y, r), {
    light: "#fffdf4",
    fill: "#f3cf6a",
    stroke: "#a07a36",
    sw: 1.2,
    gap: 3.6,
  });
  dot(pen, x + r * 0.15, y + r * 0.1, r * 0.18, r * 0.14, YEL.fill, 0.8);
}

/** 炮 — popcorn machine, kernels popping out of its roof. */
const popper: Body = (pen, p) => {
  // popcorn bursting out of the top (a chain, so it stays one piece)
  for (const [x, y, r] of [
    [-6, -70, 6],
    [6, -71, 6],
    [-2, -79, 5.4],
    [12, -80, 5],
    [-14, -77, 4.6],
    [5, -88, 4.4],
  ] as const)
    popcorn(pen, x, y, r);
  // roof
  const roof = "M-26,-58 L-18,-68 L18,-68 L26,-58 Z";
  blob(pen, roof, {
    fill: p.main,
    light: p.light,
    stroke: p.line,
    sw: 1.8,
    gap: 2.6,
  });
  clipped(pen, roof, () => {
    for (const x of [-16, -4, 8, 20])
      blob(pen, `M${x - 3},-56 L${x - 1},-70 L${x + 4},-70 L${x + 3},-56 Z`, {
        light: WHITE,
      });
  });
  blob(pen, roof, { stroke: p.line, sw: 1.8 });
  // glass case full of popcorn
  const glass = "M-22,-58 L22,-58 L22,-32 L-22,-32 Z";
  blob(pen, glass, { light: GLASS, stroke: p.line, sw: 1.6 });
  clipped(pen, glass, () => {
    for (const [x, y] of [
      [-16, -36],
      [-7, -35],
      [3, -36],
      [13, -35],
      [-11, -42],
      [0, -42],
      [10, -41],
      [18, -43],
      [-18, -44],
      [-4, -48],
    ] as const)
      popcorn(pen, x, y, 4.6);
    dot(pen, 0, -45, 24, 15, p.light, 0.35);
    plain(pen, "M-17,-54 L-11,-54 M15,-38 L18,-41", "#ffffff", 1.8);
  });
  // corner posts
  for (const x of [-22, 22])
    blob(
      pen,
      `M${x - 2.4},-58 L${x + 2.4},-58 L${x + 2.4},-31 L${x - 2.4},-31 Z`,
      {
        fill: p.dark,
        light: p.main,
        stroke: p.line,
        sw: 1.2,
        gap: 1.6,
      }
    );
  // cabinet (with the face) on little wheels
  for (const x of [-15, 15])
    blob(pen, E(x, -5, 5, 5), {
      fill: STEEL_DARK.fill,
      light: STEEL_DARK.light,
      stroke: STEEL_DARK.line,
      sw: 1.4,
      gap: 2,
    });
  const cab = "M-25,-32 L25,-32 L24,-8 Q0,-6 -24,-8 Z";
  blob(pen, cab, { fill: p.main, light: p.light, stroke: p.line, sw: 2.1 });
  // a crank on the side
  blob(pen, "M25,-24 L32,-24 L32,-17", { stroke: STEEL_DARK.line, sw: 2 });
  dot(pen, 32, -16, 2.2, 2.2, YEL.fill, 1, true);
  face(pen, 0, -22, 0.9);
};

// ---------------------------------------------------------------- 兵 / 卒

/** 兵 / 卒 — a jelly gummy bear, see-through in the side colour. */
const gummy: Body = (pen, p) => {
  const g = { fill: p.main, light: p.light, stroke: p.line, gap: 4.2 };
  // legs, arms
  for (const s of [-1, 1]) {
    blob(pen, E(s * 10, -7, 8, 7), { ...g, sw: 1.8 });
    blob(
      pen,
      taper(
        [
          [s * 13, -32],
          [s * 20, -27],
          [s * 22, -21],
        ],
        9,
        8
      ),
      {
        ...g,
        sw: 1.7,
      }
    );
  }
  // body
  const body =
    "M-16,-36 C-21,-26 -20,-10 -10,-7 L10,-7 C20,-10 21,-26 16,-36 Z";
  blob(pen, body, { ...g, sw: 2 });
  dot(pen, 0, -21, 8, 9, "#ffffff", 0.3);
  // ears + head
  for (const s of [-1, 1])
    blob(pen, E(s * 15, -63, 6.5, 6.5), { ...g, sw: 1.8 });
  blob(pen, E(0, -50, 20, 16), { ...g, sw: 2.1 });
  // jelly shine
  plain(pen, "M-13,-59 Q-9,-63 -4,-64", "#ffffff", 2.4);
  plain(pen, "M-13,-28 L-13,-20", "#ffffff", 2);
  dot(pen, 13, -63, 1.6, 1.6, "#ffffff", 0.8);
  // snout
  blob(pen, E(0, -44, 6.5, 4.6), {
    light: p.light,
    stroke: p.line,
    sw: 1.1,
    op: 0.9,
  });
  dot(pen, 0, -46, 2, 1.4, INK);
  plain(pen, "M-2.6,-42.5 Q0,-40.5 0,-43 Q0,-40.5 2.6,-42.5", INK, 1.1);
  for (const dx of [-7.5, 7.5]) {
    dot(pen, dx, -51, 2.6, 3.2, INK);
    dot(pen, dx + 0.9, -52.3, 1, 1, "#fff");
  }
  for (const dx of [-13, 13]) dot(pen, dx, -45.5, 3.6, 2.2, "#f07a8a", 0.65);
};

// ---------------------------------------------------------------- 后

/** 后 (chess queen) — cupcake queen: swirl of frosting, tiara, lollipop sceptre. */
const cupcake: Body = (pen, p, side) => {
  // lollipop sceptre (behind, on the right)
  line(
    pen,
    [
      [25, -3],
      [28, -46],
    ],
    { stroke: "#efe6d2", sw: 2.6 }
  );
  const pop = E(28.5, -52, 8, 8);
  blob(pen, pop, { light: WHITE, fill: YEL.light, stroke: p.line, sw: 1.5 });
  plain(
    pen,
    "M28.5,-52 m-1,0 a1.5,1.5 0 1 1 3,0 a3,3 0 1 1 -6,0 a4.6,4.6 0 1 1 9.2,0 a6.2,6.2 0 1 1 -12.4,0",
    p.main,
    1.8
  );
  // paper wrapper with pleats
  const cup = "M-22,-31 L22,-31 L16,-1 Q0,2 -16,-1 Z";
  blob(pen, cup, { light: p.light, fill: p.main, gap: 7, fw: 0.7 });
  clipped(pen, cup, () => {
    for (let x = -21; x <= 21; x += 6)
      plain(pen, `M${x},-32 L${x * 0.72},0`, p.main, 1.3);
  });
  blob(pen, cup, { stroke: p.line, sw: 2 });
  // frosting swirl: three tiers, side colour
  const tier = (y: number, w: number, h: number) =>
    `M${-w},${y} C${-w - 3},${y - h * 0.8} ${-w * 0.4},${y - h * 1.15} 0,${y - h} C${w * 0.4},${y - h * 1.15} ${w + 3},${y - h * 0.8} ${w},${y} Q0,${y + 4} ${-w},${y} Z`;
  for (const [y, w, h] of [
    [-29, 25, 14],
    [-40, 18.5, 12],
    [-50, 11.5, 11],
  ] as const) {
    blob(pen, tier(y, w, h), {
      fill: p.main,
      light: p.light,
      stroke: p.line,
      sw: 1.9,
    });
    plain(
      pen,
      `M${-w * 0.7},${y - h * 0.5} Q0,${y - h * 0.15} ${w * 0.7},${y - h * 0.65}`,
      p.dark,
      1.2
    );
  }
  // sprinkles
  for (const [x, y, a, c] of [
    [-15, -37, 0.6, YEL.fill],
    [12, -36, -0.5, "#7fc8a9"],
    [-6, -47, -0.7, WHITE],
    [8, -48, 0.8, YEL.fill],
    [-2, -56, 0.3, "#7fc8a9"],
    [19, -31.5, 1.1, WHITE],
  ] as const)
    plain(
      pen,
      `M${x - Math.cos(a) * 1.8},${y - Math.sin(a) * 1.8} L${x + Math.cos(a) * 1.8},${y + Math.sin(a) * 1.8}`,
      c,
      1.6
    );
  // sugar pearls along the wrapper's rim
  for (let x = -19; x <= 19; x += 4.75) dot(pen, x, -29.5, 1.5, 1.5, WHITE);
  face(pen, 0, -18, 0.9);
  // tiara on the tip, with the side's fruit as its jewel
  tiara(pen, 0, -60, 8.5, side === "r" ? STRAW.fill : BLUEB.fill);
};

export default defineSet({
  id: "sweets",
  bodies: {
    K: cake,
    A: icecream,
    B: pudding,
    N: pony,
    R: car,
    C: popper,
    P: gummy,
    Q: cupcake,
  },
  palette: PALETTE,
  sounds: {
    K: "dingdong",
    A: "bell",
    B: "spring",
    N: "woodblock",
    R: "drum",
    C: "bubble",
    P: "spring",
    Q: "dingdong",
  },
  anchors: {
    K: {
      top: [0, -53],
      eyes: [0, -26],
      mouth: [0, -20],
      neck: [0, -12],
      head: 50,
    },
    A: {
      top: [0, -80],
      eyes: [0, -48],
      mouth: [0, -43],
      neck: [0, -38],
      head: 40,
    },
    B: {
      top: [0, -62],
      eyes: [0, -31],
      mouth: [0, -26],
      neck: [0, -18],
      head: 40,
    },
    N: {
      top: [24, -78],
      eyes: [26, -67],
      mouth: [33, -60],
      neck: [14, -46],
      head: 24,
    },
    R: {
      top: [1, -60],
      eyes: [1, -27],
      mouth: [1, -22],
      neck: [1, -16],
      head: 40,
    },
    C: {
      top: [0, -68],
      eyes: [0, -22],
      mouth: [0, -17],
      neck: [0, -13],
      head: 44,
    },
    P: {
      top: [0, -66],
      eyes: [0, -51],
      mouth: [0, -43],
      neck: [0, -35],
      head: 40,
    },
    Q: {
      top: [0, -60],
      eyes: [0, -18],
      mouth: [0, -13],
      neck: [0, -30],
      head: 36,
    },
  },
});
