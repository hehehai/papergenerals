/** More 「配饰」 stickers — little props (spread into cat-accessory.ts). */
import { ink, move, rot, rrect, sparkle, star } from "./doodle";
import {
  blob,
  dot,
  ellipse,
  INK,
  mirror,
  pencil,
  type Pt,
  shine,
  smooth,
  type StickerDef,
} from "./kit";

export const moreAccessory = {
  bowtie: {
    label: "领结",
    color: "#1c7ed6",
    draw(ctx, c) {
      const wing = smooth([
        [-6, -7],
        [-22, -17],
        [-38, -22],
        [-42, 0],
        [-38, 22],
        [-22, 17],
        [-6, 7],
      ]);
      blob(ctx, wing, c, { wash: 0.6 });
      blob(ctx, mirror(wing), c, { wash: 0.6, angle: 0.9 });
      for (const [x, y] of [
        [-30, -10],
        [-20, 4],
        [-32, 10],
        [30, -10],
        [20, 4],
        [32, 10],
      ] as const)
        dot(ctx, x, y, 2.8, "#ffffff");
      blob(ctx, rrect(-8, -10, 8, 10, 4), c, { wash: 0.9, line: 1.9 });
      ink(
        ctx,
        [
          [-14, -6],
          [-12, 0],
          [-14, 6],
        ],
        1.2
      );
      ink(
        ctx,
        [
          [14, -6],
          [12, 0],
          [14, 6],
        ],
        1.2
      );
    },
  },
  necklace: {
    label: "项链",
    color: "#f2b705",
    draw(ctx, c) {
      const curve = smooth(
        [
          [-40, -28],
          [-30, -4],
          [-14, 10],
          [0, 13],
          [14, 10],
          [30, -4],
          [40, -28],
        ],
        false,
        12
      );
      // beads along the curve, ~7 units apart
      let acc = 0;
      let prev = curve[0]!;
      const beads: Pt[] = [prev];
      for (const p of curve.slice(1)) {
        acc += Math.hypot(p[0] - prev[0], p[1] - prev[1]);
        prev = p;
        if (acc >= 7) {
          beads.push(p);
          acc = 0;
        }
      }
      for (const [x, y] of beads)
        if (Math.abs(x) > 6 || y < 8)
          blob(ctx, ellipse(x, y, 4.2, 4.2, 12), c, { wash: 0.8, line: 1.2 });
      // pendant: a heart medallion
      blob(ctx, ellipse(0, 18, 4, 5, 12), c, { wash: 0.8, line: 1.2 });
      const heart = Array.from({ length: 31 }, (_, i): Pt => {
        const t = (i / 30) * Math.PI * 2;
        return [
          16 * Math.sin(t) ** 3 * 0.85,
          -(
            13 * Math.cos(t) -
            5 * Math.cos(2 * t) -
            2 * Math.cos(3 * t) -
            Math.cos(4 * t)
          ) *
            0.85 +
            32,
        ];
      });
      blob(ctx, heart, "#e03131", { wash: 0.7, line: 1.8 });
      shine(
        ctx,
        [
          [-8, 26],
          [-5, 22],
        ],
        2.4
      );
    },
  },
  cape: {
    label: "披风",
    color: "#5f3dc4",
    draw(ctx, c) {
      const cloak = smooth(
        [
          [-12, -26],
          [-30, -10],
          [-40, 14],
          [-44, 40],
          [-30, 34],
          [-16, 42],
          [-4, 34],
          [4, 34],
          [16, 42],
          [30, 34],
          [44, 40],
          [40, 14],
          [30, -10],
          [12, -26],
        ],
        true,
        3
      );
      blob(ctx, cloak, c, { wash: 0.65 });
      // red lining showing at the front opening
      const lining: Pt[] = smooth(
        [
          [-6, -20],
          [-12, 6],
          [-10, 34],
          [-4, 34],
          [4, 34],
          [10, 34],
          [12, 6],
          [6, -20],
        ],
        true,
        3
      );
      blob(ctx, lining, "#e03131", { wash: 0.65, angle: 0.8, line: 1.6 });
      // tall pointed collar
      const collar = smooth(
        [
          [-4, -22],
          [-20, -26],
          [-34, -42],
          [-26, -18],
          [-10, -14],
        ],
        true,
        3
      );
      blob(ctx, collar, c, { wash: 0.75, line: 1.8 });
      blob(ctx, mirror(collar), c, { wash: 0.75, line: 1.8, angle: 0.8 });
      blob(ctx, ellipse(0, -20, 6, 6, 14), "#fcc419", { line: 1.5 });
      shine(
        ctx,
        [
          [-30, 6],
          [-34, 26],
        ],
        2.4
      );
    },
  },
  sword: {
    label: "宝剑",
    color: "#f2b705",
    draw(ctx, c) {
      const a = 0.75;
      const t = (p: Pt[]) =>
        move(
          rot(
            p.map(([x, y]): Pt => [x * 1.15, y * 1.12]),
            a
          ),
          2,
          -1
        );
      const blade: Pt[] = [
        [-6.5, 16],
        [-6.5, -38],
        [0, -50],
        [6.5, -38],
        [6.5, 16],
      ];
      blob(ctx, t(blade), "#a5d8ff", { wash: 0.6, angle: 1.2 });
      shine(
        ctx,
        t([
          [-2.5, 10],
          [-2.5, -36],
        ]),
        2.4
      );
      ink(
        ctx,
        t([
          [2.5, 12],
          [2.5, -36],
        ]),
        1,
        "#74c0fc"
      );
      blob(ctx, t(rrect(-19, 15, 19, 22, 3.5)), c, { wash: 0.8, line: 1.7 });
      blob(ctx, t(rrect(-5, 22, 5, 38, 3)), "#a0522d", {
        wash: 0.7,
        line: 1.6,
      });
      blob(ctx, t(ellipse(0, 42, 6, 6, 14)), c, { wash: 0.8, line: 1.6 });
      const [gx, gy] = t([[0, 18.5]])[0]!;
      dot(ctx, gx, gy, 3, "#e03131");
    },
  },
  shield: {
    label: "盾牌",
    color: "#1c7ed6",
    draw(ctx, c) {
      const outline = smooth(
        [
          [-34, -36],
          [0, -42],
          [34, -36],
          [33, -4],
          [22, 22],
          [0, 42],
          [-22, 22],
          [-33, -4],
        ],
        true,
        4
      );
      blob(ctx, outline, c, { wash: 0.6 });
      const rim = smooth(
        [
          [-27, -30],
          [0, -35],
          [27, -30],
          [26, -4],
          [17, 17],
          [0, 33],
          [-17, 17],
          [-26, -4],
        ],
        true,
        4
      );
      pencil(ctx, rim, {
        color: "#fcc419",
        width: 4.5,
        amp: 0.2,
        passes: 1,
      });
      blob(ctx, star(5, 15, 6.5, 0, -2), "#fcc419", { line: 1.6, wash: 0.8 });
      shine(
        ctx,
        [
          [-21, -24],
          [-21, -6],
        ],
        2.6
      );
    },
  },
  wand: {
    label: "魔法棒",
    color: "#fcc419",
    draw(ctx, c) {
      const stick = rot(rrect(-3.5, -6, 3.5, 56, 3.5), 0.6);
      blob(ctx, move(stick, 0, -8), "#7048e8", { wash: 0.85, line: 1.6 });
      for (const k of [16, 30])
        ink(
          ctx,
          rot(
            [
              [-3, k],
              [3, k],
            ],
            0.6
          ).map(([x, y]): Pt => [x, y - 8]),
          2.2,
          "#ffffff"
        );
      blob(ctx, star(5, 22, 10, 12, -22, 0.25), c, { wash: 0.6 });
      shine(
        ctx,
        [
          [6, -30],
          [10, -36],
        ],
        2.4
      );
      for (const [x, y, r] of [
        [38, -36, 7],
        [36, -4, 5],
        [-8, -40, 5.5],
      ] as const)
        blob(ctx, sparkle(x, y, r), c, { line: 1.2, wash: 0.8 });
    },
  },
  balloon: {
    label: "气球",
    color: "#f03e3e",
    draw(ctx, c) {
      pencil(
        ctx,
        smooth(
          [
            [0, 18],
            [-5, 28],
            [4, 36],
            [-2, 46],
          ],
          false,
          6
        ),
        { color: INK, width: 1.7, amp: 0.3, passes: 1 }
      );
      blob(
        ctx,
        [
          [-4, 20],
          [0, 14],
          [4, 20],
        ],
        c,
        { line: 1.4, wash: 0.8 }
      );
      blob(
        ctx,
        smooth([
          [0, -44],
          [20, -38],
          [27, -18],
          [20, 4],
          [0, 15],
          [-20, 4],
          [-27, -18],
          [-20, -38],
        ]),
        c,
        { wash: 0.55 }
      );
      shine(
        ctx,
        smooth(
          [
            [-17, -18],
            [-15, -30],
            [-7, -37],
          ],
          false,
          4
        ),
        3.2
      );
    },
  },
  medal: {
    label: "奖牌",
    color: "#f2b705",
    draw(ctx, c) {
      const strapL: Pt[] = [
        [-26, -44],
        [-12, -44],
        [6, -6],
        [-6, -2],
      ];
      blob(ctx, strapL, "#e03131", { line: 1.6, wash: 0.6, angle: 0.4 });
      blob(ctx, mirror(strapL), "#1c7ed6", {
        line: 1.6,
        wash: 0.6,
        angle: -0.4,
      });
      blob(ctx, ellipse(0, 16, 24, 24, 32), c, { wash: 0.6 });
      pencilAround(ctx, 18);
      blob(ctx, star(5, 11, 4.8, 0, 17), c, { wash: 0.9, line: 1.5 });
      shine(
        ctx,
        smooth(
          [
            [-15, 8],
            [-12, 1],
            [-6, -3],
          ],
          false,
          3
        ),
        2.6
      );
    },
  },
  book: {
    label: "书本",
    color: "#1c7ed6",
    draw(ctx, c) {
      const cover = smooth(
        [
          [-45, -18],
          [-22, -20],
          [0, -12],
          [22, -20],
          [45, -18],
          [45, 22],
          [22, 20],
          [0, 30],
          [-22, 20],
          [-45, 22],
        ],
        true,
        3
      );
      blob(ctx, cover, c, { wash: 0.65 });
      const page = smooth(
        [
          [-40, -24],
          [-20, -26],
          [0, -17],
          [0, 22],
          [-20, 14],
          [-40, 16],
        ],
        true,
        3
      );
      blob(ctx, page, "#fff9db", { wash: 0.95, line: 1.6, angle: 0.3 });
      blob(ctx, mirror(page), "#fff9db", { wash: 0.95, line: 1.6 });
      for (const k of [0, 1, 2, 3])
        for (const s of [-1, 1])
          ink(
            ctx,
            smooth(
              [
                [s * 34, -14 + k * 7.5],
                [s * 20, -16 + k * 7.5],
                [s * 6, -9 + k * 7.5],
              ],
              false,
              3
            ),
            1.1,
            "#868e96"
          );
      // bookmark ribbon
      blob(
        ctx,
        [
          [8, 18],
          [14, 18],
          [14, 38],
          [11, 34],
          [8, 38],
        ],
        "#e03131",
        { line: 1.3, wash: 0.8 }
      );
    },
  },
} satisfies Record<string, StickerDef>;

/** The raised rim of the medal. */
function pencilAround(ctx: CanvasRenderingContext2D, r: number) {
  pencil(ctx, ellipse(0, 16, r, r, 30), {
    color: "#e67700",
    width: 1.6,
    amp: 0.3,
    passes: 1,
  });
}
