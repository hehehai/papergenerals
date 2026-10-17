/**
 * 3D decorations: doodle stickers as thin paper cut-outs (front art + plain
 * paper back) attached to a piece figure, or standing on the classic disc
 * when the piece has no drawing.
 */
import {
  hasDrawing,
  paperArtOf,
  type PieceDesign,
  type Side,
  type Sticker,
  stickersOf,
} from "@papergenerals/game";
import * as THREE from "three";
import {
  buildFigure,
  disposeFigure,
  figureFrame,
  type FigureOptions,
} from "./figure3d";
import {
  buildPaperStandee,
  CARD_THICKNESS,
  loadPaperArt,
  type PaperAsset,
  paperFrame,
  peekPaperArt,
} from "./paper3d";
import { STICKER_SIZE, stickerCanvases, stickerColor } from "./stickers";

const plane = new THREE.PlaneGeometry(1, 1);
plane.userData.shared = true;

interface StickerMaterials {
  front: THREE.MeshBasicMaterial;
  back: THREE.MeshBasicMaterial;
  depth: THREE.MeshDepthMaterial;
}
const materials = new Map<string, StickerMaterials>();

function texture(canvas: HTMLCanvasElement) {
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

function stickerMaterials(s: Sticker, side: Side): StickerMaterials {
  const color = stickerColor(s, side);
  const key = `${s.id}|${color}`;
  let m = materials.get(key);
  if (!m) {
    const { front, back } = stickerCanvases(s.id, color);
    const frontMap = texture(front);
    m = {
      front: new THREE.MeshBasicMaterial({ map: frontMap, alphaTest: 0.5 }),
      back: new THREE.MeshBasicMaterial({ map: texture(back), alphaTest: 0.5 }),
      depth: new THREE.MeshDepthMaterial({
        depthPacking: THREE.RGBADepthPacking,
        map: frontMap,
        alphaTest: 0.5,
      }),
    };
    materials.set(key, m);
  }
  return m;
}

/** World thickness of a sticker (gap between its front and back faces). */
const PAPER = 0.007;

/** Where stickers go: drawing-canvas coords → world, and their depth. */
export interface StickerFrame {
  cx: number;
  minY: number;
  k: number;
  z0: number;
}

export function buildStickers(
  design: PieceDesign,
  side: Side,
  height = 1.2,
  frame?: StickerFrame
): THREE.Group {
  const group = new THREE.Group();
  group.name = "decor";
  const stickers = stickersOf(design);
  if (!stickers.length) return group;
  const { cx, minY } = frame ?? figureFrame(design);
  const k = frame?.k ?? height;
  // In front of a drawn figure; on a classic disc stand behind the centre so
  // the character on the disc stays readable.
  const z0 = frame?.z0 ?? (hasDrawing(design) ? 0.17 : -0.16);
  // Stickers on a bare classic disc have no figure to sit on and read as tiny
  // from the board camera, so they are drawn a bit larger.
  const boost = !frame && !hasDrawing(design) ? 1.6 : 1;
  stickers.forEach((s, i) => {
    const m = stickerMaterials(s, side);
    const g = new THREE.Group();
    const front = new THREE.Mesh(plane, m.front);
    front.castShadow = true;
    front.customDepthMaterial = m.depth;
    const back = new THREE.Mesh(plane, m.back);
    back.rotation.y = Math.PI;
    back.position.z = -PAPER;
    g.add(front, back);
    const w = STICKER_SIZE * s.scale * k * boost;
    g.scale.set(w, w, 1);
    g.position.set(
      (s.x - cx) * k,
      Math.max(-0.1, (s.y - minY) * k),
      z0 + i * PAPER * 1.6
    );
    g.rotation.z = s.rot;
    group.add(g);
  });
  return group;
}

function buildWireFigure(
  design: PieceDesign,
  side: Side,
  options: FigureOptions
): THREE.Group {
  const group = hasDrawing(design)
    ? buildFigure(design, side, options)
    : new THREE.Group();
  if (stickersOf(design).length)
    group.add(buildStickers(design, side, options.height ?? 1.2));
  return group;
}

function fillPaper(
  group: THREE.Group,
  asset: PaperAsset,
  design: PieceDesign,
  side: Side,
  height: number
) {
  group.add(buildPaperStandee(asset, height));
  if (stickersOf(design).length) {
    const f = paperFrame(asset, height);
    group.add(
      buildStickers(design, side, height, {
        ...f,
        z0: (CARD_THICKNESS * height) / 1.2 / 2 + 0.006,
      })
    );
  }
}

export interface PieceFigureOptions extends FigureOptions {
  /** Called when an async part (the paper standee picture) has been swapped in. */
  onUpdate?: (group: THREE.Group) => void;
}

/**
 * The figure standing on a piece: the hand-drawn wire sculpture or — when
 * the piece is set to show its AI picture — the paper standee, plus stickers.
 * The standee picture loads asynchronously; until then (or if it fails) the
 * wire figure / classic disc stands in. Children added later inherit the
 * group's `userData.pid` (board picking).
 */
export function buildPieceFigure(
  design: PieceDesign,
  side: Side,
  options: PieceFigureOptions = {}
): THREE.Group {
  const art = paperArtOf(design);
  if (!art) return buildWireFigure(design, side, options);
  const height = options.height ?? 1.2;
  const group = new THREE.Group();
  group.name = "piece-figure";
  const ready = peekPaperArt(art.url);
  if (ready) {
    fillPaper(group, ready, design, side, height);
    return group;
  }
  const fallback = buildWireFigure(design, side, options);
  group.add(fallback);
  loadPaperArt(art.url)
    .then((asset) => {
      if (group.userData.disposed) return;
      group.remove(fallback);
      disposeFigure(fallback);
      fillPaper(group, asset, design, side, height);
      const pid = group.userData.pid;
      if (pid !== undefined)
        group.traverse((o) => {
          o.userData.pid = pid;
        });
      options.onUpdate?.(group);
    })
    .catch((error: unknown) => {
      console.warn(
        "[paper] art failed to load, keeping the wire figure",
        error
      );
    });
  return group;
}
