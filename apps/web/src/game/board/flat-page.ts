import type { Variant } from "@papergenerals/game";
import * as Art from "../art";
import type { CanvasLocale } from "../canvas-fonts";
import { type SafeInsets, viewport } from "../view-framing";

/** A variant's board in grid units (one step = 1): extent with labels, centre. */
export interface Layout {
  files: number;
  ranks: number;
  /** Half size of the board with its margin and labels. */
  halfW: number;
  halfD: number;
  /** Grid point of the board's centre. */
  cx: number;
  cy: number;
  /** Clicks land on the nearest point within this (grid units). */
  reach: number;
}

export const LAYOUTS: Record<Variant, Layout> = {
  xiangqi: {
    files: 9,
    ranks: 10,
    halfW: 4.7,
    halfD: 5.5,
    cx: 4,
    cy: 4.5,
    reach: 0.48,
  },
  chess: {
    files: 8,
    ranks: 8,
    halfW: 4.75,
    halfD: 4.75,
    cx: 3.5,
    cy: 3.5,
    reach: 0.5,
  },
  shogi: {
    files: 9,
    ranks: 9,
    halfW: 5.2,
    halfD: 5.2,
    cx: 4,
    cy: 4,
    reach: 0.5,
  },
};

/** Fit a page to the board's unobscured rectangle, in CSS pixels. */
export function fitFlatPage(
  w: number,
  h: number,
  insets: SafeInsets,
  L: Layout
) {
  const vp = viewport(w, h, insets);
  const pad = 0.35;
  const cell = Math.max(
    8,
    Math.min(vp.w / (2 * L.halfW + pad), vp.h / (2 * L.halfD + pad))
  );
  return { w, h, cell, ox: w / 2 - vp.shiftX, oy: h / 2 - vp.shiftY };
}

/** The notebook page with the board on it (one image per size). */
export function drawFlatPage(
  c: HTMLCanvasElement,
  variant: Variant,
  locale: CanvasLocale,
  flip: boolean,
  dpr: number,
  { w, h, cell, ox, oy }: ReturnType<typeof fitFlatPage>
) {
  c.width = Math.round(w * dpr);
  c.height = Math.round(h * dpr);
  const ctx = c.getContext("2d")!;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  Art.paperGrain(ctx, w, h);
  Art.setSeed(11);
  // Ruled lines every half step and the red margin, like the 3D page.
  const step = cell * 0.5;
  for (let y = (oy % step) + step * 0.25; y < h; y += step)
    Art.pencil(
      ctx,
      [
        [0, y],
        [w, y],
      ],
      { color: "#8fb3d9", width: 1, alpha: 0.3, passes: 1, amp: 0.4 }
    );
  const L = LAYOUTS[variant];
  const marginX = ox - (L.halfW + 0.9) * cell;
  if (marginX > 6)
    Art.pencil(
      ctx,
      [
        [marginX, 0],
        [marginX, h],
      ],
      { color: "#e8838a", width: 1.5, alpha: 0.4, passes: 1, amp: 0.4 }
    );
  ctx.save();
  if (flip) {
    // The page turns round for the second player, as in 3D.
    ctx.translate(ox * 2, oy * 2);
    ctx.rotate(Math.PI);
  }
  ctx.fillStyle = "rgba(255,253,246,0.75)";
  ctx.fillRect(
    ox - L.halfW * cell,
    oy - (L.halfD - 0.1) * cell,
    2 * L.halfW * cell,
    2 * (L.halfD - 0.1) * cell
  );
  Art.setSeed(variant === "chess" ? 811 : variant === "shogi" ? 733 : 977);
  if (variant === "chess") Art.drawChessBoard(ctx, ox, oy, cell, locale);
  else if (variant === "shogi")
    Art.drawShogiBoard(ctx, ox, oy, cell, locale, flip ? "b" : "r");
  else
    Art.drawXiangqiBoard(
      ctx,
      ox - L.cx * cell,
      oy - (L.ranks - 1 - L.cy) * cell,
      cell,
      locale,
      flip ? "b" : "r"
    );
  ctx.restore();
}
