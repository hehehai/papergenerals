/** 贴纸分类「自然」. */
import {
  blob,
  cuteFace,
  defineCategory,
  ellipse,
  INK,
  pencil,
  shine,
  smooth,
  tapered,
  type Pt,
} from "./kit";

export default defineCategory({
  id: "nature",
  label: "自然",
  stickers: {
    flower: {
      label: "小花",
      color: "#f06595",
      draw(ctx, c) {
        blob(
          ctx,
          smooth([
            [2, 20],
            [16, 26],
            [30, 40],
            [12, 38],
          ]),
          "#37b24d",
          { line: 1.6 }
        );
        for (let i = 0; i < 5; i++) {
          const a = -Math.PI / 2 + (i * Math.PI * 2) / 5;
          const px = Math.cos(a) * 21;
          const py = Math.sin(a) * 21 - 4;
          const pts = ellipse(0, 0, 15, 12, 20).map(([x, y]): Pt => {
            const ca = Math.cos(a);
            const sa = Math.sin(a);
            return [px + x * ca - y * sa, py + x * sa + y * ca];
          });
          blob(ctx, pts, c, { angle: a });
        }
        blob(ctx, ellipse(0, -4, 13, 13, 24), "#fcc419", { wash: 0.7 });
        cuteFace(ctx, 0, -6, 0.6);
      },
    },
    sprout: {
      label: "小草",
      color: "#37b24d",
      draw(ctx, c) {
        blob(ctx, ellipse(0, 34, 24, 7, 22), "#a0703c", { angle: 0.2 });
        const stem = tapered(
          smooth(
            [
              [0, 32],
              [-2, 14],
              [2, -4],
            ],
            false,
            6
          ),
          () => 4.5
        );
        blob(ctx, stem, c, { line: 1.5 });
        const leafL = smooth([
          [0, -2],
          [-14, -18],
          [-38, -22],
          [-30, -6],
          [-14, 2],
        ]);
        const leafR = smooth([
          [2, -4],
          [12, -24],
          [36, -36],
          [36, -14],
          [18, -4],
        ]);
        blob(ctx, leafL, c, { angle: 0.9 });
        blob(ctx, leafR, c, { angle: -0.5 });
        pencil(
          ctx,
          smooth(
            [
              [-3, -3],
              [-16, -11],
              [-32, -16],
            ],
            false,
            4
          ),
          { color: INK, width: 1.3, amp: 0.3, passes: 1 }
        );
        pencil(
          ctx,
          smooth(
            [
              [4, -6],
              [18, -16],
              [33, -30],
            ],
            false,
            4
          ),
          { color: INK, width: 1.3, amp: 0.3, passes: 1 }
        );
      },
    },
    star: {
      label: "星星",
      color: "#fab005",
      draw(ctx, c) {
        const pts: Pt[] = [];
        for (let i = 0; i < 10; i++) {
          const a = -Math.PI / 2 + (i * Math.PI) / 5;
          const r = i % 2 ? 19 : 42;
          pts.push([Math.cos(a) * r, Math.sin(a) * r + 3]);
        }
        blob(ctx, smooth(pts, true, 3), c, { wash: 0.55 });
        cuteFace(ctx, 0, 4, 0.9);
        shine(ctx, [
          [-3, -24],
          [-7, -14],
        ]);
      },
    },
    heart: {
      label: "爱心",
      color: "#f03e3e",
      draw(ctx, c) {
        const pts = Array.from({ length: 41 }, (_, i): Pt => {
          const t = (i / 40) * Math.PI * 2;
          return [
            16 * Math.sin(t) ** 3 * 2.5,
            -(
              13 * Math.cos(t) -
              5 * Math.cos(2 * t) -
              2 * Math.cos(3 * t) -
              Math.cos(4 * t)
            ) *
              2.4 -
              2,
          ];
        });
        blob(ctx, pts, c, { wash: 0.55 });
        shine(
          ctx,
          smooth(
            [
              [-27, -14],
              [-22, -25],
              [-12, -27],
            ],
            false,
            4
          ),
          3
        );
      },
    },
  },
});
