/**
 * The 3D notebook-paper board. Pure rendering: the React layer owns the game
 * state and tells the scene what to show (position, selection, moves).
 *
 * This class is the board's whole public interface (pages use it through
 * BoardView / useGameBoard and never touch three.js); its parts live in
 * game/board/: the page (paper.ts), what is drawn on it (overlay.ts,
 * marks.ts), the pieces (pieces.ts), the camera (camera.ts, framing.ts),
 * clicks (input.ts), what a move changes (move-diff.ts) and when to draw
 * (frame-policy.ts).
 *
 * Anything that changes what is on screen must call `invalidate()` (or go
 * through `tween()`, the overlay's `compose()` or a piece change): an idle
 * board sleeps until the next jitter of its lines (≤ 125 ms).
 */
import {
  type Board,
  type CaptureAnim,
  cloneBoard,
  type PieceType,
  type Side,
  type Square,
  type Variant,
} from "@papergenerals/game";
import * as THREE from "three";
import * as Art from "./art";
import { type BoardGeometry, boardGeometry } from "./board-geometry";
import { BoardCamera } from "./board/camera";
import { animDue, boilDue, idleSleep, LIVELY_FPS } from "./board/frame-policy";
import { BoardInput } from "./board/input";
import type { BoardMark } from "./board/marks";
import { moveChanges } from "./board/move-diff";
import { BoardOverlay } from "./board/overlay";
import {
  createPaper,
  drawPaper,
  NO_LABELS,
  type PaperLabels,
} from "./board/paper";
import type { Paper } from "./board/paper";
import { BoardPieces, type Designs, type PieceView } from "./board/pieces";
import type { CanvasLocale } from "./canvas-fonts";
import { CAPTURE_HOLD_MS, playCaptureFx } from "./capture-fx";
import { disposeScene } from "./dispose-scene";
import { SceneLoop } from "./scene-loop";
import { TweenQueue } from "./tween-queue";
import type { SafeInsets } from "./view-framing";

export type { BoardMark, BoardMarkColor } from "./board/marks";
export type { PaperLabels } from "./board/paper";
export type { Designs } from "./board/pieces";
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

const MAX_RENDER_PIXEL_RATIO = 1.5;
const MAX_GAME_RENDER_PIXEL_RATIO = 1.25;
const SHADOW_MAP_SIZE = 1024;

const ease = (t: number) => t * t * (3 - 2 * t);

export class BoardScene {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private world = new THREE.Group();
  private boil = { value: 0 };
  private paper: Paper;
  private overlay: BoardOverlay;
  private pieces: BoardPieces;
  private cam: BoardCamera;
  private input: BoardInput;
  private board: Board | null = null;
  private lost: Record<Side, number[]> = { r: [], b: [] };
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
  private resizeObserver: ResizeObserver;
  private disposed = false;
  /** Legal targets of the selected piece (clicks prefer them, see input.ts). */
  private targets: Square[] = [];
  onSquareClick?: (square: Square) => void;

  private locale: CanvasLocale;
  private labels: PaperLabels;
  /** The variant's board: size, drawing, square positions, framing. */
  private geo: BoardGeometry;

  constructor(
    private container: HTMLElement,
    options: BoardSceneOptions = {}
  ) {
    this.onSquareClick = options.onSquareClick;
    const canNudge = !!options.nudge;
    this.locale = options.locale ?? "zh";
    this.labels = options.labels ?? NO_LABELS;
    this.geo = boardGeometry(options.variant);
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    // Paper strokes stay crisp at 1.5x; a higher backing resolution costs
    // substantial fill-rate on Retina displays for very little visible gain.
    this.renderer.setPixelRatio(
      Math.min(
        window.devicePixelRatio,
        canNudge ? MAX_GAME_RENDER_PIXEL_RATIO : MAX_RENDER_PIXEL_RATIO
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
    const el = this.renderer.domElement;
    el.style.display = "block";
    el.style.touchAction = "none";
    // Paper until the first frame is drawn (a fresh canvas shows black).
    this.renderer.setClearColor(Art.INK.paper);
    this.renderer.clear();
    container.appendChild(el);

    this.scene.background = new THREE.Color(Art.INK.paper);
    this.cam = new BoardCamera(
      el,
      container,
      () => this.geo,
      canNudge,
      options.insets,
      {
        changed: () => this.invalidate(),
        tween: (ms, fn) => this.tween(ms, fn),
      },
      options.ariaLabel
    );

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

    this.paper = createPaper(
      this.world,
      this.renderer,
      this.boil,
      this.geo,
      this.locale,
      this.labels
    );
    this.overlay = new BoardOverlay(this.world, this.geo, this.boil, () =>
      this.invalidate()
    );
    this.pieces = new BoardPieces(this.world, () => this.geo, {
      changed: () => this.invalidate(),
      newMaterials: () => this.shaderEpoch++,
    });

    this.flip = options.orientation === "b" ? Math.PI : 0;
    this.world.rotation.y = this.flip;
    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(container);
    this.resize();

    this.input = new BoardInput({
      el,
      camera: this.cam.camera,
      world: this.world,
      paper: this.paper.mesh,
      pieces: this.pieces,
      geo: () => this.geo,
      board: () => this.board,
      targets: () => this.targets,
      resetView: canNudge ? () => this.resetView() : undefined,
      onSquare: (sq) => this.onSquareClick?.(sq),
    });
    this.loop = new SceneLoop(container, this.frame);
    // Dragging / zooming / arrow keys: draw at once, even mid-sleep.
    this.cam.controls.addEventListener("start", this.loop.wake);
    this.cam.controls.addEventListener("change", this.loop.wake);
  }

  // ------------------------------------------------------------ public API

  /** The variant this scene draws. */
  get variant(): Variant {
    return this.geo.variant;
  }

  /** Called while the player pans the board (e.g. to drop a hint). */
  set onNudge(fn: (() => void) | undefined) {
    this.cam.onNudge = fn;
  }

  get onNudge() {
    return this.cam.onNudge;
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
    this.pieces.clear();
    this.board = null;
    this.lost = { r: [], b: [] };
    this.targets = [];
    drawPaper(this.paper.canvas, this.geo, this.locale, this.labels);
    this.paper.texture.needsUpdate = true;
    // The overlay (trails, hints, check ring) is sized to the board.
    this.overlay.setGeometry(this.geo);
    this.cam.reframe(true);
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
    this.renderer.render(this.scene, this.cam.camera);
    const c = document.createElement("canvas");
    c.width = src.width;
    c.height = src.height;
    c.getContext("2d")!.drawImage(src, 0, 0);
    return c;
  }

  setOrientation(side: Side) {
    const flip = side === "b" ? Math.PI : 0;
    if (flip === this.flip && this.cam.framed) return;
    this.flip = flip;
    this.world.rotation.y = this.flip;
    // New side, fresh view (the player's nudge stays: it is screen-relative).
    this.cam.reframe(true);
  }

  /** Screen areas covered by HUD panels; the board is framed in the rest. */
  setSafeInsets(insets: SafeInsets) {
    this.cam.setInsets(insets);
  }

  /** Animated return to the auto-framed view; forgets the player's nudge. */
  resetView() {
    this.cam.resetView();
  }

  /** Where a board point appears on screen (client px), e.g. for tests. */
  squareToClient([x, y]: Square): [number, number] {
    const p = this.world
      .localToWorld(this.geo.toWorld(x, y))
      .project(this.cam.camera);
    const rect = this.renderer.domElement.getBoundingClientRect();
    return [
      rect.left + ((p.x + 1) / 2) * rect.width,
      rect.top + ((1 - p.y) / 2) * rect.height,
    ];
  }

  setDesigns(designs: Designs) {
    this.pieces.setDesigns(designs);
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
        const v = this.pieces.ensure(p.id, p.side, p.type);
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
        v.root.position.copy(this.geo.trayPos(side, i));
        v.root.rotation.set(0, 0, 0);
        v.lift.scale.set(1, 1, 1);
        v.lift.rotation.set(0, 0, 0);
        v.lift.visible = true;
        v.sleeping = true;
      });
    for (const [id, v] of this.pieces.entries())
      if (!seen.has(id)) this.pieces.delete(v);
  }

  /** Clear move trails (e.g. on a new game). */
  clearTrails() {
    this.overlay.clearTrails();
  }

  setSelection(
    square: Square | null,
    targets: Square[] = [],
    side: Side = "r"
  ) {
    for (const v of this.pieces.values()) v.liftTarget = 0;
    this.targets = square ? targets : [];
    this.overlay.clearTargets();
    if (square && this.board) {
      const p = this.board[square[1]]![square[0]];
      if (p) this.pieces.get(p.id)!.liftTarget = 0.35;
      this.overlay.drawTargets(this.board, square, targets, side);
    }
    this.overlay.compose();
  }

  /** Mark the last move without animation (after a resync). */
  markLastMove(from: Square, to: Square, side: Side) {
    this.overlay.drawTrail(from, to, side, 1);
    this.overlay.compose();
  }

  /**
   * Chess: ring the king in check (red pencil), or clear it with null.
   * Xiangqi pages show only the 「将军!」 note.
   */
  setCheck(square: Square | null) {
    this.overlay.setCheck(square);
  }

  /**
   * Lesson marks (新手教程): rings, crosses, arrows, shaded areas and
   * pulsing target points. Replaces the previous marks; [] clears them.
   */
  setMarks(marks: readonly BoardMark[]) {
    this.overlay.setMarks(marks);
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
    const change = moveChanges(this.board, from, to, after);
    if (!change) return;
    const { piece, captured, companions, promoteTo } = change;
    this.board = change.board;
    if (captured) this.lost[captured.side].push(captured.id);
    const v = this.pieces.get(piece.id)!;
    v.liftTarget = 0;
    this.targets = [];
    this.overlay.clearTargets();

    const a = this.geo.toWorld(from[0], from[1]);
    const b = this.geo.toWorld(to[0], to[1]);
    const dist = a.distanceTo(b);
    // The capturing side's set decides how the captured piece leaves.
    const capture = captured ? this.pieces.captureAnim(piece.side) : null;
    const hold = capture ? CAPTURE_HOLD_MS[capture] : 0;
    const dur = Math.max(360 + dist * 55, hold ? hold + 60 : 0);
    this.overlay.fadeTrails();
    Art.setSeed(Math.floor(Math.random() * 1e6));
    const drawUpTo = this.overlay.drawTrail(from, to, piece.side, 0);
    const others = companions.map((m) => ({
      v: this.pieces.get(m.id),
      a: this.geo.toWorld(m.from[0], m.from[1]),
      b: this.geo.toWorld(m.to[0], m.to[1]),
      reveal: this.overlay.drawTrail(m.from, m.to, piece.side, 0),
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
        this.pieces.setType(v, type);
      }
      if (!sparkled && t >= 0.35) {
        sparkled = true;
        this.overlay.sparkles(at, v.side);
      }
    });
    if (!swapped && this.pieces.get(v.id) === v) this.pieces.setType(v, type);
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
    this.resizeObserver.disconnect();
    this.cam.dispose();
    this.input.dispose();
    this.pieces.dispose();
    disposeScene(this.scene);
    this.overlay.dispose();
    this.paper.texture.dispose();
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }

  // ------------------------------------------------------------ internals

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
      dest: this.geo.trayPos(owner, this.lost[owner].length - 1),
      faceMap: this.pieces.faceTexture(v.side, v.type),
      alive: () => !this.disposed && this.epoch === epoch,
      land: () => {
        v.sleeping = true;
      },
      onScribble: () => this.overlay.scribbleOut(at, inkSide),
      onDust: () => this.overlay.eraserCrumbs(at),
    });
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
    this.cam.reframe(false);
  }

  /** One display frame: returns how long the scene may sleep (ms). */
  private frame = (now: number): number => {
    if (this.disposed) return 0;
    this.timer.update(now);
    const tweening = this.tweens.size > 0;
    this.tweens.advance(now);
    const controlsChanged = this.cam.update();
    const { lifting, lifted } = this.pieces.motion();
    const lively = this.overlay.pulsing || lifted;
    const active =
      tweening ||
      this.tweens.size > 0 ||
      controlsChanged ||
      lifting ||
      this.input.pressed;
    const fps = Math.max(lively ? LIVELY_FPS : 0, this.pieces.idleFps());
    const boilTick = boilDue(now, this.lastBoil);
    if (
      !active &&
      !this.dirty &&
      !boilTick &&
      !animDue(now, this.lastRender, fps)
    )
      return idleSleep(now, this.lastBoil, this.lastRender, fps);

    const t = this.timer.getElapsed();
    this.overlay.breathe(t);
    if (boilTick) {
      this.lastBoil = now;
      this.boil.value = Math.floor(Math.random() * 100);
    }
    const az = this.cam.controls.getAzimuthalAngle();
    this.pieces.lean = this.cam.lean();
    this.pieces.pose(t, az, this.flip, boilTick);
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
        this.renderer
          .compileAsync(this.scene, this.cam.camera)
          .then(done, done);
      }
      return 16;
    }
    // Shadows follow the pieces: every frame while they move, else with
    // the boil (idle poses drift by far less than a pixel in between).
    if (tweening || lifting || this.dirty || boilTick || lively)
      this.renderer.shadowMap.needsUpdate = true;
    this.dirty = false;
    this.lastRender = now;
    this.renderer.render(this.scene, this.cam.camera);
    if (!this.rendered) {
      this.rendered = true;
      this.firstFrameDone();
    }
    return active ? 0 : idleSleep(now, this.lastBoil, this.lastRender, fps);
  };
}
