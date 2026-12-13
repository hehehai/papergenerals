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
 * through `tween()`, the overlay's `invalidate()` or a piece change): an idle
 * default board sleeps at 0 FPS until woken.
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
import { companionProgress, ease, moveChanges } from "./board/move-diff";
import { BoardOverlay } from "./board/overlay";
import {
  createPaper,
  drawPaper,
  NO_LABELS,
  type PaperLabels,
} from "./board/paper";
import type { Paper } from "./board/paper";
import { BoardPieces, type Designs, type PieceView } from "./board/pieces";
import type { BoardSurface } from "./board-surface";
import type { CanvasLocale } from "./canvas-fonts";
import { CAPTURE_HOLD_MS, playCaptureFx } from "./capture-fx";
import { disposeScene } from "./dispose-scene";
import {
  type GpuSignals,
  medianFrameMs,
  type QualityProfile,
  qualityProfile,
} from "./quality";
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
  /** 画质 (game/quality.ts; default high). setQuality() changes it live. */
  quality?: QualityProfile;
  /**
   * Frame times measured (median ms between frames drawn back to back): a
   * short probe after the first frame, then while things move.
   */
  onFrameTimes?: (medianMs: number) => void;
  /** The WebGL context was lost (the page switches to the 2D board). */
  onContextLost?: () => void;
}

/** Frames drawn back to back in one frame-time report. */
const METER_FRAMES = 24;
/** The start-up probe begins this long after the first frame (shaders, fonts settle). */
const PROBE_AFTER_MS = 1500;

/** What the context says about the GPU (for 画质 自动). */
function gpuSignals(r: THREE.WebGLRenderer, caveat: boolean): GpuSignals {
  let renderer = "";
  try {
    const gl = r.getContext();
    const info = gl.getExtension("WEBGL_debug_renderer_info");
    renderer = String(
      gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER) ?? ""
    );
  } catch {
    // unknown
  }
  return { renderer, maxTextureSize: r.capabilities.maxTextureSize, caveat };
}

export class BoardScene implements BoardSurface {
  readonly kind = "3d" as const;
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private world = new THREE.Group();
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
  private onLost?: () => void;
  /** Legal targets of the selected piece (clicks prefer them, see input.ts). */
  private targets: Square[] = [];
  private quality: QualityProfile;
  private sun: THREE.DirectionalLight;
  private canNudge: boolean;
  /** What the WebGL context says about the GPU (game/quality.ts gpuTier). */
  readonly gpu: GpuSignals;
  /** Frame meter: intervals of frames drawn back to back; the probe's frames left. */
  private meter: number[] = [];
  private prevActive = 0;
  private probeAt = 0;
  private probeLeft = 0;
  private onFrameTimes?: (medianMs: number) => void;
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
    this.canNudge = canNudge;
    this.locale = options.locale ?? "zh";
    this.labels = options.labels ?? NO_LABELS;
    this.geo = boardGeometry(options.variant);
    this.quality = options.quality ?? qualityProfile("high");
    this.onFrameTimes = options.onFrameTimes;
    // A context that would be slow (software rendering, a blocklisted GPU)
    // is refused first: then 画质 自动 knows to go low.
    let caveat = false;
    const make = (failIfMajorPerformanceCaveat: boolean) =>
      new THREE.WebGLRenderer({
        antialias: this.quality.antialias,
        alpha: false,
        failIfMajorPerformanceCaveat,
      });
    try {
      this.renderer = make(true);
    } catch {
      caveat = true;
      // No WebGL at all throws here too (BoardView shows the 2D board).
      this.renderer = make(false);
    }
    this.gpu = gpuSignals(this.renderer, caveat);
    // Paper strokes stay crisp at 1.5x; a higher backing resolution costs
    // substantial fill-rate on Retina displays for very little visible gain
    // (画质 sets the caps).
    this.renderer.setPixelRatio(this.pixelRatio());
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
    this.onLost = options.onContextLost;
    if (this.onLost) el.addEventListener("webglcontextlost", this.onLost);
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
    this.sun = sun;
    sun.position.set(-5, 12, 6);
    sun.castShadow = this.quality.shadowMap > 0;
    const shadowSize = this.quality.shadowMap || 512;
    sun.shadow.mapSize.set(shadowSize, shadowSize);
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

    const maxAnisotropy = this.renderer.capabilities.getMaxAnisotropy();
    this.paper = createPaper(
      this.world,
      this.renderer,
      this.geo,
      this.locale,
      this.labels,
      this.quality,
      options.orientation === "b" ? "b" : "r"
    );
    this.paper.shadow.visible = this.quality.shadowMap > 0;
    this.overlay = new BoardOverlay(
      this.world,
      this.geo,
      () => this.invalidate(),
      maxAnisotropy
    );
    this.pieces = new BoardPieces(
      this.world,
      () => this.geo,
      {
        changed: () => this.invalidate(),
        newMaterials: () => this.shaderEpoch++,
      },
      maxAnisotropy
    );
    this.pieces.idleCap = this.quality.idleFps;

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
    this.redrawPaper();
    // The overlay (trails, hints, check ring) is sized to the board.
    this.overlay.setGeometry(this.geo);
    this.cam.reframe(true);
  }

  /**
   * 画质 changed (the setting, or 自动 stepped down): pixel ratio, shadows,
   * jitter and idle animations change now; MSAA and the paper's resolution
   * stay as built.
   */
  setQuality(quality: QualityProfile) {
    const before = this.quality;
    this.quality = quality;
    this.renderer.setPixelRatio(this.pixelRatio());
    this.resize();
    const shadows = quality.shadowMap > 0;
    if (shadows !== before.shadowMap > 0) {
      this.sun.castShadow = shadows;
      this.paper.shadow.visible = shadows;
      // The lights' shadow count is part of every lit shader.
      this.shaderEpoch++;
    }
    if (shadows && quality.shadowMap !== this.sun.shadow.mapSize.x) {
      this.sun.shadow.mapSize.set(quality.shadowMap, quality.shadowMap);
      this.sun.shadow.map?.dispose();
      this.sun.shadow.map = null;
    }
    this.pieces.idleCap = quality.idleFps;
    this.invalidate();
  }

  /** The 画质 the board runs at. */
  get qualityTier() {
    return this.quality.tier;
  }

  /** Live WebGL objects and pieces (tests: leaks across variant switches). */
  stats() {
    const { memory, programs, render } = this.renderer.info;
    return {
      geometries: memory.geometries,
      textures: memory.textures,
      programs: programs?.length ?? 0,
      frames: render.frame,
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
    this.overlay.flush();
    this.renderer.render(this.scene, this.cam.camera);
    const c = document.createElement("canvas");
    c.width = src.width;
    c.height = src.height;
    c.getContext("2d")!.drawImage(src, 0, 0);
    return c;
  }

  /** Draw the notebook page again (variant, labels or the facing side changed). */
  private redrawPaper() {
    drawPaper(
      this.paper.canvas,
      this.geo,
      this.locale,
      this.labels,
      this.flip ? "b" : "r"
    );
    this.paper.texture.needsUpdate = true;
    this.invalidate();
  }

  setOrientation(side: Side) {
    const flip = side === "b" ? Math.PI : 0;
    if (flip === this.flip && this.cam.framed) return;
    const turned = flip !== this.flip;
    this.flip = flip;
    this.world.rotation.y = this.flip;
    // The board's words are written for the side at the bottom.
    if (
      turned &&
      (this.geo.variant === "xiangqi" || this.geo.variant === "shogi")
    )
      this.redrawPaper();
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
        this.pieces.place(v, this.geo.toWorld(x, y), [x, y]);
      }
    // Shogi keeps captured pieces in the DOM hand rack (驹台), not beside the 3D board.
    if (this.geo.variant !== "shogi") {
      for (const side of ["r", "b"] as const)
        this.lost[side].forEach((id, i) => {
          const v = this.pieces.get(id);
          if (!v) return;
          seen.add(id);
          this.pieces.place(v, this.geo.trayPos(side, i), null);
        });
    }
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
    this.targets = square || targets.length ? targets : [];
    this.overlay.clearTargets();
    if (this.board && (square || targets.length)) {
      if (square) {
        const p = this.board[square[1]]![square[0]];
        if (p) this.pieces.get(p.id)!.liftTarget = 0.35;
      }
      this.overlay.drawTargets(this.board, square, targets, side);
    }
    this.invalidate();
  }

  /** Mark the last move without animation (after a resync). */
  markLastMove(from: Square | null, to: Square, side: Side) {
    if (from) this.overlay.drawTrail(from, to, side, 1);
    else this.overlay.drawDropMark(to, side);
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
    // (a page that left keeps its queued animations: this scene is gone)
    if (!this.board || this.disposed) return;
    const epoch = this.epoch;
    const change = moveChanges(this.board, from, to, after);
    if (!change) return;
    const { piece, captured, companions, promoteTo } = change;
    this.board = change.board;
    if (captured) {
      this.lost[captured.side].push(captured.id);
      const victim = this.pieces.get(captured.id);
      if (victim) victim.square = null;
    }
    const v = this.pieces.get(piece.id)!;
    v.square = to;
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
    const others = companions.map((m) => {
      const v = this.pieces.get(m.id);
      if (v) v.square = m.to;
      return {
        v,
        a: this.geo.toWorld(m.from[0], m.from[1]),
        b: this.geo.toWorld(m.to[0], m.to[1]),
        reveal: this.overlay.drawTrail(m.from, m.to, piece.side, 0),
      };
    });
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
      if (epoch !== this.epoch) return;
      const e = ease(t);
      v.root.position.lerpVectors(a, b, e);
      v.root.position.y = Math.sin(Math.PI * e) * (0.5 + dist * 0.07);
      v.lift.scale.set(1, 1 + Math.sin(Math.PI * e) * 0.15, 1);
      drawUpTo(e);
      // The rook starts a beat later and lands with the king.
      const k = others.length ? companionProgress(t) : 0;
      for (const o of others) {
        if (!o.v) continue;
        o.v.root.position.lerpVectors(o.a, o.b, k);
        o.v.root.position.y = Math.sin(Math.PI * k) * 0.45;
        o.reveal(k);
      }
      if (captured && !flown && t > 0.7) fly();
    });
    if (epoch !== this.epoch) return;
    onLand?.();
    await this.tween(220, (t) => {
      if (epoch !== this.epoch) return;
      const s = Math.sin(t * Math.PI) * (1 - t);
      v.lift.scale.set(1 + s * 0.25, 1 - s * 0.35, 1 + s * 0.25);
      for (const o of others)
        o.v?.lift.scale.set(1 + s * 0.2, 1 - s * 0.3, 1 + s * 0.2);
    });
    if (epoch !== this.epoch) return;
    v.lift.scale.setScalar(1);
    for (const o of others) o.v?.lift.scale.setScalar(1);
    if (promoteTo) await this.promote(v, to, promoteTo);
  }

  /** Animate a Shogi drop from the player's hand onto `to`, then settle to 0 FPS. */
  async playDrop(to: Square, after: Board, onLand?: () => void): Promise<void> {
    if (this.disposed) return;
    const epoch = this.epoch;
    const piece = after[to[1]]?.[to[0]];
    if (!piece) return;
    this.board = cloneBoard(after);
    this.targets = [];
    this.overlay.clearTargets();
    this.overlay.fadeTrails();
    const v = this.pieces.ensure(piece.id, piece.side, piece.type);
    const dest = this.geo.toWorld(to[0], to[1]);
    const start = dest.clone();
    // Approach slightly from the dropping side's edge and settle gently downwards
    start.z += piece.side === "r" ? 0.65 : -0.65;
    start.y = 0.85;
    this.pieces.place(v, start, to);

    await this.tween(260, (t) => {
      if (epoch !== this.epoch) return;
      const e = ease(t);
      v.root.position.lerpVectors(start, dest, e);
      v.lift.scale.setScalar(0.92 + 0.08 * e);
    });
    if (epoch !== this.epoch) return;
    this.overlay.drawDropMark(to, piece.side);
    onLand?.();
    await this.tween(180, (t) => {
      if (epoch !== this.epoch) return;
      const s = Math.sin(t * Math.PI) * (1 - t);
      v.lift.scale.set(1 + s * 0.18, 1 - s * 0.25, 1 + s * 0.18);
    });
    if (epoch !== this.epoch) return;
    v.root.position.copy(dest);
    v.lift.scale.set(1, 1, 1);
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
    if (epoch !== this.epoch) return;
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
    this.epoch++;
    if (this.onLost)
      this.renderer.domElement.removeEventListener(
        "webglcontextlost",
        this.onLost
      );
    this.cam.controls.removeEventListener("start", this.loop.wake);
    this.cam.controls.removeEventListener("change", this.loop.wake);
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

  /** Send a captured piece to its owner's tray (or remove into Shogi hand rack). */
  private captureOut(
    id: number,
    owner: Side,
    inkSide: Side,
    at: Square,
    kind: CaptureAnim
  ) {
    const v = this.pieces.get(id);
    if (!v) return;
    if (this.geo.variant === "shogi") {
      const epoch = this.epoch;
      void this.tween(240, (t) => {
        if (this.epoch !== epoch) return;
        const s = Math.max(0.01, 1 - ease(t));
        v.root.position.y = ease(t) * 0.6;
        v.lift.scale.set(s, s, s);
      }).then(() => {
        if (this.epoch === epoch && this.pieces.get(id) === v)
          this.pieces.delete(v);
      });
      return;
    }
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
      onDust: () => {
        if (epoch === this.epoch) this.overlay.eraserCrumbs(at);
      },
    });
  }

  private tween(dur: number, fn: (t: number) => void) {
    if (this.disposed) return Promise.resolve();
    const done = this.tweens.add(dur, fn);
    this.invalidate();
    return done;
  }

  private pixelRatio() {
    const { game, other } = this.quality.maxDpr;
    return Math.min(window.devicePixelRatio || 1, this.canNudge ? game : other);
  }

  /**
   * Frame meter: an interval between two frames drawn back to back (both
   * `active`); every METER_FRAMES of them, report the median.
   */
  private meterFrame(now: number, active: boolean) {
    if (!this.onFrameTimes) return;
    if (this.prevActive) this.meter.push(now - this.prevActive);
    this.prevActive = active ? now : 0;
    if (this.meter.length >= METER_FRAMES) {
      const ms = medianFrameMs(this.meter);
      this.meter = [];
      if (Number.isFinite(ms)) this.onFrameTimes(ms);
    }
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
    const lifting = this.pieces.lifting();
    const lively = this.overlay.pulsing && this.quality.livelyFps > 0;
    // The start-up probe: a few frames back to back (frame meter).
    if (this.probeAt && now >= this.probeAt && !this.compiling) {
      this.probeAt = 0;
      this.probeLeft = METER_FRAMES + 1;
    }
    const probing = this.probeLeft > 0;
    const active =
      tweening ||
      this.tweens.size > 0 ||
      controlsChanged ||
      lifting ||
      this.input.pressed ||
      probing;
    const fps = Math.max(
      lively ? Math.min(LIVELY_FPS, this.quality.livelyFps) : 0,
      this.pieces.idleFps()
    );
    const boilTick = boilDue(now, this.lastBoil, this.quality.boilMs);
    if (
      !active &&
      !this.dirty &&
      !boilTick &&
      !animDue(now, this.lastRender, fps)
    ) {
      this.prevActive = 0;
      return this.sleepFor(now, fps);
    }

    const t = this.timer.getElapsed();
    this.overlay.breathe(t, this.quality.livelyFps <= 0);
    if (boilTick) this.lastBoil = now;
    const az = this.cam.controls.getAzimuthalAngle();
    this.pieces.lean = this.cam.lean();
    this.pieces.pose(t, az, this.flip);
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
      // (Not a frame drawn: the meter starts again after it.)
      this.prevActive = 0;
      return 16;
    }
    // Shadows follow the pieces: only when pieces move, lift, or the scene changes.
    if (tweening || lifting || this.dirty)
      this.renderer.shadowMap.needsUpdate = true;
    this.dirty = false;
    this.lastRender = now;
    this.overlay.flush();
    this.renderer.render(this.scene, this.cam.camera);
    if (probing) this.probeLeft--;
    this.meterFrame(now, active);
    if (!this.rendered) {
      this.rendered = true;
      this.firstFrameDone();
      if (this.onFrameTimes) this.probeAt = now + PROBE_AFTER_MS;
    }
    return active ? 0 : this.sleepFor(now, fps);
  };

  /** How long an idle board may sleep (until the next jitter, idle frame or the probe). */
  private sleepFor(now: number, fps: number) {
    const sleep = idleSleep(
      now,
      this.lastBoil,
      this.lastRender,
      fps,
      this.quality.boilMs
    );
    return this.probeAt
      ? Math.min(sleep, Math.max(0, this.probeAt - now))
      : sleep;
  }
}
