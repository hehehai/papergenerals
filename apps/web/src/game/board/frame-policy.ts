/**
 * On-demand rendering (docs/性能.md §3.4). A board where nothing moves still
 * "boils" (the pencil lines jitter 8 times a second) and its pieces idle
 * (sway, breathe, bounce): it is redrawn at the boil rate or at the rate
 * its idle animation needs to look smooth (sway / breathe move well under a
 * pixel per frame at these rates), instead of at the display rate. Moves,
 * captures, the camera moving, a piece lifting or a finger on the board run
 * at the display rate.
 */
import type { IdleAnim } from "@papergenerals/game";

/** The pencil lines jitter every BOIL_MS. */
export const BOIL_MS = 125;

/** Redraw rate of each idle animation (0: boil only). */
export const IDLE_FPS: Record<IdleAnim, number> = {
  still: 0,
  sway: 15,
  breathe: 20,
  bounce: 30,
};

/** A selected piece hopping, lesson targets pulsing. */
export const LIVELY_FPS = 30;

/** Redraw rate of the idle animations of a board (0: boil only, or no pieces). */
export function idleFps(anims: readonly IdleAnim[], pieces: number): number {
  let fps = 0;
  for (const a of anims) fps = Math.max(fps, IDLE_FPS[a]);
  return pieces ? fps : 0;
}

/** Time for the next jitter of the lines. */
export const boilDue = (now: number, lastBoil: number) =>
  now - lastBoil >= BOIL_MS;

/** Time for the next frame of an idle animation at `fps` (a few ms early is fine). */
export const animDue = (now: number, lastRender: number, fps: number) =>
  fps > 0 && now - lastRender >= 1000 / fps - 4;

/** How long an idle board may sleep: until the next jitter or animation frame. */
export function idleSleep(
  now: number,
  lastBoil: number,
  lastRender: number,
  fps: number
): number {
  return Math.max(
    0,
    Math.min(lastBoil + BOIL_MS, fps ? lastRender + 1000 / fps : Infinity) - now
  );
}
