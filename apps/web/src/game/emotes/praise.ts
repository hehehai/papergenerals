/** 夸奖 — nice · clap · genius · crown · 666 · solid · cheer. */
import { blob, E, PAL, plain, STEEL, YEL } from "../sets/kit";
import { elephant, mushroom, owl } from "./cast";
import { defineEmotes, swing } from "./kit";
import {
  arcPath,
  burst,
  CRAYONS,
  dashes,
  mitten,
  place,
  six,
  sparkle,
  star,
  thumbUp,
} from "./props";

const SKIN = { main: "#f0a982", light: "#fde3cf", line: "#9a5f3e" };
const SKIN_2 = { main: "#e9a07a", light: "#fdd9c2", line: "#9a5f3e" };

export default defineEmotes({
  /** 好棋 — the owl gives a thumbs-up, stars twinkling over its head. */
  nice(pen, f) {
    place(pen, -6, 46, 0.9, 0, () => {
      owl(pen, PAL.r, { eyes: "wink", wingUp: true });
      thumbUp(
        pen,
        33,
        -52 - (f === 1 ? 3 : 0),
        1.25,
        0.1 + swing(f) * 0.08,
        PAL.r
      );
    });
    const tw = [
      [7.5, 6, 4.2],
      [6, 7.4, 3.4],
      [8.4, 5.2, 5],
    ][f]!;
    star(pen, -30, -36, tw[0]!, -0.2 + f * 0.15);
    star(pen, 26, -44, tw[1]!, 0.25 - f * 0.12);
    star(pen, -12, -48, tw[2]!, 0.1);
    sparkle(pen, 40, -22, f === 2 ? 3 : 4.5);
  },

  /** 鼓掌 — two colored-pencil hands clapping, motion lines around. */
  clap(pen, f) {
    // apart → together (clap!) → half apart
    const gap = [6, 0, 3][f]!;
    const tilt = [0.46, 0.32, 0.4][f]!;
    mitten(pen, -12 - gap, 8, 1.9, tilt, SKIN);
    mitten(pen, 12 + gap, 8, 1.9, -tilt, SKIN_2, true);
    if (f === 1) burst(pen, 0, -20, 8, 18, [-2.4, -1.57, -0.74], YEL.line, 2.4);
    for (const s of [-1, 1])
      for (const [r, w] of [
        [34 + gap, 0.42],
        [41 + gap, 0.3],
      ] as const)
        blob(
          pen,
          arcPath(0, 8, r, s > 0 ? -w : Math.PI - w, s > 0 ? w : Math.PI + w),
          { stroke: "#5f7396", sw: 1.8, rough: 0.5 }
        );
    sparkle(pen, -30, -26, f === 1 ? 6 : 4);
    sparkle(pen, 30, -28, f === 1 ? 6.5 : 4.5);
  },

  /** 妙手 — a light bulb flashing on, its filament a little horse. */
  genius(pen, f) {
    const ray = [44, 48, 40][f]!;
    burst(
      pen,
      0,
      -12,
      34,
      ray,
      [-2.8, -2.2, -1.57, -0.94, -0.34],
      YEL.line,
      2.4
    );
    blob(
      pen,
      "M-12,18 C-14,8 -27,2 -27,-13 C-27,-29 -14,-38 0,-38 C14,-38 27,-29 27,-13 C27,2 14,8 12,18 Z",
      {
        fill: "#fde38e",
        light: f === 1 ? "#fff3a8" : "#fffbe4",
        stroke: YEL.line,
        sw: 1.9,
        gap: 4.2,
        fw: 0.7,
      }
    );
    const horse =
      "M-6,16 L-6,8 C-8,0 -7,-8 -2,-14 C2,-19 11,-19 13,-12 C14,-8 10,-5 6,-6 C4,-2 4,4 5,8 L5,16";
    plain(pen, horse, f === 1 ? "#ffd27a" : "#f6b36a", f === 1 ? 5.2 : 4.2);
    plain(pen, horse, "#d1501f", 1.9);
    plain(pen, "M-1,-15 L1,-23 L5,-16", "#d1501f", 1.9);
    plain(pen, "M-15,-24 Q-19,-17 -18,-9", "#ffffff", 2.4);
    for (const [y, w] of [
      [18, 13],
      [24, 12.5],
      [30, 11],
    ] as const)
      blob(
        pen,
        `M${-w},${y} L${w},${y} L${w - 0.5},${y + 6} L${-w + 0.5},${y + 6} Z`,
        {
          fill: STEEL.fill,
          light: STEEL.light,
          stroke: STEEL.line,
          sw: 1.5,
          gap: 2,
        }
      );
    blob(pen, E(0, 38, 5, 3), {
      fill: STEEL.line,
      light: STEEL.fill,
      stroke: STEEL.line,
      sw: 1.3,
      gap: 1.6,
    });
  },

  /** 厉害 — a gold crown worn askew, sparkling. */
  crown(pen, f) {
    place(pen, 0, 8 - (f === 1 ? 3 : 0), 1, -0.2 + swing(f) * 0.06, () => {
      blob(
        pen,
        "M-34,18 L-38,-22 L-18,-4 L0,-34 L18,-4 L38,-22 L34,18 Q0,26 -34,18 Z",
        {
          fill: YEL.fill,
          light: YEL.light,
          stroke: YEL.line,
          sw: 2.1,
          gap: 2.6,
        }
      );
      blob(pen, "M-33,10 Q0,18 33,10", { stroke: YEL.line, sw: 1.5 });
      for (const [x, y] of [
        [-38, -23],
        [0, -35],
        [38, -23],
      ] as const)
        blob(pen, E(x, y - 2, 4, 4), {
          light: "#fffdf7",
          stroke: YEL.line,
          sw: 1.3,
          rough: 0.5,
        });
      for (const [x, c, l] of [
        [-18, "#4d62c4", "#232b6e"],
        [0, "#d6343e", "#7a1a20"],
        [18, "#5aa34a", "#2f6a24"],
      ] as const)
        blob(pen, `M${x},2 L${x + 5},8 L${x},14 L${x - 5},8 Z`, {
          fill: c,
          light: "#ffffff",
          stroke: l,
          sw: 1.3,
          gap: 1.6,
        });
    });
    const sp = [
      [6, 5, 3.6, 4],
      [4, 6.5, 5, 3],
      [5, 4, 4.4, 5],
    ][f]!;
    sparkle(pen, -36, -28, sp[0]!);
    sparkle(pen, 38, -6, sp[1]!);
    sparkle(pen, 24, -40, sp[2]!);
    sparkle(pen, -30, 32, sp[3]!);
  },

  /** 666 — three crayon sixes hopping one after another. */
  "666"(pen, f) {
    const hop = (i: number) => (i === f ? -7 : 0);
    six(pen, -27, 10 + hop(0), 42, CRAYONS.red, -0.2 + (f === 0 ? -0.08 : 0));
    six(pen, 0, -8 + hop(1), 46, CRAYONS.blue, 0.06);
    six(pen, 27, 4 + hop(2), 42, CRAYONS.green, 0.22 + (f === 2 ? 0.08 : 0));
    sparkle(pen, -38, -24, f === 1 ? 3 : 4.5);
    sparkle(pen, 38, -30, f === 2 ? 5.5 : 4);
  },

  /** 稳 — the elephant stands firm on a stone, arms crossed. */
  solid(pen, f) {
    blob(
      pen,
      "M-36,46 C-40,36 -30,26 -14,25 C0,22 20,23 32,28 C42,33 41,44 36,46 Q0,50 -36,46 Z",
      {
        fill: "#9aa0aa",
        light: "#e3e7ee",
        stroke: "#555a66",
        sw: 1.9,
        gap: 3,
      }
    );
    plain(pen, "M-18,36 Q-10,33 -4,37 M10,32 Q18,30 24,35", "#555a66", 1.3);
    place(pen, 0, 30, 0.95, swing(f) * 0.02, () =>
      elephant(pen, PAL.b, { mood: "proud", armsCrossed: true })
    );
    if (f === 1) sparkle(pen, 34, -26, 4.5);
  },

  /** 加油 — the mushroom soldier waves a little flag. */
  cheer(pen, f) {
    place(pen, -10, 46, 0.9, swing(f) * -0.03, () =>
      mushroom(pen, PAL.r, { mood: "joy", arm: "flag", wave: f })
    );
    dashes(
      pen,
      [
        [
          [45, -32 + f * 2],
          [50, -36 + f * 2],
        ],
        [
          [46, -24],
          [51, -24 + f],
        ],
      ],
      "#8a7f72",
      1.6
    );
    sparkle(pen, -38, -18, f === 2 ? 3 : 4.5);
  },
});
