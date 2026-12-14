/**
 * The pieces on the 3D board: a disc (base with its face texture, ink
 * outline) carrying the piece's figure (character, drawing, AI picture),
 * their idle animations, the sets they are drawn from and the textures they
 * share. Positions and moves are BoardScene's; this knows how a piece looks.
 */
import {
  type CaptureAnim,
  type ChessPieceType,
  DEFAULT_PIECE_ANIM,
  designOf,
  type IdleAnim,
  type PieceSetDesigns,
  type PieceType,
  pieceLabel,
  paperArtOf,
  setPieceTypeOf,
  type Side,
  type Square,
} from "@papergenerals/game";
import * as THREE from "three";
import * as Art from "../art";
import type { BoardGeometry } from "../board-geometry";
import { buildPieceFigure, PieceResources } from "../decor3d";
import { disposeFigure } from "../figure3d";
import { idlePose } from "../piece-anim";
import {
  loadShogiFace,
  onShogiFaceChange,
  type ShogiFaceStyle,
} from "../prefs";
import { ensureSetsLoaded, missingSetIds, setIdsOf } from "../sets";
import { SHOGI_KOMA_POLY, shogiPieceFaceCanvas } from "../shogi-faces";
import { idleFps } from "./frame-policy";

/** The piece sets of the two sides (null: classic pieces). */
export type Designs = Record<Side, PieceSetDesigns | null>;

export interface PieceView {
  id: number;
  side: Side;
  type: PieceType;
  root: THREE.Group;
  lift: THREE.Group;
  base: THREE.Mesh;
  holder: THREE.Group;
  figure: THREE.Group | null;
  tilt: number;
  phase: number;
  liftTarget: number;
  sleeping: boolean;
  /** Logical square (already the destination during a hop), null off the board. */
  square: Square | null;
}

/**
 * Build a 3D pentagonal Shogi koma geometry (pointing towards -z, y in [0..depth]).
 * Top/bottom UVs map directly to [0..1]×[0..1] so `shogiPieceFaceCanvas` fits flush.
 */
function createShogiKomaGeometry(scale: number, depth: number) {
  const shape = new THREE.Shape();
  // Map SHOGI_KOMA_POLY [0..1]×[0..1] (tip at y=0.05) into 2D XY (tip at +Y -> rotates to -Z)
  for (let i = 0; i < SHOGI_KOMA_POLY.length; i++) {
    const [px, py] = SHOGI_KOMA_POLY[i]!;
    const x = (px - 0.5) * scale;
    const y = (0.5 - py) * scale;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: false,
    curveSegments: 1,
  });
  // Rotate so the extruded depth stands upright along +Y, tip pointing towards -Z
  geo.rotateX(-Math.PI / 2);

  // Normalize top-face UVs to [0..1] matching shogiPieceFaceCanvas (u=x/scale+0.5, v=0.5-z/scale)
  const pos = geo.attributes.position!;
  const uv = geo.attributes.uv!;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    uv.setXY(i, x / scale + 0.5, 0.5 - z / scale);
  }
  uv.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

export class BoardPieces {
  private assets = new PieceResources();
  private views = new Map<number, PieceView>();
  private faceTextures = new Map<string, THREE.CanvasTexture>();
  private sideTextures = new Map<Side, THREE.CanvasTexture>();
  private baseGeo = new THREE.CylinderGeometry(0.43, 0.45, 0.16, 48);
  private outlineGeo = new THREE.CylinderGeometry(0.455, 0.475, 0.17, 48);
  private shogiBaseGeo?: THREE.ExtrudeGeometry;
  private shogiOutlineGeo?: THREE.ExtrudeGeometry;
  private shogiFaceStyle: ShogiFaceStyle = loadShogiFace();
  private stopShogiFaceWatch: () => void;
  private designs: Designs = { r: null, b: null };
  private designKeys: Record<Side, string> = { r: "", b: "" };
  private pendingDesigns: Designs | null = null;
  private disposed = false;
  /** Figures lean back towards the camera (more when it looks down steeply). */
  lean = -0.22;
  /** 画质: highest idle redraw rate (0: the pieces stand still). */
  idleCap = Infinity;
  private faceAnisotropy: number;

  constructor(
    private world: THREE.Group,
    private geo: () => BoardGeometry,
    private hooks: {
      /** A piece changed how it looks: redraw. */
      changed: () => void;
      /** New materials (shaders to compile before the next frame). */
      newMaterials: () => void;
    },
    maxAnisotropy = 4,
    private eye?: THREE.Vector3
  ) {
    this.faceAnisotropy = Math.min(4, maxAnisotropy);
    this.stopShogiFaceWatch = onShogiFaceChange((style) => {
      if (this.disposed || style === this.shogiFaceStyle) return;
      this.shogiFaceStyle = style;
      if (this.geo().variant !== "shogi") return;
      for (const v of this.views.values()) {
        const mats = v.base.material as THREE.Material[];
        (mats[0] as THREE.MeshBasicMaterial).map = this.faceTexture(
          v.side,
          v.type
        );
        mats[0]!.needsUpdate = true;
      }
      this.hooks.changed();
    });
  }

  get size() {
    return this.views.size;
  }

  get(id: number) {
    return this.views.get(id);
  }

  values() {
    return this.views.values();
  }

  entries() {
    return this.views.entries();
  }

  // ---------------------------------------------------------------- sets

  setDesigns(designs: Designs) {
    // Built-in character sets load as their own chunks: wait for the ones
    // these designs use (forest is always there), keeping the current
    // figures meanwhile, so pieces never flash a classic disc.
    const missing = missingSetIds(setIdsOf(designs.r, designs.b));
    this.pendingDesigns = designs;
    if (missing.length) {
      void ensureSetsLoaded(missing).then(() => {
        if (!this.disposed && this.pendingDesigns === designs)
          this.applyDesigns(designs);
      });
      return;
    }
    this.applyDesigns(designs);
  }

  private applyDesigns(designs: Designs) {
    this.pendingDesigns = null;
    this.designs = designs;
    for (const side of ["r", "b"] as const) {
      // Room state updates re-send identical sets; only rebuild on change.
      const key = JSON.stringify(designs[side]?.pieces ?? null);
      if (key === this.designKeys[side]) continue;
      this.designKeys[side] = key;
      for (const v of this.views.values())
        if (v.side === side) this.refreshFigure(v);
    }
  }

  /** How `side`'s captures look (its set's choice). */
  captureAnim(side: Side): CaptureAnim {
    return this.designs[side]?.anim.capture ?? DEFAULT_PIECE_ANIM.capture;
  }

  idleAnim(side: Side): IdleAnim {
    if (this.idleCap <= 0) return "still";
    const design = this.designs[side];
    // Classic pieces have no figure standee: never spin the idle loop.
    if (!design) return "still";
    return design.anim.idle ?? DEFAULT_PIECE_ANIM.idle;
  }

  /** Redraw rate of the idle animations on the board (0: boil only). */
  idleFps() {
    return Math.min(
      this.idleCap,
      idleFps([this.idleAnim("r"), this.idleAnim("b")], this.views.size)
    );
  }

  // ---------------------------------------------------------------- pieces

  /** The piece with this id, made if new (or if the id changed sides). */
  ensure(id: number, side: Side, type: PieceType): PieceView {
    const existing = this.views.get(id);
    if (existing && existing.side !== side) {
      // Another position (lessons) gave the id to a piece of the other side.
      this.delete(existing);
    } else if (existing) {
      // A promoted pawn keeps its id (resync after a promotion).
      if (existing.type !== type) this.setType(existing, type);
      return existing;
    }
    const isShogi = this.geo().variant === "shogi";
    const root = new THREE.Group();
    const lift = new THREE.Group();
    root.add(lift);
    // ExtrudeGeometry material groups: [0] = top/bottom caps, [1] = extruded sides
    // CylinderGeometry material groups: [0] = side, [1] = top cap, [2] = bottom cap
    const base = isShogi
      ? new THREE.Mesh(
          (this.shogiBaseGeo ??= createShogiKomaGeometry(0.92, 0.16)),
          [
            new THREE.MeshBasicMaterial({ map: this.faceTexture(side, type) }),
            new THREE.MeshLambertMaterial({ map: this.sideTexture(side) }),
          ]
        )
      : new THREE.Mesh(this.baseGeo, [
          new THREE.MeshLambertMaterial({ map: this.sideTexture(side) }),
          new THREE.MeshBasicMaterial({ map: this.faceTexture(side, type) }),
          new THREE.MeshLambertMaterial({ color: 0xe8dcc4 }),
        ]);
    base.position.y = isShogi ? 0.005 : 0.08;
    base.castShadow = true;
    base.userData.pid = id;
    const outline = new THREE.Mesh(
      isShogi
        ? (this.shogiOutlineGeo ??= createShogiKomaGeometry(0.97, 0.17))
        : this.outlineGeo,
      this.assets.outline
    );
    outline.position.y = isShogi ? 0 : 0.08;
    // Wedge and outline point towards the opponent for the life of this view.
    if (isShogi && side === "b") base.rotation.y = outline.rotation.y = Math.PI;
    lift.add(outline, base);
    const holder = new THREE.Group();
    holder.position.y = 0.16;
    lift.add(holder);
    this.world.add(root);
    const v: PieceView = {
      id,
      side,
      type,
      root,
      lift,
      base,
      holder,
      figure: null,
      tilt: (Math.random() - 0.5) * 0.3,
      phase: Math.random() * 6.28,
      liftTarget: 0,
      sleeping: false,
      square: null,
    };
    this.views.set(id, v);
    this.refreshFigure(v);
    return v;
  }

  /** Snap to the board or tray, cancelling any transient pose. */
  place(v: PieceView, position: THREE.Vector3, square: Square | null) {
    v.square = square;
    v.root.position.copy(position);
    v.root.rotation.set(0, 0, 0);
    v.lift.scale.setScalar(1);
    v.lift.rotation.set(0, 0, 0);
    v.lift.visible = true;
    v.sleeping = !square;
    v.liftTarget = 0;
  }

  /** Take a piece off the scene and free what is its own. */
  delete(v: PieceView) {
    this.world.remove(v.root);
    if (v.figure) disposeFigure(v.figure);
    // Its materials (the textures and geometries are shared).
    for (const m of v.base.material as THREE.Material[]) m.dispose();
    this.views.delete(v.id);
  }

  /** Take every piece off. */
  clear() {
    // (Deleting the entry being visited is fine for a Map.)
    for (const v of this.views.values()) this.delete(v);
  }

  /** A piece changes type (chess/shogi promotion): new face, new figure. */
  setType(v: PieceView, type: PieceType) {
    v.type = type;
    const mats = v.base.material as THREE.Material[];
    const capIdx = this.geo().variant === "shogi" ? 0 : 1;
    (mats[capIdx] as THREE.MeshBasicMaterial).map = this.faceTexture(
      v.side,
      type
    );
    mats[capIdx]!.needsUpdate = true;
    this.refreshFigure(v);
  }

  private refreshFigure(v: PieceView) {
    this.hooks.changed();
    this.hooks.newMaterials();
    if (v.figure) {
      v.holder.remove(v.figure);
      disposeFigure(v.figure);
      v.figure = null;
    }
    const variant = this.geo().variant;
    const design = designOf(this.designs[v.side], v.type);
    if (!design) return;
    v.figure = buildPieceFigure(this.assets, design, v.side, {
      type: setPieceTypeOf(v.type) ?? undefined,
      pieceType: v.type,
      eye: this.eye,
      variant,
      height: variant === "shogi" ? 0.98 : 1.2,
      thickness: 0.026,
      onUpdate: () => {
        this.hooks.changed();
        this.hooks.newMaterials();
      },
    });
    v.figure.rotation.x = this.lean;
    v.figure.traverse((o) => {
      o.userData.pid = v.id;
    });
    v.holder.add(v.figure);
  }

  /** The texture on top of a piece's disc / koma (汉字 / chess glyph / shogi SVG face). */
  faceTexture(side: Side, type: PieceType) {
    const geo = this.geo();
    // Per variant: 帅 and the chess king are both "K" (a bounded cache).
    const key =
      geo.variant === "shogi"
        ? `shogi:${this.shogiFaceStyle}:${side}:${type}`
        : side + type + geo.variant;
    let t = this.faceTextures.get(key);
    if (!t) {
      Art.setSeed(key.charCodeAt(0) * 31 + key.charCodeAt(1));
      t = new THREE.CanvasTexture(
        geo.variant === "shogi"
          ? shogiPieceFaceCanvas(type, side, this.shogiFaceStyle)
          : geo.variant === "chess"
            ? Art.chessPieceFace(type as ChessPieceType, side)
            : Art.pieceFace(pieceLabel(geo.variant, side, type), side)
      );
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = this.faceAnisotropy;
      this.faceTextures.set(key, t);
    }
    return t;
  }

  private sideTexture(side: Side) {
    let t = this.sideTextures.get(side);
    if (!t) {
      t = new THREE.CanvasTexture(Art.pieceSide(side));
      t.colorSpace = THREE.SRGBColorSpace;
      t.wrapS = THREE.RepeatWrapping;
      this.sideTextures.set(side, t);
    }
    return t;
  }

  // ---------------------------------------------------------------- frames

  /** Read the submitted main pass, not the scene graph (which can already
   * have newer art while shaders compile). Paper fronts are opaque cutouts;
   * an async fallback sketch lives one group deeper than the actual card. */
  submitted(
    perSide: number,
    renderer: THREE.WebGLRenderer,
    scene: THREE.Scene,
    page: THREE.Mesh
  ) {
    if (
      this.pendingDesigns ||
      this.size !== perSide * 2 ||
      renderer.getContext().isContextLost()
    )
      return false;
    const bases = new Set<number>();
    const fronts = new Set<number>();
    const stickers = new Set<THREE.Texture>();
    let paper = false;
    for (const { object, material } of renderer.renderLists.get(scene, 0)
      .opaque) {
      if (object === page) paper = true;
      const v = this.get(object.userData.pid);
      if (!v) continue;
      const map = (material as THREE.MeshBasicMaterial).map;
      const image = map?.image as HTMLCanvasElement | undefined;
      if (!map || !image?.width || !image.height) continue;
      if (
        object === v.base &&
        (material as THREE.MeshBasicMaterial).isMeshBasicMaterial
      )
        bases.add(v.id);
      const card = object.parent?.parent;
      if (
        object.customDepthMaterial &&
        card?.name === "paper" &&
        card.parent?.parent === v.figure
      ) {
        fronts.add(v.id);
        stickers.add(map);
      }
    }
    if (!paper || bases.size !== this.size) return false;
    let red = 0;
    let forest = 0;
    for (const v of this.values()) {
      if (!v.square) return false;
      if (v.side === "r") red++;
      const art = paperArtOf(designOf(this.designs[v.side], v.type));
      if (art && !fronts.has(v.id)) return false;
      if (art?.kind === "builtin" && art.id === "forest") forest++;
    }
    // The default Shogi opening needs all eight stickers in both colours.
    return red === perSide && (forest !== 40 || stickers.size === 16);
  }

  lifting() {
    for (const v of this.views.values())
      if (Math.abs(v.liftTarget - v.lift.position.y) > 1e-3) return true;
    return false;
  }

  /**
   * One frame of poses: lifting, idle animations (time `t` s), figures
   * turned to the camera (azimuth `az`, board turned by `flip`) and leaning
   * back. Selected pieces settle smoothly at `liftTarget` without hopping.
   */
  pose(t: number, az: number, flip: number) {
    const isShogi = this.geo().variant === "shogi";
    for (const v of this.views.values()) {
      const dy = v.liftTarget - v.lift.position.y;
      v.lift.position.y =
        Math.abs(dy) <= 1e-3 ? v.liftTarget : v.lift.position.y + dy * 0.2;
      if (!isShogi) {
        const yaw = Math.PI / 2 + flip + v.tilt;
        if (v.base.rotation.y !== yaw) v.base.rotation.y = yaw;
      }
      if (!v.figure) continue;
      if (v.sleeping) {
        v.holder.rotation.y = az - flip;
        v.holder.rotation.z = (Math.PI / 2) * 0.92;
        v.holder.position.set(0.2, 0.1, 0);
        v.holder.scale.set(1, 1, 1);
      } else {
        const idle = idlePose(this.idleAnim(v.side), t, v.phase);
        v.holder.rotation.y = az - flip + idle.yaw;
        v.holder.rotation.z = idle.roll;
        v.holder.position.set(0, 0.16 + idle.hop, 0);
        v.holder.scale.set(idle.sx, idle.sy, idle.sx);
      }
      v.figure.rotation.x = this.lean;
    }
  }

  /** What a click may hit: discs and figures (not the sleeping ones unless `all`). */
  hitTargets(all: boolean): THREE.Object3D[] {
    const targets: THREE.Object3D[] = [];
    for (const v of this.views.values()) {
      if (!all && v.sleeping) continue;
      targets.push(v.base);
      if (v.figure) targets.push(v.figure);
    }
    return targets;
  }

  dispose() {
    this.disposed = true;
    this.stopShogiFaceWatch();
    this.clear();
    this.assets.dispose();
    this.baseGeo.dispose();
    this.outlineGeo.dispose();
    this.shogiBaseGeo?.dispose();
    this.shogiOutlineGeo?.dispose();
    for (const t of this.faceTextures.values()) t.dispose();
    for (const t of this.sideTextures.values()) t.dispose();
    this.faceTextures.clear();
    this.sideTextures.clear();
  }
}
