/**
 * 3D decorations: doodle stickers as thin paper cut-outs (front art + plain
 * paper back) attached to a piece figure, or standing on the classic disc
 * when the piece has no drawing.
 */
import {
  drawingDisplayOf,
  hasDrawing,
  isPromotedShogiPiece,
  aiArtUrlOf,
  paperArtOf,
  pieceLookOf,
  type PieceDesign,
  type PieceType,
  type SetPieceType,
  type Side,
  type Sticker,
  stickersOf,
  type Variant,
} from "@papergenerals/game";
import * as THREE from "three";
import {
  buildFigure,
  disposeFigure,
  figureFrame,
  type FigureOptions,
} from "./figure3d";
import {
  assetFromCutout,
  buildPaperStandee,
  builtinPaperArt,
  loadBuiltinPaperArt,
  CARD_THICKNESS,
  loadPaperArt,
  type PaperAsset,
  type PaperCutout,
  paperFrame,
  peekPaperArt,
  sketchPaperArt,
} from "./paper3d";
import {
  loadShogiStickerCutout,
  peekShogiStickerCutout,
  promotedCrownLayers,
  shogiBaseOf,
} from "./shogi-stickers";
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

// The 2D cache shares each cutout by type (including promotion) and side.
const shogiAssets = new WeakMap<PaperCutout, PaperAsset>();
function shogiAsset(cutout: PaperCutout) {
  let asset = shogiAssets.get(cutout);
  if (!asset) {
    asset = assetFromCutout(cutout);
    shogiAssets.set(cutout, asset);
  }
  return asset;
}

let crown: Pick<StickerMaterials, "front" | "back"> | undefined;
/** Static golden topper for promoted custom Shogi pieces. */
function buildPromotedCrownBadge(height: number) {
  if (!crown) {
    const { front, back } = promotedCrownLayers();
    crown = {
      front: new THREE.MeshBasicMaterial({
        map: texture(front),
        alphaTest: 0.4,
      }),
      back: new THREE.MeshBasicMaterial({ map: texture(back), alphaTest: 0.4 }),
    };
  }
  const g = new THREE.Group();
  g.name = "shogi-promoted-crown";
  const front = new THREE.Mesh(plane, crown.front);
  const back = new THREE.Mesh(plane, crown.back);
  back.rotation.y = Math.PI;
  back.position.z = -0.012;
  g.add(front, back);
  const s = 0.56 * (height / 1.2);
  g.scale.set(s, s * 0.72, 1);
  g.position.set(0, height * 1.06, -0.14 * (height / 1.2));
  return g;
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

/**
 * Standees stand towards the back of the disc (the figures face the camera),
 * so the character printed on the disc stays readable in front of them.
 */
const STANDEE_BACK = 0.17;
/** Built-in characters stand a little taller than a full-canvas drawing. */
const BUILTIN_SCALE = 1.1;

function fillPaper(
  group: THREE.Group,
  asset: PaperAsset,
  design: PieceDesign,
  side: Side,
  height: number
) {
  const card = new THREE.Group();
  card.position.z = (-STANDEE_BACK * height) / 1.2;
  card.add(buildPaperStandee(asset, height));
  if (stickersOf(design).length) {
    const f = paperFrame(asset, height);
    card.add(
      buildStickers(design, side, height, {
        ...f,
        z0: (CARD_THICKNESS * height) / 1.2 / 2 + 0.006,
      })
    );
  }
  group.add(card);
}

export interface PieceFigureOptions extends FigureOptions {
  /** The piece type (built-in character art is drawn per type). */
  type?: SetPieceType;
  /** Full board piece type (preserves Shogi promotion prefix like "+P"). */
  pieceType?: PieceType;
  /** Game variant (shogi uses its dedicated default sticker standee set). */
  variant?: Variant;
  /** Called when an async part (the paper standee picture) has been swapped in. */
  onUpdate?: (group: THREE.Group) => void;
}

/**
 * The figure standing on a piece, plus stickers: the drawing cut out as a
 * paper standee (纸片, the default for drawings), the 3D wire sculpture
 * (彩色铁丝) or — when the piece is set to show a picture — its paper standee.
 * A drawing's cut-out is made synchronously (cached per strokes + side).
 * Built-in characters are drawn synchronously on the client once their set's
 * chunk is loaded (callers preload with `ensureSetsLoaded`); an AI picture —
 * or a set that is not loaded yet — loads asynchronously, and until then (or
 * if it fails) the drawing / classic disc stands in. Children added later
 * inherit the group's `userData.pid` (board picking).
 */
export function buildPieceFigure(
  design: PieceDesign,
  side: Side,
  options: PieceFigureOptions = {}
): THREE.Group {
  const height = options.height ?? 1.2;
  const rawType = options.pieceType ?? options.type;
  const shogiPromoted =
    options.variant === "shogi" && !!rawType && isPromotedShogiPiece(rawType);
  const group = new THREE.Group();
  group.name = "piece-figure";
  /** Attach a static golden crown topper on promoted custom Shogi pieces. */
  const withPromotedCrown = (g: THREE.Group) => {
    if (shogiPromoted) g.add(buildPromotedCrownBadge(height));
    return g;
  };
  /** The drawing cut out as a paper standee (wire if that ever fails). */
  const buildSketch = (into: THREE.Group) => {
    try {
      const asset = sketchPaperArt(design.strokes, side);
      fillPaper(into, asset, design, side, height);
      return into;
    } catch (error) {
      console.warn("[paper] drawing cut-out failed, showing wire", error);
      return buildWireFigure(design, side, options);
    }
  };
  if (pieceLookOf(design) === "sketch")
    return withPromotedCrown(buildSketch(group));
  const art = paperArtOf(design);
  if (!art) return withPromotedCrown(buildWireFigure(design, side, options));
  // A late picture still belongs to this group only if it wasn't disposed.
  const fillWhenReady = (
    load: Promise<PaperAsset>,
    paperHeight: number,
    fallback?: THREE.Group
  ) => {
    load
      .then((asset) => {
        if (group.userData.disposed) return;
        if (fallback) {
          group.remove(fallback);
          disposeFigure(fallback);
        }
        fillPaper(group, asset, design, side, paperHeight);
        const pid = group.userData.pid;
        if (pid !== undefined)
          group.traverse((o) => {
            o.userData.pid = pid;
          });
        options.onUpdate?.(group);
      })
      .catch((error: unknown) => {
        console.warn(
          fallback
            ? "[paper] art failed to load, keeping the drawing"
            : "[paper] shogi sticker failed to load",
          error
        );
      });
  };
  // The default Shogi stickers replace forest. Their crown is baked in.
  if (
    options.variant === "shogi" &&
    art.kind === "builtin" &&
    art.id === "forest" &&
    rawType &&
    shogiBaseOf(rawType)
  ) {
    const shogiHeight = shogiPromoted ? height * 1.12 : height;
    const ready = peekShogiStickerCutout(rawType, side);
    if (ready) fillPaper(group, shogiAsset(ready), design, side, shogiHeight);
    else
      fillWhenReady(
        loadShogiStickerCutout(rawType, side).then(shogiAsset),
        shogiHeight
      );
    return group;
  }
  // while the picture loads: the drawing in its own style
  const buildFallback = () =>
    !hasDrawing(design) || drawingDisplayOf(design) === "wire"
      ? buildWireFigure(design, side, options)
      : buildSketch(new THREE.Group());
  const builtin = art.kind === "builtin";
  if (builtin && !options.type) return withPromotedCrown(buildFallback());
  // Built-in characters stand a little taller than a full-canvas drawing.
  const paperHeight = builtin ? height * BUILTIN_SCALE : height;
  const ready = builtin
    ? builtinPaperArt(art, options.type!, side)
    : peekPaperArt(aiArtUrlOf(art, side));
  if (ready) {
    fillPaper(group, ready, design, side, paperHeight);
    return withPromotedCrown(group);
  }
  const fallback = buildFallback();
  group.add(fallback);
  if (shogiPromoted) group.add(buildPromotedCrownBadge(height));
  const load = builtin
    ? loadBuiltinPaperArt(art, options.type!, side)
    : loadPaperArt(aiArtUrlOf(art, side));
  fillWhenReady(load, paperHeight, fallback);
  return group;
}
