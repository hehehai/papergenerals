/** 贴纸分类「配饰」. */
import {
  blob,
  defineCategory,
  dot,
  ellipse,
  INK,
  mirror,
  pencil,
  shine,
  smooth,
  tapered,
  type Pt,
} from "./kit";
import { moreAccessory } from "./more-accessory";

export default defineCategory({
  id: "accessory",
  label: "配饰",
  stickers: {
    bow: {
      label: "蝴蝶结",
      color: "#e03131",
      draw(ctx, c) {
        const loop = smooth([
          [-2, -2],
          [-14, -17],
          [-34, -24],
          [-42, -6],
          [-36, 16],
          [-16, 12],
        ]);
        const tail: Pt[] = [
          [-4, 4],
          [-20, 34],
          [-13, 31],
          [-8, 38],
          [3, 6],
        ];
        blob(ctx, tail, c, { angle: 0.5, line: 1.7 });
        blob(ctx, mirror(tail), c, { angle: 0.5, line: 1.7 });
        blob(ctx, loop, c);
        blob(ctx, mirror(loop), c);
        for (const [x, y] of [
          [-28, -10],
          [-20, 4],
          [-33, 6],
          [26, -12],
          [20, 3],
          [33, 4],
        ] as const)
          dot(ctx, x, y, 2.4, "#ffffff");
        blob(ctx, ellipse(0, 0, 9, 11, 18), c, { wash: 0.85, line: 1.8 });
        shine(ctx, [
          [-3, -6],
          [-3, 4],
        ]);
      },
    },
    scarf: {
      label: "围巾",
      color: "#339af0",
      draw(ctx, c) {
        const wrap = smooth([
          [-42, -16],
          [0, -6],
          [42, -16],
          [44, 0],
          [0, 12],
          [-44, 0],
        ]);
        const tail = tapered(
          smooth(
            [
              [18, 4],
              [24, 18],
              [22, 34],
              [28, 44],
            ],
            false,
            5
          ),
          (t) => 17 - t * 3
        );
        blob(ctx, tail, c, { angle: 0.6 });
        blob(ctx, wrap, c, { angle: -0.3 });
        // knitted stripes
        for (const x of [-30, -15, 0, 15, 30])
          pencil(
            ctx,
            [
              [x - 1, x === 0 ? -4 : -9 + Math.abs(x) * -0.05],
              [x + 1, x === 0 ? 10 : 6 - Math.abs(x) * 0.1],
            ],
            { color: "#ffffff", width: 3.5, amp: 0.3, alpha: 0.85, passes: 1 }
          );
        for (const y of [16, 27])
          pencil(
            ctx,
            [
              [16, y],
              [32, y + 1],
            ],
            { color: "#ffffff", width: 3.5, amp: 0.3, alpha: 0.85, passes: 1 }
          );
        for (let i = 0; i < 5; i++)
          pencil(
            ctx,
            [
              [21 + i * 3.3, 44 + i * 0.4],
              [20 + i * 3.6, 50 + i * 0.4],
            ],
            { color: INK, width: 1.4, amp: 0.2, passes: 1 }
          );
      },
    },
    ...moreAccessory,
  },
});
