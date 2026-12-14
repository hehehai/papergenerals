/** 西游取经 — the Monkey King, his cloud and the little monkey. */
import {
  type Body,
  blob,
  clipped,
  dot,
  E,
  face,
  group,
  INK,
  type Pen,
  plain,
  taper,
  WHITE,
  YEL,
} from "./kit";
import { deep, gold, hand, side, sleeve, tone } from "./pencils";

/** Monkey fur and the bare face patch. */
const FUR = { fill: "#a86b38", light: "#e6c08e", line: "#62401e" };
const MUZZLE = { fill: "#eebd94", light: "#fdebd8", line: "#8a5a3c" };
/** Tiger-skin skirt. */
const TIGER = { fill: "#ec9a2e", light: "#fde2b0", line: "#8a5410" };
/** Peach. */
const PEACH = { fill: "#f08c96", light: "#ffe3dc", line: "#a0485a" };
const LEAF = { fill: "#6faa4c", light: "#cde8ad", line: "#3f6a2c" };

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
  blob(pen, E(x, y, k(19), k(17.5)), tone(FUR, 1.9, 2.8));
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

// ---------------------------------------------------------------- 车

/** 车 — 孙悟空: 直裰 + 虎皮裙, 金箍 on the head, 金箍棒 upright. */
export const monkeyKing: Body = (pen, p) => {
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
export const cloud: Body = (pen, p) => {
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
  blob(pen, body, side(p, 2.1, 3));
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
export const littleMonkey: Body = (pen, p) => {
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
  blob(pen, E(0, -19, 6.5, 7), tone(MUZZLE, 1.2, 3.4));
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
      tone(PEACH, 1.5, 2.6)
    );
    plain(pen, "M0,-9 Q-2,0 0,8", PEACH.line, 1.1);
    dot(pen, -5, -3, 3, 2, WHITE, 0.6);
    for (const s of [-1, 1])
      blob(
        pen,
        `M0,-9 C${s * 4},-14 ${s * 9},-14 ${s * 11},-11 C${s * 8},-8 ${s * 4},-8 0,-9 Z`,
        tone(LEAF, 1.1, 1.8)
      );
  });
  hand(pen, 21, -42.5, 3.2, MUZZLE);
  monkeyHead(pen, 0, -46, 0.9);
};
