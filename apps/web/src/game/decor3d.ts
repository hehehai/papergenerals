/**
 * 3D decorations: doodle stickers as thin paper cut-outs (front art + plain
 * paper back) attached to a piece figure, or standing on the classic disc
 * when the piece has no drawing.
 */
import {
  hasDrawing,
  type PieceDesign,
  type Side,
  type Sticker,
  stickersOf,
} from "@papergenerals/game";
import * as THREE from "three";
import { buildFigure, figureFrame, type FigureOptions } from "./figure3d";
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

export function buildStickers(
  design: PieceDesign,
  side: Side,
  height = 1.2
): THREE.Group {
  const group = new THREE.Group();
  group.name = "decor";
  const stickers = stickersOf(design);
  if (!stickers.length) return group;
  const { cx, minY } = figureFrame(design);
  // In front of a drawn figure; on a classic disc stand behind the centre so
  // the character on the disc stays readable.
  const z0 = hasDrawing(design) ? 0.17 : -0.16;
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
    const w = STICKER_SIZE * s.scale * height;
    g.scale.set(w, w, 1);
    g.position.set(
      (s.x - cx) * height,
      Math.max(-0.1, (s.y - minY) * height),
      z0 + i * PAPER * 1.6
    );
    g.rotation.z = s.rot;
    group.add(g);
  });
  return group;
}

/** The figure standing on a piece: hand-drawn wire sculpture + stickers. */
export function buildPieceFigure(
  design: PieceDesign,
  side: Side,
  options: FigureOptions = {}
): THREE.Group {
  const group = hasDrawing(design)
    ? buildFigure(design, side, options)
    : new THREE.Group();
  if (stickersOf(design).length)
    group.add(buildStickers(design, side, options.height ?? 1.2));
  return group;
}
