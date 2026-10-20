/** 看热闹 — melon · tea · popcorn · giggle · lol. */
import {
  blob,
  clipped,
  dot,
  E,
  group,
  INK,
  PAL,
  taper,
  WHITE,
} from "../sets/kit";
import { bee, mushroom, ROBOT_METAL, robot } from "./cast";
import { defineEmotes, swing } from "./kit";
import {
  bingMark,
  burst,
  dashes,
  drop,
  pieceCoin,
  place,
  sparkle,
} from "./props";

const MELON = { flesh: "#ef5a5f", light: "#ffd0cf", line: "#9a2a33" };
const RIND = { fill: "#5aa34a", light: "#cde8ad", line: "#2f6a24" };
const POP = { fill: "#f3d27a", light: "#fffaf0", line: "#a88a3a" };

/** A puff of popcorn (bumpy round), centre (x, y), radius r. */
function kernel(
  pen: Parameters<typeof blob>[0],
  x: number,
  y: number,
  r: number
) {
  let d = "";
  const n = 6;
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2 + x * 0.1;
    const px = x + Math.cos(a) * r;
    const py = y + Math.sin(a) * r;
    if (!i) d = `M${px.toFixed(2)},${py.toFixed(2)}`;
    else {
      const m = a - Math.PI / n;
      d += ` Q${(x + Math.cos(m) * r * 1.45).toFixed(2)},${(y + Math.sin(m) * r * 1.45).toFixed(2)} ${px.toFixed(2)},${py.toFixed(2)}`;
    }
  }
  blob(pen, d + " Z", {
    fill: POP.fill,
    light: POP.light,
    stroke: POP.line,
    sw: 1.3,
    gap: 3,
    fw: 0.7,
    rough: 0.6,
  });
}

export default defineEmotes({
  /** 吃瓜 — the little robot holds up a slice of watermelon. */
  melon(pen, f) {
    place(pen, 0, 48 + (f === 1 ? -2 : 0), 1.05, swing(f) * 0.03, () => {
      robot(pen, "joy");
      // arms up to the slice
      for (const s of [-1, 1])
        blob(
          pen,
          taper(
            [
              [s * 16, -33],
              [s * 24, -30],
              [s * 22, -40],
            ],
            5.5,
            5
          ),
          {
            fill: ROBOT_METAL.fill,
            light: ROBOT_METAL.light,
            stroke: ROBOT_METAL.line,
            sw: 1.4,
            gap: 1.8,
          }
        );
      // the slice: a half moon, rind at the bottom
      const slice = "M-22,-38 L22,-38 A22,17 0 0 1 -22,-38 Z";
      blob(pen, slice, {
        fill: RIND.fill,
        light: RIND.light,
        stroke: RIND.line,
        sw: 1.8,
        gap: 2.2,
      });
      blob(pen, "M-19,-38 L19,-38 A19,13.5 0 0 1 -19,-38 Z", {
        light: "#fdf6dc",
      });
      blob(pen, "M-17.5,-38 L17.5,-38 A17.5,12 0 0 1 -17.5,-38 Z", {
        fill: MELON.flesh,
        light: MELON.light,
        stroke: MELON.line,
        sw: 1.2,
        gap: 2.2,
      });
      for (const [x, y] of [
        [-10, -34],
        [-3, -30],
        [5, -33],
        [11, -31],
        [1, -35.5],
      ] as const)
        dot(pen, x, y, 1.1, 1.7, INK);
      for (const s of [-1, 1])
        dot(pen, s * 22, -40, 3.2, 3.2, ROBOT_METAL.line, 1, true);
    });
    sparkle(pen, -38, -34, f === 2 ? 3 : 4.5);
  },

  /** 喝茶 — a steaming cup of tea with a 兵 paper piece on it. */
  tea(pen, f) {
    // steam, curling up
    for (const [x, k0] of [
      [-10, 1],
      [4, -1],
      [16, 1],
    ] as const) {
      const k = f === 1 ? -k0 : k0;
      const y = -12 - f * 2;
      blob(
        pen,
        `M${x},${y} q${6 * k},-6 0,-12 q${-6 * k},-6 0,-12 q${6 * k},-5 ${2 * k},-10`,
        { stroke: "#a8a1b4", sw: 2, rough: 0.5 }
      );
    }
    // saucer
    blob(pen, E(2, 40, 40, 7), {
      fill: "#8fb6e0",
      light: "#e4f0fb",
      stroke: "#3f5f8a",
      sw: 1.7,
      gap: 3,
    });
    // handle
    blob(
      pen,
      taper(
        [
          [24, -2],
          [38, 0],
          [38, 16],
          [24, 22],
        ],
        5.5,
        5.5
      ),
      {
        fill: "#8fb6e0",
        light: "#fffdf7",
        stroke: "#3f5f8a",
        sw: 1.6,
        gap: 2.4,
      }
    );
    // cup
    const cup = "M-30,-6 L30,-6 C30,18 20,38 0,38 C-20,38 -30,18 -30,-6 Z";
    blob(pen, cup, { light: "#fffdf7", stroke: "#3f5f8a", sw: 2 });
    clipped(pen, cup, () => {
      blob(pen, "M-34,26 Q0,32 34,26 L34,42 L-34,42 Z", {
        fill: "#8fb6e0",
        light: "#e4f0fb",
        gap: 3,
      });
    });
    blob(pen, cup, { stroke: "#3f5f8a", sw: 2 });
    blob(pen, E(0, -6, 30, 5.5), {
      fill: "#b07a3a",
      light: "#e8c38f",
      stroke: "#3f5f8a",
      sw: 1.7,
      gap: 2.6,
    });
    pieceCoin(pen, -2, 13, 12, PAL.r);
    bingMark(pen, -2, 12.5, 15);
  },

  /** 爆米花 — a red-and-white striped bucket of popcorn, a few falling out. */
  popcorn(pen, f) {
    const bucket = "M-26,-4 L26,-4 L19,44 Q0,47 -19,44 Z";
    for (const [x, y, r] of [
      [-20, -8, 7],
      [-8, -14, 8],
      [6, -16, 8.5],
      [19, -9, 7],
      [-14, -24, 7],
      [2, -28, 7.5],
      [14, -22, 6.5],
      [-3, -38, 6],
    ] as const)
      kernel(pen, x, y, r);
    blob(pen, bucket, { light: WHITE, stroke: "#8f3a20", sw: 2 });
    clipped(pen, bucket, () => {
      for (const x of [-20, -4, 12])
        blob(
          pen,
          `M${x},-6 L${x + 8},-6 L${x * 0.75 + 6},46 L${x * 0.75 - 1},46 Z`,
          { fill: "#e8643a", light: "#fcd2b2", gap: 2.4 }
        );
    });
    blob(pen, bucket, { stroke: "#8f3a20", sw: 2 });
    blob(pen, "M-28,-6 L28,-6 L27,1 L-27,1 Z", {
      fill: "#d6343e",
      light: "#fcd2b2",
      stroke: "#8f3a20",
      sw: 1.7,
      gap: 2,
    });
    // kernels falling out
    const fall = f * 6;
    kernel(pen, -38, 14 + fall, 5.5);
    kernel(pen, 37, 2 + fall, 5);
    kernel(pen, 34, 28 + fall * 0.5, 5.5);
    if (f === 1) kernel(pen, -6, -46, 4.5);
    dashes(
      pen,
      [
        [
          [-38, fall],
          [-38, 5 + fall],
        ],
        [
          [37, -12 + fall],
          [37, -7 + fall],
        ],
      ],
      "#8a7f72",
      1.5
    );
  },

  /** 偷笑 — the bee giggles behind its hand, eyes curved shut. */
  giggle(pen, f) {
    place(pen, swing(f) * 1.5, 46, 0.98, swing(f) * 0.05, () =>
      bee(pen, PAL.r, { mood: "hush", hands: "mouth" })
    );
    burst(pen, -30, -12, 3, 9, [-2.8, -2.3], "#2b2430", 1.6);
    sparkle(pen, 34, -30, f === 1 ? 6 : 4.5);
    sparkle(pen, -34, -34, f === 2 ? 5 : 3.5);
  },

  /** 哈哈哈 — the mushroom soldier laughs so hard it rolls over, tears flying. */
  lol(pen, f) {
    place(pen, 0, 2, 0.88, -0.55 + swing(f) * 0.18, () =>
      group(pen, 0, 38, 0, () => {
        mushroom(pen, PAL.b, { mood: "lol", arm: "up" });
        const o = f * 3;
        drop(pen, -21 - o, -28 + o * 0.4, 4.2, -1.1);
        drop(pen, 21 + o, -28 + o * 0.4, 4.2, 1.1);
        drop(pen, -29 - o, -21 + o, 2.8, -1.4);
        drop(pen, 28 + o, -20 + o, 2.8, 1.4);
      })
    );
  },
});
