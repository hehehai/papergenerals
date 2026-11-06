/**
 * More 「节日」 stickers (spread into cat-festival.ts), for richer 一键装扮:
 * 万圣节 巫师帽 · 小幽灵 · 小蝙蝠 · 糖果; 圣诞 驯鹿角 · 拐杖糖 · 铃铛 · 雪花;
 * 春节 虎头帽 · 大吉橘 · 元宝. All generic holiday motifs, drawn from scratch.
 */
import { arc, cheeks, flat, ink, move, puff, rot, rrect, star } from "./doodle";
import {
  blob,
  cuteFace,
  dot,
  ellipse,
  INK,
  mirror,
  pencil,
  type Pt,
  shine,
  smooth,
  type StickerDef,
  tapered,
} from "./kit";

const GOLD = "#fcc419";
const RED = "#e03131";
const GREEN = "#37b24d";

/** One antler branch (left side), from the headband up and out. */
const antler = (): Pt[][] => [
  tapered(
    smooth(
      [
        [-14, 20],
        [-20, 2],
        [-26, -14],
        [-30, -32],
      ],
      false,
      5
    ),
    (t) => 9 - t * 4
  ),
  tapered(
    smooth(
      [
        [-23, -6],
        [-34, -12],
        [-40, -22],
      ],
      false,
      4
    ),
    (t) => 6.5 - t * 2.5
  ),
  tapered(
    smooth(
      [
        [-27, -20],
        [-20, -30],
        [-17, -40],
      ],
      false,
      4
    ),
    (t) => 6 - t * 2.5
  ),
];

export const moreFestival = {
  // ------------------------------------------------------------ Halloween
  witchhat: {
    color: "#7048e8",
    draw(ctx, c) {
      const cone = smooth(
        [
          [-24, 18],
          [-14, -6],
          [-6, -28],
          [4, -40],
          [20, -44],
          [30, -38],
          [18, -34],
          [10, -22],
          [16, 0],
          [24, 18],
        ],
        true,
        4
      );
      blob(ctx, cone, c, { wash: 0.6 });
      // brim
      blob(ctx, ellipse(0, 22, 44, 10, 32), c, { wash: 0.7, angle: 0.5 });
      // orange band with a gold buckle
      blob(
        ctx,
        smooth(
          [
            [-23, 9],
            [0, 13],
            [23, 9],
            [24, 17],
            [0, 21],
            [-24, 17],
          ],
          true,
          3
        ),
        "#ff922b",
        { wash: 0.8, line: 1.6 }
      );
      blob(ctx, rrect(-6, 9, 6, 20, 2), GOLD, { wash: 0.85, line: 1.4 });
      flat(ctx, rrect(-2.6, 12, 2.6, 17, 1), "#ff922b", 0.9);
      // a little star and a moon on the cone
      blob(ctx, star(5, 6, 2.6, -6, -6), GOLD, { line: 1.2, wash: 0.9 });
      shine(ctx, [
        [-12, 2],
        [-6, -20],
      ]);
    },
  },
  ghost: {
    color: "#e9ecef",
    draw(ctx, c) {
      const body = smooth(
        [
          [0, -40],
          [22, -32],
          [30, -8],
          [32, 18],
          [38, 34],
          [26, 30],
          [18, 40],
          [8, 32],
          [-2, 40],
          [-12, 32],
          [-22, 40],
          [-28, 28],
          [-38, 30],
          [-31, 14],
          [-30, -10],
          [-22, -32],
        ],
        true,
        4
      );
      blob(ctx, body, c, { wash: 0.55, angle: 0.4 });
      // little waving arms
      for (const s of [-1, 1])
        blob(
          ctx,
          s < 0
            ? smooth([
                [-29, -2],
                [-42, -12],
                [-44, -4],
                [-30, 8],
              ])
            : smooth([
                [29, -2],
                [40, 4],
                [38, 12],
                [30, 10],
              ]),
          c,
          { wash: 0.55, line: 1.6 }
        );
      // big round eyes and an "oo" mouth
      for (const x of [-10, 10]) {
        dot(ctx, x, -12, 4.6);
        dot(ctx, x + 1.6, -14, 1.5, "#ffffff");
      }
      blob(ctx, ellipse(0, 2, 4, 5, 14), "#495057", { wash: 0.9, line: 1.2 });
      cheeks(ctx, 0, -4, 17, 1.1);
      shine(ctx, [
        [-20, -22],
        [-23, -8],
      ]);
    },
  },
  bat: {
    color: "#5f3dc4",
    draw(ctx, c) {
      const wing: Pt[] = smooth(
        [
          [-10, -6],
          [-22, -18],
          [-36, -20],
          [-46, -10],
          [-40, -6],
          [-36, 4],
          [-28, 0],
          [-22, 10],
          [-16, 4],
          [-10, 8],
        ],
        true,
        4
      );
      blob(ctx, wing, c, { wash: 0.65 });
      blob(ctx, mirror(wing), c, { wash: 0.65, angle: 0.8 });
      for (const s of [-1, 1])
        ink(
          ctx,
          smooth(
            [
              [s * -12, -4],
              [s * -26, -8],
              [s * -40, -12],
            ],
            false,
            4
          ),
          1.2
        );
      // round body with pointy ears
      for (const s of [-1, 1])
        blob(
          ctx,
          [
            [s * 4, -18],
            [s * 13, -30],
            [s * 15, -12],
          ],
          c,
          { wash: 0.7, line: 1.6 }
        );
      blob(ctx, ellipse(0, -2, 16, 17, 26), c, { wash: 0.7 });
      flat(ctx, ellipse(0, -1, 11, 10, 20), "#ffffff", 0.35);
      // eyes, two tiny fangs
      for (const x of [-6, 6]) {
        dot(ctx, x, -6, 3.2, "#ffffff");
        dot(ctx, x, -5.6, 1.9);
      }
      for (const x of [-3, 3])
        blob(
          ctx,
          [
            [x - 1.6, 4],
            [x, 8],
            [x + 1.6, 4],
          ],
          "#ffffff",
          { wash: 1, line: 0.9 }
        );
      ink(
        ctx,
        smooth(
          [
            [-5, 3.5],
            [0, 5],
            [5, 3.5],
          ],
          false,
          4
        ),
        1.3
      );
      cheeks(ctx, 0, 1, 10, 0.8);
    },
  },
  candy: {
    color: "#f76707",
    draw(ctx, c) {
      const T = (p: Pt[]) => rot(p, -0.35);
      // twisted wrapper ends
      for (const s of [-1, 1])
        blob(
          ctx,
          T([
            [s * 18, -5],
            [s * 40, -18],
            [s * 36, -6],
            [s * 42, 4],
            [s * 36, 10],
            [s * 40, 18],
            [s * 18, 5],
          ]),
          c,
          { wash: 0.55, angle: s * 0.8, line: 1.7 }
        );
      blob(ctx, T(ellipse(0, 0, 22, 18, 28)), c, { wash: 0.7 });
      // stripes
      for (const x of [-10, 2, 14])
        ink(
          ctx,
          T(
            smooth(
              [
                [x - 2, -16],
                [x + 3, 0],
                [x - 2, 16],
              ],
              false,
              5
            )
          ),
          4,
          "#ffffff",
          0.8
        );
      shine(ctx, T(arc(0, 0, 15, 11, 3.6, 4.6, 6)));
    },
  },

  // ------------------------------------------------------------ Christmas
  antlers: {
    color: "#9c6b3c",
    draw(ctx, c) {
      for (const flip of [false, true])
        for (const part of antler())
          blob(ctx, flip ? mirror(part) : part, c, {
            wash: 0.7,
            line: 1.7,
            angle: flip ? 0.7 : -0.7,
          });
      // headband
      blob(
        ctx,
        tapered(
          smooth(
            [
              [-40, 38],
              [-26, 25],
              [0, 20],
              [26, 25],
              [40, 38],
            ],
            false,
            6
          ),
          () => 7.5
        ),
        RED,
        { wash: 0.8, line: 1.6 }
      );
      // holly in the middle
      for (const s of [-1, 1])
        blob(
          ctx,
          rot(
            smooth([
              [0, 0],
              [s * 7, -5],
              [s * 14, -2],
              [s * 8, 3],
            ]),
            0,
            0,
            0
          ).map(([x, y]): Pt => [x, y + 19]),
          GREEN,
          { wash: 0.8, line: 1.3 }
        );
      for (const [x, y] of [
        [-2.5, 17],
        [2.5, 17],
        [0, 21.5],
      ] as const)
        blob(ctx, ellipse(x, y, 3, 3, 10), RED, { wash: 0.95, line: 1 });
    },
  },
  candycane: {
    color: "#e03131",
    draw(ctx, c) {
      const center = smooth(
        [
          [-6, 42],
          [-6, 0],
          [-6, -22],
          [-2, -34],
          [10, -38],
          [20, -32],
          [21, -20],
        ],
        false,
        6
      );
      const cane = tapered(center, () => 13);
      blob(ctx, cane, "#f8f9fa", { wash: 0.9, line: 2 });
      // diagonal stripes along the cane
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(...cane[0]!);
      for (const p of cane.slice(1)) ctx.lineTo(...p);
      ctx.closePath();
      ctx.clip();
      for (let y = -50; y <= 50; y += 11)
        pencil(
          ctx,
          [
            [-30, y + 12],
            [30, y - 12],
          ],
          { color: c, width: 5, amp: 0.3, passes: 1 }
        );
      ctx.restore();
      pencil(ctx, [...cane], { color: INK, width: 2, amp: 0.4, passes: 1 });
      // a little bow
      for (const s of [-1, 1])
        blob(
          ctx,
          smooth([
            [-6, 8],
            [-6 + s * 12, 0],
            [-6 + s * 14, 12],
          ]),
          GREEN,
          { wash: 0.8, line: 1.4 }
        );
      blob(ctx, ellipse(-6, 7, 3.4, 3.4, 10), GREEN, { wash: 0.9, line: 1.2 });
    },
  },
  bell: {
    color: "#fcc419",
    draw(ctx, c) {
      const body = smooth(
        [
          [0, -30],
          [16, -24],
          [20, -4],
          [26, 18],
          [34, 26],
          [0, 30],
          [-34, 26],
          [-26, 18],
          [-20, -4],
          [-16, -24],
        ],
        true,
        4
      );
      blob(ctx, body, c, { wash: 0.65 });
      blob(ctx, ellipse(0, 33, 7, 6, 14), c, { wash: 0.85, line: 1.5 });
      pencil(
        ctx,
        smooth(
          [
            [-27, 18],
            [0, 22],
            [27, 18],
          ],
          false,
          5
        ),
        { color: "#e67700", width: 2.4, amp: 0.3, passes: 1 }
      );
      // red bow and holly on top
      for (const s of [-1, 1])
        blob(
          ctx,
          smooth([
            [0, -32],
            [s * 14, -44],
            [s * 22, -36],
            [s * 12, -28],
          ]),
          RED,
          { wash: 0.8, line: 1.5 }
        );
      blob(ctx, ellipse(0, -32, 5, 4.4, 12), RED, { wash: 0.9, line: 1.3 });
      shine(ctx, [
        [-10, -16],
        [-14, 10],
      ]);
    },
  },
  snowflake: {
    color: "#4dabf7",
    draw(ctx, c) {
      // six arms with little V branches, drawn as fat pencil strokes
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 - Math.PI / 2;
        const R = (pts: Pt[]) => rot(pts, a + Math.PI / 2);
        blob(
          ctx,
          R(
            tapered(
              [
                [0, 0],
                [0, -40],
              ],
              (t) => 8 - t * 3
            )
          ),
          c,
          { wash: 0.75, line: 1.5 }
        );
        for (const [y, l] of [
          [-22, 11],
          [-32, 7],
        ] as const)
          for (const s of [-1, 1])
            blob(
              ctx,
              R(
                tapered(
                  [
                    [0, y + 2],
                    [s * l, y - l + 2],
                  ],
                  () => 4.6
                )
              ),
              c,
              { wash: 0.75, line: 1.3 }
            );
      }
      blob(ctx, ellipse(0, 0, 9, 9, 18), c, { wash: 0.8, line: 1.5 });
      flat(ctx, ellipse(-2, -2, 2.6, 2.6, 10), "#ffffff", 0.9);
    },
  },

  // ------------------------------------------------------------ Lunar New Year
  tigerhat: {
    color: "#f59f00",
    draw(ctx, c) {
      // round ears
      for (const s of [-1, 1]) {
        blob(ctx, ellipse(s * 27, -20, 11, 11, 20), c, { wash: 0.7 });
        blob(ctx, ellipse(s * 27, -19, 5.5, 5.5, 14), "#ffa8a8", {
          wash: 0.8,
          line: 1.2,
        });
      }
      // dome
      const dome = smooth(
        [
          [-36, 22],
          [-36, 0],
          [-26, -22],
          [0, -30],
          [26, -22],
          [36, 0],
          [36, 22],
          [0, 26],
        ],
        true,
        5
      );
      blob(ctx, dome, c, { wash: 0.65 });
      // stripes on the sides
      for (const s of [-1, 1])
        for (const [y, l] of [
          [-8, 9],
          [2, 11],
        ] as const)
          ink(
            ctx,
            [
              [s * 35, y],
              [s * (35 - l), y + 3],
            ],
            3,
            INK
          );
      // 王 on the forehead
      for (const [x0, x1, y] of [
        [-6, 6, -22],
        [-5, 5, -16],
        [-7, 7, -9],
      ] as const)
        ink(
          ctx,
          [
            [x0, y],
            [x1, y],
          ],
          2.6,
          INK
        );
      ink(
        ctx,
        [
          [0, -22],
          [0, -9],
        ],
        2.6,
        INK
      );
      // big friendly eyes and a pink nose on the front
      for (const s of [-1, 1]) {
        blob(ctx, ellipse(s * 14, -2, 7, 6.5, 16), "#ffffff", {
          wash: 1,
          line: 1.5,
        });
        dot(ctx, s * 14, -1.5, 3.4);
        dot(ctx, s * 14 + 1.2, -3, 1.1, "#ffffff");
      }
      blob(
        ctx,
        [
          [-4.5, 5],
          [4.5, 5],
          [0, 10],
        ],
        "#f06595",
        { wash: 0.9, line: 1.2 }
      );
      // white fluffy brim
      blob(ctx, puff(0, 22, 40, 7.5, 10, 0.2), "#f8f9fa", {
        angle: 0.3,
        line: 1.8,
      });
      shine(ctx, [
        [-22, -14],
        [-28, 2],
      ]);
    },
  },
  tangerine: {
    color: "#fd7e14",
    draw(ctx, c) {
      blob(ctx, ellipse(0, 6, 34, 31, 34), c, { wash: 0.65 });
      // dimples
      for (const [x, y] of [
        [12, 14],
        [-14, 20],
        [18, -2],
        [-6, 26],
      ] as const)
        dot(ctx, x, y, 1.1, "#c2560c");
      // stem and two leaves
      blob(ctx, rrect(-2, -30, 2, -22, 1), "#7a5a3a", { wash: 0.9, line: 1.1 });
      for (const s of [-1, 1])
        blob(
          ctx,
          smooth([
            [0, -26],
            [s * 12, -40],
            [s * 26, -38],
            [s * 16, -26],
          ]),
          GREEN,
          { wash: 0.75, line: 1.5, angle: s }
        );
      cuteFace(ctx, 0, 6, 1);
      shine(ctx, arc(0, 6, 25, 23, 3.5, 4.4, 6));
    },
  },
  yuanbao: {
    color: "#fcc419",
    draw(ctx, c) {
      // the boat-shaped ingot with its two raised ends and a round hump
      const base = smooth(
        [
          [-44, -10],
          [-34, -2],
          [-20, 2],
          [0, 3],
          [20, 2],
          [34, -2],
          [44, -10],
          [36, 12],
          [20, 24],
          [0, 27],
          [-20, 24],
          [-36, 12],
        ],
        true,
        4
      );
      blob(ctx, ellipse(0, -6, 19, 16, 26), c, { wash: 0.75, angle: 0.6 });
      blob(ctx, base, c, { wash: 0.7 });
      pencil(
        ctx,
        smooth(
          [
            [-36, -3],
            [0, 6],
            [36, -3],
          ],
          false,
          5
        ),
        { color: "#e67700", width: 2, amp: 0.3, passes: 1 }
      );
      shine(ctx, [
        [-10, -14],
        [-4, -19],
      ]);
      shine(ctx, [
        [-28, 10],
        [-16, 17],
      ]);
      // a little sparkle
      blob(ctx, move(star(4, 7, 2, 0, 0), 30, -26), "#fff3bf", {
        wash: 0.9,
        line: 1.1,
      });
    },
  },
} satisfies Record<string, StickerDef>;
