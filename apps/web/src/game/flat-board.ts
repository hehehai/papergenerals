/**
 * The 2D board (画质 2D, docs/低配与大陆网络.md §3): the same notebook page,
 * pencil board and classic piece discs as the 3D board and the 「正在对局」
 * thumbnails (art/), drawn flat on one canvas — for devices without WebGL,
 * very slow ones, a lost WebGL context, or players who pick it. No
 * three.js: it takes the same calls as BoardScene (BoardSurface), so rooms,
 * 人机, lessons and the home demo run on it unchanged.
 *
 * Drawing is on demand: the page and the board are drawn once per size into
 * a cached layer; a frame is that layer plus the marks, trails and pieces
 * (a few dozen image copies). Frames run only while something moves (or
 * lesson targets pulse, ~12 a second).
 *
 * Custom piece sets are not drawn here: the 2D board always shows classic
 * pieces (汉字 discs / chess silhouettes), like 「只看经典棋子」.
 */
import {
  type Board,
  cloneBoard,
  DEFAULT_VARIANT,
  type Piece,
  type Side,
  type Square,
  type Variant,
} from "@papergenerals/game";
import * as Art from "./art";
import {
  drawCheck,
  drawTargets,
  OV_PX,
  pulseAlpha,
  trailPath,
} from "./board/ink";
import { InkLayer } from "./board/ink-layer";
import { type BoardMark, drawMarks } from "./board/marks";
import { companionProgress, ease, moveChanges } from "./board/move-diff";
import type { Designs, PaperLabels } from "./board-scene";
import type { BoardSurface } from "./board-surface";
import { makeCanvas } from "./canvas";
import type { CanvasLocale } from "./canvas-fonts";
import { loadShogiFace, onShogiFaceChange, type ShogiFaceStyle } from "./prefs";
import { SceneLoop } from "./scene-loop";
import { flatSprite } from "./board/flat-sprite";
import { TweenQueue } from "./tween-queue";
import {
  type SafeInsets,
  sameInsets,
  viewport,
  ZERO_INSETS,
} from "./view-framing";

export interface FlatBoardOptions {
  variant?: Variant;
  orientation?: Side;
  onSquareClick?: (square: Square) => void;
  /** Game screens (focusable, arrow keys + Enter play). */
  game?: boolean;
  insets?: SafeInsets;
  locale?: CanvasLocale;
  labels?: PaperLabels;
  ariaLabel?: string;
}

/** A variant's board in grid units (one step = 1): extent with labels, centre. */
interface Layout {
  files: number;
  ranks: number;
  /** Half size of the board with its margin and labels. */
  halfW: number;
  halfD: number;
  /** Grid point of the board's centre. */
  cx: number;
  cy: number;
  /** Clicks land on the nearest point within this (grid units). */
  reach: number;
}

const LAYOUTS: Record<Variant, Layout> = {
  xiangqi: {
    files: 9,
    ranks: 10,
    halfW: 4.7,
    halfD: 5.5,
    cx: 4,
    cy: 4.5,
    reach: 0.48,
  },
  chess: {
    files: 8,
    ranks: 8,
    halfW: 4.75,
    halfD: 4.75,
    cx: 3.5,
    cy: 3.5,
    reach: 0.5,
  },
  shogi: {
    files: 9,
    ranks: 9,
    halfW: 5.2,
    halfD: 5.2,
    cx: 4,
    cy: 4,
    reach: 0.5,
  },
};

/** Disc size (board steps). */
const DISC = 0.86;
/** Highest backing pixel ratio. */
const MAX_DPR = 2;

interface Trail {
  from: Square;
  to: Square;
  side: Side;
  /** Dots along the curve (grid units) and their radius (overlay px). */
  dots: { x: number; y: number; r: number }[];
  /** How much is drawn (0…1), how strong (older trails fade). */
  shown: number;
  alpha: number;
  seed: number;
  /** Being drawn now (on every frame, not in the cached background). */
  live: boolean;
}

interface Moving {
  piece: Piece;
  from: Square;
  to: Square;
  /** Progress 0…1 (eased), hop height (grid units). */
  t: number;
  hop: number;
}

export class FlatBoard implements BoardSurface {
  readonly kind = "2d" as const;
  onSquareClick?: (square: Square) => void;
  onNudge: (() => void) | undefined;

  private layout: Layout;
  private _variant: Variant;
  private flip: boolean;
  private insets: SafeInsets;
  private locale: CanvasLocale;
  private canvas = document.createElement("canvas");
  private ctx: CanvasRenderingContext2D;
  /** The page and the board (drawn once per size / variant / side). */
  private page: HTMLCanvasElement;
  /**
   * What stays put between frames: the page, lesson marks, trails, target
   * rings, the check ring, the keyboard cursor (redrawn when one changes).
   * A frame is this, the pulsing targets, a trail being drawn and the pieces.
   */
  private back: HTMLCanvasElement;
  private backDirty = true;
  private marksLayer = new InkLayer(this.canvas);
  private pulseLayer = new InkLayer(this.canvas);
  /** Crosses go over the pieces (a disc would hide the 「蹩马腿」 cross). */
  private crossLayer = new InkLayer(this.canvas);
  private sprites = new Map<string, HTMLCanvasElement>();
  private spriteSize = 0;
  /** CSS size, backing ratio, board step (CSS px) and centre. */
  private w = 0;
  private h = 0;
  private dpr = 1;
  private cell = 0;
  private ox = 0;
  private oy = 0;

  private board: Board | null = null;
  private selected: Square | null = null;
  private selectionSide: Side = "r";
  private targets: Square[] = [];
  private check: Square | null = null;
  private marks: readonly BoardMark[] = [];
  private trails: Trail[] = [];
  private dropMark: { to: Square; side: Side } | null = null;
  private moving: Moving[] = [];
  private fading: { piece: Piece; at: Square; t: number } | null = null;
  private shaking: { square: Square; dx: number } | null = null;
  private popping: { square: Square; s: number } | null = null;
  /** Keyboard cursor (game screens). */
  private cursor: Square | null = null;
  private shogiFaceStyle: ShogiFaceStyle = loadShogiFace();
  private stopShogiFaceWatch: () => void;

  private tweens = new TweenQueue();
  private loop: SceneLoop;
  private resizeObserver: ResizeObserver;
  private dirty = true;
  private disposed = false;
  private reducedMotion = false;
  private motionMq: MediaQueryList | null = null;
  private onMotionChange: (() => void) | null = null;
  private epoch = 0;
  private rendered = false;
  private firstFrameDone!: () => void;
  readonly firstFrame = new Promise<void>((resolve) => {
    this.firstFrameDone = resolve;
  });

  constructor(
    private container: HTMLElement,
    options: FlatBoardOptions = {}
  ) {
    this._variant = options.variant ?? DEFAULT_VARIANT;
    this.layout = LAYOUTS[this._variant];
    this.flip = options.orientation === "b";
    this.insets = options.insets ?? ZERO_INSETS;
    this.locale = options.locale ?? "zh";
    this.onSquareClick = options.onSquareClick;
    this.stopShogiFaceWatch = onShogiFaceChange((style) => {
      if (this.disposed || style === this.shogiFaceStyle) return;
      this.shogiFaceStyle = style;
      if (this._variant !== "shogi") return;
      this.sprites.clear();
      this.invalidate();
    });
    this.ctx = this.canvas.getContext("2d")!;
    this.page = makeCanvas(1, 1);
    this.back = makeCanvas(1, 1);
    const el = this.canvas;
    el.style.display = "block";
    el.style.width = "100%";
    el.style.height = "100%";
    el.style.touchAction = "manipulation";
    el.dataset.board = "2d";
    el.setAttribute("role", "img");
    if (options.ariaLabel) el.setAttribute("aria-label", options.ariaLabel);
    el.addEventListener("click", this.onClick);
    const mq = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    if (mq) {
      this.motionMq = mq;
      this.reducedMotion = mq.matches;
      this.onMotionChange = () => {
        this.reducedMotion = mq.matches;
        this.invalidate();
      };
      mq.addEventListener?.("change", this.onMotionChange);
    }
    if (options.game) {
      el.tabIndex = 0;
      el.style.outline = "none";
      el.addEventListener("keydown", this.onKey);
      el.addEventListener("blur", this.onBlur);
    }
    container.appendChild(el);
    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(container);
    this.loop = new SceneLoop(container, this.frame);
    this.resize();
  }

  // ------------------------------------------------------------ BoardSurface

  get variant() {
    return this._variant;
  }

  setVariant(variant: Variant) {
    if (variant === this._variant) return;
    this._variant = variant;
    this.layout = LAYOUTS[variant];
    this.epoch++;
    this.popping = null;
    this.tweens.clear();
    this.board = null;
    this.selected = null;
    this.targets = [];
    this.check = null;
    this.trails = [];
    this.dropMark = null;
    this.moving = [];
    this.fading = null;
    this.sprites.clear();
    this.relayout();
  }

  setPosition(board: Board) {
    const { files, ranks } = this.layout;
    if (board.length !== ranks || board[0]?.length !== files) return;
    this.epoch++;
    this.popping = null;
    this.board = cloneBoard(board);
    this.moving = [];
    this.fading = null;
    this.inkChanged();
  }

  setSelection(
    square: Square | null,
    targets: Square[] = [],
    side: Side = "r"
  ) {
    if (!square && !this.selected && !targets.length && !this.targets.length)
      return;
    this.selected = square;
    this.selectionSide = side;
    this.targets = targets;
    this.inkChanged();
  }

  markLastMove(from: Square | null, to: Square, side: Side) {
    if (from) {
      this.dropMark = null;
      this.trails = [this.trail(from, to, side, 1)];
    } else {
      this.trails = [];
      this.dropMark = { to, side };
    }
    this.inkChanged();
  }

  clearTrails() {
    if (!this.trails.length && !this.dropMark) return;
    this.trails = [];
    this.dropMark = null;
    this.inkChanged();
  }

  setCheck(square: Square | null) {
    if (!square && !this.check) return;
    this.check = square;
    this.inkChanged();
  }

  setMarks(marks: readonly BoardMark[]) {
    if (!marks.length && !this.marks.length) return;
    this.marks = marks;
    this.drawMarkLayers();
    this.inkChanged();
  }

  async playMove(
    from: Square,
    to: Square,
    onLand?: () => void,
    after?: Board
  ): Promise<void> {
    if (!this.board || this.disposed) return;
    const before = this.board;
    const change = moveChanges(before, from, to, after);
    if (!change) return;
    const epoch = ++this.epoch;
    const { piece, captured, companions } = change;
    this.board = change.board;
    this.selected = null;
    this.targets = [];
    this.dropMark = null;
    const dist = Math.hypot(to[0] - from[0], to[1] - from[1]);
    for (const t of this.trails) t.alpha *= 0.45;
    const trail = this.trail(from, to, piece.side, 0);
    trail.live = true;
    this.trails = [...this.trails.slice(-1), trail];
    this.backDirty = true;
    const main = { piece, from, to, t: 0, hop: 0 };
    const others = companions.map((c) => ({
      piece: before[c.from[1]]![c.from[0]]!,
      from: c.from,
      to: c.to,
      t: 0,
      hop: 0,
    }));
    this.moving = [main, ...others];
    const victim = captured && before[captured.at[1]]![captured.at[0]];
    this.fading = victim ? { piece: victim, at: captured.at, t: 0 } : null;
    const dur = Math.min(520, 260 + dist * 45);
    await this.tween(dur, (t) => {
      if (this.epoch !== epoch) return;
      const e = ease(t);
      trail.shown = e;
      main.t = e;
      main.hop = Math.sin(Math.PI * e) * Math.min(0.45, 0.15 + dist * 0.05);
      // The castling rook starts a beat later and lands with the king.
      const k = others.length ? companionProgress(t) : 0;
      for (const o of others) {
        o.t = k;
        o.hop = Math.sin(Math.PI * k) * 0.2;
      }
      if (this.fading) this.fading.t = Math.max(0, (t - 0.55) / 0.45);
    });
    if (this.epoch !== epoch) return;
    this.moving = [];
    this.fading = null;
    trail.shown = 1;
    trail.live = false;
    this.inkChanged();
    onLand?.();
    await this.pop(to, epoch, 160, 0.08);
  }

  async playDrop(to: Square, after: Board, onLand?: () => void): Promise<void> {
    const piece = after[to[1]]?.[to[0]];
    if (!piece || this.disposed) return;
    const epoch = ++this.epoch;
    this.board = cloneBoard(after);
    this.selected = null;
    this.targets = [];
    this.trails = [];
    this.dropMark = { to, side: piece.side };
    this.inkChanged();
    onLand?.();
    await this.pop(to, epoch, 180, 0.14);
  }

  private async pop(square: Square, epoch: number, ms: number, scale: number) {
    if (epoch !== this.epoch) return;
    const pop = { square, s: 0 };
    this.popping = pop;
    await this.tween(ms, (t) => {
      pop.s = Math.sin(t * Math.PI) * scale;
    });
    if (this.popping === pop) this.popping = null;
    this.invalidate();
  }

  shake(square: Square) {
    const shake = { square, dx: 0 };
    this.shaking = shake;
    void this.tween(380, (t) => {
      shake.dx = Math.sin(t * Math.PI * 4) * 0.08 * (1 - t);
    }).then(() => {
      if (this.shaking === shake) this.shaking = null;
      this.invalidate();
    });
  }

  /** Classic pieces only (see the file comment). */
  setDesigns(_designs: Designs) {}

  setOrientation(side: Side) {
    const flip = side === "b";
    if (flip === this.flip) return;
    this.flip = flip;
    if (this._variant === "shogi") this.sprites.clear();
    this.relayout();
  }

  setSafeInsets(insets: SafeInsets) {
    if (sameInsets(insets, this.insets)) return;
    this.insets = { ...insets };
    this.relayout();
  }

  resetView() {}

  squareToClient(sq: Square): [number, number] {
    const [x, y] = this.point(sq[0], sq[1]);
    const rect = this.canvas.getBoundingClientRect();
    return [rect.left + x, rect.top + y];
  }

  snapshot(): HTMLCanvasElement {
    this.render(performance.now());
    const c = makeCanvas(this.canvas.width, this.canvas.height);
    c.getContext("2d")!.drawImage(this.canvas, 0, 0);
    return c;
  }

  stats() {
    let pieces = 0;
    for (const row of this.board ?? []) for (const p of row) if (p) pieces++;
    return { pieces, sprites: this.sprites.size, trails: this.trails.length };
  }

  dispose() {
    this.disposed = true;
    this.epoch++;
    this.stopShogiFaceWatch();
    this.loop.dispose();
    this.tweens.clear();
    this.resizeObserver.disconnect();
    if (this.motionMq && this.onMotionChange)
      this.motionMq.removeEventListener?.("change", this.onMotionChange);
    this.canvas.removeEventListener("click", this.onClick);
    this.canvas.removeEventListener("keydown", this.onKey);
    this.canvas.removeEventListener("blur", this.onBlur);
    this.canvas.remove();
    this.sprites.clear();
    // Queued page transitions may still hold the board; release full-size stores now.
    for (const c of [
      this.canvas,
      this.page,
      this.back,
      this.marksLayer.canvas,
      this.pulseLayer.canvas,
      this.crossLayer.canvas,
    ])
      c.width = 0;
  }

  // ------------------------------------------------------------ geometry

  /** CSS px (in the canvas) of a board point. */
  private point(x: number, y: number): [number, number] {
    const L = this.layout;
    let px = this.ox + (x - L.cx) * this.cell;
    let py = this.oy + (L.cy - y) * this.cell;
    if (this.flip) {
      px = 2 * this.ox - px;
      py = 2 * this.oy - py;
    }
    return [px, py];
  }

  /** The board point under a CSS px of the canvas, or null. */
  private squareAt(px: number, py: number): Square | null {
    if (!this.cell) return null;
    if (this.flip) {
      px = 2 * this.ox - px;
      py = 2 * this.oy - py;
    }
    const L = this.layout;
    const gx = L.cx + (px - this.ox) / this.cell;
    const gy = L.cy - (py - this.oy) / this.cell;
    const x = Math.round(gx);
    const y = Math.round(gy);
    if (x < 0 || y < 0 || x >= L.files || y >= L.ranks) return null;
    if (Math.max(Math.abs(gx - x), Math.abs(gy - y)) > L.reach) return null;
    return [x, y];
  }

  private resize() {
    const w = this.container.clientWidth;
    const h = this.container.clientHeight;
    if (!w || !h) return;
    const dpr = Math.min(MAX_DPR, window.devicePixelRatio || 1);
    if (w === this.w && h === this.h && dpr === this.dpr) return;
    this.w = w;
    this.h = h;
    this.dpr = dpr;
    this.canvas.width = Math.round(w * dpr);
    this.canvas.height = Math.round(h * dpr);
    this.relayout();
  }

  /** Size, centre and step of the board in the free area; redraw the layers. */
  private relayout() {
    if (!this.w || !this.h) return;
    const vp = viewport(this.w, this.h, this.insets);
    const L = this.layout;
    const pad = 0.35;
    this.cell = Math.max(
      8,
      Math.min(vp.w / (2 * L.halfW + pad), vp.h / (2 * L.halfD + pad))
    );
    this.ox = this.w / 2 - vp.shiftX;
    this.oy = this.h / 2 - vp.shiftY;
    const size = Math.round(this.cell * DISC * this.dpr);
    if (size !== this.spriteSize) {
      this.spriteSize = size;
      this.sprites.clear();
    }
    this.drawPage();
    this.drawMarkLayers();
    this.inkChanged();
  }

  // ------------------------------------------------------------ layers

  /** The notebook page with the board on it (one image per size). */
  private drawPage() {
    const { w, h, dpr, cell } = this;
    const c = this.page;
    c.width = Math.round(w * dpr);
    c.height = Math.round(h * dpr);
    const ctx = c.getContext("2d")!;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    Art.paperGrain(ctx, w, h);
    Art.setSeed(11);
    // Ruled lines every half step and the red margin, like the 3D page.
    const step = cell * 0.5;
    for (let y = (this.oy % step) + step * 0.25; y < h; y += step)
      Art.pencil(
        ctx,
        [
          [0, y],
          [w, y],
        ],
        { color: "#8fb3d9", width: 1, alpha: 0.3, passes: 1, amp: 0.4 }
      );
    const L = this.layout;
    const marginX = this.ox - (L.halfW + 0.9) * cell;
    if (marginX > 6)
      Art.pencil(
        ctx,
        [
          [marginX, 0],
          [marginX, h],
        ],
        { color: "#e8838a", width: 1.5, alpha: 0.4, passes: 1, amp: 0.4 }
      );
    ctx.save();
    if (this.flip) {
      // The page turns round for the second player, as in 3D.
      ctx.translate(this.ox * 2, this.oy * 2);
      ctx.rotate(Math.PI);
    }
    ctx.fillStyle = "rgba(255,253,246,0.75)";
    ctx.fillRect(
      this.ox - L.halfW * cell,
      this.oy - (L.halfD - 0.1) * cell,
      2 * L.halfW * cell,
      2 * (L.halfD - 0.1) * cell
    );
    Art.setSeed(
      this._variant === "chess" ? 811 : this._variant === "shogi" ? 733 : 977
    );
    if (this._variant === "chess")
      Art.drawChessBoard(ctx, this.ox, this.oy, cell, this.locale);
    else if (this._variant === "shogi")
      Art.drawShogiBoard(
        ctx,
        this.ox,
        this.oy,
        cell,
        this.locale,
        this.flip ? "b" : "r"
      );
    else
      Art.drawXiangqiBoard(
        ctx,
        this.ox - L.cx * cell,
        this.oy - (L.ranks - 1 - L.cy) * cell,
        cell,
        this.locale,
        this.flip ? "b" : "r"
      );
    ctx.restore();
  }

  /**
   * Lesson marks, drawn by the 3D board's own code (board/marks.ts) at its
   * overlay scale (OV_PX per step) and scaled to this board.
   */
  private drawMarkLayers() {
    this.marksLayer.clear();
    this.pulseLayer.clear();
    this.crossLayer.clear();
    if (!this.marks.length || !this.cell) return;
    const k = (this.cell * this.dpr) / OV_PX;
    // Keep the two seed sequences separate: crosses are drawn above pieces.
    const crosses = this.marks.filter((m) => m.kind === "cross");
    drawMarks(
      this.marksLayer,
      this.pulseLayer,
      this.marks.filter((m) => m.kind !== "cross"),
      this.overlayPoint,
      k
    );
    drawMarks(this.crossLayer, this.pulseLayer, crosses, this.overlayPoint, k);
  }

  // ------------------------------------------------------------ trails

  private trail(from: Square, to: Square, side: Side, shown: number): Trail {
    const seed = Math.floor(Math.random() * 1e6);
    const path = trailPath(from, to);
    const dots = Array.from({ length: path.count }, (_, i) => path.dot(i));
    return { from, to, side, dots, shown, alpha: 1, seed, live: false };
  }

  // ------------------------------------------------------------ frames

  private invalidate() {
    this.dirty = true;
    this.loop?.wake();
  }

  /** Something in the cached background changed. */
  private inkChanged() {
    this.backDirty = true;
    this.invalidate();
  }

  private tween(dur: number, fn: (t: number) => void) {
    const done = this.tweens.add(dur, fn);
    this.invalidate();
    return done;
  }

  private frame = (now: number): number => {
    if (this.disposed) return 0;
    const animating = this.tweens.size > 0;
    this.tweens.advance(now);
    const breathing = this.pulseLayer.active && !this.reducedMotion;
    if (animating || this.dirty || breathing) this.render(now);
    if (this.tweens.size > 0) return 0;
    // Pulsing lesson targets breathe slowly (~12fps); static under reduced-motion.
    return breathing ? 80 : 60_000;
  };

  private render(now: number) {
    if (!this.w || !this.h) return;
    this.dirty = false;
    if (this.backDirty) this.drawBack();
    const { ctx, dpr } = this;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(this.back, 0, 0);
    if (this.pulseLayer.active) {
      ctx.globalAlpha = pulseAlpha(now / 1000, this.reducedMotion);
      this.pulseLayer.paint(ctx);
      ctx.globalAlpha = 1;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.drawTrails(ctx, true);
    this.drawPieces();
    if (this.crossLayer.active) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      this.crossLayer.paint(ctx);
    }
    if (!this.rendered) {
      this.rendered = true;
      this.firstFrameDone();
    }
  }

  private drawBack() {
    this.backDirty = false;
    const c = this.back;
    const W = this.canvas.width;
    const H = this.canvas.height;
    if (c.width !== W || c.height !== H) {
      c.width = W;
      c.height = H;
    }
    const ctx = c.getContext("2d")!;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(this.page, 0, 0);
    this.marksLayer.paint(ctx);
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    this.drawTrails(ctx, false);
    this.drawHints(ctx);
    this.drawCursor(ctx);
  }

  /** Draw in the 3D overlay's units around a point: 1 step = OV_PX. */
  private at(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    fn: (ctx: CanvasRenderingContext2D) => void
  ) {
    const [px, py] = this.point(x, y);
    const k = this.cell / OV_PX;
    ctx.save();
    ctx.translate(px, py);
    ctx.scale(k, k);
    fn(ctx);
    ctx.restore();
  }

  /** The trails being drawn (`live`) or the others. */
  private drawTrails(ctx: CanvasRenderingContext2D, live: boolean) {
    const k = this.cell / OV_PX;
    for (const t of this.trails) {
      if (t.live !== live) continue;
      const color = Art.sideColor(t.side);
      ctx.save();
      ctx.globalAlpha = t.alpha;
      Art.setSeed(t.seed);
      this.at(ctx, t.from[0], t.from[1], (c) =>
        Art.pencilCircle(c, 0, 0, 30, { color, width: 3, alpha: 0.7 })
      );
      ctx.fillStyle = color;
      ctx.globalAlpha = t.alpha * 0.85;
      const n = Math.floor(t.shown * t.dots.length);
      for (let i = 0; i < n; i++) {
        const d = t.dots[i]!;
        const [px, py] = this.point(d.x, d.y);
        ctx.beginPath();
        ctx.arc(px, py, d.r * k, 0, 6.3);
        ctx.fill();
      }
      ctx.restore();
    }
    if (this.dropMark && !live) {
      const { to, side } = this.dropMark;
      const color = Art.sideColor(side);
      Art.setSeed(to[0] * 17 + to[1] * 29 + 3);
      this.at(ctx, to[0], to[1], (c) =>
        Art.pencilCircle(c, 0, 0, 44, { color, width: 4, alpha: 0.8 })
      );
    }
  }

  private drawHints(ctx: CanvasRenderingContext2D) {
    const board = this.board;
    if (!this.check && !this.targets.length) return;
    const k = this.cell / OV_PX;
    ctx.save();
    ctx.scale(k, k);
    if (this.check) drawCheck(ctx, this.overlayPoint, this.check);
    if (board && this.targets.length) {
      const sel = this.selected && board[this.selected[1]]?.[this.selected[0]];
      drawTargets(
        ctx,
        this.overlayPoint,
        board,
        this.selected,
        this.targets,
        sel?.side ?? this.selectionSide
      );
    }
    ctx.restore();
  }

  private overlayPoint = (x: number, y: number): [number, number] => {
    const [px, py] = this.point(x, y);
    const s = OV_PX / this.cell;
    return [px * s, py * s];
  };

  /** Rows already have the right depth order. Only sort pieces in the air
   * (selection, mover and castling rook), not the whole board each frame. */
  private drawPieces() {
    const { board, flip, selected, popping, shaking, moving, fading } = this;
    if (!board) return;
    const lifted: {
      piece: Piece;
      x: number;
      y: number;
      lift: number;
      scale: number;
    }[] = [];
    const step = flip ? 1 : -1;
    for (let y = flip ? 0 : board.length - 1; board[y]; y += step) {
      const row = board[y]!;
      for (let x = 0; x < row.length; x++) {
        const piece = row[x];
        if (
          !piece ||
          (moving.length && moving.some((m) => m.piece.id === piece.id))
        )
          continue;
        const dx =
          shaking && shaking.square[0] === x && shaking.square[1] === y
            ? shaking.dx * -step
            : 0;
        const pop =
          popping && popping.square[0] === x && popping.square[1] === y
            ? popping.s
            : 0;
        if (selected && selected[0] === x && selected[1] === y)
          lifted.push({ piece, x: x + dx, y, lift: 0.12, scale: 1.06 + pop });
        else this.drawPiece(piece, x + dx, y, 0, 1 + pop);
      }
      if (fading && fading.at[1] === y) {
        this.ctx.globalAlpha = 1 - fading.t;
        this.drawPiece(fading.piece, fading.at[0], y, 0, 1 - 0.35 * fading.t);
        this.ctx.globalAlpha = 1;
      }
      // Before take-off a delayed rook is still level with the row.
      for (const m of moving)
        if (!m.hop && m.from[1] === y)
          this.drawPiece(m.piece, m.from[0], y, 0, 1);
    }
    for (const m of moving)
      if (m.hop)
        lifted.push({
          piece: m.piece,
          x: m.from[0] + (m.to[0] - m.from[0]) * m.t,
          y: m.from[1] + (m.to[1] - m.from[1]) * m.t,
          lift: m.hop,
          scale: 1 + m.hop * 0.25,
        });
    if (lifted.length > 1)
      lifted.sort((a, b) => a.lift - b.lift || step * (a.y - b.y));
    for (const m of lifted) this.drawPiece(m.piece, m.x, m.y, m.lift, m.scale);
  }

  private drawPiece(
    piece: Piece,
    x: number,
    y: number,
    lift: number,
    scale: number
  ) {
    const key = piece.side + piece.type;
    let img = this.sprites.get(key);
    if (!img) {
      img = flatSprite(
        this.variant,
        piece,
        this.spriteSize,
        this.shogiFaceStyle,
        this.flip
      );
      this.sprites.set(key, img);
    }
    const [px, py] = this.point(x, y);
    const size = (img.width / this.dpr) * scale;
    this.ctx.drawImage(
      img,
      px - size / 2,
      py - size / 2 - lift * this.cell,
      size,
      size
    );
  }

  private drawCursor(ctx: CanvasRenderingContext2D) {
    if (!this.cursor) return;
    const [x, y] = this.cursor;
    Art.setSeed(5);
    this.at(ctx, x, y, (c) =>
      Art.pencilCircle(c, 0, 0, 46, {
        color: "#1c7ed6",
        width: 4,
        alpha: 0.9,
      })
    );
  }

  // ------------------------------------------------------------ input

  private onClick = (e: MouseEvent) => {
    const rect = this.canvas.getBoundingClientRect();
    const sq = this.squareAt(e.clientX - rect.left, e.clientY - rect.top);
    if (sq) this.onSquareClick?.(sq);
  };

  /** Arrow keys move a cursor over the board (as seen), Enter / Space click it. */
  private onKey = (e: KeyboardEvent) => {
    const L = this.layout;
    const d = this.flip ? -1 : 1;
    const moves: Record<string, [number, number]> = {
      ArrowLeft: [-d, 0],
      ArrowRight: [d, 0],
      ArrowUp: [0, d],
      ArrowDown: [0, -d],
    };
    const step = moves[e.key];
    if (step) {
      e.preventDefault();
      const [x, y] = this.cursor ??
        this.selected ?? [Math.floor(L.files / 2), this.flip ? L.ranks - 1 : 0];
      this.cursor = [
        Math.min(L.files - 1, Math.max(0, x + (this.cursor ? step[0] : 0))),
        Math.min(L.ranks - 1, Math.max(0, y + (this.cursor ? step[1] : 0))),
      ];
      this.inkChanged();
    } else if ((e.key === "Enter" || e.key === " ") && this.cursor) {
      e.preventDefault();
      this.onSquareClick?.(this.cursor);
    }
  };

  private onBlur = () => {
    if (!this.cursor) return;
    this.cursor = null;
    this.inkChanged();
  };
}
