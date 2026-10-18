/** 贴纸分类「头饰」. */
import {
  blob,
  defineCategory,
  ellipse,
  INK,
  pencil,
  shine,
  smooth,
  type Pt,
} from "./kit";
import { moreHeadwear } from "./more-headwear";

export default defineCategory({
  id: "headwear",
  label: "头饰",
  stickers: {
    tophat: {
      label: "礼帽",
      color: "#5f3dc4",
      draw(ctx, c) {
        const crown = smooth([
          [-24, 18],
          [-23, -8],
          [-22, -32],
          [-10, -37],
          [10, -37],
          [22, -32],
          [23, -8],
          [24, 18],
          [0, 22],
        ]);
        blob(ctx, ellipse(0, 20, 42, 10), c, { angle: -0.4 });
        blob(ctx, crown, c);
        // ribbon band
        const band: Pt[] = [
          [-23.5, 4],
          [0, 7],
          [23.5, 4],
          [24, 15],
          [0, 18],
          [-24, 15],
        ];
        blob(ctx, band, "#e03131", { angle: 0.8, line: 1.6 });
        blob(ctx, ellipse(0, -34, 21, 5, 20), c, { wash: 0.7, line: 1.6 });
        shine(ctx, [
          [-15, -24],
          [-15.5, -6],
        ]);
        // a little feather
        blob(
          ctx,
          smooth([
            [16, 6],
            [26, -16],
            [36, -26],
            [32, -10],
            [22, 6],
          ]),
          "#fcc419",
          { line: 1.5 }
        );
      },
    },
    crown: {
      label: "皇冠",
      color: "#f2b705",
      draw(ctx, c) {
        const body: Pt[] = [
          [-36, 24],
          [-39, -14],
          [-19, 3],
          [0, -26],
          [19, 3],
          [39, -14],
          [36, 24],
          [0, 27],
        ];
        blob(ctx, body, c, { wash: 0.55 });
        pencil(
          ctx,
          smooth(
            [
              [-37, 12],
              [0, 15],
              [37, 12],
            ],
            false,
            6
          ),
          { color: INK, width: 1.6, amp: 0.4 }
        );
        for (const [x, y] of [
          [-39, -14],
          [0, -26],
          [39, -14],
        ] as const) {
          blob(ctx, ellipse(x, y - 4, 5.5, 5.5, 14), c, {
            wash: 0.8,
            line: 1.6,
          });
        }
        blob(ctx, ellipse(0, 4, 6, 7, 16), "#e03131", { line: 1.5 });
        blob(ctx, ellipse(-21, 15, 4.5, 4.5, 14), "#339af0", { line: 1.4 });
        blob(ctx, ellipse(21, 15, 4.5, 4.5, 14), "#37b24d", { line: 1.4 });
        shine(ctx, [
          [-30, -2],
          [-29, 14],
        ]);
      },
    },
    ...moreHeadwear,
  },
});
