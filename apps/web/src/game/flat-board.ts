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
  type ChessPieceType,
  cloneBoard,
  DEFAULT_VARIANT,
  type Piece,
  pieceLabel,
  type Side,
  type Square,
  type Variant,
} from "@papergenerals/game";
import * as Art from "./art";
import { type BoardMark, drawMarks } from "./board/marks";
import { moveChanges } from "./board/move-diff";
import type { Designs, PaperLabels } from "./board-scene";
import type { BoardSurface } from "./board-surface";
import { makeCanvas, wipe } from "./canvas";
import type { CanvasLocale } from "./canvas-fonts";
import { loadShogiFace, onShogiFaceChange, type ShogiFaceStyle } from "./prefs";
import { SceneLoop } from "./scene-loop";
import { drawShogiPiece } from "./shogi-faces";
import { TweenQueue } from "./tween-queue";
import { type SafeInsets, viewport, ZERO_INSETS } from "./view-framing";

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
  // Compile stub for Shogi — Step 1B will finalize 9×9 flat board rendering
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

/** Overlay px per board step the 3D board's marks are drawn at (board/overlay.ts). */
const OV_PX = 96;
/** Disc size (board steps). */
const DISC = 0.86;
/** Highest backing pixel ratio. */
const MAX_DPR = 2;

const ease = (t: number) => t * t * (3 - 2 * t);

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
  private canvas: HTMLCanvasElement;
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
  private marksLayer: HTMLCanvasElement;
  private pulseLayer: HTMLCanvasElement;
  /** Crosses go over the pieces (a disc would hide the 「蹩马腿」 cross). */
  private crossLayer: HTMLCanvasElement;
  private hasCrosses = false;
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
  private pulsing = false;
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
    this.canvas = document.createElement("canvas");
    this.ctx = this.canvas.getContext("2d")!;
    this.page = makeCanvas(1, 1);
    this.back = makeCanvas(1, 1);
    this.marksLayer = makeCanvas(1, 1);
    this.pulseLayer = makeCanvas(1, 1);
    this.crossLayer = makeCanvas(1, 1);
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
    this.selected = square;
    this.selectionSide = side;
    this.targets = square || targets.length ? targets : [];
    this.inkChanged();
  }

  markLastMove(from: Square | null, to: Square, side: Side) {
    if (from) {
      this.dropMark = null;
      this.trails.push(this.trail(from, to, side, 1));
      this.trails = this.trails.slice(-1);
    } else {
      this.trails = [];
      this.dropMark = { to, side };
    }
    this.inkChanged();
  }

  clearTrails() {
    this.trails = [];
    this.dropMark = null;
    this.inkChanged();
  }

  setCheck(square: Square | null) {
    this.check = square;
    this.inkChanged();
  }

  setMarks(marks: readonly BoardMark[]) {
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
    if (!this.board) return;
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
    this.moving = [
      { piece, from, to, t: 0, hop: 0 },
      ...companions.map((c) => ({
        piece: before[c.from[1]]![c.from[0]]!,
        from: c.from,
        to: c.to,
        t: 0,
        hop: 0,
      })),
    ];
    const victim = captured && before[captured.at[1]]![captured.at[0]];
    this.fading = victim ? { piece: victim, at: captured.at, t: 0 } : null;
    const dur = Math.min(520, 260 + dist * 45);
    await this.tween(dur, (t) => {
      if (this.epoch !== epoch) return;
      const e = ease(t);
      trail.shown = e;
      const [main, ...others] = this.moving;
      if (main) {
        main.t = e;
        main.hop = Math.sin(Math.PI * e) * Math.min(0.45, 0.15 + dist * 0.05);
      }
      // The castling rook starts a beat later and lands with the king.
      const k = ease(Math.min(1, Math.max(0, (t - 0.25) / 0.75)));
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
    const popAt = to;
    await this.tween(160, (t) => {
      if (this.epoch === epoch)
        this.popping = { square: popAt, s: Math.sin(t * Math.PI) * 0.08 };
    });
    if (this.epoch === epoch) this.popping = null;
    this.invalidate();
  }

  async playDrop(to: Square, after: Board, onLand?: () => void): Promise<void> {
    const piece = after[to[1]]?.[to[0]];
    if (!piece) return;
    const epoch = ++this.epoch;
    this.board = cloneBoard(after);
    this.selected = null;
    this.targets = [];
    this.trails = [];
    this.dropMark = { to, side: piece.side };
    this.inkChanged();
    onLand?.();
    await this.tween(180, (t) => {
      if (this.epoch === epoch)
        this.popping = { square: to, s: Math.sin(t * Math.PI) * 0.14 };
    });
    if (this.epoch === epoch) this.popping = null;
    this.invalidate();
  }

  shake(square: Square) {
    void this.tween(380, (t) => {
      this.shaking = {
        square,
        dx: Math.sin(t * Math.PI * 4) * 0.08 * (1 - t),
      };
    }).then(() => {
      this.shaking = null;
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
    this.insets = insets;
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
    const W = Math.round(this.w * this.dpr);
    const H = Math.round(this.h * this.dpr);
    const k = (this.cell * this.dpr) / OV_PX;
    this.pulsing = false;
    this.hasCrosses = false;
    for (const c of [this.marksLayer, this.pulseLayer, this.crossLayer]) {
      if (c.width !== W || c.height !== H) {
        c.width = W || 1;
        c.height = H || 1;
      } else wipe(c.getContext("2d")!);
    }
    if (!this.marks.length || !this.cell) return;
    const mctx = this.marksLayer.getContext("2d")!;
    const pctx = this.pulseLayer.getContext("2d")!;
    const xctx = this.crossLayer.getContext("2d")!;
    for (const c of [mctx, pctx, xctx]) c.setTransform(k, 0, 0, k, 0, 0);
    const s = this.dpr / k;
    const point = (x: number, y: number): [number, number] => {
      const [px, py] = this.point(x, y);
      return [px * s, py * s];
    };
    const crosses = this.marks.filter((m) => m.kind === "cross");
    this.pulsing = drawMarks(
      mctx,
      pctx,
      this.marks.filter((m) => m.kind !== "cross"),
      point
    );
    if (crosses.length) {
      this.hasCrosses = true;
      drawMarks(xctx, xctx, crosses, point);
    }
    for (const c of [mctx, pctx, xctx]) c.setTransform(1, 0, 0, 1, 0, 0);
  }

  /** A piece's disc / koma with a soft shadow (cached per piece kind and size). */
  private sprite(side: Side, type: string): HTMLCanvasElement {
    const key =
      this._variant === "shogi"
        ? `shogi:${this.shogiFaceStyle}:${this.flip ? 1 : 0}:${side}:${type}`
        : side + type;
    let c = this.sprites.get(key);
    if (c) return c;
    const d = Math.max(8, this.spriteSize);
    const pad = Math.ceil(d * 0.12);
    c = makeCanvas(d + pad * 2, d + pad * 2);
    const ctx = c.getContext("2d")!;
    const r = d / 2;
    const cx = pad + r;
    const cy = pad + r;
    if (this._variant === "shogi") {
      ctx.save();
      ctx.translate(cx + d * 0.03, cy + d * 0.07);
      ctx.fillStyle = "rgba(70, 55, 35, 0.22)";
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 0.88, r * 0.9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      const rot = (side === "b" ? Math.PI : 0) + (this.flip ? Math.PI : 0);
      drawShogiPiece(
        ctx,
        type as Piece["type"],
        side,
        cx,
        cy,
        d * 0.96,
        this.shogiFaceStyle,
        rot
      );
      this.sprites.set(key, c);
      return c;
    }
    // Shadow: a soft ellipse a little below the disc (a gradient: canvas
    // `filter` is missing in older Safari).
    ctx.save();
    ctx.translate(cx + d * 0.03, cy + d * 0.08);
    ctx.scale(1, 0.92);
    const g = ctx.createRadialGradient(0, 0, r * 0.7, 0, 0, r * 1.1);
    g.addColorStop(0, "rgba(70, 55, 35, 0.32)");
    g.addColorStop(1, "rgba(70, 55, 35, 0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    // The disc's edge (its paper side), then the face.
    ctx.fillStyle = "#d9ccb0";
    ctx.beginPath();
    ctx.arc(cx, cy + d * 0.035, r, 0, Math.PI * 2);
    ctx.fill();
    Art.setSeed(key.charCodeAt(0) * 31 + key.charCodeAt(1));
    const faceSize = Math.max(64, Math.ceil(d * 1.5));
    const face =
      this._variant === "chess"
        ? Art.chessPieceFace(type as ChessPieceType, side, faceSize)
        : Art.pieceFace(
            pieceLabel(this._variant, side, type as Piece["type"]),
            side,
            faceSize
          );
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.clip();
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(face, cx - r, cy - r, d, d);
    ctx.restore();
    this.sprites.set(key, c);
    return c;
  }

  // ------------------------------------------------------------ trails

  private trail(from: Square, to: Square, side: Side, shown: number): Trail {
    const seed = Math.floor(Math.random() * 1e6);
    const dist = Math.hypot(to[0] - from[0], to[1] - from[1]);
    const n = Math.max(3, Math.round(dist * 4.2));
    const bend = (Math.random() > 0.5 ? 1 : -1) * Math.min(0.3, dist * 0.09);
    // A gentle curve (grid units) from one point to the other.
    const nx = -(to[1] - from[1]);
    const ny = to[0] - from[0];
    const nl = Math.hypot(nx, ny) || 1;
    const qx = (from[0] + to[0]) / 2 + (nx / nl) * bend;
    const qy = (from[1] + to[1]) / 2 + (ny / nl) * bend;
    const dots = Array.from({ length: n }, (_, i) => {
      const t = (i + 0.5) / n;
      return {
        x:
          (1 - t) ** 2 * from[0] +
          2 * (1 - t) * t * qx +
          t * t * to[0] +
          (Math.random() - 0.5) * 0.03,
        y:
          (1 - t) ** 2 * from[1] +
          2 * (1 - t) * t * qy +
          t * t * to[1] +
          (Math.random() - 0.5) * 0.03,
        r: 5 + Math.random() * 2.5,
      };
    });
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
    const breathing = this.pulsing && !this.reducedMotion;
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
    if (this.pulsing) {
      ctx.globalAlpha = this.reducedMotion
        ? 0.9
        : 0.72 + 0.28 * Math.sin((now / 1000) * 1.3) ** 2;
      ctx.drawImage(this.pulseLayer, 0, 0);
      ctx.globalAlpha = 1;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.drawTrails(ctx, true);
    this.drawPieces();
    if (this.hasCrosses) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.drawImage(this.crossLayer, 0, 0);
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
    if (this.marks.length) ctx.drawImage(this.marksLayer, 0, 0);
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
    if (this.check) {
      const [x, y] = this.check;
      Art.setSeed(x * 13 + y * 7 + 3);
      this.at(ctx, x, y, (c) => {
        Art.pencilCircle(c, 0, 0, 50, {
          color: "#e03131",
          width: 6,
          alpha: 0.85,
        });
        Art.pencilCircle(c, 0, 0, 43, {
          color: "#e03131",
          width: 3,
          alpha: 0.5,
        });
      });
    }
    if (!board || (!this.selected && !this.targets.length)) return;
    const sel = this.selected
      ? board[this.selected[1]]?.[this.selected[0]]
      : null;
    const side = sel?.side ?? this.selectionSide;
    Art.setSeed(
      this.selected ? this.selected[0] * 10 + this.selected[1] + 7 : 41
    );
    for (const [x, y] of this.targets)
      this.at(ctx, x, y, (c) => {
        if (board[y]![x])
          Art.pencilCircle(c, 0, 0, 52, {
            color: "#e03131",
            width: 5,
            alpha: 0.9,
          });
        else
          Art.pencilCircle(c, 0, 0, 16, {
            color: Art.sideColor(side),
            width: 4,
            alpha: 0.7,
          });
      });
  }

  private drawPieces() {
    const board = this.board;
    if (!board) return;
    const { ctx, cell } = this;
    const movingIds = new Set(this.moving.map((m) => m.piece.id));
    const items: {
      piece: Piece;
      x: number;
      y: number;
      lift: number;
      scale: number;
      alpha: number;
    }[] = [];
    board.forEach((row, y) =>
      row.forEach((p, x) => {
        if (!p || movingIds.has(p.id)) return;
        const selected =
          !!this.selected && this.selected[0] === x && this.selected[1] === y;
        const shaking =
          this.shaking &&
          this.shaking.square[0] === x &&
          this.shaking.square[1] === y;
        const pop =
          this.popping &&
          this.popping.square[0] === x &&
          this.popping.square[1] === y
            ? this.popping.s
            : 0;
        items.push({
          piece: p,
          x: x + (shaking ? this.shaking!.dx * (this.flip ? -1 : 1) : 0),
          y,
          lift: selected ? 0.12 : 0,
          scale: (selected ? 1.06 : 1) + pop,
          alpha: 1,
        });
      })
    );
    if (this.fading) {
      const f = this.fading;
      items.push({
        piece: f.piece,
        x: f.at[0],
        y: f.at[1],
        lift: 0,
        scale: 1 - 0.35 * f.t,
        alpha: 1 - f.t,
      });
    }
    for (const m of this.moving)
      items.push({
        piece: m.piece,
        x: m.from[0] + (m.to[0] - m.from[0]) * m.t,
        y: m.from[1] + (m.to[1] - m.from[1]) * m.t,
        lift: m.hop,
        scale: 1 + m.hop * 0.25,
        alpha: 1,
      });
    // Lower on screen in front; moving and lifted pieces on top.
    items.sort((a, b) => {
      const ay = this.point(a.x, a.y)[1];
      const by = this.point(b.x, b.y)[1];
      return a.lift - b.lift || ay - by;
    });
    for (const it of items) {
      const img = this.sprite(it.piece.side, it.piece.type);
      const [px, py] = this.point(it.x, it.y);
      const size = (img.width / this.dpr) * it.scale;
      ctx.globalAlpha = it.alpha;
      ctx.drawImage(
        img,
        px - size / 2,
        py - size / 2 - it.lift * cell,
        size,
        size
      );
    }
    ctx.globalAlpha = 1;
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
