/**
 * The home page's demo board: three short openings and a page turn, all
 * on one board (setVariant redraws the paper in place). Replay fixed moves
 * here; check every frame against the rules in home-demo.test.ts, not on
 * each visitor's phone.
 */
import {
  type Board,
  cloneBoard,
  DEFAULT_SET,
  emptyBoardOf,
  initialBoard,
  initialShogiPosition,
  type PieceType,
  type Square,
  squareOf,
  type Variant,
} from "@papergenerals/game";
import { loadGameFonts } from "./art";
import type { PaperLabels } from "./board-scene";
import type { BoardSurface } from "./board-surface";
import type { CanvasLocale } from "./canvas-fonts";

/** 中国象棋: 炮二平五 马8进7 马二进三 车9平8 车一平二 马2进3 炮五进四 马7进5. */
const XIANGQI_MOVES: [Square, Square][] = [
  [
    [7, 2],
    [4, 2],
  ],
  [
    [7, 9],
    [6, 7],
  ],
  [
    [7, 0],
    [6, 2],
  ],
  [
    [8, 9],
    [7, 9],
  ],
  [
    [8, 0],
    [7, 0],
  ],
  [
    [1, 9],
    [2, 7],
  ],
  [
    [4, 2],
    [4, 6],
  ],
  [
    [6, 7],
    [4, 6],
  ],
];

/** 国际象棋, Italian Game: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.O-O Nf6 5.d3 O-O. */
const CHESS_MOVES = "e2e4 e7e5 g1f3 b8c6 f1c4 f8c5 e1g1 g8f6 d2d3 e8g8";

/** 日本将棋, Yagura opening: ☗7六歩 ☖3四歩 ☗2六歩 ☖8四歩 ☗2五歩 ☖8五歩 ☗7八金 ☖3二金. */
const SHOGI_MOVES: [Square, Square][] = [
  [
    [2, 2],
    [2, 3],
  ],
  [
    [6, 6],
    [6, 5],
  ],
  [
    [7, 2],
    [7, 3],
  ],
  [
    [1, 6],
    [1, 5],
  ],
  [
    [7, 3],
    [7, 4],
  ],
  [
    [1, 5],
    [1, 4],
  ],
  [
    [3, 0],
    [2, 1],
  ],
  [
    [5, 8],
    [6, 7],
  ],
];

/** The same stable ids as ChessGame (a1 through h8), without chess.js. */
function chessStart() {
  const board = emptyBoardOf(8, 8);
  let id = 0;
  for (const y of [0, 1, 6, 7]) {
    const rank = y === 0 || y === 7 ? "RNBQKBNR" : "PPPPPPPP";
    board[y] = Array.from(rank, (type) => ({
      type: type as PieceType,
      side: y < 2 ? "r" : "b",
      id: id++,
    }));
  }
  return board;
}

/** Animation keyframes, not a rules engine. Moving pieces keep their ids. */
export function demoFrame(
  board: Board,
  from: Square,
  to: Square,
  promoteTo?: PieceType
) {
  const after = cloneBoard(board);
  const rank = after[from[1]]!;
  const piece = rank[from[0]]!;
  rank[from[0]] = null;
  after[to[1]]![to[0]] = promoteTo ? { ...piece, type: promoteTo } : piece;
  // Both O-O moves in the Italian Game: the rook animates with the king.
  if (piece.type === "K" && to[0] - from[0] === 2) {
    rank[5] = rank[7]!;
    rank[7] = null;
  }
  return after;
}

/** The initial board and complete animation frames of this opening. */
export function demoGame(variant: Variant) {
  const start =
    variant === "xiangqi"
      ? initialBoard()
      : variant === "shogi"
        ? initialShogiPosition().board
        : chessStart();
  const line: [Square, Square][] =
    variant === "xiangqi"
      ? XIANGQI_MOVES
      : variant === "shogi"
        ? SHOGI_MOVES
        : CHESS_MOVES.split(" ").map((u) => [
            squareOf(u),
            squareOf(u.slice(2)),
          ]);
  let board = start;
  const moves = line.map(([from, to]) => {
    board = demoFrame(board, from, to);
    return { from, to, after: board };
  });
  return { start, moves };
}

export interface HomeDemoOptions {
  scene: BoardSurface;
  /** A canvas laid over the board (hidden): the page that turns. */
  cover: HTMLCanvasElement;
  /** The words on the paper per variant (board.content.ts). */
  labels: Record<Variant, PaperLabels>;
  locale: CanvasLocale;
  /** Alternate the games by itself (off under prefers-reduced-motion). */
  auto: boolean;
  /** Turn the page when switching (else switch at once). */
  animate: boolean;
  /** The game now on the board (for the note and the chips). */
  onVariant: (variant: Variant) => void;
}

export interface HomeDemo {
  /** Switch to this game now (the chips under the board). */
  show(variant: Variant): void;
  /** Stop advancing the demo while its board is offscreen or the tab is hidden. */
  setPaused(paused: boolean): void;
  stop(): void;
  /** How long the page takes to turn (ms; screenshots slow it down). */
  turnMs: number;
  /** Pages turned so far (tests). */
  switches: number;
  scene: BoardSurface;
}

const MOVE_GAP = 1800;
const END_PAUSE = 2500;

export function startHomeDemo(opts: HomeDemoOptions): HomeDemo {
  const { scene, cover } = opts;
  const games = new Map<Variant, ReturnType<typeof demoGame>>();
  const gameOf = (v: Variant) => {
    let g = games.get(v);
    if (!g) {
      g = demoGame(v);
      games.set(v, g);
    }
    return g;
  };
  let stopped = false;
  /** The game on the board now / asked for with show(). */
  let current: Variant = scene.variant;
  let wanted: Variant | null = null;
  let paused = false;
  let wake: (() => void) | null = null;
  let resume: (() => void) | null = null;
  const waitUntilActive = async () => {
    while (paused && !stopped)
      await new Promise<void>((resolve) => {
        resume = resolve;
      });
  };
  const sleep = (ms: number) =>
    new Promise<void>((resolve) => {
      const done = () => {
        clearTimeout(timer);
        wake = null;
        resolve();
      };
      const timer = setTimeout(done, ms);
      wake = done;
    });
  const interrupted = () => stopped || wanted !== null;

  /** Lay a game out on the scene (its start position, no trails). */
  const setUp = (variant: Variant) => {
    const t0 = performance.now();
    if (scene.variant !== variant)
      scene.setVariant(variant, opts.labels[variant]);
    scene.setPosition(gameOf(variant).start, { r: [], b: [] });
    scene.clearTrails();
    current = variant;
    // How long the switch blocks the page (see devtools / tests).
    performance.measure(`pg-demo-setup-${variant}`, { start: t0 });
  };

  const switchTo = async (variant: Variant) => {
    const labels = opts.labels[variant];
    // The new page's words must be in the font before it is drawn.
    await loadGameFonts(
      opts.locale,
      labels.title + labels.motto + labels.redFirst
    );
    await waitUntilActive();
    if (stopped) return;
    // Nobody would see the page turn (scrolled away, tab in the background).
    const r = (cover.parentElement ?? cover).getBoundingClientRect();
    const seen =
      !document.hidden &&
      r.bottom > 0 &&
      r.top < window.innerHeight &&
      r.width > 0 &&
      r.height > 0;
    if (!opts.animate || !seen) {
      setUp(variant);
      opts.onVariant(variant);
      demo.switches++;
      return;
    }
    const snap = scene.snapshot();
    cover.width = snap.width;
    cover.height = snap.height;
    const ctx = cover.getContext("2d")!;
    ctx.drawImage(snap, 0, 0);
    cover.hidden = false;
    // Under the still page: the new board (paper, pieces, framing).
    setUp(variant);
    opts.onVariant(variant);
    // Let the scene draw (and upload its textures) before the page moves.
    await frames(2);
    await turnPage(ctx, snap, demo.turnMs, () => stopped || paused);
    cover.hidden = true;
    demo.switches++;
  };

  const run = async (first: Variant) => {
    let variant = first;
    for (;;) {
      await waitUntilActive();
      if (stopped) return;
      if (scene.variant !== variant) await switchTo(variant);
      else {
        setUp(variant);
        opts.onVariant(variant);
      }
      if (stopped) return;
      for (const m of gameOf(variant).moves) {
        await waitUntilActive();
        if (stopped) return;
        await sleep(MOVE_GAP);
        await waitUntilActive();
        if (interrupted()) break;
        await scene.playMove(m.from, m.to, undefined, m.after);
      }
      if (!interrupted()) {
        await waitUntilActive();
        await sleep(END_PAUSE);
      }
      await waitUntilActive();
      if (wanted) {
        variant = wanted;
        wanted = null;
      } else if (opts.auto) {
        variant =
          variant === "chess"
            ? "xiangqi"
            : variant === "xiangqi"
              ? "shogi"
              : "chess";
      }
    }
  };

  const demo: HomeDemo = {
    turnMs: 1000,
    switches: 0,
    scene,
    show(variant) {
      if (stopped || (variant === current && wanted === null)) return;
      wanted = variant;
      wake?.();
    },
    setPaused(value) {
      if (stopped || paused === value) return;
      paused = value;
      if (paused) wake?.();
      else {
        resume?.();
        resume = null;
      }
    },
    stop() {
      stopped = true;
      wake?.();
      resume?.();
      cover.hidden = true;
    },
  };
  // The board starts as BoardView's variant (DEFAULT_VARIANT: chess).
  scene.setDesigns({ r: DEFAULT_SET, b: DEFAULT_SET });
  void run(scene.variant);
  return demo;
}

const frames = (n: number) =>
  new Promise<void>((resolve) => {
    const step = () => (--n <= 0 ? resolve() : requestAnimationFrame(step));
    requestAnimationFrame(step);
  });

type Pt = [number, number];

/** The part of a polygon on the side of the line where `(p − m)·n ≥ 0`. */
function clipHalf(poly: Pt[], m: Pt, n: Pt): Pt[] {
  const d = (p: Pt) => (p[0] - m[0]) * n[0] + (p[1] - m[1]) * n[1];
  const out: Pt[] = [];
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i]!;
    const b = poly[(i + 1) % poly.length]!;
    const da = d(a);
    const db = d(b);
    if (da >= 0) out.push(a);
    if (da >= 0 !== db >= 0) {
      const t = da / (da - db);
      out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
    }
  }
  return out;
}

function trace(ctx: CanvasRenderingContext2D, poly: Pt[]) {
  ctx.beginPath();
  poly.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
}

const easeInOut = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;

/**
 * The old page peels off from the bottom-right corner to the top-left: the
 * part still lying flat shows the old board, the folded flap shows the back
 * of the paper (the drawing faintly through it) and a soft shadow falls on
 * the new board along the fold.
 */
function turnPage(
  ctx: CanvasRenderingContext2D,
  page: HTMLCanvasElement,
  duration: number,
  cancelled: () => boolean
) {
  const W = page.width;
  const H = page.height;
  const rect: Pt[] = [
    [0, 0],
    [W, 0],
    [W, H],
    [0, H],
  ];
  const k = Math.min(W, H) / 400; // shadow / line sizes per canvas size
  return new Promise<void>((resolve) => {
    const t0 = performance.now();
    const step = (now: number) => {
      if (cancelled()) return resolve();
      const t = Math.min(1, (now - t0) / duration);
      const e = easeInOut(t);
      // The corner (W, H) is pulled to P, a little off the diagonal so the
      // fold is not perfectly straight-on; at the end the fold has passed
      // the top-left corner.
      const px = W - 2.15 * W * e;
      const py = H - 2.15 * H * e + Math.sin(Math.PI * e) * H * 0.18;
      const cx = W;
      const cy = H;
      const m: Pt = [(px + cx) / 2, (py + cy) / 2];
      let nx = px - cx;
      let ny = py - cy;
      const len = Math.hypot(nx, ny) || 1;
      nx /= len;
      ny /= len;
      const n: Pt = [nx, ny];
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, W, H);
      if (t < 1) {
        const flat = clipHalf(rect, m, n);
        const lifted = clipHalf(rect, m, [-nx, -ny]);
        // Shadow of the lifted page on the new board, along the fold.
        if (lifted.length) {
          ctx.save();
          trace(ctx, lifted);
          ctx.clip();
          const g = ctx.createLinearGradient(
            m[0],
            m[1],
            m[0] - nx * 46 * k,
            m[1] - ny * 46 * k
          );
          g.addColorStop(0, "rgba(60,45,30,0.32)");
          g.addColorStop(1, "rgba(60,45,30,0)");
          ctx.fillStyle = g;
          ctx.fillRect(0, 0, W, H);
          ctx.restore();
        }
        // The old page still lying flat.
        if (flat.length) {
          ctx.save();
          trace(ctx, flat);
          ctx.clip();
          ctx.drawImage(page, 0, 0);
          ctx.restore();
        }
        // The flap: the lifted part mirrored over the fold line.
        if (lifted.length) {
          const dm = m[0] * nx + m[1] * ny;
          const a = 1 - 2 * nx * nx;
          const b = -2 * nx * ny;
          const d = 1 - 2 * ny * ny;
          const mirror = (p: Pt): Pt => [
            a * p[0] + b * p[1] + 2 * dm * nx,
            b * p[0] + d * p[1] + 2 * dm * ny,
          ];
          const flap = lifted.map(mirror);
          ctx.save();
          ctx.shadowColor = "rgba(40,30,20,0.35)";
          ctx.shadowBlur = 18 * k;
          ctx.shadowOffsetX = nx * 4 * k;
          ctx.shadowOffsetY = ny * 4 * k;
          trace(ctx, flap);
          const back = ctx.createLinearGradient(
            m[0],
            m[1],
            m[0] + nx * len * 0.5,
            m[1] + ny * len * 0.5
          );
          back.addColorStop(0, "#fffaf0");
          back.addColorStop(1, "#ebe0c8");
          ctx.fillStyle = back;
          ctx.fill();
          ctx.restore();
          // The drawing shows faintly through the paper, mirrored.
          ctx.save();
          trace(ctx, flap);
          ctx.clip();
          ctx.globalAlpha = 0.13;
          ctx.setTransform(a, b, b, d, 2 * dm * nx, 2 * dm * ny);
          ctx.drawImage(page, 0, 0);
          ctx.restore();
          // A pencil edge around the flap.
          ctx.save();
          trace(ctx, flap);
          ctx.strokeStyle = "rgba(90,74,58,0.55)";
          ctx.lineWidth = 1.6 * k;
          ctx.lineJoin = "round";
          ctx.stroke();
          ctx.restore();
        }
      }
      if (t >= 1) resolve();
      else requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });
}
