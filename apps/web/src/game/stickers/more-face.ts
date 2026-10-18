/** More 「脸部」 stickers (spread into cat-face.ts). */
import { flat, ink } from "./doodle";
import {
  blob,
  dot,
  ellipse,
  INK,
  mirror,
  pencil,
  pencilCircle,
  type Pt,
  shine,
  smooth,
  type StickerDef,
  tapered,
} from "./kit";

export const moreFace = {
  sunglasses: {
    label: "墨镜",
    color: "#2b2420",
    draw(ctx, c) {
      const lens = smooth([
        [-41, -12],
        [-24, -14],
        [-5, -12],
        [-6, 2],
        [-12, 12],
        [-24, 14],
        [-36, 10],
        [-41, 0],
      ]);
      for (const [pts, a] of [
        [lens, -0.8],
        [mirror(lens), -0.8],
      ] as const) {
        blob(ctx, pts, c, { wash: 0.85, angle: a, line: 2.6 });
      }
      for (const x of [-30, 16]) {
        shine(
          ctx,
          [
            [x, -6],
            [x + 7, -10],
          ],
          3
        );
        shine(
          ctx,
          [
            [x + 2, 2],
            [x + 12, -6],
          ],
          1.8
        );
      }
      // bridge + temples
      pencil(
        ctx,
        smooth(
          [
            [-6, -9],
            [0, -12],
            [6, -9],
          ],
          false,
          4
        ),
        { color: c, width: 4.5, amp: 0.2, passes: 1 }
      );
      for (const s of [-1, 1])
        pencil(
          ctx,
          [
            [s * 40, -10],
            [s * 46, -14],
          ],
          { color: c, width: 4.5, amp: 0.2, passes: 1 }
        );
    },
  },
  monocle: {
    label: "单片眼镜",
    color: "#f2b705",
    draw(ctx, c) {
      flat(ctx, ellipse(-8, -8, 22, 22, 30), "#d0ebff", 0.5);
      shine(
        ctx,
        smooth(
          [
            [-20, -14],
            [-16, -21],
            [-9, -24],
          ],
          false,
          4
        ),
        2.6
      );
      // a loose chain sagging down from the rim to the side
      const chain = smooth(
        [
          [12, 4],
          [14, 22],
          [22, 36],
          [34, 40],
          [42, 30],
        ],
        false,
        9
      );
      chain.forEach(([x, y], i) => {
        if (i % 3) return;
        pencilCircle(ctx, x, y, 2.4, { color: c, width: 1.8, amp: 0.15 });
      });
      pencilCircle(ctx, -8, -8, 23, { color: c, width: 6.5, amp: 0.3 });
      pencilCircle(ctx, -8, -8, 26.5, {
        color: INK,
        width: 1.5,
        amp: 0.3,
        passes: 1,
      });
    },
  },
  blush: {
    label: "腮红",
    color: "#ff8fab",
    draw(ctx, c) {
      blob(ctx, ellipse(0, 0, 36, 20, 30), c, { wash: 0.55, line: 1.4 });
      for (const x of [-14, 0, 14])
        pencil(
          ctx,
          [
            [x + 5, -10],
            [x - 4, 9],
          ],
          { color: "#e64980", width: 2.6, amp: 0.2, passes: 1 }
        );
      shine(
        ctx,
        [
          [-26, -6],
          [-20, -12],
        ],
        2.6
      );
    },
  },
  eyepatch: {
    label: "眼罩",
    color: "#2b2420",
    draw(ctx, c) {
      const strap = tapered(
        smooth(
          [
            [-46, -18],
            [-20, -8],
            [10, 0],
            [46, 6],
          ],
          false,
          6
        ),
        () => 4.2
      );
      blob(ctx, strap, c, { wash: 0.8, line: 1.3 });
      const patch = smooth([
        [-6, -10],
        [10, -14],
        [24, -6],
        [24, 10],
        [12, 20],
        [-2, 16],
        [-8, 4],
      ]);
      blob(ctx, patch, c, { wash: 0.85, line: 2.2 });
      shine(
        ctx,
        [
          [2, -6],
          [12, -9],
        ],
        2.4
      );
      // stitches
      for (let i = 0; i < 5; i++) {
        const a = -2.4 + i * 0.7;
        const x = 9 + Math.cos(a) * 11;
        const y = 3 + Math.sin(a) * 10;
        ink(
          ctx,
          [
            [x, y],
            [x + Math.cos(a) * 2.5, y + Math.sin(a) * 2.5],
          ],
          1.2,
          "#adb5bd"
        );
      }
    },
  },
  grin: {
    label: "大笑嘴",
    color: "#c92a2a",
    draw(ctx, c) {
      const mouth = smooth(
        [
          [-38, -12],
          [-20, -15],
          [0, -15],
          [20, -15],
          [38, -12],
          [30, 6],
          [16, 18],
          [0, 22],
          [-16, 18],
          [-30, 6],
        ],
        true,
        4
      );
      blob(ctx, mouth, c, { wash: 0.85, line: 2.4 });
      // tongue
      blob(
        ctx,
        smooth(
          [
            [-16, 17],
            [-10, 6],
            [0, 4],
            [10, 6],
            [16, 17],
            [0, 21],
          ],
          true,
          4
        ),
        "#ff8fab",
        { wash: 0.8, line: 1.4, angle: 0.5 }
      );
      // teeth
      const teeth: Pt[] = smooth(
        [
          [-33, -11],
          [0, -12],
          [33, -11],
          [28, -4],
          [0, -3],
          [-28, -4],
        ],
        true,
        3
      );
      blob(ctx, teeth, "#ffffff", { wash: 1, line: 1.3 });
      ink(
        ctx,
        [
          [0, -12],
          [0, -3],
        ],
        1.1
      );
      // dimples
      for (const s of [-1, 1])
        ink(
          ctx,
          smooth(
            [
              [s * 40, -18],
              [s * 43, -13],
              [s * 41, -8],
            ],
            false,
            3
          ),
          1.6
        );
    },
  },
  tongue: {
    label: "吐舌头",
    color: "#f783ac",
    draw(ctx, c) {
      const tongue = smooth(
        [
          [-14, -4],
          [-15, 12],
          [-8, 24],
          [0, 26],
          [8, 24],
          [15, 12],
          [14, -4],
        ],
        true,
        4
      );
      blob(ctx, tongue, c, { wash: 0.65, line: 1.9 });
      ink(
        ctx,
        [
          [0, 0],
          [0, 14],
        ],
        1.5,
        "#c2255c"
      );
      shine(
        ctx,
        [
          [-8, 6],
          [-9, 14],
        ],
        2.4
      );
      pencil(
        ctx,
        smooth(
          [
            [-36, -14],
            [-20, -4],
            [0, -2],
            [20, -4],
            [36, -14],
          ],
          false,
          6
        ),
        { color: INK, width: 3.2, amp: 0.25, passes: 2 }
      );
      for (const s of [-1, 1])
        ink(
          ctx,
          [
            [s * 33, -19],
            [s * 39, -9],
          ],
          2.2
        );
    },
  },
  lips: {
    label: "红唇",
    color: "#e03131",
    draw(ctx, c) {
      const upper = smooth(
        [
          [-38, 2],
          [-22, -12],
          [-8, -14],
          [0, -8],
          [8, -14],
          [22, -12],
          [38, 2],
          [0, 3],
        ],
        true,
        4
      );
      const lower = smooth(
        [
          [-38, 2],
          [0, 3],
          [38, 2],
          [24, 16],
          [0, 21],
          [-24, 16],
        ],
        true,
        4
      );
      blob(ctx, lower, c, { wash: 0.6, angle: -0.5 });
      blob(ctx, upper, c, { wash: 0.6 });
      shine(
        ctx,
        smooth(
          [
            [-12, 11],
            [-4, 14],
            [6, 13],
          ],
          false,
          3
        ),
        3
      );
      dot(ctx, -16, -6, 1.8, "#ffffff");
    },
  },
} satisfies Record<string, StickerDef>;
