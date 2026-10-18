/** More 「头饰」 stickers (spread into cat-headwear.ts). */
import { arc, ink, move, puff, rot, rrect, sparkle } from "./doodle";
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
  tapered,
} from "./kit";

/** A headband arc (bunny / cat ears sit on it). */
const band = () =>
  tapered(
    smooth(
      [
        [-40, 38],
        [-26, 26],
        [0, 21],
        [26, 26],
        [40, 38],
      ],
      false,
      6
    ),
    () => 7.5
  );

export const moreHeadwear = {
  partyhat: {
    label: "派对帽",
    color: "#f06595",
    draw(ctx, c) {
      const cone = smooth(
        [
          [-28, 28],
          [-14, -4],
          [-2, -34],
          [2, -34],
          [14, -4],
          [28, 28],
          [0, 33],
        ],
        true,
        4
      );
      blob(ctx, cone, c, { wash: 0.55 });
      // polka dots
      for (const [x, y, r, col] of [
        [-8, 14, 4.2, "#fcc419"],
        [10, 0, 3.6, "#ffffff"],
        [-3, -14, 3, "#fcc419"],
        [12, 20, 3.4, "#4dabf7"],
        [-16, 26, 2.8, "#ffffff"],
      ] as const)
        dot(ctx, x, y, r, col);
      // fringe trim + pompom
      blob(ctx, puff(0, 30, 32, 6.5, 9, 0.22), "#fcc419", {
        angle: 0.6,
        line: 1.6,
      });
      blob(ctx, puff(0, -38, 9, 9, 7, 0.2), "#fcc419", { line: 1.6 });
      shine(ctx, [
        [-9, -6],
        [-16, 12],
      ]);
    },
  },
  santahat: {
    label: "圣诞帽",
    color: "#e03131",
    draw(ctx, c) {
      const hat = smooth([
        [-30, 18],
        [-24, -8],
        [-8, -28],
        [14, -36],
        [32, -30],
        [42, -12],
        [38, 0],
        [32, -14],
        [20, -18],
        [14, -6],
        [28, 18],
        [0, 22],
      ]);
      blob(ctx, hat, c, { wash: 0.55 });
      shine(ctx, [
        [-16, -8],
        [-6, -22],
      ]);
      blob(ctx, puff(0, 22, 40, 9, 10, 0.18), "#e9ecef", {
        angle: 0.3,
        line: 1.8,
      });
      blob(ctx, puff(39, 4, 9.5, 9.5, 7, 0.2), "#e9ecef", { line: 1.7 });
    },
  },
  piratehat: {
    label: "海盗帽",
    color: "#343a40",
    draw(ctx, c) {
      const hat = smooth([
        [-44, 20],
        [-40, 0],
        [-28, -18],
        [-12, -30],
        [0, -26],
        [12, -30],
        [28, -18],
        [40, 0],
        [44, 20],
        [20, 12],
        [0, 11],
        [-20, 12],
      ]);
      blob(ctx, hat, c, { wash: 0.7 });
      // gold trim along the brim
      pencil(
        ctx,
        smooth(
          [
            [-40, 15],
            [-20, 7.5],
            [0, 6.5],
            [20, 7.5],
            [40, 15],
          ],
          false,
          5
        ),
        { color: "#fcc419", width: 4, amp: 0.3, passes: 1 }
      );
      // skull & crossbones
      for (const s of [-1, 1]) {
        const bone = rot(rrect(-15, -2.2, 15, 2.2, 2), s * 0.6, 0, 0);
        blob(ctx, move(bone, 0, -6), "#f8f9fa", { line: 1.2, wash: 0.9 });
      }
      blob(ctx, ellipse(0, -12, 9, 8, 18), "#f8f9fa", {
        line: 1.4,
        wash: 0.95,
      });
      dot(ctx, -3.4, -12, 2.2, INK);
      dot(ctx, 3.4, -12, 2.2, INK);
      ink(
        ctx,
        [
          [-2, -6],
          [2, -6],
        ],
        1.2
      );
    },
  },
  chefhat: {
    label: "厨师帽",
    color: "#e9ecef",
    draw(ctx, c) {
      const top = smooth([
        [-22, 8],
        [-34, 0],
        [-36, -16],
        [-24, -28],
        [-12, -26],
        [-4, -38],
        [12, -38],
        [20, -28],
        [32, -26],
        [38, -12],
        [32, 2],
        [22, 8],
      ]);
      blob(ctx, top, c, { wash: 0.5, angle: -0.5 });
      // puff creases
      ink(
        ctx,
        smooth(
          [
            [-14, 2],
            [-16, -10],
            [-12, -22],
          ],
          false,
          4
        ),
        1.2
      );
      ink(
        ctx,
        smooth(
          [
            [12, 2],
            [14, -12],
            [20, -24],
          ],
          false,
          4
        ),
        1.2
      );
      blob(ctx, rrect(-24, 4, 24, 28, 4), c, { wash: 0.55, angle: 0.4 });
      for (const x of [-12, 0, 12])
        ink(
          ctx,
          [
            [x, 8],
            [x, 25],
          ],
          1.1,
          "#adb5bd"
        );
    },
  },
  bunnyears: {
    label: "兔耳",
    color: "#e9ecef",
    draw(ctx, c) {
      const ear = (cx: number, a: number) =>
        rot(
          smooth([
            [cx, -44],
            [cx + 11, -28],
            [cx + 10, 4],
            [cx + 4, 26],
            [cx - 4, 26],
            [cx - 10, 4],
            [cx - 11, -28],
          ]),
          a,
          cx,
          26
        );
      const inner = (cx: number, a: number) =>
        rot(
          smooth([
            [cx, -36],
            [cx + 5.5, -22],
            [cx + 5, 4],
            [cx, 16],
            [cx - 5, 4],
            [cx - 5.5, -22],
          ]),
          a,
          cx,
          26
        );
      blob(ctx, ear(-14, -0.22), c, { wash: 0.55 });
      blob(ctx, inner(-14, -0.22), "#faa2c1", { line: 1.2, wash: 0.7 });
      blob(ctx, ear(15, 0.3), c, { wash: 0.55 });
      blob(ctx, inner(15, 0.3), "#faa2c1", { line: 1.2, wash: 0.7 });
      blob(ctx, band(), "#f06595", { angle: 0.4, line: 1.8 });
    },
  },
  catears: {
    label: "猫耳",
    color: "#f08c00",
    draw(ctx, c) {
      const ear: Pt[] = smooth(
        [
          [-40, 26],
          [-38, -4],
          [-32, -30],
          [-24, -28],
          [-6, -8],
          [-4, 20],
        ],
        true,
        4
      );
      const inner: Pt[] = smooth(
        [
          [-32, 14],
          [-31, -6],
          [-28, -20],
          [-14, -6],
          [-12, 14],
        ],
        true,
        4
      );
      for (const m of [false, true]) {
        const f = (p: Pt[]) => (m ? mirror(p) : p);
        blob(ctx, f(ear), c, { wash: 0.55, angle: m ? 0.9 : -0.9 });
        blob(ctx, f(inner), "#faa2c1", { line: 1.2, wash: 0.7 });
      }
      blob(ctx, band(), "#495057", { angle: 0.4, line: 1.8 });
    },
  },
  halo: {
    label: "光环",
    color: "#fcc419",
    draw(ctx, c) {
      const ring = ellipse(0, 4, 34, 11, 40);
      pencil(ctx, ring, {
        color: c,
        width: 10,
        amp: 0.2,
        passes: 1,
        alpha: 0.9,
      });
      pencil(ctx, ellipse(0, 4, 39.5, 16, 40), {
        color: INK,
        width: 1.8,
        amp: 0.35,
        passes: 1,
      });
      pencil(ctx, ellipse(0, 4, 28.5, 6, 40), {
        color: INK,
        width: 1.5,
        amp: 0.3,
        passes: 1,
      });
      shine(ctx, arc(0, 4, 34, 11, 3.6, 4.6, 8));
      for (const [x, y, r] of [
        [-36, -14, 9],
        [38, -12, 7],
        [6, -20, 6],
      ] as const)
        blob(ctx, sparkle(x, y, r), c, { line: 1.3, wash: 0.8 });
    },
  },
  strawhat: {
    label: "草帽",
    color: "#f2c46d",
    draw(ctx, c) {
      blob(ctx, ellipse(0, 12, 45, 14, 36), c, { angle: -0.3, wash: 0.6 });
      const crown = smooth([
        [-24, 10],
        [-24, -8],
        [-14, -22],
        [0, -25],
        [14, -22],
        [24, -8],
        [24, 10],
        [0, 14],
      ]);
      blob(ctx, crown, c, { angle: 0.6, wash: 0.6 });
      // straw weave on the brim
      for (const a of [2.6, 2.9, 0.25, 0.55])
        ink(
          ctx,
          [
            [Math.cos(a) * 30, 12 + Math.sin(a) * 9],
            [Math.cos(a) * 42, 12 + Math.sin(a) * 13],
          ],
          1,
          "#a0703c"
        );
      const ribbon: Pt[] = [
        [-24.5, 0],
        [0, 3],
        [24.5, 0],
        [24.5, 9],
        [0, 13],
        [-24.5, 9],
      ];
      blob(ctx, ribbon, "#e03131", { angle: 0.8, line: 1.5 });
      blob(ctx, puff(17, 6, 6, 5, 6, 0.2), "#f06595", { line: 1.3 });
      shine(ctx, [
        [-15, -12],
        [-18, -2],
      ]);
    },
  },
  gradcap: {
    label: "学士帽",
    color: "#343a40",
    draw(ctx, c) {
      const base = smooth(
        [
          [-24, -6],
          [-24, 16],
          [-12, 22],
          [0, 23],
          [12, 22],
          [24, 16],
          [24, -6],
        ],
        true,
        4
      );
      blob(ctx, base, c, { wash: 0.7, angle: 0.5 });
      const board: Pt[] = [
        [-45, -12],
        [0, -30],
        [45, -12],
        [0, 6],
      ];
      blob(ctx, board, c, { wash: 0.7 });
      shine(ctx, [
        [-30, -13],
        [-6, -23],
      ]);
      // tassel
      pencil(
        ctx,
        smooth(
          [
            [0, -12],
            [18, -10],
            [32, -8],
            [34, 6],
          ],
          false,
          5
        ),
        { color: "#fcc419", width: 3, amp: 0.2, passes: 1 }
      );
      dot(ctx, 0, -12, 3.6, "#fcc419");
      blob(
        ctx,
        [
          [31, 4],
          [37, 4],
          [40, 22],
          [28, 22],
        ],
        "#fcc419",
        { line: 1.3, wash: 0.8, angle: 1.2 }
      );
    },
  },
} satisfies Record<string, StickerDef>;
