/** 贴纸分类「节日」 — 春节、中秋、万圣节、圣诞、生日. */
import {
  arc,
  brush,
  cheeks,
  flat,
  ink,
  move,
  puff,
  rot,
  rrect,
} from "./doodle";
import {
  blob,
  cuteFace,
  defineCategory,
  dot,
  ellipse,
  INK,
  pencil,
  type Pt,
  shine,
  smooth,
  tapered,
} from "./kit";

const GOLD = "#fcc419";

/** 福, hand-written in a ~48-unit box centred on (cx, cy). */
function fuChar(ctx: CanvasRenderingContext2D, cx: number, cy: number) {
  const k = 1.15;
  const S = (pts: Pt[]) => pts.map(([x, y]): Pt => [cx + x * k, cy + y * k]);
  const strokes: Pt[][] = [
    // 礻
    [
      [-15, -19],
      [-12, -15],
    ],
    [
      [-20, -10],
      [-7, -11],
      [-17, 0],
    ],
    [
      [-12.5, -4],
      [-12.5, 20],
    ],
    [
      [-11, 3],
      [-6.5, 7],
    ],
    // 一
    [
      [-1, -18],
      [19, -18.5],
    ],
    // 口
    [
      [1, -13],
      [1, -5.5],
    ],
    [
      [1, -13],
      [16, -13],
      [16, -5.5],
    ],
    [
      [1, -5.5],
      [16, -5.5],
    ],
    // 田
    [
      [-2, -1],
      [-2, 19.5],
    ],
    [
      [-2, -1],
      [19, -1],
      [19, 19.5],
    ],
    [
      [8.5, -1],
      [8.5, 19.5],
    ],
    [
      [-2, 9],
      [19, 9],
    ],
    [
      [-2, 19.5],
      [19, 19.5],
    ],
  ];
  for (const s of strokes) brush(ctx, S(s), 4.4);
}

export default defineCategory({
  id: "festival",
  label: "节日",
  stickers: {
    lantern: {
      label: "灯笼",
      color: "#e03131",
      draw(ctx, c) {
        // hanging loop + tassel
        pencil(ctx, ellipse(0, -40, 4, 4.5, 12), {
          color: INK,
          width: 1.6,
          amp: 0.2,
          passes: 1,
        });
        blob(
          ctx,
          tapered(
            [
              [0, 26],
              [0, 46],
            ],
            (t) => 4 + t * 7
          ),
          c,
          { line: 1.3, wash: 0.8 }
        );
        blob(ctx, rrect(-13, -37, 13, -26, 3), GOLD, { line: 1.6 });
        blob(ctx, rrect(-13, 22, 13, 32, 3), GOLD, { line: 1.6 });
        const body = ellipse(0, -2, 36, 27, 36);
        blob(ctx, body, c, { wash: 0.6, angle: -0.6 });
        for (const k of [-0.62, -0.25, 0.25, 0.62])
          ink(
            ctx,
            smooth(
              [
                [k * 22, -27],
                [k * 36, -2],
                [k * 22, 23],
              ],
              false,
              6
            ),
            1.2,
            "#a61e1e"
          );
        ink(
          ctx,
          [
            [0, -28],
            [0, 24],
          ],
          1.2,
          "#a61e1e"
        );
        shine(
          ctx,
          smooth(
            [
              [-26, -12],
              [-28, -2],
              [-25, 9],
            ],
            false,
            4
          ),
          3
        );
        blob(ctx, ellipse(0, 33, 3, 3, 10), GOLD, { line: 1 });
      },
    },
    hongbao: {
      label: "红包",
      color: "#e03131",
      draw(ctx, c) {
        const env = rot(rrect(-27, -38, 27, 38, 5), 0.12);
        blob(ctx, env, c, { wash: 0.65 });
        const flap = rot(
          smooth(
            [
              [-26, -34],
              [-16, -14],
              [0, -6],
              [16, -14],
              [26, -34],
            ],
            false,
            5
          ),
          0.12
        );
        ink(ctx, flap, 1.8, "#a61e1e");
        const [sx, sy] = rot([[0, -6]], 0.12)[0]!;
        blob(ctx, ellipse(sx, sy, 10, 10, 20), GOLD, { line: 1.6 });
        const [qx, qy] = [sx, sy];
        blob(ctx, rrect(qx - 3, qy - 3, qx + 3, qy + 3, 0.6), "#e03131", {
          line: 1,
          wash: 0.9,
        });
        // gold corner swirls
        for (const [x, y] of [
          [-12, 24],
          [12, 24],
        ] as const) {
          const [px, py] = rot([[x, y]], 0.12)[0]!;
          pencil(ctx, arc(px, py, 7, 7, 3.2, 6.2, 10), {
            color: GOLD,
            width: 2.6,
            amp: 0.2,
            passes: 1,
          });
        }
        shine(
          ctx,
          rot(
            [
              [-20, 8],
              [-20, 28],
            ],
            0.12
          ),
          2.6
        );
      },
    },
    fu: {
      label: "福字",
      color: "#e03131",
      draw(ctx, c) {
        const d: Pt[] = [
          [0, -44],
          [44, 0],
          [0, 44],
          [-44, 0],
        ];
        blob(ctx, d, c, { wash: 0.6, angle: -0.5 });
        pencil(
          ctx,
          [
            [0, -36],
            [36, 0],
            [0, 36],
            [-36, 0],
            [0, -36],
          ],
          { color: GOLD, width: 2.2, amp: 0.3, passes: 1 }
        );
        fuChar(ctx, -0.5, 0.5);
      },
    },
    firecracker: {
      label: "鞭炮",
      color: "#e03131",
      draw(ctx, c) {
        const a = 0.42;
        const T = (p: Pt[]) => move(rot(p, a), -6, 8);
        // fuse curling up to a spark
        const fuse = T([[0, -30]])[0]!;
        const spark: Pt = [22, -34];
        pencil(
          ctx,
          smooth(
            [fuse, [fuse[0] + 2, fuse[1] - 10], [14, -38], spark],
            false,
            5
          ),
          { color: INK, width: 2.2, amp: 0.2, passes: 1 }
        );
        const burst: Pt[] = [];
        for (let i = 0; i < 16; i++) {
          const ang = (i / 16) * Math.PI * 2;
          const r = i % 2 ? 6 : 14;
          burst.push([
            spark[0] + Math.cos(ang) * r,
            spark[1] + Math.sin(ang) * r,
          ]);
        }
        blob(ctx, burst, "#ff922b", { line: 1.4, wash: 0.75 });
        blob(ctx, ellipse(spark[0], spark[1], 5, 5, 12), GOLD, {
          line: 1,
          wash: 0.9,
        });
        blob(ctx, T(rrect(-15, -30, 15, 34, 6)), c, { wash: 0.65, angle: 0.5 });
        for (const y of [-22, 26])
          pencil(
            ctx,
            T([
              [-14, y],
              [14, y],
            ]),
            { color: GOLD, width: 5, amp: 0.2, passes: 1 }
          );
        blob(
          ctx,
          T([
            [0, -10],
            [10, 2],
            [0, 14],
            [-10, 2],
          ]),
          GOLD,
          { line: 1.3, wash: 0.85 }
        );
        shine(
          ctx,
          T([
            [-9, -14],
            [-9, 18],
          ]),
          2.6
        );
      },
    },
    mooncake: {
      label: "月饼",
      color: "#e8a24a",
      draw(ctx, c) {
        blob(ctx, puff(0, 2, 38, 36, 12, 0.12), c, { wash: 0.6 });
        blob(ctx, ellipse(0, 2, 27, 25, 30), c, {
          wash: 0.45,
          angle: 0.7,
          line: 1.6,
        });
        // pressed petal pattern around the face
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2;
          ink(
            ctx,
            arc(
              Math.cos(a) * 20,
              2 + Math.sin(a) * 19,
              4,
              4,
              a + 1.6,
              a + 4.7,
              6
            ),
            1.2,
            "#a0602a"
          );
        }
        cuteFace(ctx, 0, 0, 0.9);
        shine(
          ctx,
          smooth(
            [
              [-30, -12],
              [-24, -26],
              [-12, -32],
            ],
            false,
            4
          ),
          2.6
        );
      },
    },
    pumpkin: {
      label: "南瓜灯",
      color: "#f76707",
      draw(ctx, c) {
        blob(
          ctx,
          tapered(
            smooth(
              [
                [0, -20],
                [2, -32],
                [8, -40],
              ],
              false,
              4
            ),
            (t) => 9 - t * 3
          ),
          "#37b24d",
          { line: 1.6, wash: 0.7 }
        );
        blob(ctx, ellipse(-17, 6, 26, 28, 28), c, { wash: 0.6, angle: -0.5 });
        blob(ctx, ellipse(17, 6, 26, 28, 28), c, { wash: 0.6, angle: 0.5 });
        blob(ctx, ellipse(0, 4, 18, 30, 28), c, { wash: 0.6 });
        // carved face, glowing
        const GLOW = "#ffd43b";
        for (const s of [-1, 1])
          blob(
            ctx,
            [
              [s * 14, -8],
              [s * 21, 4],
              [s * 7, 4],
            ],
            GLOW,
            { line: 1.5, wash: 0.95 }
          );
        blob(
          ctx,
          [
            [-22, 12],
            [-12, 16],
            [-6, 13],
            [0, 17],
            [6, 13],
            [12, 16],
            [22, 12],
            [14, 26],
            [0, 29],
            [-14, 26],
          ],
          GLOW,
          { line: 1.5, wash: 0.95 }
        );
        cheeks(ctx, 0, 8, 30, 1.2);
        shine(
          ctx,
          [
            [-30, -6],
            [-32, 10],
          ],
          2.6
        );
      },
    },
    snowman: {
      label: "雪人",
      color: "#e03131",
      draw(ctx, c) {
        const SNOW = "#d0ebff";
        blob(ctx, ellipse(0, 22, 28, 22, 30), SNOW, { wash: 0.35 });
        blob(ctx, ellipse(0, -14, 20, 18, 28), SNOW, { wash: 0.35 });
        // little top hat
        blob(ctx, rrect(-15, -36, 15, -31, 2), INK, { wash: 0.85, line: 1.3 });
        blob(ctx, rrect(-10, -48, 10, -33, 2), INK, { wash: 0.85, line: 1.3 });
        // face
        dot(ctx, -7, -16, 2.6);
        dot(ctx, 7, -16, 2.6);
        blob(
          ctx,
          [
            [-1, -11],
            [14, -8],
            [-1, -6],
          ],
          "#ff922b",
          { line: 1.2, wash: 0.9 }
        );
        ink(
          ctx,
          smooth(
            [
              [-6, -3],
              [0, 0],
              [6, -3],
            ],
            false,
            4
          ),
          1.5
        );
        cheeks(ctx, 0, -8, 13, 1);
        // scarf (the tint)
        blob(
          ctx,
          smooth(
            [
              [-20, -1],
              [0, 3],
              [20, -1],
              [20, 6],
              [0, 10],
              [-20, 6],
            ],
            true,
            3
          ),
          c,
          { wash: 0.7, line: 1.6 }
        );
        blob(ctx, rrect(8, 4, 16, 24, 2.5), c, { wash: 0.7, line: 1.5 });
        // buttons
        for (const y of [18, 28]) dot(ctx, 0, y, 2.4);
      },
    },
    giftbox: {
      label: "礼物",
      color: "#e64980",
      draw(ctx, c) {
        blob(ctx, rrect(-30, -6, 30, 38, 3), c, { wash: 0.6 });
        blob(ctx, rrect(-35, -18, 35, -4, 3), c, { wash: 0.7, angle: 0.5 });
        blob(ctx, rrect(-6, -17, 6, 37, 1), GOLD, { line: 1.5, wash: 0.85 });
        // bow
        const loop = smooth([
          [0, -18],
          [-10, -34],
          [-26, -38],
          [-24, -24],
          [-10, -18],
        ]);
        blob(ctx, loop, GOLD, { line: 1.6, wash: 0.8 });
        blob(
          ctx,
          loop.map(([x, y]): Pt => [-x, y]),
          GOLD,
          { line: 1.6, wash: 0.8 }
        );
        blob(ctx, ellipse(0, -20, 6, 5, 14), GOLD, { line: 1.6, wash: 0.9 });
        shine(
          ctx,
          [
            [-24, 2],
            [-24, 30],
          ],
          2.6
        );
      },
    },
    cake: {
      label: "蛋糕",
      color: "#f783ac",
      draw(ctx, c) {
        blob(ctx, ellipse(0, 34, 42, 7, 30), "#ced4da", { wash: 0.5 });
        blob(ctx, rrect(-34, -4, 34, 34, 4), "#ffe8cc", {
          wash: 0.7,
          angle: 0.5,
        });
        // frosting with drips
        const icing = smooth(
          [
            [-36, -8],
            [0, -12],
            [36, -8],
            [35, 6],
            [28, 10],
            [24, 4],
            [16, 4],
            [10, 14],
            [4, 5],
            [-8, 5],
            [-14, 12],
            [-20, 4],
            [-28, 5],
            [-35, 10],
          ],
          true,
          3
        );
        blob(ctx, icing, c, { wash: 0.65 });
        for (const [x, y, col] of [
          [-20, 22, "#4dabf7"],
          [0, 26, "#fcc419"],
          [20, 21, "#69db7c"],
        ] as const)
          dot(ctx, x, y, 3, col);
        // candles
        for (const x of [-16, 0, 16]) {
          blob(ctx, rrect(x - 3.6, -30, x + 3.6, -8, 2), "#74c0fc", {
            line: 1.3,
            wash: 0.8,
          });
          blob(
            ctx,
            smooth(
              [
                [x, -46],
                [x + 5, -36],
                [x, -31],
                [x - 5, -36],
              ],
              true,
              4
            ),
            "#ff922b",
            { line: 1.3, wash: 0.8 }
          );
          flat(ctx, ellipse(x, -36, 1.8, 3, 10), "#fff3bf", 1);
        }
        shine(
          ctx,
          [
            [-26, 12],
            [-26, 26],
          ],
          2.4
        );
      },
    },
  },
});
