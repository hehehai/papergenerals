/**
 * The 3D notebook-paper board. Pure rendering: the React layer owns the game
 * state and tells the scene what to show (position, selection, moves).
 */
import {
  type Board,
  type CaptureAnim,
  type ChessPieceType,
  cloneBoard,
  DEFAULT_PIECE_ANIM,
  designOf,
  type IdleAnim,
  type Piece,
  type PieceSetDesigns,
  type PieceType,
  setPieceTypeOf,
  type Side,
  type Square,
  type Variant,
  pieceLabel,
} from "@papergenerals/game";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import * as Art from "./art";
import { type BoardGeometry, boardGeometry } from "./board-geometry";
import { CANVAS_FONTS, type CanvasLocale } from "./canvas-fonts";
import { CAPTURE_HOLD_MS, playCaptureFx } from "./capture-fx";
import { buildPieceFigure } from "./decor3d";
import { ensureSetsLoaded, missingSetIds, setIdsOf } from "./sets";
import { idlePose } from "./piece-anim";
import { SceneLoop } from "./scene-loop";
import { TweenQueue } from "./tween-queue";
import { disposeScene } from "./dispose-scene";
import { disposeFigure, inkOutlineMaterial } from "./figure3d";
import {
  computeHome,
  type Home,
  loadNudge,
  NUDGE_X,
  NUDGE_Z,
  sameInsets,
  type SafeInsets,
  saveNudge,
  viewport,
  ZERO_INSETS,
} from "./view-framing";

export type Designs = Record<Side, PieceSetDesigns | null>;
export type { SafeInsets } from "./view-framing";

export interface BoardSceneOptions {
  /** 棋种: the board drawn and the pieces' labels (default xiangqi). */
  variant?: Variant;
  orientation?: Side;
  onSquareClick?: (square: Square) => void;
  /** Pause rendering when false (e.g. tab hidden). */
  interactive?: boolean;
  /**
   * Game screens: the player may nudge (pan) the board a little — right drag,
   * Shift + drag, two fingers, arrow keys — and the nudge is remembered.
   */
  nudge?: boolean;
  /** Screen areas covered by HUD panels (px); the board is framed in the rest. */
  insets?: SafeInsets;
  /** Page language of the words drawn on the paper (default zh). */
  locale?: CanvasLocale;
  /** Words written on the paper around the board, in that language. */
  labels?: PaperLabels;
  /** Accessible name of the board (game screens). */
  ariaLabel?: string;
}

/** Handwriting on the notebook page next to the board. */
export interface PaperLabels {
  /** 纸上谈兵 / Paper Generals */
  title: string;
  /** 马走日，象走田 (chess: 马走日，象走斜) */
  motto: string;
  /** 红方先行 → (chess: 白方先行 →) */
  redFirst: string;
}

/** Pencil colours of lesson marks. */
export type BoardMarkColor = "red" | "blue" | "green" | "orange" | "pencil";

/**
 * Teaching marks drawn on the paper (新手教程): squares are board squares
 * (`board[y][x]`). `glow` points pulse gently (targets to move to).
 */
export type BoardMark =
  | { kind: "glow"; at: readonly Square[] }
  | { kind: "ring"; at: readonly Square[]; color?: BoardMarkColor }
  | { kind: "cross"; at: readonly Square[] }
  | { kind: "dots"; at: readonly Square[]; color?: BoardMarkColor }
  | {
      kind: "arrow";
      from: Square;
      to: Square;
      color?: BoardMarkColor;
      /** Bend the arrow (horse jumps): the corner square it passes. */
      via?: Square;
    }
  /** A shaded area from one corner square to the other (palace, river…). */
  | { kind: "zone"; from: Square; to: Square; color?: BoardMarkColor };

const MARK_COLORS: Record<BoardMarkColor, string> = {
  red: "#e03131",
  blue: "#3b5bdb",
  green: "#2f9e44",
  orange: "#f08c00",
  pencil: "#5c5470",
};

const NO_LABELS: PaperLabels = { title: "", motto: "", redFirst: "" };
/**
 * On-demand rendering. A board where nothing moves still "boils" (the pencil
 * lines jitter 8 times a second) and its pieces idle (sway, breathe, bounce):
 * it is redrawn at the boil rate or at the rate its idle animation needs to
 * look smooth (sway / breathe move well under a pixel per frame at these
 * rates), instead of at the display rate. Moves, captures, the camera
 * moving, a piece lifting or a finger on the board run at the display rate.
 */
const BOIL_MS = 125;
const IDLE_FPS: Record<IdleAnim, number> = {
  still: 0,
  sway: 15,
  breathe: 20,
  bounce: 30,
};
/** A selected piece hopping, lesson targets pulsing. */
const LIVELY_FPS = 30;
const MAX_RENDER_PIXEL_RATIO = 1.5;
const MAX_GAME_RENDER_PIXEL_RATIO = 1.25;
const SHADOW_MAP_SIZE = 1024;

interface PieceView {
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

/** Vertical field of view (degrees) of the area the board is framed in. */
const FOV = 34;
const PAPER_W = 26;
const PAPER_H = 19;
const PAPER_PX = 96;
const OV_PX = 96;

const ease = (t: number) => t * t * (3 - 2 * t);

const sameSq = (a: Square, b: Square) => a[0] === b[0] && a[1] === b[1];

/** Where every piece of a board stands, by id. */
function squaresOf(board: Board) {
  const out = new Map<number, { piece: Piece; square: Square }>();
  board.forEach((row, y) =>
    row.forEach((p, x) => {
      if (p) out.set(p.id, { piece: p, square: [x, y] });
    })
  );
  return out;
}

/**
 * Clear a 2D canvas with a real draw op. A lone clearRect() can be dropped by
 * Chrome's deferred canvas when nothing else is drawn afterwards, leaving stale
 * pixels in later readbacks / texture uploads.
 */
function wipe(ctx: CanvasRenderingContext2D) {
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalCompositeOperation = "destination-out";
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.restore();
}

const BOIL_NOISE = `uniform float boilSeed;
float bh(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233))+boilSeed)*43758.5453);}
float bn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(bh(i),bh(i+vec2(1,0)),f.x),mix(bh(i+vec2(0,1)),bh(i+vec2(1,1)),f.x),f.y);}
`;

export class BoardScene {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera: THREE.PerspectiveCamera;
  private controls: OrbitControls;
  private world = new THREE.Group();
  private paper!: THREE.Mesh;
  private boil = { value: 0 };
  private trailCanvas: HTMLCanvasElement;
  private trailCtx: CanvasRenderingContext2D;
  private hintCanvas: HTMLCanvasElement;
  private hintCtx: CanvasRenderingContext2D;
  /** Chess: the ring around a king in check. */
  private checkCanvas: HTMLCanvasElement;
  /** Lesson marks (rings, arrows, zones). */
  private markCanvas: HTMLCanvasElement;
  private markCtx: CanvasRenderingContext2D;
  /** Pulsing lesson targets: their own plane, its opacity breathes. */
  private pulseCanvas: HTMLCanvasElement;
  private pulseCtx: CanvasRenderingContext2D;
  private pulseTex: THREE.CanvasTexture;
  private pulseMesh: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>;
  private pulsing = false;
  private checkCtx: CanvasRenderingContext2D;
  private ovCanvas: HTMLCanvasElement;
  private ovCtx: CanvasRenderingContext2D;
  private ovTex: THREE.CanvasTexture;
  /** The plane the overlay canvas is shown on (sized to the variant's board). */
  private ovMesh: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>;
  /** The notebook page (redrawn in place when the variant changes). */
  private paperCanvas!: HTMLCanvasElement;
  private paperTex!: THREE.CanvasTexture;
  private pieces = new Map<number, PieceView>();
  private board: Board | null = null;
  private lost: Record<Side, number[]> = { r: [], b: [] };
  private designs: Designs = { r: null, b: null };
  private designKeys: Record<Side, string> = { r: "", b: "" };
  private pendingDesigns: Designs | null = null;
  /** Bumped on every snap (setPosition) so running capture effects stop. */
  private epoch = 0;
  private tweens = new TweenQueue();
  private flip = 0;
  private loop: SceneLoop;
  private lastBoil = 0;
  /** Something changed since the last frame drawn: draw the next one. */
  private dirty = true;
  private lastRender = 0;
  /**
   * Shaders: bumped when materials may be new (pieces, figures, a variant);
   * they compile in the background (KHR_parallel_shader_compile) before the
   * next frame instead of stalling the page inside it.
   */
  private shaderEpoch = 0;
  private compiledEpoch = -1;
  private compiling = false;
  /** KHR_parallel_shader_compile: without it compiling ahead gains nothing. */
  private parallelCompile: boolean;
  private rendered = false;
  private firstFrameDone!: () => void;
  /** Resolves when the board is first drawn (keep a loading note until then). */
  readonly firstFrame = new Promise<void>((resolve) => {
    this.firstFrameDone = resolve;
  });
  private timer = new THREE.Timer();
  private faceTextures = new Map<string, THREE.CanvasTexture>();
  private sideTextures = new Map<Side, THREE.CanvasTexture>();
  private baseGeo = new THREE.CylinderGeometry(0.43, 0.45, 0.16, 48);
  private outlineGeo = new THREE.CylinderGeometry(0.455, 0.475, 0.17, 48);
  private ray = new THREE.Raycaster();
  private downAt: [number, number] | null = null;
  private resizeObserver: ResizeObserver;
  private disposed = false;
  /** Figures lean back towards the camera (more when it looks down steeply). */
  private lean = -0.22;
  private insets: SafeInsets = ZERO_INSETS;
  private canNudge: boolean;
  /** Auto-framed camera (no user rotation / zoom / nudge). */
  private home: Home | null = null;
  /** User's pan relative to home.target (world x / z). */
  private nudge = new THREE.Vector2();
  private saveTimer = 0;
  private pointers = new Set<number>();
  private clickPointer: number | null = null;
  /** Legal targets of the selected piece (clicks prefer them, see pick). */
  private targets: Square[] = [];
  onSquareClick?: (square: Square) => void;
  /** Called while the player pans the board (e.g. to drop a hint). */
  onNudge?: () => void;

  private locale: CanvasLocale;
  private labels: PaperLabels;
  /** The variant's board: size, drawing, square positions, framing. */
  private geo: BoardGeometry;

  constructor(
    private container: HTMLElement,
    options: BoardSceneOptions = {}
  ) {
    this.onSquareClick = options.onSquareClick;
    this.canNudge = !!options.nudge;
    this.insets = options.insets ?? ZERO_INSETS;
    this.locale = options.locale ?? "zh";
    this.labels = options.labels ?? NO_LABELS;
    this.geo = boardGeometry(options.variant);
    if (this.canNudge) {
      const saved = loadNudge();
      this.nudge.set(saved.x, saved.z);
    }
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    // Paper strokes stay crisp at 1.5x; a higher backing resolution costs
    // substantial fill-rate on Retina displays for very little visible gain.
    this.renderer.setPixelRatio(
      Math.min(
        window.devicePixelRatio,
        this.canNudge ? MAX_GAME_RENDER_PIXEL_RATIO : MAX_RENDER_PIXEL_RATIO
      )
    );
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    // The light never moves: the shadow map is redrawn only when pieces
    // move (see frame), not when the camera turns.
    this.renderer.shadowMap.autoUpdate = false;
    this.parallelCompile = this.renderer.extensions.has(
      "KHR_parallel_shader_compile"
    );
    this.renderer.localClippingEnabled = true;
    this.renderer.domElement.style.display = "block";
    this.renderer.domElement.style.touchAction = "none";
    // Paper until the first frame is drawn (a fresh canvas shows black).
    this.renderer.setClearColor(Art.INK.paper);
    this.renderer.clear();
    container.appendChild(this.renderer.domElement);

    this.scene.background = new THREE.Color(Art.INK.paper);
    this.camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 100);
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    // Pan = the small "nudge": right drag, Shift/Ctrl + left drag, two-finger
    // drag, arrow keys (when the canvas has focus). Clamped in clampNudge().
    this.controls.enablePan = this.canNudge;
    this.controls.screenSpacePanning = false; // keep the target on the paper
    this.controls.enableDamping = true;
    this.controls.minPolarAngle = 0.15;
    this.controls.maxPolarAngle = 1.2;
    this.controls.minDistance = 8;
    this.controls.maxDistance = 48;
    this.controls.minAzimuthAngle = -0.9;
    this.controls.maxAzimuthAngle = 0.9;
    if (this.canNudge) {
      const el = this.renderer.domElement;
      el.tabIndex = 0;
      el.style.outline = "none";
      if (options.ariaLabel) el.setAttribute("aria-label", options.ariaLabel);
      // Arrow keys move the board itself (← = board goes left).
      this.controls.keys = {
        LEFT: "ArrowRight",
        UP: "ArrowDown",
        RIGHT: "ArrowLeft",
        BOTTOM: "ArrowUp",
      };
      this.controls.listenToKeyEvents(el);
    }

    this.scene.add(new THREE.HemisphereLight(0xfffaf0, 0xb8a98f, 1.6));
    const sun = new THREE.DirectionalLight(0xffffff, 1.8);
    sun.position.set(-5, 12, 6);
    sun.castShadow = true;
    sun.shadow.mapSize.set(SHADOW_MAP_SIZE, SHADOW_MAP_SIZE);
    Object.assign(sun.shadow.camera, {
      left: -9,
      right: 9,
      top: 9,
      bottom: -9,
      near: 1,
      far: 40,
    });
    sun.shadow.radius = 6;
    this.scene.add(sun);
    this.scene.add(this.world);

    this.buildPaper();
    const ov = this.geo.overlay;
    const mk = () => document.createElement("canvas");
    this.ovCanvas = mk();
    this.trailCanvas = mk();
    this.hintCanvas = mk();
    this.checkCanvas = mk();
    this.checkCtx = this.checkCanvas.getContext("2d")!;
    this.markCanvas = mk();
    this.markCtx = this.markCanvas.getContext("2d")!;
    this.pulseCanvas = mk();
    this.pulseCtx = this.pulseCanvas.getContext("2d")!;
    this.ovCtx = this.ovCanvas.getContext("2d")!;
    this.trailCtx = this.trailCanvas.getContext("2d")!;
    this.hintCtx = this.hintCanvas.getContext("2d")!;
    this.sizeOverlay();
    this.ovTex = this.overlayTexture();
    this.ovMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(ov.w, ov.h),
      this.boilMaterial(this.ovTex, { transparent: true, depthWrite: false })
    );
    this.ovMesh.rotation.x = -Math.PI / 2;
    this.ovMesh.position.y = 0.008;
    this.world.add(this.ovMesh);
    this.pulseTex = this.canvasTexture(this.pulseCanvas);
    this.pulseMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(ov.w, ov.h),
      new THREE.MeshBasicMaterial({
        map: this.pulseTex,
        transparent: true,
        depthWrite: false,
      })
    );
    this.pulseMesh.rotation.x = -Math.PI / 2;
    this.pulseMesh.position.y = 0.006;
    this.pulseMesh.visible = false;
    this.world.add(this.pulseMesh);

    this.flip = options.orientation === "b" ? Math.PI : 0;
    this.world.rotation.y = this.flip;
    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(container);
    this.resize();

    const el = this.renderer.domElement;
    el.addEventListener("pointerdown", this.onPointerDown);
    el.addEventListener("pointerup", this.onPointerUp);
    el.addEventListener("pointercancel", this.onPointerCancel);
    el.addEventListener("dblclick", this.onDoubleClick);
    el.addEventListener("contextmenu", this.onContextMenu);
    this.loop = new SceneLoop(container, this.frame);
    // Dragging / zooming / arrow keys: draw at once, even mid-sleep.
    this.controls.addEventListener("start", this.loop.wake);
    this.controls.addEventListener("change", this.loop.wake);
  }

  // ------------------------------------------------------------ public API

  /** The variant this scene draws. */
  get variant(): Variant {
    return this.geo.variant;
  }

  /**
   * Switch the board to another variant in place (the home page's demo
   * alternates games): the renderer, lights, shadows, camera controls,
   * figure assets and textures stay; the pieces go, the paper is redrawn
   * with `labels` (their glyphs should be loaded, see loadGameFonts) and the
   * camera re-frames. Follow with setPosition() for the new board.
   */
  setVariant(variant: Variant, labels: PaperLabels = this.labels) {
    if (variant === this.geo.variant && labels === this.labels) return;
    this.geo = boardGeometry(variant);
    this.labels = labels;
    this.shaderEpoch++;
    // Stop running moves / capture effects: their pieces are gone.
    this.epoch++;
    this.tweens.clear();
    for (const v of this.pieces.values()) this.removePiece(v);
    this.pieces.clear();
    this.board = null;
    this.lost = { r: [], b: [] };
    this.targets = [];
    this.drawPaper();
    this.paperTex.needsUpdate = true;
    // The overlay (trails, hints, check ring) is sized to the board.
    const ov = this.geo.overlay;
    this.sizeOverlay();
    this.ovTex.dispose();
    this.ovTex = this.overlayTexture();
    this.ovMesh.material.map = this.ovTex;
    this.ovMesh.geometry.dispose();
    this.ovMesh.geometry = new THREE.PlaneGeometry(ov.w, ov.h);
    this.pulseTex.dispose();
    this.pulseTex = this.canvasTexture(this.pulseCanvas);
    this.pulseMesh.material.map = this.pulseTex;
    this.pulseMesh.geometry.dispose();
    this.pulseMesh.geometry = new THREE.PlaneGeometry(ov.w, ov.h);
    this.pulseMesh.visible = false;
    this.pulsing = false;
    this.composeOverlay();
    this.reframe(true);
  }

  /** Live WebGL objects and pieces (tests: leaks across variant switches). */
  stats() {
    const { memory, programs } = this.renderer.info;
    return {
      geometries: memory.geometries,
      textures: memory.textures,
      programs: programs?.length ?? 0,
      pieces: this.pieces.size,
      objects: this.scene.children.length + this.world.children.length,
    };
  }

  /**
   * A still copy of what the board shows now (CSS px of the canvas, drawn
   * at the canvas resolution), e.g. to turn the page over it while the scene
   * changes underneath.
   */
  snapshot(): HTMLCanvasElement {
    const src = this.renderer.domElement;
    // Render now: the drawing buffer is only readable in the same task.
    this.renderer.render(this.scene, this.camera);
    const c = document.createElement("canvas");
    c.width = src.width;
    c.height = src.height;
    c.getContext("2d")!.drawImage(src, 0, 0);
    return c;
  }

  setOrientation(side: Side) {
    const flip = side === "b" ? Math.PI : 0;
    if (flip === this.flip && this.home) return;
    this.flip = flip;
    this.world.rotation.y = this.flip;
    // New side, fresh view (the player's nudge stays: it is screen-relative).
    this.reframe(true);
  }

  /** Screen areas covered by HUD panels; the board is framed in the rest. */
  setSafeInsets(insets: SafeInsets) {
    if (sameInsets(insets, this.insets)) return;
    this.insets = { ...insets };
    this.reframe(false);
  }

  /** Animated return to the auto-framed view; forgets the player's nudge. */
  resetView() {
    if (!this.home) return;
    this.nudge.set(0, 0);
    if (this.canNudge) {
      clearTimeout(this.saveTimer);
      this.saveTimer = 0;
      saveNudge({ x: 0, z: 0 });
    }
    this.flushDamping();
    const home = this.home;
    const fromTarget = this.controls.target.clone();
    const from = new THREE.Spherical().setFromVector3(
      this.camera.position.clone().sub(fromTarget)
    );
    const to = new THREE.Spherical(home.distance, home.polar, 0);
    const epoch = ++this.viewEpoch;
    this.resetting = true;
    void this.tween(450, (t) => {
      if (epoch !== this.viewEpoch || this.home !== home) return;
      const e = ease(t);
      this.controls.target.lerpVectors(fromTarget, home.target, e);
      this.placeCamera(
        THREE.MathUtils.lerp(from.radius, to.radius, e),
        THREE.MathUtils.lerp(from.phi, to.phi, e),
        THREE.MathUtils.lerp(from.theta, to.theta, e)
      );
    }).then(() => {
      // Resolves after the last frame of the tween has been clamped.
      if (epoch === this.viewEpoch) this.resetting = false;
    });
  }

  /** Where a board point appears on screen (client px), e.g. for tests. */
  squareToClient([x, y]: Square): [number, number] {
    const p = this.world
      .localToWorld(this.geo.toWorld(x, y))
      .project(this.camera);
    const rect = this.renderer.domElement.getBoundingClientRect();
    return [
      rect.left + ((p.x + 1) / 2) * rect.width,
      rect.top + ((1 - p.y) / 2) * rect.height,
    ];
  }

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
      for (const v of this.pieces.values())
        if (v.side === side) this.refreshFigure(v);
    }
  }

  /** Snap to a position. `lost` lists captured piece ids per owner side, in capture order. */
  setPosition(board: Board, lost: Record<Side, number[]>) {
    // A board of another variant (the page switched games and this scene
    // is about to be replaced): ignore it.
    if (board.length !== this.geo.ranks || board[0]?.length !== this.geo.files)
      return;
    this.board = cloneBoard(board);
    this.lost = { r: [...lost.r], b: [...lost.b] };
    this.epoch++;
    this.invalidate();
    const seen = new Set<number>();
    const { files, ranks } = this.geo;
    for (let y = 0; y < ranks; y++)
      for (let x = 0; x < files; x++) {
        const p = board[y]![x];
        if (!p) continue;
        seen.add(p.id);
        const v = this.ensurePiece(p.id, p.side, p.type);
        v.root.position.copy(this.geo.toWorld(x, y));
        v.root.rotation.set(0, 0, 0);
        v.lift.scale.set(1, 1, 1);
        v.lift.rotation.set(0, 0, 0);
        v.lift.visible = true;
        v.sleeping = false;
        v.liftTarget = 0;
      }
    for (const side of ["r", "b"] as const)
      this.lost[side].forEach((id, i) => {
        const v = this.pieces.get(id);
        if (!v) return;
        seen.add(id);
        v.root.position.copy(this.trayPos(side, i));
        v.root.rotation.set(0, 0, 0);
        v.lift.scale.set(1, 1, 1);
        v.lift.rotation.set(0, 0, 0);
        v.lift.visible = true;
        v.sleeping = true;
      });
    for (const [id, v] of this.pieces)
      if (!seen.has(id)) {
        this.removePiece(v);
        this.pieces.delete(id);
      }
  }

  /** Clear move trails (e.g. on a new game). */
  clearTrails() {
    wipe(this.trailCtx);
    this.composeOverlay();
  }

  setSelection(
    square: Square | null,
    targets: Square[] = [],
    side: Side = "r"
  ) {
    for (const v of this.pieces.values()) v.liftTarget = 0;
    this.targets = square ? targets : [];
    wipe(this.hintCtx);
    if (square && this.board) {
      const p = this.board[square[1]]![square[0]];
      if (p) this.pieces.get(p.id)!.liftTarget = 0.35;
      Art.setSeed(square[0] * 10 + square[1] + 7);
      for (const [x, y] of targets) {
        const [cx, cy] = this.ovPoint(x, y);
        if (this.board[y]![x])
          Art.pencilCircle(this.hintCtx, cx, cy, 52, {
            color: "#e03131",
            width: 5,
            alpha: 0.9,
          });
        else
          Art.pencilCircle(this.hintCtx, cx, cy, 16, {
            color: Art.sideColor(side),
            width: 4,
            alpha: 0.7,
          });
      }
    }
    this.composeOverlay();
  }

  /** Mark the last move without animation (after a resync). */
  markLastMove(from: Square, to: Square, side: Side) {
    this.drawTrail(from, to, side, 1);
    this.composeOverlay();
  }

  /**
   * Chess: ring the king in check (red pencil), or clear it with null.
   * Xiangqi pages show only the 「将军!」 note.
   */
  setCheck(square: Square | null) {
    wipe(this.checkCtx);
    if (square) {
      const [cx, cy] = this.ovPoint(square[0], square[1]);
      Art.setSeed(square[0] * 13 + square[1] * 7 + 3);
      Art.pencilCircle(this.checkCtx, cx, cy, 50, {
        color: "#e03131",
        width: 6,
        alpha: 0.85,
      });
      Art.pencilCircle(this.checkCtx, cx, cy, 43, {
        color: "#e03131",
        width: 3,
        alpha: 0.5,
      });
    }
    this.composeOverlay();
  }

  /**
   * Lesson marks (新手教程): rings, crosses, arrows, shaded areas and
   * pulsing target points. Replaces the previous marks; [] clears them.
   */
  setMarks(marks: readonly BoardMark[]) {
    wipe(this.markCtx);
    wipe(this.pulseCtx);
    // Overlay px between two neighbouring squares.
    const [ax0, ay0] = this.ovPoint(0, 0);
    const [ax1, ay1] = this.ovPoint(1, 0);
    const cell = Math.hypot(ax1 - ax0, ay1 - ay0);
    let pulse = false;
    Art.setSeed(marks.length * 97 + 13);
    for (const m of marks) {
      const color = MARK_COLORS[("color" in m && m.color) || "orange"];
      switch (m.kind) {
        case "glow":
          for (const [x, y] of m.at) {
            const [cx, cy] = this.ovPoint(x, y);
            const g = this.pulseCtx.createRadialGradient(
              cx,
              cy,
              cell * 0.05,
              cx,
              cy,
              cell * 0.48
            );
            g.addColorStop(0, "rgba(255,212,59,0.95)");
            g.addColorStop(0.6, "rgba(255,192,40,0.55)");
            g.addColorStop(1, "rgba(255,192,40,0)");
            this.pulseCtx.fillStyle = g;
            this.pulseCtx.beginPath();
            this.pulseCtx.arc(cx, cy, cell * 0.48, 0, Math.PI * 2);
            this.pulseCtx.fill();
            Art.pencilCircle(this.pulseCtx, cx, cy, cell * 0.36, {
              color: "#f08c00",
              width: 5,
              alpha: 0.95,
            });
            pulse = true;
          }
          break;
        case "ring":
          for (const [x, y] of m.at) {
            const [cx, cy] = this.ovPoint(x, y);
            Art.pencilCircle(this.markCtx, cx, cy, cell * 0.52, {
              color,
              width: 6,
              alpha: 0.9,
            });
          }
          break;
        case "cross":
          for (const [x, y] of m.at) {
            const [cx, cy] = this.ovPoint(x, y);
            const r = cell * 0.3;
            for (const [dx, dy] of [
              [1, 1],
              [1, -1],
            ] as const)
              Art.pencil(
                this.markCtx,
                [
                  [cx - r * dx, cy - r * dy],
                  [cx + r * dx, cy + r * dy],
                ],
                { color: MARK_COLORS.red, width: 8, alpha: 0.9 }
              );
          }
          break;
        case "dots":
          for (const [x, y] of m.at) {
            const [cx, cy] = this.ovPoint(x, y);
            this.markCtx.save();
            this.markCtx.fillStyle = MARK_COLORS[m.color ?? "green"];
            this.markCtx.globalAlpha = 0.75;
            this.markCtx.beginPath();
            this.markCtx.arc(cx, cy, cell * 0.13, 0, Math.PI * 2);
            this.markCtx.fill();
            this.markCtx.restore();
          }
          break;
        case "arrow":
          this.drawArrow(m.from, m.to, m.via, color, cell);
          break;
        case "zone": {
          const [ax, ay] = this.ovPoint(m.from[0], m.from[1]);
          const [bx, by] = this.ovPoint(m.to[0], m.to[1]);
          const pad = cell * 0.42;
          const x0 = Math.min(ax, bx) - pad;
          const x1 = Math.max(ax, bx) + pad;
          const y0 = Math.min(ay, by) - pad;
          const y1 = Math.max(ay, by) + pad;
          Art.hatch(
            this.markCtx,
            (c) => c.rect(x0, y0, x1 - x0, y1 - y0),
            [x0, y0, x1, y1],
            { color, spacing: 14, width: 3, alpha: 0.28 }
          );
          Art.pencil(
            this.markCtx,
            [
              [x0, y0],
              [x1, y0],
              [x1, y1],
              [x0, y1],
              [x0, y0],
            ],
            { color, width: 4, alpha: 0.75 }
          );
          break;
        }
      }
    }
    this.pulsing = pulse;
    this.pulseMesh.visible = pulse;
    this.pulseTex.needsUpdate = true;
    this.composeOverlay();
  }

  /** A pencil arrow between two squares (bent through `via`). */
  private drawArrow(
    from: Square,
    to: Square,
    via: Square | undefined,
    color: string,
    cell: number
  ) {
    const a = this.ovPoint(from[0], from[1]);
    const b = this.ovPoint(to[0], to[1]);
    const pts: [number, number][] = [a];
    if (via) pts.push(this.ovPoint(via[0], via[1]));
    pts.push(b);
    // Start and stop a little off the pieces' centres.
    const trim = (p: [number, number], q: [number, number], d: number) => {
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      return [
        p[0] + ((q[0] - p[0]) / l) * d,
        p[1] + ((q[1] - p[1]) / l) * d,
      ] as [number, number];
    };
    pts[0] = trim(pts[0]!, pts[1]!, cell * 0.3);
    const n = pts.length;
    pts[n - 1] = trim(pts[n - 1]!, pts[n - 2]!, cell * 0.22);
    Art.pencil(this.markCtx, pts, { color, width: 7, alpha: 0.85 });
    const [tx, ty] = pts[n - 1]!;
    const [sx, sy] = pts[n - 2]!;
    const ang = Math.atan2(ty - sy, tx - sx);
    const head = cell * 0.26;
    for (const side of [-1, 1])
      Art.pencil(
        this.markCtx,
        [
          [
            tx - Math.cos(ang + side * 0.5) * head,
            ty - Math.sin(ang + side * 0.5) * head,
          ],
          [tx, ty],
        ],
        { color, width: 7, alpha: 0.85 }
      );
  }

  /**
   * Animate a move on the scene's own board copy. `onLand` (optional) fires
   * when the hopping piece touches down (used for the landing sound).
   *
   * `after`: the board after the move (chess). The scene compares piece ids
   * before and after, so a castling rook hops too, a pawn taken en passant
   * leaves from its own square and a promoted pawn turns into its new
   * piece. Without it (xiangqi) the piece on `to` is the one captured.
   */
  async playMove(
    from: Square,
    to: Square,
    onLand?: () => void,
    after?: Board
  ): Promise<void> {
    if (!this.board) return;
    const piece = this.board[from[1]]![from[0]];
    if (!piece) return;
    let captured: { id: number; side: Side; at: Square } | null = null;
    /** Other pieces that move with this one (the castling rook). */
    const companions: { id: number; from: Square; to: Square }[] = [];
    let promoteTo: PieceType | null = null;
    if (after) {
      const before = squaresOf(this.board);
      const next = squaresOf(after);
      for (const [id, b] of before) {
        const a = next.get(id);
        if (!a) captured = { id, side: b.piece.side, at: b.square };
        else if (id !== piece.id && !sameSq(a.square, b.square))
          companions.push({ id, from: b.square, to: a.square });
        else if (id === piece.id && a.piece.type !== piece.type)
          promoteTo = a.piece.type;
      }
      this.board = cloneBoard(after);
    } else {
      const victim = this.board[to[1]]![to[0]];
      if (victim) captured = { id: victim.id, side: victim.side, at: to };
      this.board[to[1]]![to[0]] = piece;
      this.board[from[1]]![from[0]] = null;
    }
    if (captured) this.lost[captured.side].push(captured.id);
    const v = this.pieces.get(piece.id)!;
    v.liftTarget = 0;
    this.targets = [];
    wipe(this.hintCtx);

    const a = this.geo.toWorld(from[0], from[1]);
    const b = this.geo.toWorld(to[0], to[1]);
    const dist = a.distanceTo(b);
    // The capturing side's set decides how the captured piece leaves.
    const capture = captured ? this.captureAnim(piece.side) : null;
    const hold = capture ? CAPTURE_HOLD_MS[capture] : 0;
    const dur = Math.max(360 + dist * 55, hold ? hold + 60 : 0);
    this.fadeTrails();
    Art.setSeed(Math.floor(Math.random() * 1e6));
    const drawUpTo = this.drawTrail(from, to, piece.side, 0);
    const others = companions.map((m) => ({
      v: this.pieces.get(m.id),
      a: this.geo.toWorld(m.from[0], m.from[1]),
      b: this.geo.toWorld(m.to[0], m.to[1]),
      reveal: this.drawTrail(m.from, m.to, piece.side, 0),
    }));
    let flown = false;
    const fly = () => {
      flown = true;
      this.captureOut(
        captured!.id,
        captured!.side,
        piece.side,
        captured!.at,
        capture!
      );
    };
    if (captured && hold) fly();
    await this.tween(dur, (t) => {
      const e = ease(t);
      v.root.position.lerpVectors(a, b, e);
      v.root.position.y = Math.sin(Math.PI * e) * (0.5 + dist * 0.07);
      v.lift.scale.set(1, 1 + Math.sin(Math.PI * e) * 0.15, 1);
      drawUpTo(e);
      // The rook starts a beat later and lands with the king.
      const k = ease(Math.min(1, Math.max(0, (t - 0.25) / 0.75)));
      for (const o of others) {
        if (!o.v) continue;
        o.v.root.position.lerpVectors(o.a, o.b, k);
        o.v.root.position.y = Math.sin(Math.PI * k) * 0.45;
        o.reveal(k);
      }
      if (captured && !flown && t > 0.7) fly();
    });
    onLand?.();
    await this.tween(220, (t) => {
      const s = Math.sin(t * Math.PI) * (1 - t);
      v.lift.scale.set(1 + s * 0.25, 1 - s * 0.35, 1 + s * 0.25);
      for (const o of others)
        o.v?.lift.scale.set(1 + s * 0.2, 1 - s * 0.3, 1 + s * 0.2);
    });
    v.lift.scale.set(1, 1, 1);
    for (const o of others) o.v?.lift.scale.set(1, 1, 1);
    if (promoteTo) await this.promote(v, to, promoteTo);
  }

  /** Promotion: the pawn jumps, spins and comes down as its new piece, with sparkles. */
  private async promote(v: PieceView, at: Square, type: PieceType) {
    const epoch = this.epoch;
    const [cx, cy] = this.ovPoint(at[0], at[1]);
    Art.setSeed(at[0] * 31 + at[1] * 17 + 5);
    let swapped = false;
    let sparkled = false;
    await this.tween(900, (t) => {
      if (this.epoch !== epoch) return;
      const up = Math.sin(Math.PI * Math.min(1, t * 1.15));
      // High enough to show above the pieces in front of it.
      v.root.position.y = Math.max(0, up) * 1.5;
      v.lift.rotation.y = ease(t) * Math.PI * 2;
      const pop = 1 + Math.max(0, up) * 0.18;
      v.lift.scale.set(pop, pop, pop);
      if (!swapped && t >= 0.5) {
        swapped = true;
        this.setPieceType(v, type);
      }
      if (!sparkled && t >= 0.35) {
        sparkled = true;
        for (let i = 0; i < 9; i++) {
          const ang = (i / 9) * Math.PI * 2 + Math.random() * 0.4;
          const r = 58 + Math.random() * 34;
          Art.doodleStar(
            this.trailCtx,
            cx + Math.cos(ang) * r,
            cy + Math.sin(ang) * r,
            12 + Math.random() * 9,
            i % 2 ? "#e8a400" : Art.sideColor(v.side)
          );
        }
        this.composeOverlay();
      }
    });
    if (!swapped && this.pieces.get(v.id) === v) this.setPieceType(v, type);
    v.root.position.y = 0;
    v.lift.rotation.y = 0;
    v.lift.scale.set(1, 1, 1);
  }

  /** Little head-shake for "can't do that". */
  shake(square: Square) {
    const p = this.board?.[square[1]]?.[square[0]];
    const v = p && this.pieces.get(p.id);
    if (!v) return;
    void this.tween(380, (t) => {
      v.lift.rotation.z = Math.sin(t * Math.PI * 4) * 0.12 * (1 - t);
    }).then(() => {
      v.lift.rotation.z = 0;
    });
  }

  dispose() {
    this.disposed = true;
    this.loop.dispose();
    this.tweens.clear();
    if (this.saveTimer) {
      clearTimeout(this.saveTimer);
      saveNudge({ x: this.nudge.x, z: this.nudge.y });
    }
    this.resizeObserver.disconnect();
    this.controls.dispose();
    const el = this.renderer.domElement;
    el.removeEventListener("pointerdown", this.onPointerDown);
    el.removeEventListener("pointerup", this.onPointerUp);
    el.removeEventListener("pointercancel", this.onPointerCancel);
    el.removeEventListener("dblclick", this.onDoubleClick);
    el.removeEventListener("contextmenu", this.onContextMenu);
    for (const v of this.pieces.values()) this.removePiece(v);
    this.pieces.clear();
    this.baseGeo.dispose();
    this.outlineGeo.dispose();
    disposeScene(this.scene);
    for (const t of this.faceTextures.values()) t.dispose();
    for (const t of this.sideTextures.values()) t.dispose();
    this.ovTex.dispose();
    this.pulseTex.dispose();
    this.paperTex.dispose();
    this.renderer.dispose();
    el.remove();
  }

  // ------------------------------------------------------------ internals

  private boilMaterial(
    map: THREE.Texture,
    opts: THREE.MeshBasicMaterialParameters = {}
  ) {
    const m = new THREE.MeshBasicMaterial({ map, ...opts });
    m.onBeforeCompile = (shader) => {
      shader.uniforms.boilSeed = this.boil;
      shader.fragmentShader =
        BOIL_NOISE +
        shader.fragmentShader.replace(
          "#include <map_fragment>",
          `vec2 buv = vMapUv + (vec2(bn(vMapUv*70.0), bn(vMapUv*70.0+17.0)) - 0.5) * 0.0011;
           vec4 sampledDiffuseColor = texture2D(map, buv); diffuseColor *= sampledDiffuseColor;`
        );
    };
    return m;
  }

  private buildPaper() {
    const c = document.createElement("canvas");
    c.width = PAPER_W * PAPER_PX;
    c.height = PAPER_H * PAPER_PX;
    this.paperCanvas = c;
    this.drawPaper();
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = this.renderer.capabilities.getMaxAnisotropy();
    this.paperTex = tex;
    this.paper = new THREE.Mesh(
      new THREE.PlaneGeometry(PAPER_W, PAPER_H),
      this.boilMaterial(tex)
    );
    this.paper.rotation.x = -Math.PI / 2;
    this.world.add(this.paper);
    const shadow = new THREE.Mesh(
      new THREE.PlaneGeometry(PAPER_W, PAPER_H),
      new THREE.ShadowMaterial({ opacity: 0.16 })
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.004;
    shadow.receiveShadow = true;
    this.world.add(shadow);
  }

  /** Draw the notebook page: grain, lines, doodles, the board and the words. */
  private drawPaper() {
    const c = this.paperCanvas;
    const ctx = c.getContext("2d")!;
    wipe(ctx);
    Art.setSeed(11);
    Art.paperGrain(ctx, c.width, c.height);
    const s = PAPER_PX / 128;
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
    const W = (x: number) => c.width / 2 + x * PAPER_PX;
    const H = (z: number) => c.height / 2 + z * PAPER_PX;
    ctx.fillStyle = "rgba(255,253,246,0.75)";
    const [bx, bz, bw, bd] = this.geo.backing;
    ctx.fillRect(W(bx), H(bz), PAPER_PX * bw, PAPER_PX * bd);
    this.geo.draw(ctx, W(0), H(0), PAPER_PX, this.locale);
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
    const fonts = CANVAS_FONTS[this.locale];
    const en = this.locale === "en";
    Art.scrawl(ctx, this.labels.title, W(-8.5), H(-0.6), {
      size: (en ? 64 : 72) * s,
      font: fonts.brush,
      color: "#2b2420",
      rot: -0.08,
    });
    Art.scrawl(ctx, this.labels.motto, W(-8.4), H(0.4), {
      size: (en ? 50 : 44) * s,
      font: fonts.hand,
      color: "#9a8a7a",
      rot: -0.05,
    });
    Art.scrawl(ctx, this.labels.redFirst, W(-7.6), H(7.4), {
      size: (en ? 62 : 56) * s,
      font: fonts.hand,
      color: Art.INK.r,
      rot: 0.05,
    });
  }

  /** Size the overlay canvases to the board (this clears them). */
  private sizeOverlay() {
    const { w, h } = this.geo.overlay;
    for (const c of [
      this.ovCanvas,
      this.trailCanvas,
      this.hintCanvas,
      this.checkCanvas,
      this.markCanvas,
      this.pulseCanvas,
    ]) {
      c.width = w * OV_PX;
      c.height = h * OV_PX;
    }
  }

  private overlayTexture() {
    return this.canvasTexture(this.ovCanvas);
  }

  private canvasTexture(canvas: HTMLCanvasElement) {
    const t = new THREE.CanvasTexture(canvas);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  /** Take a piece off the scene and free what is its own. */
  private removePiece(v: PieceView) {
    this.world.remove(v.root);
    if (v.figure) disposeFigure(v.figure);
    // Its materials (the textures and geometries are shared).
    for (const m of v.base.material as THREE.Material[]) m.dispose();
  }

  private faceTexture(side: Side, type: PieceType) {
    // Per variant: 帅 and the chess king are both "K" (a bounded cache).
    const key = side + type + this.geo.variant;
    let t = this.faceTextures.get(key);
    if (!t) {
      Art.setSeed(key.charCodeAt(0) * 31 + key.charCodeAt(1));
      t = new THREE.CanvasTexture(
        this.geo.variant === "chess"
          ? Art.chessPieceFace(type as ChessPieceType, side)
          : Art.pieceFace(pieceLabel(this.geo.variant, side, type), side)
      );
      t.colorSpace = THREE.SRGBColorSpace;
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

  private ensurePiece(id: number, side: Side, type: PieceType): PieceView {
    const existing = this.pieces.get(id);
    if (existing && existing.side !== side) {
      // Another position (lessons) gave the id to a piece of the other side.
      this.removePiece(existing);
      this.pieces.delete(id);
    } else if (existing) {
      // A promoted pawn keeps its id (resync after a promotion).
      if (existing.type !== type) this.setPieceType(existing, type);
      return existing;
    }
    this.shaderEpoch++;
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
    this.pieces.set(id, v);
    this.refreshFigure(v);
    return v;
  }

  /** A piece changes type (chess promotion): new face, new figure. */
  private setPieceType(v: PieceView, type: PieceType) {
    v.type = type;
    const mats = v.base.material as THREE.Material[];
    (mats[1] as THREE.MeshBasicMaterial).map = this.faceTexture(v.side, type);
    mats[1]!.needsUpdate = true;
    this.refreshFigure(v);
  }

  private refreshFigure(v: PieceView) {
    this.invalidate();
    this.shaderEpoch++;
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
    });
    v.figure.rotation.x = this.lean;
    v.figure.traverse((o) => {
      o.userData.pid = v.id;
    });
    v.holder.add(v.figure);
  }

  private trayPos(side: Side, i: number) {
    return this.geo.trayPos(side, i);
  }

  private captureAnim(side: Side): CaptureAnim {
    return this.designs[side]?.anim.capture ?? DEFAULT_PIECE_ANIM.capture;
  }

  private idleAnim(side: Side): IdleAnim {
    return this.designs[side]?.anim.idle ?? DEFAULT_PIECE_ANIM.idle;
  }

  /** Send a captured piece to its owner's tray with the capturer's effect. */
  private captureOut(
    id: number,
    owner: Side,
    inkSide: Side,
    at: Square,
    kind: CaptureAnim
  ) {
    const v = this.pieces.get(id);
    if (!v) return;
    const epoch = this.epoch;
    void playCaptureFx(kind, {
      host: { tween: (d, fn) => this.tween(d, fn), layer: this.world },
      piece: v,
      dest: this.trayPos(owner, this.lost[owner].length - 1),
      faceMap: this.faceTexture(v.side, v.type),
      alive: () => !this.disposed && this.epoch === epoch,
      land: () => {
        v.sleeping = true;
      },
      onScribble: () => this.scribbleOut(at, inkSide),
      onDust: () => this.eraserCrumbs(at),
    });
  }

  /** Overlay canvas px of a square (the overlay is centred on the board). */
  private ovPoint(x: number, y: number): [number, number] {
    const w = this.geo.toWorld(x, y);
    const ov = this.geo.overlay;
    return [(w.x + ov.w / 2) * OV_PX, (w.z + ov.h / 2) * OV_PX];
  }

  private composeOverlay() {
    this.invalidate();
    wipe(this.ovCtx);
    this.ovCtx.drawImage(this.markCanvas, 0, 0);
    this.ovCtx.drawImage(this.trailCanvas, 0, 0);
    this.ovCtx.drawImage(this.checkCanvas, 0, 0);
    this.ovCtx.drawImage(this.hintCanvas, 0, 0);
    this.ovTex.needsUpdate = true;
  }

  private fadeTrails() {
    const ctx = this.trailCtx;
    ctx.save();
    ctx.globalCompositeOperation = "destination-out";
    ctx.fillStyle = "rgba(0,0,0,0.55)";
    ctx.fillRect(0, 0, this.trailCanvas.width, this.trailCanvas.height);
    ctx.restore();
  }

  /** Draws the dotted ink trail; returns a function that reveals it up to t∈[0,1]. */
  private drawTrail(from: Square, to: Square, side: Side, initial: number) {
    const color = Art.sideColor(side);
    const [ax, ay] = this.ovPoint(from[0], from[1]);
    const [bx, by] = this.ovPoint(to[0], to[1]);
    const dist = Math.hypot(to[0] - from[0], to[1] - from[1]);
    const nx = -(by - ay);
    const ny = bx - ax;
    const nl = Math.hypot(nx, ny) || 1;
    const bend = (Math.random() > 0.5 ? 1 : -1) * Math.min(28, dist * 9);
    const qx = (ax + bx) / 2 + (nx / nl) * bend;
    const qy = (ay + by) / 2 + (ny / nl) * bend;
    const curve = (t: number) => [
      (1 - t) ** 2 * ax + 2 * (1 - t) * t * qx + t * t * bx,
      (1 - t) ** 2 * ay + 2 * (1 - t) * t * qy + t * t * by,
    ];
    Art.pencilCircle(this.trailCtx, ax, ay, 30, {
      color,
      width: 3,
      alpha: 0.7,
    });
    const dots = Math.max(3, Math.round(dist * 4.2));
    let drawn = 0;
    const reveal = (t: number) => {
      const want = Math.floor(t * dots);
      for (; drawn < want; drawn++) {
        const [px, py] = curve((drawn + 0.5) / dots);
        this.trailCtx.fillStyle = color;
        this.trailCtx.globalAlpha = 0.85;
        this.trailCtx.beginPath();
        this.trailCtx.arc(
          px! + (Math.random() - 0.5) * 3,
          py! + (Math.random() - 0.5) * 3,
          5 + Math.random() * 2.5,
          0,
          6.3
        );
        this.trailCtx.fill();
        this.trailCtx.globalAlpha = 1;
      }
      this.composeOverlay();
    };
    if (initial) reveal(initial);
    return reveal;
  }

  private scribbleOut([x, y]: Square, side: Side) {
    const [cx, cy] = this.ovPoint(x, y);
    const pts: [number, number][] = [];
    for (let i = 0; i < 14; i++)
      pts.push([
        cx - 34 + (i % 2) * 68 + (Math.random() - 0.5) * 10,
        cy - 30 + i * 4.6,
      ]);
    Art.pencil(this.trailCtx, pts, {
      color: Art.sideColor(side),
      width: 4,
      alpha: 0.55,
      amp: 2,
    });
    this.composeOverlay();
  }

  /** Pencil-dust crumbs left on the paper after the eraser. */
  private eraserCrumbs([x, y]: Square) {
    const [cx, cy] = this.ovPoint(x, y);
    const ctx = this.trailCtx;
    for (let i = 0; i < 9; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = 26 + Math.random() * 30;
      const px = cx + Math.cos(a) * r;
      const py = cy + Math.sin(a) * r * 0.8;
      Art.pencil(
        ctx,
        [
          [px - 5, py],
          [px, py - 3 + Math.random() * 6],
          [px + 5, py + Math.random() * 3],
        ],
        {
          color: i % 3 ? "#d98a9a" : "#6b625a",
          width: 3,
          alpha: 0.7,
          passes: 1,
          amp: 1,
        }
      );
    }
    this.composeOverlay();
  }

  private tween(dur: number, fn: (t: number) => void) {
    const done = this.tweens.add(dur, fn);
    this.invalidate();
    return done;
  }

  /** The scene changed: draw it on the next display frame. */
  private invalidate() {
    this.dirty = true;
    // (Constructor: the loop starts with a frame of its own.)
    this.loop?.wake();
  }

  private resize() {
    const w = this.container.clientWidth;
    const h = this.container.clientHeight;
    if (!w || !h) return;
    this.renderer.setSize(w, h, false);
    this.renderer.domElement.style.width = `${w}px`;
    this.renderer.domElement.style.height = `${h}px`;
    this.reframe(false);
  }

  // ------------------------------------------------------------ framing

  /** Bumped when a reframe/reset takes over the camera (stops a reset tween). */
  private viewEpoch = 0;
  /** A reset tween is moving the target: that is not the player panning. */
  private resetting = false;

  /**
   * Re-fit the board into the area not covered by the HUD. Keeps the player's
   * rotation / zoom / nudge unless `fresh` or the layout changed bucket
   * (portrait ↔ landscape picks another camera tilt).
   */
  private reframe(fresh: boolean) {
    this.invalidate();
    const w = this.container.clientWidth;
    const h = this.container.clientHeight;
    if (!w || !h) return;
    const vp = viewport(w, h, this.insets);
    // Same pixels-per-radian as a camera that only sees the free area, with
    // its optical centre moved to the middle of that area: perspective is
    // unchanged and raycasting (projectionMatrixInverse) stays exact.
    this.camera.aspect = w / h;
    this.camera.fov = THREE.MathUtils.radToDeg(
      2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(FOV / 2)) * (h / vp.h))
    );
    this.camera.setViewOffset(w, h, vp.shiftX, vp.shiftY, w, h);
    this.camera.updateProjectionMatrix();

    const prev = this.home;
    const home = computeHome(vp.w / vp.h, FOV, this.geo.frame, !this.canNudge);
    let zoom = 1;
    let dPolar = 0;
    let theta = 0;
    if (prev && !fresh && prev.bucket === home.bucket) {
      const s = new THREE.Spherical().setFromVector3(
        this.camera.position.clone().sub(this.controls.target)
      );
      zoom = s.radius / prev.distance;
      dPolar = s.phi - prev.polar;
      theta = s.theta;
    }
    this.viewEpoch++;
    this.resetting = false;
    this.flushDamping();
    this.home = home;
    this.controls.target.set(
      home.target.x + this.nudge.x,
      0,
      home.target.z + this.nudge.y
    );
    this.placeCamera(home.distance * zoom, home.polar + dPolar, theta);
    // Arrow keys move the board ~0.3 world units per press.
    const worldPerPx =
      (2 * home.distance * Math.tan(THREE.MathUtils.degToRad(FOV / 2))) / vp.h;
    this.controls.keyPanSpeed = 0.3 / worldPerPx;
  }

  private placeCamera(radius: number, phi: number, theta: number) {
    const c = this.controls;
    const s = new THREE.Spherical(
      THREE.MathUtils.clamp(radius, c.minDistance, c.maxDistance),
      THREE.MathUtils.clamp(phi, c.minPolarAngle, c.maxPolarAngle),
      THREE.MathUtils.clamp(theta, c.minAzimuthAngle, c.maxAzimuthAngle)
    );
    this.camera.position.setFromSpherical(s).add(c.target);
    this.camera.lookAt(c.target);
    c.update();
  }

  /** Drop leftover damped motion so it does not drift a freshly set view. */
  private flushDamping() {
    const c = this.controls;
    c.enableDamping = false;
    c.update();
    c.enableDamping = true;
  }

  /** Keep the nudge within range of the auto-framed centre; remember it. */
  private clampNudge() {
    const home = this.home;
    if (!home) return;
    const t = this.controls.target;
    const nx = THREE.MathUtils.clamp(t.x - home.target.x, -NUDGE_X, NUDGE_X);
    const nz = THREE.MathUtils.clamp(t.z - home.target.z, -NUDGE_Z, NUDGE_Z);
    const fix = new THREE.Vector3(
      home.target.x + nx - t.x,
      -t.y,
      home.target.z + nz - t.z
    );
    if (fix.lengthSq() > 1e-12) {
      t.add(fix);
      this.camera.position.add(fix);
    }
    if (
      Math.abs(nx - this.nudge.x) > 1e-4 ||
      Math.abs(nz - this.nudge.y) > 1e-4
    ) {
      // Only panning (or a reset tween) moves the target; rotate and zoom
      // orbit around it.
      if (this.resetting) this.nudge.set(nx, nz);
      else {
        this.setNudge(nx, nz);
        this.onNudge?.();
      }
    }
  }

  private setNudge(x: number, z: number) {
    this.nudge.set(x, z);
    if (!this.canNudge) return;
    // Throttled (damping keeps nudging for a moment after the drag ends).
    if (this.saveTimer) return;
    this.saveTimer = window.setTimeout(() => {
      this.saveTimer = 0;
      saveNudge({ x: this.nudge.x, z: this.nudge.y });
    }, 400);
  }

  // ------------------------------------------------------------ input

  private onPointerDown = (e: PointerEvent) => {
    this.pointers.add(e.pointerId);
    // A tap is one primary pointer without modifiers; a second finger, the
    // right button or Shift (pan) never selects a square.
    const tap =
      this.pointers.size === 1 &&
      e.button === 0 &&
      !e.shiftKey &&
      !e.ctrlKey &&
      !e.metaKey;
    this.clickPointer = tap ? e.pointerId : null;
    this.downAt = tap ? [e.clientX, e.clientY] : null;
  };

  private onPointerUp = (e: PointerEvent) => {
    this.pointers.delete(e.pointerId);
    const down = this.downAt;
    if (this.clickPointer !== e.pointerId) return;
    this.clickPointer = null;
    this.downAt = null;
    if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6)
      return;
    const sq = this.pick(e.clientX, e.clientY);
    if (sq) this.onSquareClick?.(sq);
  };

  private onPointerCancel = (e: PointerEvent) => {
    this.pointers.delete(e.pointerId);
    if (this.clickPointer === e.pointerId) {
      this.clickPointer = null;
      this.downAt = null;
    }
  };

  private onContextMenu = (e: Event) => e.preventDefault();

  /** Double-click on the paper around the board: back to the framed view. */
  private onDoubleClick = (e: MouseEvent) => {
    if (e.button !== 0 || !this.canNudge) return;
    if (this.onBoard(e.clientX, e.clientY)) return;
    this.resetView();
  };

  private ndc(clientX: number, clientY: number) {
    const rect = this.renderer.domElement.getBoundingClientRect();
    return new THREE.Vector2(
      ((clientX - rect.left) / rect.width) * 2 - 1,
      -((clientY - rect.top) / rect.height) * 2 + 1
    );
  }

  /** Is this screen point on the board (grid + labels) or on a piece? */
  private onBoard(clientX: number, clientY: number) {
    this.ray.setFromCamera(this.ndc(clientX, clientY), this.camera);
    const targets: THREE.Object3D[] = [];
    for (const v of this.pieces.values()) {
      targets.push(v.base);
      if (v.figure) targets.push(v.figure);
    }
    if (this.ray.intersectObjects(targets, true).length) return true;
    const hp = this.ray.intersectObject(this.paper)[0];
    if (!hp) return false;
    const lp = this.world.worldToLocal(hp.point.clone());
    const { halfW, halfD } = this.geo.bounds;
    return Math.abs(lp.x) <= halfW && Math.abs(lp.z) <= halfD;
  }

  private pick(clientX: number, clientY: number): Square | null {
    this.ray.setFromCamera(this.ndc(clientX, clientY), this.camera);
    const targets: THREE.Object3D[] = [];
    for (const v of this.pieces.values()) {
      if (v.sleeping) continue;
      targets.push(v.base);
      if (v.figure) targets.push(v.figure);
    }
    const hits = this.ray
      .intersectObjects(targets, true)
      .filter((h) => h.object.userData.pid !== undefined);
    const squareOfId = (id: number): Square | null => {
      if (!this.board) return null;
      const { files, ranks } = this.geo;
      for (let y = 0; y < ranks; y++)
        for (let x = 0; x < files; x++)
          if (this.board[y]![x]?.id === id) return [x, y];
      return null;
    };
    const hp = this.ray.intersectObject(this.paper)[0];
    const lp = hp ? this.world.worldToLocal(hp.point.clone()) : null;
    const paperSquare = lp ? this.geo.squareAt(lp.x, lp.z) : null;
    // A piece is selected: a standing figure in front may hide the square
    // the player means (a capture on the far rank). Anything under the
    // pointer that is a legal target wins.
    if (this.targets.length) {
      const isTarget = (q: Square | null) =>
        !!q && this.targets.some((t) => sameSq(t, q));
      for (const h of hits) {
        const q = squareOfId(h.object.userData.pid as number);
        if (isTarget(q)) return q;
      }
      if (isTarget(paperSquare)) return paperSquare;
    }
    // A tall figure in front may cover the disc of the piece behind it:
    // when the pointer is on that disc and on its square, the disc wins.
    if (paperSquare && hits.length > 1) {
      const disc = hits.find(
        (h) =>
          h.object === this.pieces.get(h.object.userData.pid as number)?.base
      );
      const q = disc && squareOfId(disc.object.userData.pid as number);
      if (q && sameSq(q, paperSquare)) return q;
    }
    const hit = hits[0];
    if (hit) {
      const q = squareOfId(hit.object.userData.pid as number);
      if (q) return q;
    }
    return paperSquare;
  }

  /** Redraw rate of the idle animations on the board (0: boil only). */
  private idleFps() {
    let fps = 0;
    for (const side of ["r", "b"] as const)
      fps = Math.max(fps, IDLE_FPS[this.idleAnim(side)]);
    return this.pieces.size ? fps : 0;
  }

  /** One display frame: returns how long the scene may sleep (ms). */
  private frame = (now: number): number => {
    if (this.disposed) return 0;
    this.timer.update(now);
    const tweening = this.tweens.size > 0;
    this.tweens.advance(now);
    const controlsChanged = this.controls.update();
    this.clampNudge();
    let lifting = false;
    let lively = this.pulsing;
    for (const v of this.pieces.values()) {
      if (Math.abs(v.liftTarget - v.lift.position.y) > 1e-3) lifting = true;
      if (v.liftTarget) lively = true;
    }
    const active =
      tweening ||
      this.tweens.size > 0 ||
      controlsChanged ||
      lifting ||
      this.pointers.size > 0;
    const fps = Math.max(lively ? LIVELY_FPS : 0, this.idleFps());
    const nextIdle = () =>
      Math.min(
        this.lastBoil + BOIL_MS,
        fps ? this.lastRender + 1000 / fps : Infinity
      ) - now;
    const boilTick = now - this.lastBoil >= BOIL_MS;
    const animDue = fps > 0 && now - this.lastRender >= 1000 / fps - 4;
    if (!active && !this.dirty && !boilTick && !animDue)
      return Math.max(0, nextIdle());

    const t = this.timer.getElapsed();
    if (this.pulsing)
      this.pulseMesh.material.opacity = 0.5 + 0.5 * Math.sin(t * 4.2) ** 2;
    if (boilTick) {
      this.lastBoil = now;
      this.boil.value = Math.floor(Math.random() * 100);
    }
    const az = this.controls.getAzimuthalAngle();
    this.lean = -THREE.MathUtils.clamp(
      0.48 * (Math.PI / 2 - this.controls.getPolarAngle()),
      0.22,
      0.62
    );
    for (const v of this.pieces.values()) {
      v.lift.position.y += (v.liftTarget - v.lift.position.y) * 0.2;
      v.base.rotation.y = Math.PI / 2 + this.flip + v.tilt;
      if (v.sleeping) {
        v.holder.rotation.y = az - this.flip;
        v.holder.rotation.z = (Math.PI / 2) * 0.92;
        v.holder.position.set(0.2, 0.1, 0);
        v.holder.scale.set(1, 1, 1);
      } else {
        const idle = idlePose(this.idleAnim(v.side), t, v.phase);
        const hop = v.liftTarget
          ? Math.max(0, Math.sin(t * 3.2 + v.phase)) * 0.08
          : 0;
        v.holder.rotation.y = az - this.flip + idle.yaw;
        v.holder.rotation.z = idle.roll;
        v.holder.position.set(0, 0.16 + idle.hop + hop, 0);
        v.holder.scale.set(idle.sx, idle.sy, idle.sx);
      }
      if (v.figure) {
        v.figure.rotation.x = this.lean;
        if (boilTick)
          v.figure.scale.setScalar(1 + (Math.random() - 0.5) * 0.02);
      }
    }
    if (this.parallelCompile && this.compiledEpoch !== this.shaderEpoch) {
      // New materials: compile their shaders off the main thread first, and
      // keep the last frame on screen meanwhile (moves and effects are
      // time-based, they just skip ahead).
      if (!this.compiling) {
        this.compiling = true;
        const epoch = this.shaderEpoch;
        const done = () => {
          this.compiling = false;
          this.compiledEpoch = epoch;
          this.invalidate();
        };
        this.renderer.compileAsync(this.scene, this.camera).then(done, done);
      }
      return 16;
    }
    // Shadows follow the pieces: every frame while they move, else with
    // the boil (idle poses drift by far less than a pixel in between).
    if (tweening || lifting || this.dirty || boilTick || lively)
      this.renderer.shadowMap.needsUpdate = true;
    this.dirty = false;
    this.lastRender = now;
    this.renderer.render(this.scene, this.camera);
    if (!this.rendered) {
      this.rendered = true;
      this.firstFrameDone();
    }
    return active ? 0 : Math.max(0, nextIdle());
  };
}
