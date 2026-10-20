/** Little doodles on the notebook page: sun, clouds, rainbow, grass, stars, mountains. */
import { FONTS } from "./fonts";
import {
  type Ctx,
  hatch,
  jit,
  pencil,
  pencilCircle,
  type Pt,
  rand,
  scrawl,
} from "./pencil";

export function doodleSun(ctx: Ctx, x: number, y: number, r: number) {
  hatch(ctx, (c) => c.arc(x, y, r, 0, 6.29), [x - r, y - r, x + r, y + r], {
    color: "#f2b705",
    spacing: 6,
    alpha: 0.5,
  });
  pencilCircle(ctx, x, y, r, { color: "#c98a00", width: 3 });
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * 6.28 + jit(0.08);
    pencil(
      ctx,
      [
        [x + Math.cos(a) * r * 1.2, y + Math.sin(a) * r * 1.2],
        [x + Math.cos(a) * r * 1.55, y + Math.sin(a) * r * 1.55],
      ],
      { color: "#e0a100", width: 3 }
    );
  }
  const eye = (dx: number) =>
    pencil(
      ctx,
      [
        [x + dx - r * 0.15, y - r * 0.1],
        [x + dx, y - r * 0.2],
        [x + dx + r * 0.15, y - r * 0.1],
      ],
      { color: "#7a5200", width: 2.5 }
    );
  eye(-r * 0.25);
  eye(r * 0.25);
  const smile: Pt[] = [];
  for (let i = 0; i <= 10; i++) {
    const a = 0.4 + (i / 10) * 2.3;
    smile.push([
      x + Math.cos(a) * r * 0.45,
      y + r * 0.05 + Math.sin(a) * r * 0.4,
    ]);
  }
  pencil(ctx, smile, { color: "#7a5200", width: 2.5 });
}

export function doodleCloud(
  ctx: Ctx,
  x: number,
  y: number,
  s: number,
  color = "#5b7bd5"
) {
  const pts: Pt[] = [];
  const bumps = [
    [-1, 0, 0.5],
    [-0.5, -0.35, 0.55],
    [0.15, -0.45, 0.6],
    [0.75, -0.2, 0.5],
    [1.05, 0.1, 0.35],
  ] as const;
  for (const [bx, by, br] of bumps)
    for (let i = 0; i <= 8; i++) {
      const a = Math.PI * (1 + i / 8);
      pts.push([
        x + (bx + Math.cos(a) * br * 0.9) * s,
        y + (by + Math.sin(a) * br) * s,
      ]);
    }
  pts.push([x + 1.3 * s, y + 0.3 * s], [x - 1.4 * s, y + 0.3 * s], pts[0]!);
  pencil(ctx, pts, { color, width: 2.6, amp: 1 });
  pencil(
    ctx,
    [
      [x - 0.35 * s, y - 0.02 * s],
      [x - 0.2 * s, y + 0.06 * s],
      [x - 0.05 * s, y - 0.02 * s],
    ],
    { color, width: 2 }
  );
  pencil(
    ctx,
    [
      [x + 0.25 * s, y - 0.02 * s],
      [x + 0.4 * s, y + 0.06 * s],
      [x + 0.55 * s, y - 0.02 * s],
    ],
    { color, width: 2 }
  );
  scrawl(ctx, "z", x + 1.3 * s, y - 0.8 * s, {
    size: s * 0.5,
    color,
    font: FONTS.cute,
  });
  scrawl(ctx, "z", x + 1.6 * s, y - 1.15 * s, {
    size: s * 0.35,
    color,
    font: FONTS.cute,
  });
}

export function doodleRainbow(ctx: Ctx, x: number, y: number, r: number) {
  ["#e03131", "#f08c00", "#f2c200", "#37b24d", "#1c7ed6", "#7048e8"].forEach(
    (c, i) => {
      const rr = r - i * r * 0.09;
      const pts: Pt[] = [];
      for (let k = 0; k <= 30; k++) {
        const a = Math.PI + (k / 30) * Math.PI;
        pts.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr]);
      }
      pencil(ctx, pts, { color: c, width: r * 0.07, alpha: 0.55, amp: 1.5 });
    }
  );
  doodleCloud(ctx, x - r * 0.95, y + r * 0.02, r * 0.22, "#7c8db5");
  doodleCloud(ctx, x + r * 0.95, y + r * 0.02, r * 0.22, "#7c8db5");
}

export function doodleGrass(
  ctx: Ctx,
  x: number,
  y: number,
  s: number,
  color = "#2f9e44"
) {
  for (let i = -2; i <= 2; i++)
    pencil(
      ctx,
      [
        [x + i * s * 0.25, y],
        [x + i * s * 0.4 + jit(s * 0.1), y - s * (0.7 + rand() * 0.5)],
      ],
      { color, width: 2.2, amp: 0.6 }
    );
}

export function doodleStar(
  ctx: Ctx,
  x: number,
  y: number,
  s: number,
  color = "#e8a400"
) {
  const pts: Pt[] = [];
  for (let i = 0; i <= 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 ? s * 0.45 : s;
    pts.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr]);
  }
  hatch(
    ctx,
    (c) => {
      c.moveTo(...pts[0]!);
      pts.forEach((p) => c.lineTo(...p));
    },
    [x - s, y - s, x + s, y + s],
    { color, spacing: 4, alpha: 0.5 }
  );
  pencil(ctx, pts, { color, width: 2.4, amp: 0.6 });
}

export function doodleMountains(ctx: Ctx, x: number, y: number, s: number) {
  const pts: Pt[] = [
    [x - 2 * s, y],
    [x - 1.2 * s, y - 1.1 * s],
    [x - 0.6 * s, y - 0.4 * s],
    [x, y - 1.5 * s],
    [x + 0.9 * s, y - 0.3 * s],
    [x + 1.4 * s, y - 0.8 * s],
    [x + 2.1 * s, y],
  ];
  hatch(
    ctx,
    (c) => {
      c.moveTo(...pts[0]!);
      pts.forEach((p) => c.lineTo(...p));
    },
    [x - 2 * s, y - 1.5 * s, x + 2.1 * s, y],
    { color: "#5f8d4e", spacing: 7, alpha: 0.3 }
  );
  pencil(ctx, pts, { color: "#3f6b35", width: 2.6 });
}
