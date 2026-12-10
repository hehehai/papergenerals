/**
 * 棋盘几何: everything the 3D board needs to know about a variant's board —
 * its size, where a square is in the world, how the board is drawn on the
 * paper (lines or squares, river, palaces, coordinates), where captured
 * pieces sleep and which points the camera must keep on screen.
 *
 * World units: one board step = 1, the board centred on the origin, x to
 * the right and z towards the first player (red / white) — y = 0 is the
 * paper. BoardScene, the camera framing and the paper drawing only go through
 * `boardGeometry(variant)`; a new variant adds one geometry here.
 */
import {
  DEFAULT_VARIANT,
  type Side,
  type Square,
  type Variant,
  variantInfo,
} from "@papergenerals/game";
import * as THREE from "three";
import * as Art from "./art";
import type { CanvasLocale } from "./canvas-fonts";
import type { FramePoints } from "./board/framing";

export interface BoardGeometry {
  variant: Variant;
  /** Board size (from the rules: `variantInfo`). */
  files: number;
  ranks: number;
  /** Pieces stand on line intersections or inside squares. */
  placement: "intersection" | "square";
  /** World position (on the paper, y = 0) of a square. */
  toWorld(x: number, y: number): THREE.Vector3;
  /**
   * The square under a point of the paper (board-local world x / z), or
   * null off the board or too far from a piece spot (clicks between spots).
   */
  squareAt(wx: number, wz: number): Square | null;
  /** The board area including its margin and labels (|x| ≤ halfW, |z| ≤ halfD). */
  bounds: { halfW: number; halfD: number };
  /** Lighter paper behind the board: x, z of the top-left corner, width, depth. */
  backing: readonly [x: number, z: number, w: number, d: number];
  /**
   * Draw the board on the paper canvas: (cx, cy) = canvas px of the board
   * centre (world origin), `px` = canvas px per world unit.
   */
  draw(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    px: number,
    locale: CanvasLocale,
    /** The side at the bottom of the screen (xiangqi writes its words upright for it). */
    facing?: Side
  ): void;
  /** Size (world units) of the overlay for move trails and hints, centred on the board. */
  overlay: { w: number; h: number };
  /** World position of the i-th captured piece of `side` (beside the board). */
  trayPos(side: Side, i: number): THREE.Vector3;
  /** Points the auto-framed camera keeps on screen (see board/framing.ts). */
  frame: FramePoints;
}

const v3 = (points: readonly (readonly [number, number, number])[]) =>
  points.map(([x, y, z]) => new THREE.Vector3(x, y, z));

/** 中国象棋: 9 × 10 intersections, pieces on the points, river in the middle. */
const XIANGQI_GEOMETRY: BoardGeometry = (() => {
  const { files, ranks, placement } = variantInfo("xiangqi");
  const cx = (files - 1) / 2; // 4
  const cy = (ranks - 1) / 2; // 4.5
  return {
    variant: "xiangqi",
    files,
    ranks,
    placement,
    toWorld: (x, y) => new THREE.Vector3(x - cx, 0, cy - y),
    squareAt: (wx, wz) => {
      const x = Math.round(wx + cx);
      const y = Math.round(cy - wz);
      if (x < 0 || x > files - 1 || y < 0 || y > ranks - 1) return null;
      if (Math.hypot(wx + cx - x, cy - wz - y) > 0.48) return null;
      return [x, y];
    },
    bounds: { halfW: 4.7, halfD: 5.5 },
    backing: [-4.6, -5.1, 9.2, 10.2],
    // drawXiangqiBoard takes the pixel of intersection x = 0, y = 9.
    draw: (ctx, ox, oy, px, locale, facing) =>
      Art.drawXiangqiBoard(ctx, ox - cx * px, oy - cy * px, px, locale, facing),
    overlay: { w: 11, h: 12 },
    trayPos: (side, i) => {
      const col = Math.floor(i / 8);
      const row = i % 8;
      return side === "r"
        ? new THREE.Vector3(-5.5 - col * 0.95, 0, 4.0 - row * 0.95)
        : new THREE.Vector3(5.5 + col * 0.95, 0, -4.0 + row * 0.95);
    },
    frame: {
      // The board (grid, margin and the rank labels) and figure heads on
      // the far rank.
      board: v3([
        [-4.6, 0, -5.45],
        [4.6, 0, -5.45],
        [-4.6, 0, 5.45],
        [4.6, 0, 5.45],
        [-4, 1.45, -4.5],
        [4, 1.45, -4.5],
        [0, 1.45, -4.5],
        [-4, 1.45, 4.5],
        [4, 1.45, 4.5],
      ]),
      // Demo board: just the pieces, the paper may run off.
      demo: v3([
        [-4.45, 0, -4.5],
        [4.45, 0, -4.5],
        [-4.45, 0, 4.95],
        [4.45, 0, 4.95],
        [-4, 1.45, -4.5],
        [4, 1.45, -4.5],
        [0, 1.45, -4.5],
      ]),
      trays: v3([
        [-6, 0, 4.4],
        [-6, 0, -2.9],
        [6, 0, -4.4],
        [6, 0, 2.9],
      ]),
    },
  };
})();

/**
 * 国际象棋: 8 × 8 squares, pieces in the middle of the squares (a1 =
 * `[0, 0]` at White's bottom left), coordinates around the edge.
 */
const CHESS_GEOMETRY: BoardGeometry = (() => {
  const { files, ranks, placement } = variantInfo("chess");
  return {
    variant: "chess",
    files,
    ranks,
    placement,
    toWorld: (x, y) => new THREE.Vector3(x - 3.5, 0, 3.5 - y),
    squareAt: (wx, wz) => {
      const x = Math.floor(wx + 4);
      const y = Math.floor(4 - wz);
      if (x < 0 || x > files - 1 || y < 0 || y > ranks - 1) return null;
      return [x, y];
    },
    bounds: { halfW: 4.75, halfD: 4.75 },
    backing: [-4.75, -4.75, 9.5, 9.5],
    draw: (ctx, ox, oy, px, locale) =>
      Art.drawChessBoard(ctx, ox, oy, px, locale),
    overlay: { w: 10, h: 10 },
    trayPos: (side, i) => {
      const col = Math.floor(i / 8);
      const row = i % 8;
      return side === "r"
        ? new THREE.Vector3(-5.6 - col * 0.95, 0, 3.4 - row * 0.95)
        : new THREE.Vector3(5.6 + col * 0.95, 0, -3.4 + row * 0.95);
    },
    frame: {
      board: v3([
        [-4.75, 0, -4.75],
        [4.75, 0, -4.75],
        [-4.75, 0, 4.75],
        [4.75, 0, 4.75],
        [-3.5, 1.45, -3.5],
        [3.5, 1.45, -3.5],
        [0, 1.45, -3.5],
        [-3.5, 1.45, 3.5],
        [3.5, 1.45, 3.5],
      ]),
      demo: v3([
        [-4.1, 0, -3.6],
        [4.1, 0, -3.6],
        [-4.1, 0, 4.1],
        [4.1, 0, 4.1],
        [-3.5, 1.45, -3.5],
        [3.5, 1.45, -3.5],
        [0, 1.45, -3.5],
      ]),
      trays: v3([
        [-6.1, 0, 3.8],
        [-6.1, 0, -3.3],
        [6.1, 0, -3.8],
        [6.1, 0, 3.3],
      ]),
    },
  };
})();

/**
 * 日本将棋: 9 × 9 squares, pieces in the middle of the squares (file 9..1 left
 * to right, rank 一..九 top to bottom; y = 0 is Sente's back rank at +z).
 */
const SHOGI_GEOMETRY: BoardGeometry = (() => {
  const { files, ranks, placement } = variantInfo("shogi");
  return {
    variant: "shogi",
    files,
    ranks,
    placement,
    toWorld: (x, y) => new THREE.Vector3(x - 4, 0, 4 - y),
    squareAt: (wx, wz) => {
      const x = Math.floor(wx + 4.5);
      const y = Math.floor(4.5 - wz);
      if (x < 0 || x > files - 1 || y < 0 || y > ranks - 1) return null;
      return [x, y];
    },
    bounds: { halfW: 5.25, halfD: 5.25 },
    backing: [-5.25, -5.25, 10.5, 10.5],
    draw: (ctx, ox, oy, px, locale, facing) =>
      Art.drawShogiBoard(ctx, ox, oy, px, locale, facing),
    overlay: { w: 11, h: 11 },
    trayPos: (side, i) => {
      const col = Math.floor(i / 9);
      const row = i % 9;
      return side === "r"
        ? new THREE.Vector3(-6.0 - col * 0.9, 0, 3.8 - row * 0.9)
        : new THREE.Vector3(6.0 + col * 0.9, 0, -3.8 + row * 0.9);
    },
    frame: {
      board: v3([
        [-5.25, 0, -5.25],
        [5.25, 0, -5.25],
        [-5.25, 0, 5.25],
        [5.25, 0, 5.25],
        [-4, 0.9, -4],
        [4, 0.9, -4],
        [0, 0.9, -4],
        [-4, 0.9, 4],
        [4, 0.9, 4],
      ]),
      demo: v3([
        [-4.7, 0, -4.4],
        [4.7, 0, -4.4],
        [-4.7, 0, 4.7],
        [4.7, 0, 4.7],
        [-4, 0.9, -4],
        [4, 0.9, -4],
        [0, 0.9, -4],
      ]),
      trays: v3([
        [-5.3, 0, 4.4],
        [-5.3, 0, -4.4],
        [5.3, 0, -4.4],
        [5.3, 0, 4.4],
      ]),
    },
  };
})();

const GEOMETRY: Record<Variant, BoardGeometry> = {
  xiangqi: XIANGQI_GEOMETRY,
  chess: CHESS_GEOMETRY,
  shogi: SHOGI_GEOMETRY,
};

/** The board geometry of a variant. */
export function boardGeometry(
  variant: Variant = DEFAULT_VARIANT
): BoardGeometry {
  const geometry = GEOMETRY[variant] as BoardGeometry | undefined;
  if (!geometry) throw new Error(`No board geometry for variant: ${variant}`);
  return geometry;
}
