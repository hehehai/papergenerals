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
  setPieceTypeOf,
  type Side,
} from "@papergenerals/game";
import * as THREE from "three";
import * as Art from "../art";
import type { BoardGeometry } from "../board-geometry";
import { buildPieceFigure } from "../decor3d";
import { disposeFigure, inkOutlineMaterial } from "../figure3d";
import { idlePose } from "../piece-anim";
import { ensureSetsLoaded, missingSetIds, setIdsOf } from "../sets";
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
}

export class BoardPieces {
  private views = new Map<number, PieceView>();
  private faceTextures = new Map<string, THREE.CanvasTexture>();
  private sideTextures = new Map<Side, THREE.CanvasTexture>();
  private baseGeo = new THREE.CylinderGeometry(0.43, 0.45, 0.16, 48);
  private outlineGeo = new THREE.CylinderGeometry(0.455, 0.475, 0.17, 48);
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
    maxAnisotropy = 4
  ) {
    this.faceAnisotropy = Math.min(4, maxAnisotropy);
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
    this.hooks.newMaterials();
    const root = new THREE.Group();
    const lift = new THREE.Group();
    root.add(lift);
    const base = new THREE.Mesh(this.baseGeo, [
      new THREE.MeshLambertMaterial({ map: this.sideTexture(side) }),
      new THREE.MeshBasicMaterial({ map: this.faceTexture(side, type) }),
      new THREE.MeshLambertMaterial({ color: 0xe8dcc4 }),
    ]);
    base.position.y = 0.08;
    base.castShadow = true;
    base.userData.pid = id;
    const outline = new THREE.Mesh(this.outlineGeo, inkOutlineMaterial);
    outline.position.y = 0.08;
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
    };
    this.views.set(id, v);
    this.refreshFigure(v);
    return v;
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

  /** A piece changes type (chess promotion): new face, new figure. */
  setType(v: PieceView, type: PieceType) {
    v.type = type;
    const mats = v.base.material as THREE.Material[];
    (mats[1] as THREE.MeshBasicMaterial).map = this.faceTexture(v.side, type);
    mats[1]!.needsUpdate = true;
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
    const design = designOf(this.designs[v.side], v.type);
    if (!design) return;
    v.figure = buildPieceFigure(design, v.side, {
      type: setPieceTypeOf(v.type) ?? undefined,
      height: 1.2,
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

  /** The texture on top of a piece's disc (汉字 / chess glyph). */
  faceTexture(side: Side, type: PieceType) {
    const geo = this.geo();
    // Per variant: 帅 and the chess king are both "K" (a bounded cache).
    const key = side + type + geo.variant;
    let t = this.faceTextures.get(key);
    if (!t) {
      Art.setSeed(key.charCodeAt(0) * 31 + key.charCodeAt(1));
      t = new THREE.CanvasTexture(
        geo.variant === "chess"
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

  /** Pieces lifting / landing (`lifting`), a piece selected (`lifted`). */
  motion() {
    let lifting = false;
    let lifted = false;
    for (const v of this.views.values()) {
      if (Math.abs(v.liftTarget - v.lift.position.y) > 1e-3) lifting = true;
      if (v.liftTarget) lifted = true;
    }
    return { lifting, lifted };
  }

  /**
   * One frame of poses: lifting, idle animations (time `t` s), figures
   * turned to the camera (azimuth `az`, board turned by `flip`) and leaning
   * back. Selected pieces settle smoothly at `liftTarget` without hopping.
   */
  pose(t: number, az: number, flip: number) {
    for (const v of this.views.values()) {
      const dy = v.liftTarget - v.lift.position.y;
      v.lift.position.y =
        Math.abs(dy) <= 1e-3 ? v.liftTarget : v.lift.position.y + dy * 0.2;
      v.base.rotation.y = Math.PI / 2 + flip + v.tilt;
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
      if (v.figure) {
        v.figure.rotation.x = this.lean;
      }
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
    this.clear();
    this.baseGeo.dispose();
    this.outlineGeo.dispose();
    for (const t of this.faceTextures.values()) t.dispose();
    for (const t of this.sideTextures.values()) t.dispose();
  }
}
