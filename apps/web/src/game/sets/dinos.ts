/**
 * 恐龙乐园 — cute dinosaurs, in the forest set's colored-pencil look:
 * 帅/将 crowned T. rex with tiny arms · 仕/士 pterosaur · 相/象 triceratops ·
 * 马 velociraptor running · 车 ankylosaurus with a tail club (a little tank) ·
 * 炮 baby dragon puffing a tiny flame and smoke rings · 兵/卒 baby dino
 * peeking out of its egg · 后 (chess queen) brachiosaurus queen with pearls
 * and a tiara. Every dino's body takes the side colour (orange /
 * ballpoint blue) with a lighter belly, so red vs blue reads at a glance.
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
  type Pal,
  type Pen,
  plain,
  taper,
  tiara,
  WHITE,
  YEL,
} from "./kit";

/** Bone-coloured horns, spikes and claws. */
const BONE = { fill: "#d9c08a", light: "#fbf3dc", line: "#7a6440" };
/** Smoke puffs. */
const SMOKE = { fill: "#a9a6b4", light: "#f1eff6", line: "#6d6a7a" };
/** The flame (yellow → orange, readable on both sides). */
const FLAME = { fill: "#f08a3a", light: "#fde38e", line: "#c0602a" };

type Opt = { sw?: number; gap?: number };
/** Side-coloured part (main pencil over the light wash). */
const side = (pen: Pen, p: Pal, d: string, o: Opt = {}) =>
  blob(pen, d, {
    fill: p.main,
    light: p.light,
    stroke: p.line,
    sw: o.sw ?? 1.9,
    gap: o.gap,
  });
/** Shaded side-coloured part (legs and arms behind, frills). */
const shade = (pen: Pen, p: Pal, d: string, o: Opt = {}) =>
  blob(pen, d, {
    fill: p.dark,
    light: p.light,
    stroke: p.line,
    sw: o.sw ?? 1.6,
    gap: o.gap ?? 2.4,
  });
/** Bone-coloured part (horns, spikes, teeth). */
const bone = (pen: Pen, d: string, sw = 1.3) =>
  blob(pen, d, {
    fill: BONE.fill,
    light: BONE.light,
    stroke: BONE.line,
    sw,
    gap: 1.8,
  });
/** The lighter belly, clipped to the body. */
const belly = (pen: Pen, body: string, d: string, p: Pal) =>
  clipped(pen, body, () => {
    blob(pen, d, { light: CREAM.light, fill: CREAM.fill, gap: 4.2 });
    plain(pen, d, p.line, 1);
  });

/** Eyes + blush + smile for a side-facing head. */
function profileFace(
  pen: Pen,
  x: number,
  y: number,
  s = 1,
  mood: "happy" | "open" = "happy"
) {
  for (const dx of [-5 * s, 5 * s]) {
    dot(pen, x + dx, y, 2.6 * s, 3.3 * s, INK);
    dot(pen, x + dx + 0.9 * s, y - 1.3 * s, 1 * s, 1 * s, "#fff");
  }
  for (const dx of [-9.5 * s, 9.5 * s])
    dot(pen, x + dx, y + 4.8 * s, 3.4 * s, 2.2 * s, BLUSH, 0.6);
  if (mood === "happy")
    plain(
      pen,
      `M${x - 2.8 * s},${y + 4.4 * s} Q${x},${y + 7.4 * s} ${x + 2.8 * s},${y + 4.4 * s}`,
      INK,
      1.5 * s
    );
}

/** A stubby leg with a rounded foot and two toe nails. */
function leg(
  pen: Pen,
  p: Pal,
  x: number,
  top: number,
  w: number,
  back: boolean
) {
  const d = `M${x - w / 2},${top} L${x - w / 2 - 0.5},-1 Q${x},1.2 ${x + w / 2 + 0.5},-1 L${x + w / 2},${top} Z`;
  if (back) shade(pen, p, d, { sw: 1.5 });
  else side(pen, p, d, { sw: 1.6, gap: 2.6 });
  for (const dx of [-w / 4, w / 4])
    dot(pen, x + dx + w * 0.12, -1.6, 1.3, 1, WHITE, 0.95);
}

// ---------------------------------------------------------------- 帅 / 将

/** 帅 / 将 — T. rex king: big head, tiny arms, a gold crown. */
const trex: Body = (pen, p) =>
  group(pen, 2, 0, 0, () => {
    // tail resting on the ground
    side(
      pen,
      p,
      taper(
        [
          [-6, -30],
          [-20, -20],
          [-32, -10],
          [-42, -4],
        ],
        22,
        4
      )
    );
    // back leg, then body, then front leg
    leg(pen, p, -8, -16, 10, true);
    const body =
      "M-18,-28 C-20,-46 -8,-58 6,-57 C18,-55 23,-42 21,-28 C19,-15 9,-10 0,-10 C-11,-10 -17,-17 -18,-28 Z";
    side(pen, p, body, { sw: 2 });
    belly(pen, body, E(12, -28, 10, 17), p);
    leg(pen, p, 6, -14, 11, false);
    // back stripes
    for (const [x, y] of [
      [-12, -44],
      [-15, -35],
      [-6, -51],
    ] as const)
      plain(pen, `M${x},${y} q3,-1 5,2`, p.dark, 1.6);
    // tiny arms
    for (const [y, back] of [
      [-41, true],
      [-38, false],
    ] as const) {
      const d = taper(
        [
          [16, y],
          [23, y + 1],
          [26, y + 5],
        ],
        5,
        3.4
      );
      if (back) shade(pen, p, d, { sw: 1.3 });
      else side(pen, p, d, { sw: 1.4, gap: 2 });
    }
    // the big head
    const head =
      "M-6,-63 C-8,-75 3,-80 15,-79 C27,-78 36,-73 37,-65 C38,-57 32,-52 22,-52 L5,-52 C-1,-52 -5,-57 -6,-63 Z";
    side(pen, p, head, { sw: 2.1 });
    clipped(pen, head, () => {
      blob(pen, "M4,-52 C12,-58 26,-58 40,-58 L40,-48 L4,-48 Z", {
        light: CREAM.light,
        fill: CREAM.fill,
        gap: 4.2,
      });
    });
    // big smile with two tiny teeth
    plain(pen, "M14,-58 Q26,-55 35,-60", INK, 1.6);
    bone(pen, "M22,-56.6 L23.5,-53.6 L25,-56.4 Z", 0.8);
    bone(pen, "M29,-57.3 L30.4,-54.4 L31.8,-57.6 Z", 0.8);
    dot(pen, 33.5, -70, 1.3, 1, INK);
    profileFace(pen, 18, -68, 0.95, "open");
    // crown
    group(pen, 9, -78, 0.18, () => {
      blob(
        pen,
        "M-9,0 L-10,-10 L-5,-5.5 L0,-12 L5,-5.5 L10,-10 L9,0 Q0,2 -9,0 Z",
        {
          fill: YEL.fill,
          light: YEL.light,
          stroke: YEL.line,
          sw: 1.4,
          gap: 1.8,
        }
      );
      dot(pen, 0, -4, 1.6, 1.6, "#e0503c");
    });
  });

// ---------------------------------------------------------------- 仕 / 士

/** 仕 / 士 — pterosaur, wings spread, long beak and crest. */
const ptero: Body = (pen, p) => {
  // legs
  for (const s of [-1, 1]) {
    blob(pen, `M${s * 4},-28 L${s * 5},-3`, { stroke: p.line, sw: 2.6 });
    shade(
      pen,
      p,
      `M${s * 1},-4 L${s * 10},-4 Q${s * 12},0 ${s * 10},0 L${s * 1},0 Z`,
      {
        sw: 1.3,
        gap: 1.8,
      }
    );
  }
  // wings: arm bone along the top, scalloped trailing edge
  for (const s of [-1, 1]) {
    const w = (x: number) => s * x;
    const wing = `M${w(6)},-50 C${w(18)},-58 ${w(30)},-64 ${w(42)},-68 C${w(39)},-58 ${w(37)},-46 ${w(34)},-38 Q${w(30)},-43 ${w(26)},-37 Q${w(21)},-42 ${w(16)},-34 Q${w(11)},-38 ${w(7)},-31 Z`;
    side(pen, p, wing, { sw: 1.8, gap: 3.6 });
    clipped(pen, wing, () => {
      plain(pen, `M${w(8)},-44 Q${w(21)},-50 ${w(37)},-62`, p.dark, 1.2);
      plain(pen, `M${w(10)},-38 Q${w(21)},-44 ${w(35)},-52`, p.dark, 1);
    });
    // the little wing-finger claw
    bone(pen, `M${w(18)},-56 L${w(17)},-61 L${w(21)},-58 Z`, 1);
  }
  // body
  const body =
    "M-10,-44 C-12,-34 -9,-24 0,-23 C9,-24 12,-34 10,-44 Q0,-50 -10,-44 Z";
  side(pen, p, body, { sw: 1.9 });
  belly(pen, body, E(0, -32, 6, 9), p);
  // crest (behind the head) and beak
  shade(pen, p, "M-4,-68 C-12,-74 -19,-80 -26,-84 C-21,-76 -17,-67 -11,-58 Z", {
    sw: 1.7,
    gap: 2.2,
  });
  blob(pen, "M9,-66 C20,-66 30,-64 39,-59 C30,-55 20,-53 9,-55 Z", {
    fill: YEL.fill,
    light: YEL.light,
    stroke: YEL.line,
    sw: 1.6,
    gap: 1.8,
  });
  plain(pen, "M12,-59.5 Q24,-59.5 36,-59", YEL.line, 1.1);
  // head
  side(pen, p, E(0, -62, 14.5, 13), { sw: 2.1 });
  face(pen, -0.5, -63, 0.68);
};

// ---------------------------------------------------------------- 相 / 象

/** 相 / 象 — triceratops: big frill, three horns, four stubby legs. */
const trice: Body = (pen, p) =>
  group(pen, -3, 0, 0, () => {
    // tail
    side(
      pen,
      p,
      taper(
        [
          [-28, -30],
          [-34, -22],
          [-37, -13],
        ],
        13,
        3
      )
    );
    // far legs
    leg(pen, p, -22, -18, 9, true);
    leg(pen, p, 12, -18, 9, true);
    // body
    const body =
      "M-34,-28 C-34,-44 -18,-50 -4,-50 C12,-50 22,-42 22,-30 C22,-18 10,-14 -6,-14 C-22,-14 -34,-18 -34,-28 Z";
    side(pen, p, body, { sw: 2 });
    belly(pen, body, "M-30,-14 Q-6,-26 20,-16 L20,-10 L-30,-10 Z", p);
    for (const [x, y] of [
      [-22, -42],
      [-10, -46],
      [-26, -32],
    ] as const)
      dot(pen, x, y, 3, 2.4, p.dark, 0.55);
    // near legs
    leg(pen, p, -14, -18, 10, false);
    leg(pen, p, 4, -18, 10, false);
    // the frill: a big round shield behind the head, scalloped rim
    const frill = E(16, -47, 18, 21);
    shade(pen, p, frill, { sw: 1.9, gap: 2.6 });
    clipped(pen, frill, () => {
      plain(pen, E(16, -47, 13.5, 16.5), p.light, 2.2);
    });
    for (let i = 0; i < 7; i++) {
      const a = -Math.PI * 0.95 + (i * Math.PI * 0.9) / 6;
      dot(
        pen,
        16 + Math.cos(a) * 18,
        -47 + Math.sin(a) * 21,
        2.4,
        2.4,
        BONE.light,
        1
      );
    }
    // far brow horn
    bone(pen, "M24,-49 C30,-56 37,-61 44,-63 C40,-57 35,-50 31,-46 Z");
    // head
    const head =
      "M10,-42 C11,-51 22,-54 32,-49 C39,-45 46,-38 46,-31 C44,-25 34,-23 25,-24 C16,-25 9,-32 10,-42 Z";
    side(pen, p, head, { sw: 2.1 });
    // near brow horn, nose horn, beak
    bone(pen, "M19,-48 C25,-56 33,-62 41,-65 C37,-58 31,-50 27,-46 Z");
    bone(pen, "M38,-38 C40,-43 42,-46 45,-48 C45,-43 44,-40 43,-36 Z", 1.1);
    bone(pen, "M44,-33 Q48,-30 46,-26 Q44,-28 42,-28 Z", 1);
    profileFace(pen, 29, -38, 0.82);
  });

// ---------------------------------------------------------------- 马

/** 马 — velociraptor running, tail straight out behind. */
const raptor: Body = (pen, p) =>
  group(pen, -2, 0, 0, () => {
    // dust puffs at the back foot (they touch it: one piece)
    for (const [x, y, r] of [
      [-29, -5, 4.6],
      [-35, -10, 3.2],
      [-37, -3, 2.6],
    ] as const)
      blob(pen, E(x, y, r, r * 0.85), {
        light: SMOKE.light,
        fill: SMOKE.fill,
        stroke: SMOKE.line,
        sw: 1.1,
        gap: 3,
      });
    // tail
    side(
      pen,
      p,
      taper(
        [
          [-8, -44],
          [-21, -50],
          [-32, -55],
          [-40, -59],
        ],
        19,
        3.5
      ),
      { sw: 1.9 }
    );
    // back leg pushing off
    shade(
      pen,
      p,
      taper(
        [
          [-6, -36],
          [-13, -24],
          [-19, -13],
          [-24, -5],
        ],
        15,
        6
      )
    );
    shade(pen, p, "M-30,-7 L-22,-1 L-25,2 L-32,-3 Z", { sw: 1.3, gap: 1.6 });
    // body (leaning forward)
    const body =
      "M-17,-46 C-14,-60 6,-62 16,-53 C24,-46 24,-34 16,-28 C8,-22 -8,-24 -14,-32 C-17,-36 -19,-42 -17,-46 Z";
    side(pen, p, body, { sw: 2.1 });
    belly(pen, body, E(9, -29, 15, 9), p);
    for (const x of [-9, -2, 5])
      plain(pen, `M${x},-57 q2.5,4 0,8`, p.dark, 1.8);
    // front leg striding forward
    side(
      pen,
      p,
      taper(
        [
          [3, -34],
          [12, -24],
          [11, -13],
          [13, -4],
        ],
        15,
        6.5
      ),
      { sw: 1.8 }
    );
    blob(pen, "M8,-5 L21,-5 Q24,0 21,0.5 L8,0.5 Z", {
      fill: p.dark,
      light: p.light,
      stroke: p.line,
      sw: 1.4,
      gap: 1.6,
    });
    bone(pen, "M8,-4 L4,-8 L6,-2 Z", 0.9);
    // little arm reaching forward
    side(
      pen,
      p,
      taper(
        [
          [17, -41],
          [24, -39],
          [28, -34],
        ],
        6,
        3.6
      ),
      { sw: 1.4 }
    );
    // neck + big head
    const head =
      "M8,-52 C7,-66 15,-76 27,-77 C38,-78 47,-73 47,-65 C47,-58 40,-55 32,-55 C27,-52 22,-46 20,-42 Z";
    side(pen, p, head, { sw: 2.1 });
    clipped(pen, head, () => {
      blob(pen, "M18,-48 C26,-56 36,-57 50,-58 L50,-50 L18,-44 Z", {
        light: CREAM.light,
        fill: CREAM.fill,
        gap: 4.2,
      });
    });
    plain(pen, "M34,-58.5 Q40,-57 46,-60.5", INK, 1.5);
    dot(pen, 44, -70, 1.2, 1, INK);
    profileFace(pen, 29, -67, 0.85, "open");
  });

// ---------------------------------------------------------------- 车

/** 车 — ankylosaurus: an armoured little tank with spikes and a tail club. */
const ankylo: Body = (pen, p) => {
  // tail + spiky club raised behind
  side(
    pen,
    p,
    taper(
      [
        [-24, -22],
        [-31, -28],
        [-34, -36],
      ],
      11,
      6
    ),
    { sw: 1.7 }
  );
  bone(pen, "M-36,-49 L-33,-55 L-31,-47 Z", 1);
  bone(pen, "M-40,-44 L-43.5,-47 L-40.5,-39 Z", 1);
  blob(pen, E(-35, -41, 7.6, 6.8), {
    fill: BONE.fill,
    light: BONE.light,
    stroke: BONE.line,
    sw: 1.7,
    gap: 2,
  });
  plain(pen, "M-39,-44 Q-36,-46 -33,-44", BONE.line, 1.1);
  // far legs
  leg(pen, p, -18, -14, 9, true);
  leg(pen, p, 16, -14, 9, true);
  // spikes: up along the back, out along the rim (bases hidden by the shell)
  const spike = (x: number, y: number, a: number, len: number, w: number) => {
    const c = Math.cos(a);
    const s = Math.sin(a);
    const f = (v: number) => v.toFixed(1);
    bone(
      pen,
      `M${f(x - s * w)},${f(y + c * w)} L${f(x + c * len)},${f(y + s * len)} L${f(x + s * w)},${f(y - c * w)} Z`,
      1.1
    );
  };
  for (const [x, y, a] of [
    [-22, -36, -2.2],
    [-10, -43, -1.85],
    [3, -45, -1.55],
    [16, -41, -1.25],
    [26, -32, -0.95],
  ] as const)
    spike(x, y, a, 12, 3.6);
  for (const [x, y, a] of [
    [-28, -20, 2.75],
    [-30, -27, -2.85],
    [27, -24, 0.3],
  ] as const)
    spike(x, y, a, 9, 3);
  // flat armoured shell
  const shell =
    "M-32,-18 C-33,-34 -18,-46 0,-46 C18,-46 32,-36 31,-18 Q0,-12 -32,-18 Z";
  side(pen, p, shell, { sw: 2.1 });
  clipped(pen, shell, () => {
    // two rows of plates + a darker "tank skirt" along the bottom
    for (const [y, xs] of [
      [-38, [-14, 0, 14]],
      [-29, [-24, -10, 4, 18]],
    ] as const)
      for (const x of xs) {
        blob(pen, E(x, y, 5.6, 3.8), {
          fill: p.dark,
          light: p.light,
          stroke: p.line,
          sw: 1.1,
          gap: 1.8,
        });
        dot(pen, x - 1.4, y - 1.2, 1.3, 1, WHITE, 0.8);
      }
    blob(pen, "M-34,-22 Q0,-16 34,-24 L34,-10 L-34,-10 Z", {
      fill: p.dark,
      light: p.light,
      gap: 2.2,
    });
    plain(pen, "M-34,-22 Q0,-16 34,-24", p.line, 1.4);
    for (const x of [-22, -10, 2, 14, 25])
      dot(pen, x, -17.5, 1.4, 1.4, BONE.light, 1);
  });
  // near legs
  leg(pen, p, -10, -15, 10, false);
  leg(pen, p, 22, -15, 10, false);
  // head
  side(
    pen,
    p,
    "M24,-30 C26,-38 36,-40 42,-34 C46,-30 46,-22 42,-18 C38,-14 30,-14 26,-18 C23,-21 23,-26 24,-30 Z",
    { sw: 1.9 }
  );
  profileFace(pen, 35, -29, 0.72);
};

// ---------------------------------------------------------------- 炮

/** 炮 — little dragon sitting on its tail, puffing a flame and smoke rings. */
const dragon: Body = (pen, p) =>
  group(pen, -3, 0, 0, () => {
    // curled tail with a spade tip
    side(
      pen,
      p,
      taper(
        [
          [-10, -8],
          [-24, -4],
          [-33, -9],
          [-34, -18],
        ],
        11,
        4
      ),
      { sw: 1.7 }
    );
    shade(pen, p, "M-34,-17 L-39,-25 L-31,-23 Z", { sw: 1.2, gap: 1.6 });
    // little bat wing on the back
    shade(
      pen,
      p,
      "M-12,-40 C-20,-48 -26,-56 -30,-64 C-27,-58 -32,-54 -34,-50 C-30,-50 -30,-45 -32,-42 C-26,-42 -20,-36 -16,-30 Z",
      { sw: 1.6, gap: 2.4 }
    );
    // feet
    for (const x of [-8, 8])
      shade(pen, p, E(x, -3.5, 7, 3.8), { sw: 1.4, gap: 2 });
    // body
    const body =
      "M-17,-24 C-18,-38 -10,-46 0,-46 C10,-46 17,-38 16,-24 C15,-10 8,-5 0,-5 C-8,-5 -16,-10 -17,-24 Z";
    side(pen, p, body, { sw: 2 });
    belly(pen, body, E(2, -20, 9, 14), p);
    clipped(pen, body, () => {
      for (const y of [-28, -22, -16])
        plain(pen, `M-5,${y} Q2,${y + 2} 9,${y}`, CREAM.fill, 1.2);
    });
    // arms
    side(
      pen,
      p,
      taper(
        [
          [11, -34],
          [16, -30],
          [17, -25],
        ],
        5,
        3.6
      ),
      { sw: 1.3 }
    );
    // horns
    bone(pen, "M-8,-64 L-12,-75 L-3,-67 Z", 1.2);
    bone(pen, "M2,-67 L3,-78 L8,-67 Z", 1.2);
    // smoke rings + the flame (all touching: one piece)
    for (const [x, y, r] of [
      [38, -67, 5.2],
      [42, -79, 3.6],
    ] as const)
      blob(pen, E(x, y, r, r * 0.9), {
        stroke: SMOKE.line,
        sw: 2.4,
        rough: 0.6,
      });
    blob(
      pen,
      "M23,-52 C28,-58 34,-60 38,-62 C36,-58 40,-56 44,-56 C40,-53 42,-49 45,-46 C38,-46 32,-46 23,-48 Z",
      {
        fill: FLAME.fill,
        light: FLAME.light,
        stroke: FLAME.line,
        sw: 1.4,
        gap: 2,
      }
    );
    blob(
      pen,
      "M26,-51 C30,-54 34,-55 37,-55 C35,-52 37,-50 39,-49 C34,-49 30,-49 26,-49.5 Z",
      {
        light: "#fffbe6",
        fill: YEL.fill,
        gap: 3,
      }
    );
    // head + snout
    const head =
      "M-12,-57 C-12,-66 -4,-70 4,-70 C12,-70 17,-65 18,-60 C24,-60 28,-56 27,-51 C26,-46 20,-44 14,-45 C8,-43 -1,-43 -6,-46 C-10,-49 -12,-53 -12,-57 Z";
    side(pen, p, head, { sw: 2.1 });
    dot(pen, 23, -55, 1.2, 1, INK);
    plain(pen, "M17,-48 Q21,-47 25,-49", INK, 1.3);
    profileFace(pen, 3, -59, 0.85, "open");
  });

// ---------------------------------------------------------------- 兵 / 卒

/** 兵 / 卒 — baby dino peeking out of its egg, a shell cap on its head. */
const egg: Body = (pen, p) => {
  // head (its chin hides inside the shell)
  const head = E(0, -46, 21, 18);
  side(pen, p, head, { sw: 2.1 });
  face(pen, 0, -48, 0.92);
  // lower shell with a zigzag edge
  const shell =
    "M-24,-32 L-18,-25 L-12,-31 L-6,-24 L0,-30 L6,-24 L12,-31 L18,-25 L24,-32 C27,-14 17,0 0,0 C-17,0 -27,-14 -24,-32 Z";
  blob(pen, shell, {
    light: "#fffaf0",
    fill: p.light,
    stroke: p.line,
    sw: 2,
    gap: 3.6,
  });
  clipped(pen, shell, () => {
    for (const [x, y, r] of [
      [-13, -15, 4.2],
      [8, -10, 5],
      [15, -22, 3],
      [-3, -21, 2.6],
    ] as const)
      dot(pen, x, y, r, r * 0.85, p.main, 0.85);
  });
  // tiny hands over the rim
  for (const s of [-1, 1])
    side(pen, p, E(s * 15, -29, 4.6, 3.8), { sw: 1.4, gap: 2 });
  for (const s of [-1, 1])
    for (const dx of [-1.6, 1.6])
      plain(pen, `M${s * 15 + dx},-27.6 L${s * 15 + dx},-25.8`, p.line, 0.9);
  // the top of the shell worn as a hat
  group(pen, 3, -61, 0.28, () => {
    blob(
      pen,
      "M-13,0 L-9,-4 L-5,0 L-1,-4 L3,0 L7,-4 L11,0 C11,-10 6,-16 -1,-16 C-8,-16 -13,-10 -13,0 Z",
      { light: "#fffaf0", fill: p.light, stroke: p.line, sw: 1.8, gap: 3.6 }
    );
    dot(pen, -4, -9, 2.6, 2.2, p.main, 0.85);
  });
};

// ---------------------------------------------------------------- 后

/** 后 (chess queen) — brachiosaurus queen: long neck, pearls and a tiara. */
const brachio: Body = (pen, p) =>
  group(pen, 5, 0, 0, () => {
    // tail
    side(
      pen,
      p,
      taper(
        [
          [-20, -26],
          [-32, -18],
          [-42, -10],
          [-48, -7],
        ],
        14,
        3.5
      )
    );
    // back legs, body, front legs
    leg(pen, p, -18, -18, 9, true);
    leg(pen, p, 4, -18, 9, true);
    const body =
      "M-26,-26 C-27,-38 -14,-44 -2,-43 C10,-42 17,-35 16,-24 C15,-16 6,-13 -6,-13 C-18,-13 -25,-17 -26,-26 Z";
    side(pen, p, body, { sw: 2 });
    belly(pen, body, E(-4, -12, 18, 8), p);
    for (const [x, y, r] of [
      [-16, -33, 2.6],
      [-6, -37, 2.2],
      [-19, -24, 1.8],
      [3, -31, 2],
    ] as const)
      dot(pen, x, y, r, r * 0.8, p.dark, 0.55);
    leg(pen, p, -12, -16, 9.5, false);
    leg(pen, p, 9, -17, 9.5, false);
    // the long neck
    const neck = taper(
      [
        [5, -34],
        [11, -45],
        [14, -54],
        [16, -62],
      ],
      16,
      12
    );
    side(pen, p, neck, { sw: 2 });
    clipped(pen, neck, () => {
      blob(pen, "M14,-34 Q20,-48 21,-64 L30,-64 L30,-34 Z", {
        light: CREAM.light,
        fill: CREAM.fill,
        gap: 4.2,
      });
    });
    side(pen, p, neck, { sw: 2 });
    // pearl necklace with a red gem
    for (let i = 0; i < 6; i++)
      dot(pen, 6.5 + i * 2.6, -49 + i * 1.1, 1.6, 1.6, WHITE);
    dot(pen, 13.6, -45.2, 2, 2.3, "#d6343e");
    // big round head, looking at you
    const head =
      "M4,-70 C4,-80 12,-84 19,-84 C28,-84 34,-78 33,-70 C32,-62 25,-59 18,-59 C10,-59 4,-63 4,-70 Z";
    side(pen, p, head, { sw: 1.9 });
    for (const dx of [-5, 5]) {
      dot(pen, 18.5 + dx, -71, 2.6, 3.2, INK);
      dot(pen, 19.4 + dx, -72.3, 0.95, 0.95, "#fff");
    }
    for (const dx of [-10, 10]) dot(pen, 18.5 + dx, -66, 3, 1.9, BLUSH, 0.6);
    plain(pen, "M16,-66.4 Q18.5,-63.6 21,-66.4", INK, 1.4);
    for (const dx of [-3, 3]) dot(pen, 18.5 + dx, -78.5, 0.9, 0.7, p.line);
    tiara(pen, 18.5, -83, 7.5);
  });

export default defineSet({
  id: "dinos",
  bodies: {
    K: trex,
    A: ptero,
    B: trice,
    N: raptor,
    R: ankylo,
    C: dragon,
    P: egg,
    Q: brachio,
  },
  sounds: {
    K: "roar",
    A: "whistle",
    B: "drum",
    N: "woodblock",
    R: "drum",
    C: "roar",
    P: "bubble",
    Q: "roar",
  },
  anchors: {
    K: {
      top: [18, -79],
      eyes: [20, -68],
      mouth: [28, -58],
      neck: [14, -50],
      head: 40,
    },
    A: {
      top: [0, -71],
      eyes: [0, -61],
      mouth: [0, -55],
      neck: [0, -46],
      head: 26,
    },
    B: {
      top: [24, -50],
      eyes: [26, -38],
      mouth: [32, -30],
      neck: [8, -30],
      head: 30,
    },
    N: {
      top: [26, -76],
      eyes: [27, -67],
      mouth: [36, -58],
      neck: [12, -48],
      head: 30,
    },
    R: {
      top: [2, -46],
      eyes: [35, -29],
      mouth: [38, -24],
      neck: [28, -18],
      head: 22,
    },
    C: {
      top: [0, -70],
      eyes: [0, -59],
      mouth: [3, -54],
      neck: [-3, -44],
      head: 30,
    },
    P: {
      top: [1, -64],
      eyes: [0, -48],
      mouth: [0, -42],
      neck: [0, -30],
      head: 42,
    },
    Q: {
      top: [23.5, -84],
      eyes: [23.5, -71],
      mouth: [23.5, -66],
      neck: [17, -50],
      head: 29,
    },
  },
});
