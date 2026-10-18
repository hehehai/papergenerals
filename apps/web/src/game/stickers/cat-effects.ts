/** 贴纸分类「特效」 — 漫画符号和小气泡. */
import { arc, brush, ink, isLight, puff, rot, sparkle } from "./doodle";
import {
  blob,
  cuteFace,
  defineCategory,
  ellipse,
  INK,
  type Pt,
  shine,
  smooth,
  tapered,
} from "./kit";

/** A thick Z of half-size s centred on (cx, cy). */
function zed(cx: number, cy: number, s: number): Pt[] {
  const t = s * 0.5;
  return rot(
    [
      [-s, -s],
      [s, -s],
      [s, -s + t],
      [-s + 1.5 * t, s - t],
      [s, s - t],
      [s, s],
      [-s, s],
      [-s, s - t],
      [s - 1.5 * t, -s + t],
      [-s, -s + t],
    ],
    -0.15
  ).map(([x, y]): Pt => [cx + x, cy + y]);
}

export default defineCategory({
  id: "effects",
  label: "特效",
  stickers: {
    sparkle: {
      label: "闪光",
      color: "#fcc419",
      draw(ctx, c) {
        blob(ctx, sparkle(-8, 6, 38), c, { wash: 0.6 });
        blob(ctx, sparkle(24, -24, 17, 0.2), c, { wash: 0.7, line: 1.7 });
        blob(ctx, sparkle(26, 22, 10), c, { wash: 0.7, line: 1.5 });
        shine(
          ctx,
          [
            [-12, -18],
            [-10, -6],
          ],
          2.6
        );
      },
    },
    zzz: {
      label: "睡觉zzz",
      color: "#4dabf7",
      draw(ctx, c) {
        blob(ctx, zed(-26, 26, 9), c, { wash: 0.7, line: 1.6 });
        blob(ctx, zed(-6, 6, 13), c, { wash: 0.7, line: 1.8 });
        blob(ctx, zed(22, -20, 18), c, { wash: 0.65 });
      },
    },
    question: {
      label: "问号",
      color: "#4c6ef5",
      draw(ctx, c) {
        const hook = tapered(
          smooth(
            [
              [-18, -18],
              [-12, -34],
              [2, -40],
              [16, -32],
              [18, -18],
              [8, -6],
              [0, 4],
              [0, 14],
            ],
            false,
            6
          ),
          (t) => 15 - t * 2
        );
        blob(ctx, rot(hook, 0.12), c, { wash: 0.6 });
        blob(ctx, ellipse(-3, 30, 9, 9, 18), c, { wash: 0.7 });
        shine(
          ctx,
          rot(
            smooth(
              [
                [-14, -24],
                [-8, -33],
                [2, -35],
              ],
              false,
              4
            ),
            0.12
          ),
          2.6
        );
      },
    },
    exclaim: {
      label: "感叹号",
      color: "#f03e3e",
      draw(ctx, c) {
        const bar = smooth(
          [
            [-11, -40],
            [0, -44],
            [11, -40],
            [5, 12],
            [0, 15],
            [-5, 12],
          ],
          true,
          4
        );
        blob(ctx, rot(bar, 0.12), c, { wash: 0.6 });
        blob(ctx, ellipse(-3, 30, 8.5, 8.5, 18), c, { wash: 0.7 });
        // action lines
        for (const [a, r0, r1] of [
          [-2.5, 20, 34],
          [-0.65, 20, 34],
          [-3.0, 26, 38],
          [-0.15, 26, 38],
        ] as const)
          brush(
            ctx,
            [
              [Math.cos(a) * r0, -14 + Math.sin(a) * r0],
              [Math.cos(a) * r1, -14 + Math.sin(a) * r1],
            ],
            3.4,
            INK
          );
        shine(
          ctx,
          rot(
            [
              [-4, -34],
              [-2, -8],
            ],
            0.12
          ),
          2.4
        );
      },
    },
    note: {
      label: "音符",
      color: "#1c7ed6",
      draw(ctx, c) {
        // stems + beam
        const beam: Pt[] = [
          [-14, -28],
          [26, -40],
          [26, -28],
          [-14, -16],
        ];
        blob(ctx, beam, c, { wash: 0.8, line: 1.8 });
        blob(
          ctx,
          [
            [-17, -24],
            [-11, -26],
            [-11, 22],
            [-17, 22],
          ],
          c,
          { wash: 0.85, line: 1.6 }
        );
        blob(
          ctx,
          [
            [23, -36],
            [29, -38],
            [29, 12],
            [23, 12],
          ],
          c,
          { wash: 0.85, line: 1.6 }
        );
        const head = (x: number, y: number) =>
          rot(ellipse(0, 0, 13, 9.5, 22), -0.45).map(([px, py]): Pt => [
            px + x,
            py + y,
          ]);
        blob(ctx, head(-24, 26), c, { wash: 0.7 });
        blob(ctx, head(16, 16), c, { wash: 0.7 });
        shine(
          ctx,
          [
            [-30, 24],
            [-26, 20],
          ],
          2.4
        );
        shine(
          ctx,
          [
            [10, 14],
            [14, 10],
          ],
          2.4
        );
      },
    },
    sweat: {
      label: "汗滴",
      color: "#74c0fc",
      draw(ctx, c) {
        const drop = rot(
          smooth([
            [0, -44],
            [12, -24],
            [24, 2],
            [22, 24],
            [0, 36],
            [-22, 24],
            [-24, 2],
            [-12, -24],
          ]),
          -0.35,
          0,
          10
        );
        blob(ctx, drop, c, { wash: 0.5 });
        shine(
          ctx,
          smooth(
            [
              [-14, 6],
              [-14, 20],
              [-6, 28],
            ],
            false,
            4
          ),
          3.4
        );
        shine(
          ctx,
          [
            [-6, -10],
            [-4, -12],
          ],
          3
        );
      },
    },
    haha: {
      label: "哈！",
      color: "#fff3bf",
      draw(ctx, c) {
        const bubble = smooth(
          [
            [-42, -6],
            [-34, -28],
            [0, -36],
            [34, -28],
            [44, -6],
            [34, 16],
            [6, 22],
            [-16, 22],
            [-30, 38],
            [-28, 20],
            [-40, 10],
          ],
          true,
          4
        );
        blob(ctx, bubble, c, { wash: 0.85, line: 2.2 });
        // 哈 ！
        const T = (pts: Pt[]) => pts.map(([x, y]): Pt => [x + 4, y - 2]);
        const strokes: Pt[][] = [
          // 口
          [
            [-30, -11],
            [-30, 4],
          ],
          [
            [-30, -11],
            [-19, -11],
            [-19, 4],
          ],
          [
            [-30, 3],
            [-19, 3],
          ],
          // 合
          [
            [-3, -24],
            [-15, -9],
          ],
          [
            [-3, -24],
            [10, -9],
          ],
          [
            [-8, -12],
            [3, -12],
          ],
          [
            [-10, -5],
            [-10, 10],
          ],
          [
            [-10, -5],
            [4, -5],
            [4, 10],
          ],
          [
            [-10, 9],
            [4, 9],
          ],
          // ！
          [
            [19, -22],
            [18, 1],
          ],
        ];
        const txt = isLight(c) ? "#c92a2a" : "#ffffff";
        for (const s of strokes) brush(ctx, T(s), 4.2, txt);
        brush(
          ctx,
          T([
            [18, 8],
            [18, 9],
          ]),
          5.5,
          txt
        );
      },
    },
    flame: {
      label: "小火苗",
      color: "#ff922b",
      draw(ctx, c) {
        const outer = smooth([
          [2, -46],
          [14, -26],
          [28, -14],
          [32, 8],
          [24, 30],
          [0, 40],
          [-24, 30],
          [-32, 8],
          [-24, -14],
          [-16, -4],
          [-12, -24],
        ]);
        blob(ctx, outer, c, { wash: 0.6 });
        const inner = smooth([
          [2, -14],
          [12, 0],
          [18, 16],
          [10, 30],
          [0, 33],
          [-10, 30],
          [-18, 16],
          [-10, 0],
        ]);
        blob(ctx, inner, "#ffd43b", { wash: 0.75, line: 1.4, angle: 0.6 });
        cuteFace(ctx, 0, 14, 0.75);
        shine(
          ctx,
          [
            [-22, 4],
            [-20, -6],
          ],
          2.4
        );
      },
    },
    rainbow: {
      label: "彩虹",
      color: "#f03e3e",
      draw(ctx, c) {
        const cols = [c, "#ff922b", "#fcc419", "#51cf66", "#4dabf7"];
        const cy = 18;
        cols.forEach((col, i) => {
          const r0 = 40 - i * 5.4;
          const r1 = r0 - 5.4;
          const band = [
            ...arc(0, cy, r0, r0, Math.PI, Math.PI * 2, 24),
            ...arc(0, cy, r1, r1, Math.PI * 2, Math.PI, 24),
          ];
          blob(ctx, band, col, {
            wash: 0.7,
            line: i === 0 ? 2 : 1,
            angle: 0.6,
          });
        });
        ink(ctx, arc(0, cy, 13, 13, Math.PI, Math.PI * 2, 16), 1.6);
        for (const s of [-1, 1])
          blob(ctx, puff(s * 28, cy + 4, 15, 9, 6, 0.25), "#e7f5ff", {
            wash: 0.6,
            line: 1.8,
          });
      },
    },
  },
});
