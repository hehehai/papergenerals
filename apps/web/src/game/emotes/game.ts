/** 对局 — check · chomp · boom · leap · castle · promote · handshake · again. */
import {
  blob,
  dot,
  E,
  line,
  PAL,
  type Pen,
  taper,
  WHITE,
  WOOD,
  YEL,
} from "../sets/kit";
import { cannon, cart, horse, mug, mushroom, owl } from "./cast";
import { defineEmotes, swing } from "./kit";
import {
  arrowHead,
  bang,
  burst,
  CRAYONS,
  dashes,
  mitten,
  type P2,
  pieceCoin,
  pieceDisc,
  place,
  poly,
  sparkle,
} from "./props";

/** A spiky explosion cloud centred on (x, y). */
function blast(pen: Pen, x: number, y: number, r: number, phase = 0) {
  const spiky = (rr: number, n: number, k: number, phase: number) => {
    const pts: P2[] = [];
    for (let i = 0; i < n * 2; i++) {
      const a = phase + (i * Math.PI) / n;
      const q = i % 2 ? rr * k : rr * (0.92 + ((i * 37) % 7) / 40);
      pts.push([x + Math.cos(a) * q, y + Math.sin(a) * q * 0.9]);
    }
    return poly(pts);
  };
  blob(pen, spiky(r, 9, 0.62, 0.2 + phase), {
    fill: "#e8643a",
    light: "#fcd2b2",
    stroke: "#8f3a20",
    sw: 1.9,
    gap: 2.6,
  });
  blob(pen, spiky(r * 0.62, 7, 0.6, 0.6 - phase), {
    fill: YEL.fill,
    light: YEL.light,
    stroke: YEL.line,
    sw: 1.4,
    gap: 2.2,
  });
  dot(pen, x, y, r * 0.18, r * 0.16, WHITE, 0.95);
}

/** A crayon arc arrow along a curve, head at the end. */
function curvedArrow(
  pen: Pen,
  pts: P2[],
  c: { main: string; light: string; line: string }
) {
  blob(pen, taper(pts, 4.6, 4.6), {
    fill: c.main,
    light: c.light,
    stroke: c.line,
    sw: 1.3,
    gap: 1.8,
    rough: 0.6,
  });
  const [ax, ay] = pts[pts.length - 2]!;
  const [bx, by] = pts[pts.length - 1]!;
  arrowHead(
    pen,
    [bx + (bx - ax) * 0.6, by + (by - ay) * 0.6],
    Math.atan2(by - ay, bx - ax),
    11,
    c
  );
}

/** Points along a quadratic curve a → (control c) → b. */
function quad(a: P2, c: P2, b: P2, n = 12): P2[] {
  const out: P2[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const u = 1 - t;
    out.push([
      u * u * a[0] + 2 * u * t * c[0] + t * t * b[0],
      u * u * a[1] + 2 * u * t * c[1] + t * t * b[1],
    ]);
  }
  return out;
}

export default defineEmotes({
  /** 将军 — a red flag planted on a paper piece, and a big "!". */
  check(pen, f) {
    pieceDisc(pen, -8, 28, 28, PAL.b);
    line(
      pen,
      [
        [-8, 28],
        [-6, -40],
      ],
      { stroke: WOOD.fill, sw: 2.8 }
    );
    const flags = [
      "M-6,-40 Q4,-45 13,-39 Q21,-34 30,-38 L27,-18 Q19,-14 11,-19 Q2,-24 -6,-20 Z",
      "M-6,-40 Q4,-36 13,-40 Q21,-44 30,-39 L28,-19 Q19,-22 11,-18 Q2,-15 -6,-20 Z",
      "M-6,-40 Q5,-43 14,-41 Q22,-38 29,-42 L27,-21 Q19,-18 11,-20 Q2,-22 -6,-20 Z",
    ];
    blob(pen, flags[f]!, {
      fill: "#e8643a",
      light: "#fcd2b2",
      stroke: "#8f3a20",
      sw: 1.7,
      gap: 2.4,
    });
    dot(pen, -6, -42, 2.6, 2.6, YEL.fill, 1, true);
    bang(
      pen,
      36,
      f === 1 ? -3 : 0,
      f === 1 ? 52 : 46,
      CRAYONS.red,
      0.14 + swing(f) * 0.05
    );
  },

  /** 吃掉啦 — a round orange chomper bites a blue piece. */
  chomp(pen, f) {
    const cx = -8;
    const cy = 2;
    const R = 38;
    // the jaws open wide, snap shut on the piece, open a little
    const open = [0.7, 0.36, 0.52][f]!;
    const at = (a: number, r: number): P2 => [
      cx + Math.cos(a) * r,
      cy + Math.sin(a) * r,
    ];
    const [ux, uy] = at(-open, R);
    const [lx, ly] = at(open, R);
    pieceCoin(pen, f === 1 ? 20 : 24, cy, 15, PAL.b);
    const body = `M${cx + 4},${cy} L${ux.toFixed(2)},${uy.toFixed(2)} A${R},${R} 0 1 0 ${lx.toFixed(2)},${ly.toFixed(2)} Z`;
    blob(pen, body, {
      fill: "#e8643a",
      light: "#fcd2b2",
      stroke: "#8f3a20",
      sw: 2.2,
      gap: 3,
    });
    blob(
      pen,
      `M${cx + 4},${cy} L${(ux - 4).toFixed(2)},${(uy + 3).toFixed(2)} L${(lx - 4).toFixed(2)},${(ly - 3).toFixed(2)} Z`,
      { light: "#7a1f2a", stroke: "#5a1520", sw: 1.4 }
    );
    for (const t of [0.45, 0.65, 0.85])
      for (const sgn of [-1, 1]) {
        // along the jaw (from the mouth corner out), and into the mouth
        const dx = Math.cos(open);
        const dy = sgn * Math.sin(open);
        const nx = Math.sin(open);
        const ny = -sgn * Math.cos(open);
        const [jx, jy] = at(sgn * open, R * t);
        blob(
          pen,
          poly([
            [jx - dx * 3.4, jy - dy * 3.4],
            [jx + dx * 3.4, jy + dy * 3.4],
            [jx + nx * 6.5, jy + ny * 6.5],
          ]),
          { light: WHITE, stroke: "#6a5a58", sw: 1.1 }
        );
      }
    dot(pen, cx - 4, cy - 20, 4.4, f === 1 ? 2 : 5.2, "#2b2430");
    if (f !== 1) dot(pen, cx - 2.6, cy - 22, 1.6, 1.6, "#fff");
    dot(pen, cx - 16, cy - 10, 5, 3, "#f08c8c", 0.7);
    if (f === 1)
      burst(pen, 26, cy, 19, 27, [-1.2, -0.6, 0, 0.6, 1.2], "#2b2430", 2.2);
  },

  /** 炮来了 — the little cannon fires: a hand-drawn bang cloud. */
  boom(pen, f) {
    const kick = [0, -3, -1][f]!;
    place(pen, -16 + kick, 46, 0.78, kick * 0.01, () =>
      cannon(pen, PAL.r, "joy")
    );
    blast(pen, 22, -16, [22, 29, 25][f]!, f * 0.18);
    for (const [x, y, r] of [
      [-2, 0, 5],
      [42, -38, 4],
      [44, 6, 3.4],
    ] as const)
      blob(pen, E(x + f * 2, y - f * 2, r + f * 0.6, r + f * 0.6), {
        light: "#ffffff",
        stroke: "#8f8898",
        sw: 1.3,
        rough: 0.7,
      });
  },

  /** 马跳日 — the little horse leaps along a dashed arc. */
  leap(pen, f) {
    const arc = quad([-44, 40], [0, -40], [40, 36], 16);
    for (let i = 0; i < arc.length - 1; i += 2)
      blob(
        pen,
        `M${arc[i]![0].toFixed(2)},${arc[i]![1].toFixed(2)} L${arc[i + 1]![0].toFixed(2)},${arc[i + 1]![1].toFixed(2)}`,
        { stroke: "#4d62c4", sw: 2.4, rough: 0.4 }
      );
    arrowHead(pen, [44, 42], 1.05, 10, CRAYONS.blue);
    // along the arc: rising, top, coming down
    const [hx, hy, rot] = [
      [-16, 12, -0.3],
      [-4, 4, -0.05],
      [8, 10, 0.25],
    ][f]!;
    place(pen, hx, hy, 0.6, rot, () =>
      horse(pen, PAL.r, { mood: "joy", legs: [0.75, 0.5, -0.8, -0.55] })
    );
    sparkle(pen, -34, -18, f === 1 ? 5 : 3.5);
  },

  /** 王车易位 — the cart and the owl swap places (two curved arrows). */
  castle(pen, f) {
    const hop = (i: number) => (f === i + 1 ? -4 : 0);
    place(pen, -24 + f * 1.5, 34 + hop(0), 0.5, 0, () =>
      cart(pen, PAL.r, "joy")
    );
    place(pen, 24 - f * 1.5, 34 + hop(1), 0.5, 0, () =>
      owl(pen, PAL.r, { eyes: "joy" })
    );
    const lift = [0, -4, -2][f]!;
    curvedArrow(pen, quad([-30, -16], [0, -54 + lift], [26, -20]), CRAYONS.red);
    curvedArrow(pen, quad([28, 40], [0, 56 - lift], [-24, 41]), CRAYONS.blue);
  },

  /** 升变 — a little crown drops onto the mushroom soldier, sparkling. */
  promote(pen, f) {
    place(pen, 0, 47, 0.84, 0, () =>
      mushroom(pen, PAL.r, { mood: "joy", arm: "up" })
    );
    // the crown comes down, frame by frame
    place(pen, 2, [-38, -30, -24][f]!, 1, [0.32, 0.18, 0.06][f]!, () => {
      blob(
        pen,
        "M-13,6 L-15,-9 L-7,-2 L0,-14 L7,-2 L15,-9 L13,6 Q0,9 -13,6 Z",
        {
          fill: YEL.fill,
          light: YEL.light,
          stroke: YEL.line,
          sw: 1.7,
          gap: 2.2,
        }
      );
      dot(pen, 0, 1, 2.2, 2.2, "#d6343e");
    });
    const d = [-8, 0, 4][f]!;
    dashes(
      pen,
      [
        [
          [-6, -50 + d],
          [-5, -44 + d],
        ],
        [
          [4, -52 + d],
          [4, -46 + d],
        ],
        [
          [13, -49 + d],
          [12, -43 + d],
        ],
      ],
      "#8a7f72",
      1.6
    );
    const sp = [
      [5, 4, 3.4, 3.4],
      [3.5, 5.5, 4.4, 2.8],
      [6, 3, 3, 4.6],
    ][f]!;
    sparkle(pen, -26, -32, sp[0]!);
    sparkle(pen, 28, -38, sp[1]!);
    sparkle(pen, 34, -10, sp[2]!);
    sparkle(pen, -34, -6, sp[3]!);
  },

  /** 握手言和 — a red hand and a blue hand shake (big, simple shapes). */
  handshake(pen, f) {
    const red = CRAYONS.red;
    const blue = CRAYONS.blue;
    const fill = (c: typeof red, gap = 2.8) => ({
      fill: c.main,
      light: c.light,
      stroke: c.line,
      sw: 2.2,
      gap,
    });
    const cuff = (c: typeof red) => ({
      light: WHITE,
      stroke: c.line,
      sw: 1.8,
    });
    // the hands shake: up, down, middle
    const dy = [0, 5, 2][f]!;
    place(pen, 0, 4 + dy, 1, swing(f) * 0.05, () => {
      // sleeves from the bottom corners, white cuffs
      blob(
        pen,
        poly([
          [-54, 20],
          [-34, 4],
          [-24, 16],
          [-46, 32],
        ]),
        fill(red, 3.4)
      );
      blob(
        pen,
        poly([
          [54, 20],
          [34, 4],
          [24, 16],
          [46, 32],
        ]),
        fill(blue, 3.4)
      );
      blob(
        pen,
        poly([
          [-36, 4],
          [-30, -1],
          [-19, 11],
          [-25, 17],
        ]),
        cuff(red)
      );
      blob(
        pen,
        poly([
          [36, 4],
          [30, -1],
          [19, 11],
          [25, 17],
        ]),
        cuff(blue)
      );
      // red hand from the left, palm up, under
      blob(
        pen,
        "M-30,2 Q-22,-10 -4,-10 Q14,-10 20,-2 Q22,6 12,8 L-22,16 Z",
        fill(red)
      );
      // blue hand from the right, over it: back of the hand…
      blob(
        pen,
        "M30,-2 Q24,-16 6,-17 Q-10,-17 -14,-8 Q-16,-1 -8,1 L22,10 Z",
        fill(blue)
      );
      // …and its four fat fingers wrapping down over the red palm
      for (const [x, len] of [
        [-10, 13],
        [-3, 15],
        [4, 15],
        [11, 12],
      ] as const)
        blob(
          pen,
          taper(
            [
              [x, -4],
              [x - 2, -4 + len],
            ],
            6.6,
            6
          ),
          fill(blue, 2.2)
        );
      // the red thumb across the top
      blob(
        pen,
        taper(
          [
            [-20, -6],
            [-8, -16],
            [6, -20],
          ],
          8,
          6.6
        ),
        fill(red, 2.2)
      );
    });
    // motion marks: shaking
    for (const s of [-1, 1])
      dashes(
        pen,
        [
          [
            [s * 6, -36 + dy],
            [s * 6, -30 + dy],
          ],
          [
            [s * 14, -33 + dy],
            [s * 16, -28 + dy],
          ],
        ],
        "#8a7f72",
        1.8
      );
    sparkle(pen, -30, -24, f === 1 ? 5.5 : 4);
    sparkle(pen, 30, -26, f === 2 ? 5.5 : 4);
  },

  /** 再来一局 — a red piece and a blue piece high-five (big and close). */
  again(pen, f) {
    // arms up → hands meet (the slap) → apart
    const meet = [5, 0, 3][f]!;
    const arm = (pts: P2[], c: typeof CRAYONS.red) =>
      blob(pen, taper(pts, 6.4, 5.8), {
        fill: c.main,
        light: c.light,
        stroke: c.line,
        sw: 1.8,
        gap: 2,
      });
    arm(
      [
        [-16, 12],
        [-14, 0],
        [-11 - meet, -8],
      ],
      CRAYONS.red
    );
    arm(
      [
        [16, 12],
        [14, 0],
        [11 + meet, -8],
      ],
      CRAYONS.blue
    );
    mitten(pen, -9 - meet, -20, 2, 0.4, CRAYONS.red);
    mitten(pen, 9 + meet, -20, 2, -0.4, CRAYONS.blue, true);
    if (f === 1) {
      burst(
        pen,
        0,
        -40,
        9,
        19,
        [-2.6, -2.1, -1.57, -1.04, -0.54],
        YEL.line,
        2.6
      );
      sparkle(pen, -28, -42, 5);
      sparkle(pen, 28, -42, 5);
    }
    const bob = (i: number) => (f === 1 ? -2 : 0) * i;
    pieceCoin(pen, -22, 28 + bob(1), 18, PAL.r);
    mug(pen, -22, 26 + bob(1), 0.62, "joy");
    pieceCoin(pen, 22, 28 + bob(1), 18, PAL.b);
    mug(pen, 22, 26 + bob(1), 0.62, "joy");
  },
});
