/**
 * Camera framing for the 3D board: fit the board into the part of the screen
 * not covered by HUD panels, plus the player's remembered "nudge" (pan).
 */
import * as THREE from "three";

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

export interface Home {
  /** Orbit centre on the paper. */
  target: THREE.Vector3;
  distance: number;
  /** OrbitControls' polar angle (0 = looking straight down). */
  polar: number;
  /** Layout family: changing it resets the player's rotation / zoom. */
  bucket: 0 | 1 | 2;
}

// Points that must stay on screen: the board (grid, margin and the rank
// labels), figure heads on the far rank, and — on wide screens — the trays of
// captured pieces beside the board.
const BOARD_POINTS = [
  [-4.6, 0, -5.45],
  [4.6, 0, -5.45],
  [-4.6, 0, 5.45],
  [4.6, 0, 5.45],
  [-4, 1.45, -4.5],
  [4, 1.45, -4.5],
  [0, 1.45, -4.5],
  [-4, 1.45, 4.5],
  [4, 1.45, 4.5],
].map(([x, y, z]) => new THREE.Vector3(x, y, z));
// Demo board (home page card): just the pieces, the paper may run off.
const DEMO_POINTS = [
  [-4.45, 0, -4.5],
  [4.45, 0, -4.5],
  [-4.45, 0, 4.95],
  [4.45, 0, 4.95],
  [-4, 1.45, -4.5],
  [4, 1.45, -4.5],
  [0, 1.45, -4.5],
].map(([x, y, z]) => new THREE.Vector3(x, y, z));
const TRAY_POINTS = [
  [-6, 0, 4.4],
  [-6, 0, -2.9],
  [6, 0, -4.4],
  [6, 0, 2.9],
].map(([x, y, z]) => new THREE.Vector3(x, y, z));

const POLAR = [0.42, 0.6, 0.862] as const;
/** Fraction of the half-viewport the content may use (a little paper margin). */
const MARGIN_X = 0.95;
const MARGIN_Y = 0.94;

/**
 * Auto-framed camera for a free area of the given aspect: tilt by layout
 * family, then the closest distance at which the board fits, with the orbit
 * target chosen so the board is vertically centred.
 */
export function computeHome(aspect: number, fov: number, demo = false): Home {
  const bucket = aspect < 0.8 ? 0 : aspect < 1.2 ? 1 : 2;
  const polar = POLAR[bucket];
  const board = fit(demo ? DEMO_POINTS : BOARD_POINTS, aspect, fov, polar);
  // Show the trays of captured pieces too when that costs little (they are
  // also listed on the player cards).
  if (bucket === 2 && !demo) {
    const all = fit([...BOARD_POINTS, ...TRAY_POINTS], aspect, fov, polar);
    if (all.distance <= board.distance * 1.1) return { ...all, polar, bucket };
  }
  return { ...board, polar, bucket };
}

/** Closest camera at which `points` fit, with them centred vertically. */
function fit(
  points: THREE.Vector3[],
  aspect: number,
  fov: number,
  polar: number
) {
  const cam = new THREE.PerspectiveCamera(fov, aspect, 0.1, 200);
  const v = new THREE.Vector3();
  const box = (d: number, tz: number) => {
    cam.position.set(0, d * Math.cos(polar), tz + d * Math.sin(polar));
    cam.lookAt(0, 0, tz);
    cam.updateMatrixWorld();
    let x0 = Infinity;
    let x1 = -Infinity;
    let y0 = Infinity;
    let y1 = -Infinity;
    for (const p of points) {
      v.copy(p).project(cam);
      x0 = Math.min(x0, v.x);
      x1 = Math.max(x1, v.x);
      y0 = Math.min(y0, v.y);
      y1 = Math.max(y1, v.y);
    }
    return { x0, x1, y0, y1 };
  };
  // Moving the target towards the viewer (+z) slides the board up the screen.
  const centred = (d: number) => {
    let lo = -4;
    let hi = 4;
    for (let i = 0; i < 24; i++) {
      const mid = (lo + hi) / 2;
      const b = box(d, mid);
      if (b.y0 + b.y1 > 0) hi = mid;
      else lo = mid;
    }
    return (lo + hi) / 2;
  };
  let lo = 6;
  let hi = 90;
  for (let i = 0; i < 26; i++) {
    const mid = (lo + hi) / 2;
    const b = box(mid, centred(mid));
    const fits = (b.x1 - b.x0) / 2 <= MARGIN_X && (b.y1 - b.y0) / 2 <= MARGIN_Y;
    if (fits) hi = mid;
    else lo = mid;
  }
  return { target: new THREE.Vector3(0, 0, centred(hi)), distance: hi };
}

const NUDGE_KEY = "pg-board-nudge";

export function loadNudge(): { x: number; z: number } {
  try {
    const raw = JSON.parse(localStorage.getItem(NUDGE_KEY) ?? "null") as {
      x?: unknown;
      z?: unknown;
    } | null;
    const num = (n: unknown, max: number) =>
      typeof n === "number" && Number.isFinite(n)
        ? THREE.MathUtils.clamp(n, -max, max)
        : 0;
    return { x: num(raw?.x, NUDGE_X), z: num(raw?.z, NUDGE_Z) };
  } catch {
    return { x: 0, z: 0 };
  }
}

export function saveNudge(n: { x: number; z: number }) {
  try {
    if (Math.abs(n.x) < 1e-3 && Math.abs(n.z) < 1e-3)
      localStorage.removeItem(NUDGE_KEY);
    else
      localStorage.setItem(
        NUDGE_KEY,
        JSON.stringify({ x: +n.x.toFixed(3), z: +n.z.toFixed(3) })
      );
  } catch {
    // storage disabled: the nudge lasts for this page only
  }
}
