/**
 * 喵喵军团 — cats in costumes, in the forest set's colored-pencil look:
 * 帅/将 cat king in a cape and crown · 仕/士 calico cat with a fan ·
 * 相/象 round ginger cat in a sweater · 马 cat on a rocking horse ·
 * 车 cat peeking out of a cardboard-box car · 炮 cat launching yarn balls ·
 * 兵/卒 kitten waving a little flag · 后 (chess queen) cream cat queen in a
 * ruffled gown.
 * The cats keep their natural fur; the side colour (orange / ballpoint
 * blue) is on what they wear or ride — cape, robe, sweater, rocking horse,
 * box, yarn, flag — and that is always the biggest colour area.
 */
import {
  BLUSH,
  type Body,
  blob,
  clipped,
  defineSet,
  dot,
  E,
  group,
  INK,
  line,
  type Pal,
  type Pen,
  plain,
  taper,
  tiara,
  WHITE,
  WOOD,
  YEL,
} from "./kit";

/** A fur pencil: hachure, wash, outline. */
interface Fur {
  fill: string;
  light: string;
  line: string;
}

const SNOW: Fur = { fill: "#e3dccf", light: "#fffdf7", line: "#5e5246" };
const SILVER: Fur = { fill: "#8f909e", light: "#e2e3ea", line: "#43444f" };
const GINGER: Fur = { fill: "#e8963a", light: "#fdd9a6", line: "#8a4f1c" };
const COAL: Fur = { fill: "#34323c", light: "#6f6c7a", line: "#1a1820" };
const BISQUE: Fur = { fill: "#dcb47e", light: "#fbecd2", line: "#7a5a3a" };
const CARDBOARD: Fur = { fill: "#b88a52", light: "#e9cfa2", line: "#6e4e26" };
const EAR_PINK = "#f4aeb4";
const NOSE_PINK = "#e7808c";

interface HeadOpts {
  /** Fur of the left / right ear (calico ears differ). */
  earL?: Fur;
  earR?: Fur;
  /** Extra fur marks, drawn clipped inside the head. */
  marks?: () => void;
  /** Gold eyes with slit pupils (black cats). */
  gold?: boolean;
  /** Closed happy eyes. */
  joy?: boolean;
  /** Ear spread: 1 = normal. */
  ears?: number;
}

/**
 * A cat head centred on (x, y) (between the eyes): ears, round head, fur
 * marks, eyes, blush, pink nose, ω mouth and whiskers.
 */
function catHead(
  pen: Pen,
  x: number,
  y: number,
  rx: number,
  ry: number,
  fur: Fur,
  o: HeadOpts = {}
) {
  const k = o.ears ?? 1;
  for (const s of [-1, 1]) {
    const f = (s < 0 ? o.earL : o.earR) ?? fur;
    const ox = x + s * rx * 0.96;
    const oy = y - ry * 0.15;
    const ax = x + s * rx * 0.82 * k;
    const ay = y - ry * 1.55;
    const ix = x + s * rx * 0.18;
    const iy = y - ry * 0.9;
    blob(
      pen,
      `M${ox},${oy} Q${ax + s * 1},${ay + ry * 0.4} ${ax},${ay} Q${ax - s * rx * 0.25},${ay + ry * 0.3} ${ix},${iy} Z`,
      { fill: f.fill, light: f.light, stroke: f.line, sw: 1.6, gap: 2.4 }
    );
    const cx = (ox + ax + ix) / 3;
    const cy = (oy + ay + iy) / 3;
    const m = (px: number, py: number) =>
      `${cx + (px - cx) * 0.55},${cy + (py - cy) * 0.55 + ry * 0.06}`;
    blob(pen, `M${m(ox, oy)} L${m(ax, ay)} L${m(ix, iy)} Z`, {
      light: EAR_PINK,
    });
  }
  const head = `M${x - rx},${y + ry * 0.05} C${x - rx},${y - ry * 0.75} ${x - rx * 0.55},${y - ry * 1.02} ${x},${y - ry * 1.02} C${x + rx * 0.55},${y - ry * 1.02} ${x + rx},${y - ry * 0.75} ${x + rx},${y + ry * 0.05} C${x + rx},${y + ry * 0.75} ${x + rx * 0.6},${y + ry} ${x},${y + ry} C${x - rx * 0.6},${y + ry} ${x - rx},${y + ry * 0.75} ${x - rx},${y + ry * 0.05} Z`;
  if (o.marks) {
    blob(pen, head, { fill: fur.fill, light: fur.light, gap: 3.4 });
    clipped(pen, head, o.marks);
    blob(pen, head, { stroke: fur.line, sw: 1.9 });
  } else
    blob(pen, head, {
      fill: fur.fill,
      light: fur.light,
      stroke: fur.line,
      sw: 1.9,
      gap: 3.4,
    });
  const s = rx / 18;
  const dark = fur === COAL;
  const ink = dark ? "#f3e9e0" : INK;
  const ex = rx * 0.42;
  for (const dx of [-ex, ex]) {
    if (o.joy)
      plain(
        pen,
        `M${x + dx - 3 * s},${y + 1 * s} Q${x + dx},${y - 3.6 * s} ${x + dx + 3 * s},${y + 1 * s}`,
        ink,
        1.8 * s
      );
    else if (o.gold) {
      dot(pen, x + dx, y, 3.6 * s, 4 * s, "#f2cf4a");
      dot(pen, x + dx, y, 1.5 * s, 3.3 * s, INK);
      dot(pen, x + dx + 1.2 * s, y - 1.6 * s, 1.1 * s, 1.1 * s, "#fff");
    } else {
      dot(pen, x + dx, y, 2.9 * s, 3.5 * s, INK);
      dot(pen, x + dx + 1 * s, y - 1.5 * s, 1.15 * s, 1.15 * s, "#fff");
    }
  }
  for (const dx of [-rx * 0.68, rx * 0.68])
    dot(pen, x + dx, y + 5 * s, 3.6 * s, 2.3 * s, BLUSH, dark ? 0.8 : 0.6);
  dot(pen, x, y + 3.6 * s, 1.9 * s, 1.3 * s, NOSE_PINK);
  plain(
    pen,
    `M${x - 3.2 * s},${y + 5.6 * s} Q${x - 1.6 * s},${y + 8.2 * s} ${x},${y + 5.2 * s} Q${x + 1.6 * s},${y + 8.2 * s} ${x + 3.2 * s},${y + 5.6 * s}`,
    ink,
    1.3 * s
  );
  for (const side of [-1, 1])
    plain(
      pen,
      `M${x + side * rx * 0.58},${y + 4 * s} L${x + side * rx * 0.94},${y + 2.6 * s} M${x + side * rx * 0.58},${y + 6.2 * s} L${x + side * rx * 0.92},${y + 7.2 * s}`,
      dark ? "#d8d0c8" : fur.line,
      0.8
    );
}

/** A fur paw (little oval with toe lines). */
function paw(pen: Pen, x: number, y: number, fur: Fur, r = 4.2) {
  blob(pen, E(x, y, r, r * 0.8), {
    fill: fur.fill,
    light: fur.light,
    stroke: fur.line,
    sw: 1.3,
    gap: 2.6,
  });
  plain(
    pen,
    `M${x - r * 0.3},${y + r * 0.1} L${x - r * 0.3},${y + r * 0.6} M${x + r * 0.3},${y + r * 0.1} L${x + r * 0.3},${y + r * 0.6}`,
    fur.line,
    0.8
  );
}

/** A fluffy tail along a centre line. */
function tail(pen: Pen, pts: [number, number][], fur: Fur, w = 7) {
  blob(pen, taper(pts, w, w * 0.8), {
    fill: fur.fill,
    light: fur.light,
    stroke: fur.line,
    sw: 1.6,
    gap: 2.6,
  });
}

/** Tabby stripes on the forehead and cheeks of a head at (x, y). */
const tabby =
  (pen: Pen, x: number, y: number, rx: number, ry: number, c: string) => () => {
    plain(
      pen,
      `M${x},${y - ry * 0.95} L${x},${y - ry * 0.55} M${x - rx * 0.28},${y - ry * 0.95} L${x - rx * 0.2},${y - ry * 0.6} M${x + rx * 0.28},${y - ry * 0.95} L${x + rx * 0.2},${y - ry * 0.6}`,
      c,
      1.7
    );
    for (const s of [-1, 1])
      plain(
        pen,
        `M${x + s * rx},${y - ry * 0.1} L${x + s * rx * 0.78},${y - ry * 0.02} M${x + s * rx},${y + ry * 0.2} L${x + s * rx * 0.8},${y + ry * 0.22}`,
        c,
        1.5
      );
  };

/** A gold crown, base centre at (0, 0), width ≈ 2w. */
function crown(pen: Pen, p: Pal, w = 10) {
  blob(
    pen,
    `M${-w},0 L${-w * 1.1},${-w * 1.15} L${-w * 0.5},${-w * 0.6} L0,${-w * 1.45} L${w * 0.5},${-w * 0.6} L${w * 1.1},${-w * 1.15} L${w},0 Z`,
    { fill: YEL.fill, light: YEL.light, stroke: YEL.line, sw: 1.4, gap: 1.8 }
  );
  for (const [x, y] of [
    [-w * 1.1, -w * 1.15],
    [0, -w * 1.45],
    [w * 1.1, -w * 1.15],
  ] as const)
    dot(pen, x, y - 1, 1.7, 1.7, YEL.fill, 1, true);
  plain(
    pen,
    `M${-w * 0.95},${-w * 0.22} L${w * 0.95},${-w * 0.22}`,
    YEL.line,
    1
  );
  dot(pen, 0, -w * 0.5, 1.8, 1.8, p.main);
}

// ---------------------------------------------------------------- 帅 / 将

/** 帅 / 将 — white cat king: long cape, ermine collar, crown, sceptre. */
const king: Body = (pen, p) => {
  tail(
    pen,
    [
      [22, -6],
      [32, -10],
      [36, -20],
      [33, -28],
    ],
    SNOW,
    7
  );
  // sceptre held in the right paw
  line(
    pen,
    [
      [22, -2],
      [27, -50],
    ],
    { stroke: YEL.line, sw: 2.4 }
  );
  blob(pen, E(27.3, -53, 4.2, 4.2), {
    fill: p.main,
    light: p.light,
    stroke: YEL.line,
    sw: 1.3,
    gap: 1.6,
  });
  dot(pen, 27.3, -58.5, 1.6, 1.6, YEL.fill, 1, true);
  // the cape
  const cape =
    "M-9,-46 C-22,-42 -31,-22 -33,-2 Q0,4 33,-2 C31,-22 22,-42 9,-46 Z";
  blob(pen, cape, { fill: p.main, light: p.light, stroke: p.line, sw: 2.1 });
  clipped(pen, cape, () => {
    plain(pen, "M-18,-30 Q-22,-16 -24,-2 M18,-30 Q22,-16 24,-2", p.dark, 1.4);
    // ermine hem
    blob(pen, "M-36,-6 Q0,0 36,-6 L36,4 L-36,4 Z", { light: WHITE });
    for (const x of [-26, -14, 14, 26]) dot(pen, x, -2, 1, 1.8, INK);
  });
  blob(pen, cape, { stroke: p.line, sw: 2.1 });
  // white tummy and feet in the cape's opening
  blob(pen, "M-8,-40 Q-12,-20 -11,-3 L11,-3 Q12,-20 8,-40 Z", {
    fill: SNOW.fill,
    light: SNOW.light,
    stroke: SNOW.line,
    sw: 1.5,
    gap: 3.6,
  });
  paw(pen, -6, -3, SNOW);
  paw(pen, 6, -3, SNOW);
  paw(pen, 22, -26, SNOW, 4.4);
  // ermine collar
  blob(
    pen,
    "M-20,-44 Q-21,-38 -15,-37 Q-11,-33 -6,-36 Q0,-32 6,-36 Q11,-33 15,-37 Q21,-38 20,-44 Q0,-48 -20,-44 Z",
    { light: WHITE, fill: "#e6e0d6", stroke: SNOW.line, sw: 1.4, gap: 3.6 }
  );
  for (const x of [-13, 0, 13]) dot(pen, x, -39.5, 0.9, 1.7, INK);
  catHead(pen, 0, -56, 19, 14, SNOW);
  group(pen, 0, -70, 0.06, () => crown(pen, p, 9));
};

// ---------------------------------------------------------------- 仕 / 士

/** 仕 / 士 — calico cat in a robe, fanning herself. */
const calico: Body = (pen, p) => {
  tail(
    pen,
    [
      [-20, -6],
      [-30, -8],
      [-36, -16],
      [-34, -24],
    ],
    SNOW,
    6.5
  );
  // the folding fan (behind the paw)
  group(pen, 17, -36, 0, () => {
    const R = 21;
    const a0 = (-118 * Math.PI) / 180;
    const a1 = (-18 * Math.PI) / 180;
    const pt = (a: number, r: number) =>
      `${(Math.cos(a) * r).toFixed(2)},${(Math.sin(a) * r).toFixed(2)}`;
    const fan = `M0,0 L${pt(a0, R)} A${R},${R} 0 0 1 ${pt(a1, R)} Z`;
    blob(pen, fan, {
      light: "#fff6e6",
      fill: YEL.light,
      stroke: p.line,
      sw: 1.5,
      gap: 4,
    });
    clipped(pen, fan, () => {
      blob(
        pen,
        `M${pt(a0, R + 2)} A${R + 2},${R + 2} 0 0 1 ${pt(a1, R + 2)} L${pt(a1, R - 6)} A${R - 6},${R - 6} 0 0 0 ${pt(a0, R - 6)} Z`,
        {
          fill: p.main,
          light: p.light,
          gap: 2,
        }
      );
      for (let i = 1; i < 6; i++) {
        const a = a0 + ((a1 - a0) * i) / 6;
        plain(pen, `M0,0 L${pt(a, R)}`, p.line, 0.8);
      }
    });
    blob(pen, fan, { stroke: p.line, sw: 1.5 });
  });
  // robe
  const robe =
    "M-12,-41 C-21,-35 -25,-15 -27,-2 Q0,3 27,-2 C25,-15 21,-35 12,-41 Z";
  blob(pen, robe, { fill: p.main, light: p.light, stroke: p.line, sw: 2.1 });
  clipped(pen, robe, () => {
    // collar V and sash
    blob(pen, "M-10,-42 L0,-26 L10,-42 L6,-42 L0,-32 L-6,-42 Z", {
      light: WHITE,
      fill: "#e6e0d6",
      gap: 3,
    });
    blob(pen, "M-30,-22 Q0,-17 30,-22 L30,-15 Q0,-10 -30,-15 Z", {
      fill: YEL.fill,
      light: YEL.light,
      gap: 2,
    });
    plain(pen, "M-30,-22 Q0,-17 30,-22 M-30,-15 Q0,-10 30,-15", YEL.line, 1.1);
    for (const s of [-1, 1])
      plain(pen, `M${s * 8},-12 Q${s * 13},-6 ${s * 16},-2`, p.dark, 1.3);
  });
  blob(pen, robe, { stroke: p.line, sw: 2.1 });
  // sleeve reaching up to the fan
  blob(
    pen,
    taper(
      [
        [9, -36],
        [15, -36],
        [18, -39],
      ],
      9,
      8
    ),
    {
      fill: p.main,
      light: p.light,
      stroke: p.line,
      sw: 1.6,
      gap: 2.4,
    }
  );
  paw(pen, 18.5, -40.5, SNOW, 3.8);
  for (const x of [-7, 7]) paw(pen, x, -2, SNOW, 3.8);
  // calico head: orange and black patches
  catHead(pen, -4, -55, 18, 13.5, SNOW, {
    earL: GINGER,
    earR: COAL,
    marks: () => {
      blob(pen, "M-26,-72 C-22,-58 -18,-54 -12,-50 C-6,-56 -6,-66 -10,-72 Z", {
        fill: GINGER.fill,
        light: GINGER.light,
        gap: 2.4,
      });
      blob(pen, "M4,-72 C2,-64 6,-60 16,-60 L18,-72 Z", {
        fill: COAL.fill,
        light: COAL.light,
        gap: 2,
      });
    },
  });
};

// ---------------------------------------------------------------- 相 / 象

/** 相 / 象 — big round ginger cat in a knitted sweater. */
const chonk: Body = (pen, p) => {
  tail(
    pen,
    [
      [22, -8],
      [32, -6],
      [35, -14],
      [31, -20],
    ],
    GINGER,
    8
  );
  // feet
  for (const x of [-12, 12]) paw(pen, x, -3, GINGER, 5.6);
  // the sweater = round body
  const body =
    "M-30,-24 C-30,-42 -18,-49 0,-49 C18,-49 30,-42 30,-24 C30,-10 20,-4 0,-4 C-20,-4 -30,-10 -30,-24 Z";
  blob(pen, body, { fill: p.main, light: p.light, stroke: p.line, sw: 2.1 });
  clipped(pen, body, () => {
    // ribbed hem and knit pattern
    blob(pen, "M-32,-11 Q0,-6 32,-11 L32,0 L-32,0 Z", {
      fill: p.dark,
      light: p.light,
      gap: 2,
    });
    for (let x = -26; x <= 26; x += 4)
      plain(pen, `M${x},-10 L${x},-3`, p.line, 0.9);
    for (const y of [-33, -20])
      plain(
        pen,
        `M-30,${y} l4,3 l4,-3 l4,3 l4,-3 l4,3 l4,-3 l4,3 l4,-3 l4,3 l4,-3 l4,3 l4,-3 l4,3 l4,-3 l4,3`,
        p.light,
        1.4
      );
    // a fish on the belly
    blob(pen, "M-6,-27 Q0,-32 6,-27 L10,-30 L10,-24 L6,-27 Q0,-22 -6,-27 Z", {
      light: WHITE,
      stroke: p.line,
      sw: 1,
    });
  });
  blob(pen, body, { stroke: p.line, sw: 2.1 });
  // paws resting on the tummy
  paw(pen, -15, -26, GINGER, 4.6);
  paw(pen, 15, -26, GINGER, 4.6);
  catHead(pen, 0, -56, 22, 15, GINGER, {
    marks: tabby(pen, 0, -56, 22, 15, GINGER.line),
    joy: true,
  });
};

// ---------------------------------------------------------------- 马

/** 马 — silver tabby riding a rocking horse. */
const rider: Body = (pen, p) => {
  // the rocker
  blob(pen, "M-40,-11 Q0,4 40,-11 Q41,-7 38,-5 Q0,8 -38,-5 Q-41,-7 -40,-11 Z", {
    fill: WOOD.fill,
    light: WOOD.light,
    stroke: WOOD.line,
    sw: 1.6,
    gap: 2.2,
  });
  // legs
  for (const [x0, x1] of [
    [-16, -26],
    [-8, -14],
    [10, 16],
    [17, 27],
  ] as const)
    blob(
      pen,
      taper(
        [
          [x0, -28],
          [x1, -6],
        ],
        6,
        5
      ),
      {
        fill: p.dark,
        light: p.light,
        stroke: p.line,
        sw: 1.4,
        gap: 2.2,
      }
    );
  // yarn tail
  blob(pen, "M-20,-34 C-30,-36 -34,-28 -32,-20 C-28,-24 -26,-26 -20,-28 Z", {
    fill: YEL.fill,
    light: YEL.light,
    stroke: YEL.line,
    sw: 1.3,
    gap: 1.8,
  });
  // horse body
  blob(pen, E(0, -31, 22, 9.5), {
    fill: p.main,
    light: p.light,
    stroke: p.line,
    sw: 2,
  });
  // neck + head
  blob(
    pen,
    "M12,-36 C12,-48 16,-58 24,-62 C32,-66 42,-62 43,-55 C43.5,-50 38,-48 32,-50 C28,-46 26,-40 25,-33 Z",
    { fill: p.main, light: p.light, stroke: p.line, sw: 1.9 }
  );
  blob(pen, "M24,-62 L25,-71 L30,-63 Z", {
    fill: p.main,
    light: p.light,
    stroke: p.line,
    sw: 1.3,
    gap: 2,
  });
  // yarn mane
  blob(
    pen,
    "M23,-63 Q16,-62 18,-57 Q12,-55 15,-50 Q10,-47 13,-43 L17,-46 L20,-56 Z",
    {
      fill: YEL.fill,
      light: YEL.light,
      stroke: YEL.line,
      sw: 1.2,
      gap: 1.8,
    }
  );
  dot(pen, 33, -57, 1.8, 2.2, INK);
  dot(pen, 41, -53, 1, 0.9, INK);
  plain(pen, "M36,-51 Q39,-49 41,-50", INK, 1.1);
  // saddle
  blob(pen, "M-14,-38 Q-2,-34 10,-38 L9,-32 Q-2,-29 -13,-32 Z", {
    fill: YEL.fill,
    light: YEL.light,
    stroke: YEL.line,
    sw: 1.2,
    gap: 2,
  });
  // the cat: body, dangling leg, paws on the reins
  blob(pen, E(-3, -45, 9.5, 9), {
    fill: SILVER.fill,
    light: SILVER.light,
    stroke: SILVER.line,
    sw: 1.6,
    gap: 2.8,
  });
  tail(
    pen,
    [
      [-11, -40],
      [-19, -44],
      [-22, -52],
    ],
    SILVER,
    5
  );
  blob(
    pen,
    taper(
      [
        [-1, -40],
        [1.5, -35],
        [1.5, -31],
      ],
      6,
      5.5
    ),
    {
      fill: SILVER.fill,
      light: SILVER.light,
      stroke: SILVER.line,
      sw: 1.4,
      gap: 2.4,
    }
  );
  paw(pen, 1.5, -30, SILVER, 3.4);
  plain(pen, "M8,-45 Q18,-50 30,-52", "#a0522d", 1.3);
  paw(pen, 8.5, -45, SILVER, 3.6);
  // side-colour bandana on the rider
  blob(pen, "M-11,-51 Q-3,-48 6,-51 L-1,-42 Z", {
    fill: p.dark,
    light: p.light,
    stroke: p.line,
    sw: 1.2,
    gap: 1.8,
  });
  catHead(pen, -4, -62, 15, 11.5, SILVER, {
    marks: tabby(pen, -4, -62, 15, 11.5, SILVER.line),
  });
};

// ---------------------------------------------------------------- 车

/** 车 — black cat peeking out of a painted cardboard-box car. */
const boxcar: Body = (pen, p) => {
  // open flaps (cardboard inside), behind the cat
  blob(pen, "M-28,-44 L-40,-56 L-22,-58 L-12,-44 Z", {
    fill: CARDBOARD.fill,
    light: CARDBOARD.light,
    stroke: CARDBOARD.line,
    sw: 1.5,
    gap: 2.6,
  });
  blob(pen, "M28,-44 L40,-56 L22,-58 L12,-44 Z", {
    fill: CARDBOARD.fill,
    light: CARDBOARD.light,
    stroke: CARDBOARD.line,
    sw: 1.5,
    gap: 2.6,
  });
  catHead(pen, 0, -52, 17, 13, COAL, { gold: true });
  // the box (painted in the side colour)
  const box = "M-29,-44 L29,-44 L28,-11 L-28,-11 Z";
  blob(pen, box, { fill: p.main, light: p.light, stroke: p.line, sw: 2.1 });
  clipped(pen, box, () => {
    // packing tape + "this side up" arrows + a door line
    blob(pen, "M-5,-46 L5,-46 L5,-33 L-5,-33 Z", {
      fill: CARDBOARD.fill,
      light: CARDBOARD.light,
      gap: 2,
    });
    plain(pen, "M-5,-46 L-5,-33 L5,-33 L5,-46", CARDBOARD.line, 0.9);
    plain(
      pen,
      "M-20,-21 L-20,-29 M-23,-26 L-20,-29 L-17,-26 M-13,-21 L-13,-29 M-16,-26 L-13,-29 L-10,-26",
      p.dark,
      1.4
    );
    plain(pen, "M10,-30 L22,-30 L22,-17 L10,-17 Z", p.dark, 1.3);
    dot(pen, 19, -23.5, 1.2, 1.2, YEL.fill);
  });
  blob(pen, box, { stroke: p.line, sw: 2.1 });
  // paws hooked over the edge
  for (const x of [-9, 9]) paw(pen, x, -43.5, COAL, 3.8);
  // bottle-cap wheels
  for (const x of [-18, 18]) {
    blob(pen, E(x, -8, 8, 8), {
      fill: p.dark,
      light: p.light,
      stroke: p.line,
      sw: 1.7,
      gap: 2.2,
    });
    blob(pen, E(x, -8, 3.2, 3.2), { light: WHITE, stroke: p.line, sw: 1 });
  }
};

// ---------------------------------------------------------------- 炮

/** One yarn ball: wound strands clipped inside. */
function yarn(pen: Pen, p: Pal, x: number, y: number, r: number) {
  const ball = E(x, y, r, r);
  blob(pen, ball, {
    fill: p.main,
    light: p.light,
    stroke: p.line,
    sw: r > 12 ? 2.1 : 1.6,
    gap: 3,
  });
  clipped(pen, ball, () => {
    for (const [a, k] of [
      [-0.5, 0.95],
      [-0.5, 0.6],
      [0.9, 0.85],
      [0.9, 0.45],
      [2.2, 0.75],
    ] as const) {
      const c = Math.cos(a);
      const s = Math.sin(a);
      const ox = x + c * r * 0.9;
      const oy = y + s * r * 0.9;
      plain(pen, E(ox, oy, r * k * 1.3, r * k), p.dark, r > 12 ? 1.4 : 1);
    }
  });
  blob(pen, ball, { stroke: p.line, sw: r > 12 ? 2.1 : 1.6 });
}

/** 炮 — cat batting yarn balls into the air, side-colour bandana. */
const launcher: Body = (pen, p) => {
  // the strand from the big ball up to the flying one
  line(
    pen,
    [
      [-17, -40],
      [-24, -50],
      [-28, -56],
      [-29, -61],
    ],
    { stroke: p.line, sw: 1.8 }
  );
  yarn(pen, p, -29, -68, 8);
  // the cat sitting behind the ball
  tail(
    pen,
    [
      [30, -6],
      [38, -12],
      [38, -24],
      [34, -30],
    ],
    BISQUE,
    6.5
  );
  blob(pen, E(18, -26, 15, 20), {
    fill: BISQUE.fill,
    light: BISQUE.light,
    stroke: BISQUE.line,
    sw: 1.8,
    gap: 3.2,
  });
  paw(pen, 26, -4, BISQUE, 4.4);
  // the big ball in front
  yarn(pen, p, -10, -22, 22);
  // the batting paw, up over the ball
  blob(
    pen,
    taper(
      [
        [10, -36],
        [3, -44],
        [-2, -50],
      ],
      7.5,
      6.5
    ),
    {
      fill: BISQUE.fill,
      light: BISQUE.light,
      stroke: BISQUE.line,
      sw: 1.5,
      gap: 2.4,
    }
  );
  paw(pen, -2.5, -51, BISQUE, 4);
  // bandana
  blob(pen, "M6,-46 Q17,-41 29,-46 L18,-33 Z", {
    fill: p.dark,
    light: p.light,
    stroke: p.line,
    sw: 1.3,
    gap: 1.8,
  });
  catHead(pen, 17, -56, 15.5, 12, BISQUE, {
    earL: { ...BISQUE, fill: "#8a6040", light: "#c69c70" },
    earR: { ...BISQUE, fill: "#8a6040", light: "#c69c70" },
  });
};

// ---------------------------------------------------------------- 兵 / 卒

/** 兵 / 卒 — kitten in a onesie waving a little flag. */
const kitten: Body = (pen, p) =>
  group(pen, -4, 0, 0, () => {
    // flag pole + flag
    line(
      pen,
      [
        [14, -1],
        [17, -84],
      ],
      { stroke: WOOD.line, sw: 2.4 }
    );
    dot(pen, 17.1, -86, 2.2, 2.2, YEL.fill, 1, true);
    const flag = "M17,-83 Q28,-87 42,-82 L36,-74 L42,-65 Q29,-69 17.5,-65 Z";
    blob(pen, flag, {
      fill: p.main,
      light: p.light,
      stroke: p.line,
      sw: 1.8,
      gap: 2.8,
    });
    // a paw print on the flag
    dot(pen, 27, -73, 3, 2.6, WHITE);
    for (const [dx, dy] of [
      [-3.4, -3.6],
      [0, -5],
      [3.4, -3.6],
    ] as const)
      dot(pen, 27 + dx, -73 + dy, 1.2, 1.4, WHITE);
    tail(
      pen,
      [
        [-14, -8],
        [-24, -10],
        [-27, -20],
        [-24, -26],
      ],
      SNOW,
      5.5
    );
    // onesie
    const suit =
      "M-18,-4 C-21,-18 -16,-31 -4,-32 C8,-31 12,-18 9,-4 Q-4,-1 -18,-4 Z";
    blob(pen, suit, { fill: p.main, light: p.light, stroke: p.line, sw: 2 });
    clipped(pen, suit, () => {
      for (const y of [-24, -17, -10]) dot(pen, -4, y, 1.4, 1.4, WHITE);
    });
    for (const x of [-11, 3]) paw(pen, x, -3, SNOW, 4.2);
    // arm up to the pole
    blob(
      pen,
      taper(
        [
          [4, -24],
          [10, -30],
          [14, -34],
        ],
        6.5,
        6
      ),
      {
        fill: p.main,
        light: p.light,
        stroke: p.line,
        sw: 1.4,
        gap: 2.2,
      }
    );
    paw(pen, 15, -34.5, SNOW, 3.6);
    catHead(pen, -4, -46, 17, 13.5, SNOW, {
      marks: () => {
        blob(pen, "M4,-62 C4,-54 10,-50 16,-50 L16,-62 Z", {
          fill: GINGER.fill,
          light: GINGER.light,
          gap: 2.4,
        });
      },
      earR: GINGER,
    });
  });

// ---------------------------------------------------------------- 后

/** 后 (chess queen) — cream cat queen in a ruffled gown, tiara and pearls. */
const queen: Body = (pen, p) => {
  tail(
    pen,
    [
      [-22, -8],
      [-32, -12],
      [-35, -22],
      [-31, -30],
    ],
    BISQUE,
    7.5
  );
  // the gown: a wide bell skirt with a wavy hem
  const gown =
    "M-9,-44 C-14,-36 -22,-22 -31,-6 Q-26,-1 -21,-4 Q-16,1 -10,-3 Q-5,2 0,-3 Q5,2 10,-3 Q16,1 21,-4 Q26,-1 31,-6 C22,-22 14,-36 9,-44 Z";
  blob(pen, gown, { fill: p.main, light: p.light, stroke: p.line, sw: 2.1 });
  clipped(pen, gown, () => {
    // ruffle band and a front panel of lace
    blob(
      pen,
      "M-34,-17 Q-28,-12 -22,-16 Q-16,-11 -10,-15 Q-4,-10 2,-14 Q8,-10 14,-15 Q20,-11 26,-16 Q31,-12 36,-17 L36,-10 Q0,-6 -36,-10 Z",
      { fill: p.dark, light: p.main, gap: 2.2 }
    );
    blob(pen, "M-4,-40 L4,-40 L9,0 L-9,0 Z", {
      light: WHITE,
      fill: p.light,
      gap: 3,
    });
    for (const y of [-34, -26, -18, -10]) dot(pen, 0, y, 1.6, 1.6, YEL.fill);
    for (const s of [-1, 1])
      plain(pen, `M${s * 12},-32 Q${s * 18},-18 ${s * 22},-6`, p.dark, 1.3);
  });
  blob(pen, gown, { stroke: p.line, sw: 2.1 });
  // puffed sleeves and paws folded in front, holding a rose
  for (const s of [-1, 1])
    blob(pen, E(s * 11, -41, 6.5, 5.5), {
      fill: p.main,
      light: p.light,
      stroke: p.line,
      sw: 1.6,
      gap: 2.4,
    });
  paw(pen, -5, -30, BISQUE, 3.8);
  paw(pen, 5, -30, BISQUE, 3.8);
  blob(pen, E(0, -33.5, 3.4, 3), {
    fill: "#d6343e",
    light: "#f6a6ae",
    stroke: "#8f2330",
    sw: 1.1,
    gap: 1.6,
  });
  plain(pen, "M-1.6,-34 Q0,-35.8 1.6,-33.6", "#8f2330", 0.9);
  // pearl necklace
  for (let i = -3; i <= 3; i++)
    dot(pen, i * 2.6, -43.2 + Math.abs(i) * -0.5 + 1.5, 1.35, 1.35, WHITE);
  // cream cat with dark ears (ragdoll)
  catHead(pen, 0, -56, 18.5, 13.5, BISQUE, {
    earL: CARDBOARD,
    earR: CARDBOARD,
  });
  // lashes: the queen's eyes
  for (const s of [-1, 1])
    plain(
      pen,
      `M${s * 9.6},-58.6 L${s * 11.6},-60.4 M${s * 10.2},-57.2 L${s * 12.4},-58.2`,
      INK,
      0.9
    );
  tiara(pen, 0, -69.5, 8);
};

export default defineSet({
  id: "cats",
  bodies: {
    K: king,
    A: calico,
    B: chonk,
    N: rider,
    R: boxcar,
    C: launcher,
    P: kitten,
    Q: queen,
  },
  sounds: {
    K: "meow",
    A: "bell",
    B: "meow",
    N: "woodblock",
    R: "drum",
    C: "spring",
    P: "meow",
    Q: "meow",
  },
  anchors: {
    K: {
      top: [0, -70],
      eyes: [0, -56],
      mouth: [0, -50],
      neck: [0, -40],
      head: 40,
    },
    A: {
      top: [-4, -69],
      eyes: [-4, -55],
      mouth: [-4, -49],
      neck: [-4, -39],
      head: 38,
    },
    B: {
      top: [0, -71],
      eyes: [0, -56],
      mouth: [0, -49],
      neck: [0, -38],
      head: 46,
    },
    N: {
      top: [-4, -74],
      eyes: [-4, -62],
      mouth: [-4, -57],
      neck: [-3, -48],
      head: 32,
    },
    R: {
      top: [0, -65],
      eyes: [0, -52],
      mouth: [0, -46],
      neck: [0, -41],
      head: 36,
    },
    C: {
      top: [17, -68],
      eyes: [17, -56],
      mouth: [17, -50],
      neck: [17, -42],
      head: 32,
    },
    P: {
      top: [-8, -60],
      eyes: [-8, -46],
      mouth: [-8, -40],
      neck: [-8, -30],
      head: 36,
    },
    Q: {
      top: [0, -70],
      eyes: [0, -56],
      mouth: [0, -50],
      neck: [0, -43],
      head: 38,
    },
  },
});
