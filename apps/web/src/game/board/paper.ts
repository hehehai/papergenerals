/**
 * The notebook page the board is drawn on: paper grain, ruled lines, the
 * margin, doodles (sun, clouds, rainbow, grass, stars), the board itself
 * (BoardGeometry.draw) and handwriting around it, on one big canvas texture.
 */
import type { Side } from "@papergenerals/game";
import * as THREE from "three";
import * as Art from "../art";
import type { BoardGeometry } from "../board-geometry";
import { wipe } from "../canvas";
import { CANVAS_FONTS, type CanvasLocale } from "../canvas-fonts";

/** Page size (world units) and canvas px per unit. */
const PAPER_W = 26;
const PAPER_H = 19;
const PAPER_PX = 96;

/** Handwriting on the notebook page next to the board. */
export interface PaperLabels {
  /** 纸上谈兵 / Paper Generals */
  title: string;
  /** 马走日，象走田 (chess: 马走日，象走斜) */
  motto: string;
  /** 红方先行 → (chess: 白方先行 →) */
  redFirst: string;
}

export const NO_LABELS: PaperLabels = { title: "", motto: "", redFirst: "" };

export interface Paper {
  canvas: HTMLCanvasElement;
  texture: THREE.CanvasTexture;
  /** The page itself (clicks are found on it). */
  mesh: THREE.Mesh;
  /** Catches the pieces' shadows (hidden when 画质 has none). */
  shadow: THREE.Mesh;
}

/** Build the page (drawn for `geo`) and its shadow catcher into `world`. */
export function createPaper(
  world: THREE.Group,
  renderer: THREE.WebGLRenderer,
  geo: BoardGeometry,
  locale: CanvasLocale,
  labels: PaperLabels,
  /** 画质: canvas px per world unit (default 96) and the anisotropy cap. */
  quality: { paperPx?: number; anisotropy?: number } = {},
  /** The side at the bottom of the screen (see drawPaper). */
  facing: Side = "r"
): Paper {
  const canvas = document.createElement("canvas");
  const px = quality.paperPx ?? PAPER_PX;
  canvas.width = PAPER_W * px;
  canvas.height = PAPER_H * px;
  drawPaper(canvas, geo, locale, labels, facing);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(
    quality.anisotropy ?? Infinity,
    renderer.capabilities.getMaxAnisotropy()
  );
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(PAPER_W, PAPER_H),
    new THREE.MeshBasicMaterial({ map: texture })
  );
  mesh.rotation.x = -Math.PI / 2;
  mesh.renderOrder = 0;
  world.add(mesh);
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(PAPER_W, PAPER_H),
    new THREE.ShadowMaterial({ opacity: 0.16 })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.004;
  shadow.renderOrder = 1;
  shadow.receiveShadow = true;
  world.add(shadow);
  return { canvas, texture, mesh, shadow };
}

/** Draw the notebook page: grain, lines, doodles, the board and the words. */
export function drawPaper(
  c: HTMLCanvasElement,
  geo: BoardGeometry,
  locale: CanvasLocale,
  labels: PaperLabels,
  /**
   * The side at the bottom of the screen: the world turns round for Black,
   * and the board's words are written for whoever sits at the bottom.
   */
  facing: Side = "r"
) {
  // The grid step below is proportional to width. A released canvas must
  // never enter the loop, even if a late page turn tries to redraw it.
  if (!c.width || !c.height) return;
  const ctx = c.getContext("2d")!;
  wipe(ctx);
  // Canvas px per world unit (画质 may build a smaller page).
  const PX = c.width / PAPER_W;
  Art.setSeed(11);
  Art.paperGrain(ctx, c.width, c.height);
  const s = PX / 128;
  for (let y = 60 * s; y < c.height; y += 64 * s)
    Art.pencil(
      ctx,
      [
        [0, y],
        [c.width, y],
      ],
      { color: "#8fb3d9", width: 2, alpha: 0.35, passes: 1, amp: 0.6 }
    );
  Art.pencil(
    ctx,
    [
      [260 * s, 0],
      [260 * s, c.height],
    ],
    { color: "#e8838a", width: 3, alpha: 0.45, passes: 1, amp: 0.6 }
  );
  const W = (x: number) => c.width / 2 + x * PX;
  const H = (z: number) => c.height / 2 + z * PX;
  ctx.fillStyle = "rgba(255,253,246,0.75)";
  const [bx, bz, bw, bd] = geo.backing;
  ctx.fillRect(W(bx), H(bz), PX * bw, PX * bd);
  geo.draw(ctx, W(0), H(0), PX, locale, facing);
  Art.doodleSun(ctx, W(-8.3), H(-6.2), 95 * s);
  Art.doodleCloud(ctx, W(-9.2), H(-3.2), 70 * s);
  Art.doodleCloud(ctx, W(8.2), H(-6.6), 60 * s, "#6b84c9");
  Art.doodleRainbow(ctx, W(-8.2), H(4.4), 230 * s);
  Art.doodleMountains(ctx, W(8.4), H(4.0), 95 * s);
  for (const [x, z] of [
    [-6.2, 6.8],
    [-5.6, 1.2],
    [6.0, 6.5],
    [9.6, 1.6],
    [5.7, -2.2],
    [-10.4, 0.5],
  ] as const)
    Art.doodleGrass(ctx, W(x), H(z), 60 * s);
  for (let i = 0; i < 9; i++)
    Art.doodleStar(
      ctx,
      W(-3.6 + i * 0.9),
      H(-6.9 + Math.sin(i) * 0.15),
      26 * s
    );
  Art.pencil(
    ctx,
    Array.from({ length: 30 }, (_, i): [number, number] => [
      W(-4.2 + i * 0.29),
      H(-7.4 + Math.sin((i / 29) * Math.PI) * 0.35),
    ]),
    { color: "#8a7a6a", width: 2.2 }
  );
  const fonts = CANVAS_FONTS[locale];
  const nonZh = locale !== "zh";
  Art.scrawl(ctx, labels.title, W(-8.5), H(-0.6), {
    size: (nonZh ? 64 : 72) * s,
    font: fonts.brush,
    color: "#2b2420",
    rot: -0.08,
  });
  Art.scrawl(ctx, labels.motto, W(-8.4), H(0.4), {
    size: (nonZh ? 50 : 44) * s,
    font: fonts.hand,
    color: "#9a8a7a",
    rot: -0.05,
  });
  Art.scrawl(ctx, labels.redFirst, W(-7.6), H(7.4), {
    size: (nonZh ? 62 : 56) * s,
    font: fonts.hand,
    color: Art.INK.r,
    rot: 0.05,
  });
}
