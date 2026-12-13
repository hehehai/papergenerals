/**
 * L1.5 纸片立牌: a picture of the piece (the AI polish result, drawn on a
 * white background) cut out like a sticker — background removed, white
 * cut-out border, thin ink outline — and stood up on the piece disc as a thin
 * card with a paper back and a little folded stand.
 */
import type {
  BuiltinPieceArt,
  SetPieceType,
  Side,
  Stroke,
} from "@papergenerals/game";
import * as THREE from "three";
import { cpuCanvas } from "./canvas";
import { CUT_INK, PAPER_BACK, type PaperCutout } from "./cutout";
import { ArtCache } from "./art-cache";
import { FigureCache } from "./figure-cache";
import { WORK } from "./paper-cutout";
import { characterCutout } from "./sets/cutout";
import { getLoadedSet, loadSet } from "./sets";
import { sketchCutout, sketchKey } from "./sketch-cutout";
import { paperEdgeGeometry } from "./paper-edge-geometry";

export { makeCutout } from "./paper-cutout";

/** World thickness of the card (gap between front and back). */
export const CARD_THICKNESS = 0.02;
/** Standee height limits (world units) — wire figures are ≤ 1.2 too. */
const MAX_H = 1.2;
const MIN_H = 0.75;
const MAX_W = 1.35;

export type { PaperCutout };

interface PaperAsset {
  front: THREE.MeshBasicMaterial;
  back: THREE.MeshBasicMaterial;
  edge: THREE.MeshBasicMaterial;
  depth: THREE.MeshDepthMaterial;
}

function texture(c: HTMLCanvasElement) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

function assetFromCutout(cutout: PaperCutout): PaperAsset {
  const frontMap = texture(cutout.front);
  const shape = { alphaTest: 0.5, alphaToCoverage: true };
  return {
    front: new THREE.MeshBasicMaterial({ map: frontMap, ...shape }),
    back: new THREE.MeshBasicMaterial({
      map: texture(cutout.back),
      ...shape,
    }),
    edge: new THREE.MeshBasicMaterial({
      map: texture(cutout.edge),
      side: THREE.DoubleSide,
      ...shape,
    }),
    depth: new THREE.MeshDepthMaterial({
      depthPacking: THREE.RGBADepthPacking,
      map: frontMap,
      alphaTest: 0.5,
    }),
  };
}

/** The 2D and 3D views share the same cache of full-resolution canvases. */
export function builtinPaperArt(
  art: BuiltinPieceArt,
  type: SetPieceType,
  side: Side
): PaperCutout | null {
  const def = getLoadedSet(art.id);
  return def ? characterCutout(def, type, side) : null;
}

export async function loadBuiltinPaperArt(
  art: BuiltinPieceArt,
  type: SetPieceType,
  side: Side
) {
  return characterCutout(await loadSet(art.id), type, side);
}

const sketches = new ArtCache<PaperCutout>(32);

export const hasSketchPaperArt = (strokes: Stroke[], side: Side) =>
  sketches.has(sketchKey(strokes, side));

export function sketchPaperArt(strokes: Stroke[], side: Side) {
  const key = sketchKey(strokes, side);
  const hit = sketches.get(key);
  if (hit) return hit;
  const cutout = sketchCutout(strokes, side);
  sketches.set(key, cutout);
  return cutout;
}

// ---------------------------------------------------------------- 3D standee

/**
 * How picture coordinates (normalised, y up — the same as drawing-canvas
 * coordinates, since the picture was made from the drawing) map onto the
 * standee: world = ((x - cx) * k, (y - minY) * k). Stickers use it too.
 */
export function paperFrame(cutout: PaperCutout, height = MAX_H) {
  const { x0, x1, y0, y1 } = cutout.region;
  const w = x1 - x0;
  const h = y1 - y0;
  const fixed = cutout.scale;
  if (fixed) {
    // sized by the cut-out itself (drawings), still within the limits
    const k = Math.min(fixed, MAX_H / h, MAX_W / w) * (height / MAX_H);
    return { cx: (x0 + x1) / 2, minY: y0 + 1 / WORK, k };
  }
  let k = height;
  if (h * k < MIN_H * (height / MAX_H)) k = (MIN_H * (height / MAX_H)) / h;
  k = Math.min(k, height / h, (MAX_W * (height / MAX_H)) / w);
  // the card's bottom edge sinks a hair into the disc
  return { cx: (x0 + x1) / 2, minY: y0 + 2 / WORK, k };
}

export class PaperResources {
  readonly unitPlane = new THREE.PlaneGeometry(1, 1);
  readonly edgeLayers = paperEdgeGeometry(CARD_THICKNESS);
  readonly cards: FigureCache<PaperCutout, PaperAsset>;
  private stand?: THREE.MeshBasicMaterial;

  constructor(limit: number) {
    this.unitPlane.translate(0, 0.5, 0);
    this.unitPlane.userData.shared = this.edgeLayers.userData.shared = true;
    this.cards = new FigureCache(limit, assetFromCutout, (a) => {
      // The depth material borrows the front map.
      for (const m of [a.front, a.back, a.edge]) {
        m.map?.dispose();
        m.dispose();
      }
      a.depth.dispose();
    });
  }

  standMat() {
    return (this.stand ??= makeStandMaterial());
  }

  dispose() {
    this.cards.dispose();
    this.unitPlane.dispose();
    this.edgeLayers.dispose();
    this.stand?.map?.dispose();
    this.stand?.dispose();
  }
}

function makeStandMaterial() {
  const c = cpuCanvas(64, 128);
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = CUT_INK;
  ctx.beginPath();
  ctx.moveTo(14, 2);
  ctx.lineTo(50, 2);
  ctx.lineTo(62, 126);
  ctx.lineTo(2, 126);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PAPER_BACK;
  ctx.beginPath();
  ctx.moveTo(17, 6);
  ctx.lineTo(47, 6);
  ctx.lineTo(57, 122);
  ctx.lineTo(7, 122);
  ctx.closePath();
  ctx.fill();
  return new THREE.MeshBasicMaterial({
    map: texture(c),
    side: THREE.DoubleSide,
    alphaTest: 0.5,
  });
}

const eyeLocal = new THREE.Vector3();
const inverseWorld = new THREE.Matrix4();

/** The paper card standing at the origin, its bottom on y = 0, facing +z. */
export function buildPaperStandee(
  assets: PaperResources,
  cutout: PaperCutout,
  height = MAX_H,
  eye?: THREE.Vector3
) {
  const group = new THREE.Group();
  group.name = "paper";
  const asset = assets.cards.borrow(cutout, group);
  const { unitPlane, edgeLayers } = assets;
  const { x0, x1, y0, y1 } = cutout.region;
  const { cx, minY, k } = paperFrame(cutout, height);
  const w = (x1 - x0) * k;
  const h = (y1 - y0) * k;
  const card = new THREE.Group();
  card.position.set(((x0 + x1) / 2 - cx) * k, (y0 - minY) * k, 0);
  card.scale.set(w, h, 1);
  const t = CARD_THICKNESS * (height / MAX_H);
  const front = new THREE.Mesh(unitPlane, asset.front);
  front.position.z = t / 2;
  front.castShadow = true;
  front.customDepthMaterial = asset.depth;
  const back = new THREE.Mesh(unitPlane, asset.back);
  back.rotation.y = Math.PI;
  back.position.z = -t / 2;
  // The back is a single-sided XY plane and casts no shadow. Skip the
  // draw (and first texture upload) when the perspective eye is behind it.
  // Use its current transform even mid-spin; leave grazing angles to GL.
  if (eye) {
    back.intersectsFrustum = (frustum) => {
      inverseWorld.copy(back.matrixWorld).invert();
      return (
        eyeLocal.copy(eye).applyMatrix4(inverseWorld).z >= -1e-4 &&
        frustum.intersectsObject(back)
      );
    };
  }
  card.add(front, back);
  // a few silhouette layers in between read as the card's cut edge
  const edge = new THREE.Mesh(edgeLayers, asset.edge);
  edge.scale.z = height / MAX_H;
  card.add(edge);
  group.add(card);

  // folded paper stand behind the card
  // (its foot on the disc, leaning forward until its top meets the card)
  const sh = Math.min(0.45, h * 0.42);
  const lean = 0.38;
  const stand = new THREE.Mesh(unitPlane, assets.standMat());
  stand.scale.set(Math.min(0.32, w * 0.4), sh, 1);
  stand.rotation.x = lean;
  stand.position.set(0, 0, -t / 2 - sh * Math.sin(lean));
  stand.castShadow = true;
  group.add(stand);
  return group;
}
