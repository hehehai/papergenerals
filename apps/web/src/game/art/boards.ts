/** Board drawings per variant; board-geometry.ts picks one and places it. */
import { CANVAS_FONTS, type CanvasLocale } from "../canvas-fonts";
import { CN_FILES, FONTS } from "./fonts";
import {
  type Ctx,
  hatch,
  INK,
  jit,
  pencil,
  type PencilOptions,
  type Pt,
  rand,
  scrawl,
} from "./pencil";

// Chinese drawn on every board (decoration, like the piece characters).
const RIVER = ["楚 河", "漢 界"] as const; // i18n-keep: 楚河 漢界 stays on English boards

/**
 * The xiangqi board: (ox, oy) = pixel of intersection x = 0, y = 9; px =
 * pixels per cell. English pages keep 楚河 漢界 as decoration with a small
 * "river" under it, and number Red's files 9…1 in digits (WXF notation)
 * instead of 九…一.
 *
 * `facing`: the side at the bottom of the screen. A board seen by Black
 * is turned round as a whole (2D: the canvas, 3D: the world), so for
 * `"b"` every word (file numbers, 楚河 漢界, "river") is written upside
 * down here, in the same place — after the turn it reads upright, and
 * Black's 1…9 along the bottom read as numbers again (a 9 not a 6).
 */
export function drawXiangqiBoard(
  ctx: Ctx,
  ox: number,
  oy: number,
  px: number,
  locale: CanvasLocale = "zh",
  facing: "r" | "b" = "r"
) {
  /** Words turn with the board: upright for whoever sits at the bottom. */
  const turn = facing === "b" ? Math.PI : 0;
  const P = (x: number, y: number): Pt => [ox + x * px, oy + (9 - y) * px];
  const line: PencilOptions = {
    color: "#4a4038",
    width: px * 0.035,
    amp: px * 0.012,
  };
  const m = px * 0.32;
  const [L, T, Rr, B] = [ox - m, oy - m, ox + 8 * px + m, oy + 9 * px + m];
  pencil(
    ctx,
    [
      [L, T],
      [Rr, T],
      [Rr, B],
      [L, B],
      [L, T],
    ],
    { ...line, width: px * 0.05, overshoot: px * 0.15 }
  );
  hatch(
    ctx,
    (c) => c.rect(ox, oy + 4 * px, 8 * px, px),
    [ox, oy + 4 * px, ox + 8 * px, oy + 5 * px],
    {
      color: "#4dabf7",
      spacing: px * 0.11,
      angle: -0.25,
      alpha: 0.22,
      width: px * 0.02,
    }
  );
  for (let i = 0; i < 9; i++) {
    const wx = ox + px * (0.3 + rand() * 7.2);
    const wy = oy + 4 * px + px * (0.15 + rand() * 0.7);
    pencil(
      ctx,
      [
        [wx, wy],
        [wx + px * 0.12, wy - px * 0.06],
        [wx + px * 0.24, wy],
        [wx + px * 0.36, wy - px * 0.06],
      ],
      { color: "#4c8fd6", width: px * 0.02, alpha: 0.5 }
    );
  }
  for (let y = 0; y <= 9; y++)
    pencil(ctx, [P(0, y), P(8, y)], { ...line, overshoot: px * 0.08 });
  for (let x = 0; x <= 8; x++) {
    if (x === 0 || x === 8)
      pencil(ctx, [P(x, 0), P(x, 9)], { ...line, overshoot: px * 0.08 });
    else {
      pencil(ctx, [P(x, 0), P(x, 4)], { ...line, overshoot: px * 0.06 });
      pencil(ctx, [P(x, 5), P(x, 9)], { ...line, overshoot: px * 0.06 });
    }
  }
  for (const y0 of [0, 7]) {
    pencil(ctx, [P(3, y0), P(5, y0 + 2)], line);
    pencil(ctx, [P(5, y0), P(3, y0 + 2)], line);
    hatch(
      ctx,
      (c) => {
        c.moveTo(...P(3, y0));
        c.lineTo(...P(5, y0));
        c.lineTo(...P(5, y0 + 2));
        c.lineTo(...P(3, y0 + 2));
      },
      [...P(3, y0 + 2), ...P(5, y0)],
      {
        color: y0 ? INK.b : INK.r,
        spacing: px * 0.12,
        alpha: 0.08,
        width: px * 0.02,
      }
    );
  }
  const marks = [
    [1, 2],
    [7, 2],
    [1, 7],
    [7, 7],
    [0, 3],
    [2, 3],
    [4, 3],
    [6, 3],
    [8, 3],
    [0, 6],
    [2, 6],
    [4, 6],
    [6, 6],
    [8, 6],
  ] as const;
  const g = px * 0.08;
  const l = px * 0.18;
  for (const [x, y] of marks) {
    const [cx, cy] = P(x, y);
    for (const sx of [-1, 1]) {
      if ((x === 0 && sx < 0) || (x === 8 && sx > 0)) continue;
      for (const sy of [-1, 1])
        pencil(
          ctx,
          [
            [cx + sx * (g + l), cy + sy * g],
            [cx + sx * g, cy + sy * g],
            [cx + sx * g, cy + sy * (g + l)],
          ],
          { ...line, width: px * 0.025, passes: 1 }
        );
    }
  }
  scrawl(ctx, RIVER[0], ox + 2 * px, oy + 4.5 * px, {
    size: px * 0.55,
    font: FONTS.brush,
    color: "#3d4f7a",
    rot: -0.03 + turn,
  });
  scrawl(ctx, RIVER[1], ox + 6 * px, oy + 4.5 * px, {
    size: px * 0.55,
    font: FONTS.brush,
    color: "#8a3b1f",
    rot: 0.03 + turn,
  });
  const nonZh = locale !== "zh";
  if (locale === "en")
    scrawl(ctx, "~ river ~", ox + 4 * px, oy + 4.5 * px, {
      size: px * 0.42,
      font: CANVAS_FONTS.en.hand,
      color: "#5d6f96",
      rot: -0.02 + turn,
      alpha: 0.85,
    });
  for (let x = 0; x <= 8; x++) {
    scrawl(
      ctx,
      nonZh ? String(9 - x) : CN_FILES[x]!,
      P(x, 0)[0],
      B + px * 0.38,
      {
        size: px * 0.3,
        color: INK.r,
        font: nonZh ? CANVAS_FONTS[locale].cute : FONTS.hand,
        rot: turn,
      }
    );
    scrawl(ctx, String(x + 1), P(x, 9)[0], T - px * 0.36, {
      size: px * 0.3,
      color: INK.b,
      font: FONTS.cute,
      rot: turn,
    });
  }
}

/** Pencil grey of the chess board's lines, shading and coordinates. */
const CHESS_LEAD = "#4a4038";

/**
 * The chess board: 8 × 8 squares centred on (cx, cy), `px` pixels per
 * square. Squares on graph paper: wobbly pencil lines, the dark squares
 * shaded with pencil hatching (a1 is dark), files a–h / ranks 1–8 written
 * by hand — upright for White along the bottom and left, upside down for
 * Black along the top and right (the page turns round when you play Black).
 */
export function drawChessBoard(
  ctx: Ctx,
  cx: number,
  cy: number,
  px: number,
  locale: CanvasLocale = "zh"
) {
  const ox = cx - 4 * px; // left edge
  const oy = cy - 4 * px; // top edge (rank 8)
  // Dark squares: soft graphite hatching, each square its own strokes.
  for (let y = 0; y < 8; y++)
    for (let x = 0; x < 8; x++) {
      if ((x + y) % 2 !== 0) continue;
      const l = ox + x * px;
      const t = oy + (7 - y) * px;
      const angle = -0.85 + jit(0.12);
      const clip = (c: Ctx) => c.rect(l + 1, t + 1, px - 2, px - 2);
      hatch(ctx, clip, [l, t, l + px, t + px], {
        color: "#6a5d50",
        spacing: px * 0.085,
        angle,
        width: px * 0.022,
        alpha: 0.42,
      });
      hatch(ctx, clip, [l, t, l + px, t + px], {
        color: "#7d8db0",
        spacing: px * 0.16,
        angle: angle + 0.5,
        width: px * 0.016,
        alpha: 0.16,
      });
    }
  const line: PencilOptions = {
    color: CHESS_LEAD,
    width: px * 0.03,
    amp: px * 0.012,
  };
  for (let i = 1; i < 8; i++) {
    pencil(
      ctx,
      [
        [ox, oy + i * px],
        [ox + 8 * px, oy + i * px],
      ],
      { ...line, overshoot: px * 0.05 }
    );
    pencil(
      ctx,
      [
        [ox + i * px, oy],
        [ox + i * px, oy + 8 * px],
      ],
      { ...line, overshoot: px * 0.05 }
    );
  }
  const frame: PencilOptions = {
    ...line,
    width: px * 0.055,
    overshoot: px * 0.14,
  };
  pencil(
    ctx,
    [
      [ox, oy],
      [ox + 8 * px, oy],
      [ox + 8 * px, oy + 8 * px],
      [ox, oy + 8 * px],
      [ox, oy],
    ],
    frame
  );
  const m = px * 0.12;
  pencil(
    ctx,
    [
      [ox - m, oy - m],
      [ox + 8 * px + m, oy - m],
      [ox + 8 * px + m, oy + 8 * px + m],
      [ox - m, oy + 8 * px + m],
      [ox - m, oy - m],
    ],
    { ...line, width: px * 0.02, alpha: 0.55, overshoot: px * 0.1 }
  );
  const font = CANVAS_FONTS[locale].cute;
  const o = px * 0.42;
  const label = (text: string, x: number, y: number, rot: number) =>
    scrawl(ctx, text, x, y, {
      size: px * 0.3,
      color: "#6b5f55",
      font,
      rot,
    });
  for (let i = 0; i < 8; i++) {
    const file = "abcdefgh"[i]!;
    const fx = ox + (i + 0.5) * px;
    label(file, fx, oy + 8 * px + o, 0);
    label(file, fx, oy - o, Math.PI);
    const ry = oy + (7.5 - i) * px;
    label(String(i + 1), ox - o, ry, 0);
    label(String(i + 1), ox + 8 * px + o, ry, Math.PI);
  }
}

const SHOGI_RANKS_ZH = [...CN_FILES].reverse();
const SHOGI_RANKS_EN = ["a", "b", "c", "d", "e", "f", "g", "h", "i"];

/**
 * The shogi board: 9 × 9 squares centred on (cx, cy), `px` pixels per square.
 * Warm hinoki-paper wash, crisp hand-drawn grid, 4 traditional star points
 * (hoshi), and 9…1 / 一…九 (or a…i in English) coordinates upright for `facing`.
 */
export function drawShogiBoard(
  ctx: Ctx,
  cx: number,
  cy: number,
  px: number,
  locale: CanvasLocale = "zh",
  facing: "r" | "b" = "r"
) {
  const ox = cx - 4.5 * px;
  const oy = cy - 4.5 * px;
  const w = 9 * px;
  const turn = facing === "b" ? Math.PI : 0;

  // Warm notebook wood-paper tint inside the 9×9 board
  ctx.save();
  ctx.fillStyle = "rgba(232, 206, 158, 0.28)";
  ctx.fillRect(ox, oy, w, w);
  ctx.restore();

  // Subtle warm pencil hatching across the promotion zones (top 3 & bottom 3 rows)
  const promoTint = (topRow: number, color: string) => {
    const y0 = oy + topRow * px;
    hatch(
      ctx,
      (c) => c.rect(ox, y0, w, 3 * px),
      [ox, y0, ox + w, y0 + 3 * px],
      {
        color,
        spacing: px * 0.24,
        angle: -0.6,
        width: px * 0.015,
        alpha: 0.07,
      }
    );
  };
  promoTint(0, INK.r);
  promoTint(6, INK.b);

  const line: PencilOptions = {
    color: "#4a4038",
    width: px * 0.028,
    amp: px * 0.01,
  };
  for (let i = 1; i < 9; i++) {
    pencil(
      ctx,
      [
        [ox, oy + i * px],
        [ox + w, oy + i * px],
      ],
      { ...line, overshoot: px * 0.04 }
    );
    pencil(
      ctx,
      [
        [ox + i * px, oy],
        [ox + i * px, oy + w],
      ],
      { ...line, overshoot: px * 0.04 }
    );
  }

  // Double hand-drawn outer border
  pencil(
    ctx,
    [
      [ox, oy],
      [ox + w, oy],
      [ox + w, oy + w],
      [ox, oy + w],
      [ox, oy],
    ],
    { ...line, width: px * 0.055, overshoot: px * 0.14 }
  );
  const m = px * 0.12;
  pencil(
    ctx,
    [
      [ox - m, oy - m],
      [ox + w + m, oy - m],
      [ox + w + m, oy + w + m],
      [ox - m, oy + w + m],
      [ox - m, oy - m],
    ],
    { ...line, width: px * 0.02, alpha: 0.55, overshoot: px * 0.1 }
  );

  // 4 traditional star points (hoshi) at intersections (3,3), (3,6), (6,3), (6,6)
  ctx.save();
  ctx.fillStyle = "#3f362f";
  const r = Math.max(2, px * 0.07);
  for (const gx of [3, 6]) {
    for (const gy of [3, 6]) {
      ctx.beginPath();
      ctx.arc(ox + gx * px, oy + gy * px, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();

  // Coordinates: files 9..1 along top (and bottom when Gote faces), ranks 一..九 / a..i along right (and left when Gote faces)
  const en = locale === "en";
  const fileFont =
    locale === "en"
      ? CANVAS_FONTS.en.cute
      : locale === "ja"
        ? CANVAS_FONTS.ja.cute
        : FONTS.cute;
  const rankFont =
    locale === "en"
      ? CANVAS_FONTS.en.cute
      : locale === "ja"
        ? CANVAS_FONTS.ja.hand
        : FONTS.hand;
  const ranks = en ? SHOGI_RANKS_EN : SHOGI_RANKS_ZH;
  const off = px * 0.42;
  for (let i = 0; i < 9; i++) {
    const fileLabel = String(9 - i);
    const fx = ox + (i + 0.5) * px;
    if (facing === "r") {
      scrawl(ctx, fileLabel, fx, oy - off, {
        size: px * 0.28,
        color: "#6b5f55",
        font: fileFont,
        rot: turn,
      });
    } else {
      scrawl(ctx, fileLabel, fx, oy + w + off, {
        size: px * 0.28,
        color: "#6b5f55",
        font: fileFont,
        rot: turn,
      });
    }
    const ry = oy + (i + 0.5) * px;
    if (facing === "r") {
      scrawl(ctx, ranks[i]!, ox + w + off, ry, {
        size: px * 0.28,
        color: "#6b5f55",
        font: rankFont,
        rot: turn,
      });
    } else {
      scrawl(ctx, ranks[i]!, ox - off, ry, {
        size: px * 0.28,
        color: "#6b5f55",
        font: rankFont,
        rot: turn,
      });
    }
  }
}
