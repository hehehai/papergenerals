/**
 * The part of the board canvas not covered by HUD panels (screen px): plain
 * numbers, used by the page (board-view, board-insets) without loading
 * three.js. The camera that frames the board in it: board/framing.ts.
 */

/** Pixels covered by HUD panels along each edge of the board canvas. */
export interface SafeInsets {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

export const ZERO_INSETS: SafeInsets = { left: 0, right: 0, top: 0, bottom: 0 };

export const sameInsets = (a: SafeInsets, b: SafeInsets) =>
  a.left === b.left &&
  a.right === b.right &&
  a.top === b.top &&
  a.bottom === b.bottom;

/** How far the player may nudge the board from the framed centre (world units). */
export const NUDGE_X = 1.5;
export const NUDGE_Z = 1;

export interface Viewport {
  /** Size of the free area (px). */
  w: number;
  h: number;
  /** setViewOffset x / y that puts the optical centre in the free area. */
  shiftX: number;
  shiftY: number;
}

/**
 * The free area of a w×h canvas. HUD panels may cover at most 60% of either
 * dimension (tiny windows: the board then simply runs under the panels).
 */
export function viewport(w: number, h: number, insets: SafeInsets): Viewport {
  const fit = (a: number, b: number, size: number): [number, number] => {
    a = Math.max(0, a);
    b = Math.max(0, b);
    const max = size * 0.6;
    if (a + b <= max) return [a, b];
    const k = max / (a + b);
    return [a * k, b * k];
  };
  const [l, r] = fit(insets.left, insets.right, w);
  const [t, b] = fit(insets.top, insets.bottom, h);
  return {
    w: w - l - r,
    h: h - t - b,
    shiftX: (r - l) / 2,
    shiftY: (b - t) / 2,
  };
}
