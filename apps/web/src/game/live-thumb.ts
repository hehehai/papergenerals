/**
 * 「正在对局」 thumbnails (观战 W3): a small hand-drawn 2D board with the
 * position of a listed game — pencil lines, hatched squares / river, classic
 * piece discs (art/pieces.ts), the last move marked with a highlighter. No
 * three.js, no rules: the position comes as `boardText` (packages/game
 * live-games.ts). The empty board and every piece disc are drawn once per
 * page and reused, so a thumbnail is a few image copies.
 */
import {
  type ChessPieceType,
  PIECE_NAMES,
  type PieceType,
  parseBoardText,
  parseLastMove,
  type Side,
  type Variant,
  type XiangqiPieceType,
} from "@papergenerals/game";
import { withoutExt } from "./canvas-fonts";
import { FONTS } from "./art/fonts";
import {
  type Ctx,
  hatch,
  INK,
  pencil,
  type PencilOptions,
  setSeed,
} from "./art/pencil";
import { chessGlyph, pieceFace } from "./art/pieces";
import { makeCanvas } from "./canvas";
import { drawShogiPiece } from "./shogi-faces";

/** CSS width of every thumbnail (both games). */
export const THUMB_WIDTH = 128;

interface Layout {
  /** CSS size. */
  w: number;
  h: number;
  /** Pixels per cell (chess square / xiangqi gap between lines). */
  cell: number;
  /** Top-left of the grid (chess: square a8's corner; xiangqi: point x 0, y 9). */
  ox: number;
  oy: number;
}

const LAYOUTS: Record<Variant, Layout> = (() => {
  const chessCell = (THUMB_WIDTH - 8) / 8; // 15
  const shogiCell = (THUMB_WIDTH - 8) / 9;
  const xqMargin = 10;
  const xqCell = (THUMB_WIDTH - 2 * xqMargin) / 8; // 13.5
  return {
    chess: {
      w: THUMB_WIDTH,
      h: THUMB_WIDTH,
      cell: chessCell,
      ox: 4,
      oy: 4,
    },
    xiangqi: {
      w: THUMB_WIDTH,
      h: Math.round(9 * xqCell + 2 * xqMargin),
      cell: xqCell,
      ox: xqMargin,
      oy: xqMargin,
    },
    shogi: {
      w: THUMB_WIDTH,
      h: THUMB_WIDTH,
      cell: shogiCell,
      ox: 4,
      oy: 4,
    },
  };
})();

/** The CSS size of a thumbnail of this game. */
export const thumbSize = (variant: Variant) => {
  const { w, h } = LAYOUTS[variant];
  return { w, h };
};

/** Pixel centre of a square / point (x file, y rank; the first side at the bottom). */
function centre(variant: Variant, x: number, y: number): [number, number] {
  const L = LAYOUTS[variant];
  if (variant === "chess")
    return [L.ox + (x + 0.5) * L.cell, L.oy + (7 - y + 0.5) * L.cell];
  if (variant === "shogi")
    return [L.ox + (x + 0.5) * L.cell, L.oy + (8 - y + 0.5) * L.cell];
  return [L.ox + x * L.cell, L.oy + (9 - y) * L.cell];
}

// ------------------------------------------------------------ the empty boards

function drawChessGrid(ctx: Ctx) {
  const { ox, oy, cell } = LAYOUTS.chess;
  const size = cell * 8;
  for (let y = 0; y < 8; y++)
    for (let x = 0; x < 8; x++) {
      if ((x + y) % 2 !== 0) continue; // a1 (x 0, y 0) is dark
      const l = ox + x * cell;
      const t = oy + (7 - y) * cell;
      hatch(
        ctx,
        (c) => c.rect(l + 0.5, t + 0.5, cell - 1, cell - 1),
        [l, t, l + cell, t + cell],
        {
          color: "#6a5d50",
          spacing: 2.2,
          angle: -0.85,
          width: 0.7,
          alpha: 0.4,
        }
      );
    }
  const line: PencilOptions = {
    color: "#4a4038",
    width: 0.6,
    amp: 0.25,
    alpha: 0.6,
    passes: 1,
  };
  for (let i = 1; i < 8; i++) {
    pencil(
      ctx,
      [
        [ox, oy + i * cell],
        [ox + size, oy + i * cell],
      ],
      line
    );
    pencil(
      ctx,
      [
        [ox + i * cell, oy],
        [ox + i * cell, oy + size],
      ],
      line
    );
  }
  pencil(
    ctx,
    [
      [ox, oy],
      [ox + size, oy],
      [ox + size, oy + size],
      [ox, oy + size],
      [ox, oy],
    ],
    { ...line, width: 1.3, alpha: 0.85, passes: 2, overshoot: 2 }
  );
}

function drawXiangqiGrid(ctx: Ctx) {
  const { ox, oy, cell } = LAYOUTS.xiangqi;
  const P = (x: number, y: number): [number, number] => [
    ox + x * cell,
    oy + (9 - y) * cell,
  ];
  const line: PencilOptions = {
    color: "#4a4038",
    width: 0.7,
    amp: 0.25,
    alpha: 0.75,
    passes: 1,
  };
  // the river (楚河 漢界): light blue hatching, no words at this size
  hatch(
    ctx,
    (c) => c.rect(ox, oy + 4 * cell, 8 * cell, cell),
    [ox, oy + 4 * cell, ox + 8 * cell, oy + 5 * cell],
    {
      color: "#4dabf7",
      spacing: 2.4,
      angle: -0.25,
      alpha: 0.3,
      width: 0.6,
    }
  );
  for (let y = 0; y <= 9; y++) pencil(ctx, [P(0, y), P(8, y)], line);
  for (let x = 0; x <= 8; x++) {
    if (x === 0 || x === 8) pencil(ctx, [P(x, 0), P(x, 9)], line);
    else {
      pencil(ctx, [P(x, 0), P(x, 4)], line);
      pencil(ctx, [P(x, 5), P(x, 9)], line);
    }
  }
  for (const y0 of [0, 7]) {
    pencil(ctx, [P(3, y0), P(5, y0 + 2)], line);
    pencil(ctx, [P(5, y0), P(3, y0 + 2)], line);
  }
  const m = cell * 0.3;
  const [L, T] = [ox - m, oy - m];
  const [R, B] = [ox + 8 * cell + m, oy + 9 * cell + m];
  pencil(
    ctx,
    [
      [L, T],
      [R, T],
      [R, B],
      [L, B],
      [L, T],
    ],
    {
      ...line,
      width: 1.3,
      alpha: 0.85,
      passes: 2,
      overshoot: 2,
    }
  );
}

const boards = new Map<string, HTMLCanvasElement>();

function drawShogiGrid(ctx: Ctx) {
  const { ox, oy, cell } = LAYOUTS.shogi;
  const size = cell * 9;
  ctx.fillStyle = "rgba(232, 206, 158, 0.3)";
  ctx.fillRect(ox, oy, size, size);
  const line: PencilOptions = { color: "#4a4038", width: 0.55, amp: 0.2 };
  for (let i = 1; i < 9; i++) {
    pencil(
      ctx,
      [
        [ox, oy + i * cell],
        [ox + size, oy + i * cell],
      ],
      line
    );
    pencil(
      ctx,
      [
        [ox + i * cell, oy],
        [ox + i * cell, oy + size],
      ],
      line
    );
  }
  pencil(
    ctx,
    [
      [ox, oy],
      [ox + size, oy],
      [ox + size, oy + size],
      [ox, oy + size],
      [ox, oy],
    ],
    { ...line, width: 1.1 }
  );
  ctx.fillStyle = "#3f362f";
  for (const gx of [3, 6]) {
    for (const gy of [3, 6]) {
      ctx.beginPath();
      ctx.arc(ox + gx * cell, oy + gy * cell, 1.3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

/** The empty board of a game at `dpr` (drawn once per page). */
function emptyBoard(variant: Variant, dpr: number): HTMLCanvasElement {
  const key = `${variant}@${dpr}`;
  let c = boards.get(key);
  if (c) return c;
  const { w, h } = LAYOUTS[variant];
  c = makeCanvas(w * dpr, h * dpr);
  const ctx = c.getContext("2d")!;
  ctx.scale(dpr, dpr);
  ctx.fillStyle = "#fbf6ea";
  ctx.fillRect(0, 0, w, h);
  setSeed(variant === "chess" ? 811 : variant === "shogi" ? 733 : 977);
  if (variant === "chess") drawChessGrid(ctx);
  else if (variant === "shogi") drawShogiGrid(ctx);
  else drawXiangqiGrid(ctx);
  boards.set(key, c);
  return c;
}

// ------------------------------------------------------------ pieces

const faces = new Map<string, HTMLCanvasElement>();
/** Disc pictures are drawn this big and scaled down (smooth pencil lines). */
const FACE_PX = 96;

/**
 * A piece's picture: a xiangqi disc with its 汉字, or — like a chess
 * diagram — the bare chess silhouette (a disc ring would leave it too
 * small to read at this size).
 */
function face(variant: Variant, side: Side, type: string): HTMLCanvasElement {
  const key = `${variant}${side}${type}`;
  let c = faces.get(key);
  if (!c) {
    setSeed(type.charCodeAt(0) * 31 + (side === "r" ? 1 : 2));
    if (variant === "chess") {
      c = makeCanvas(FACE_PX, FACE_PX);
      const h = FACE_PX / 2;
      chessGlyph(
        c.getContext("2d")!,
        type as ChessPieceType,
        side,
        h,
        h + 1,
        FACE_PX * 0.94
      );
    } else if (variant === "shogi") {
      c = makeCanvas(FACE_PX, FACE_PX);
      drawShogiPiece(
        c.getContext("2d")!,
        type as PieceType,
        side,
        FACE_PX / 2,
        FACE_PX / 2,
        FACE_PX * 0.96,
        "kanji"
      );
    } else
      c = pieceFace(PIECE_NAMES[side][type as XiangqiPieceType], side, FACE_PX);
    faces.set(key, c);
  }
  return c;
}

let xiangqiFont: Promise<unknown> | null = null;
/** The brush face of the 汉字 on xiangqi discs (only those glyphs load). */
function loadXiangqiFont() {
  if (typeof document === "undefined" || !document.fonts)
    return Promise.resolve();
  xiangqiFont ??= document.fonts
    .load(`40px ${withoutExt(FONTS.brush)}`, "帅仕相马车炮兵将士象卒") // i18n-keep: glyphs to load
    .catch(() => undefined);
  return xiangqiFont;
}

/** A small disc's round mask (the faces are square pictures). */
function drawDisc(
  ctx: Ctx,
  img: HTMLCanvasElement,
  cx: number,
  cy: number,
  d: number
) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, d / 2, 0, Math.PI * 2);
  ctx.closePath();
  ctx.shadowColor = "rgba(60, 45, 30, 0.35)";
  ctx.shadowOffsetY = 0.8;
  ctx.shadowBlur = 1.2;
  ctx.fillStyle = "#f7f1e3";
  ctx.fill();
  ctx.shadowColor = "transparent";
  ctx.clip();
  ctx.drawImage(img, cx - d / 2, cy - d / 2, d, d);
  ctx.restore();
}

export interface ThumbPosition {
  variant: Variant;
  /** `boardText`. */
  board: string;
  /** `lastMoveText` ("" none). */
  last: string;
}

/**
 * Pixels per CSS layout pixel for a canvas shown `cssWidth` wide: the
 * screen's density (at most 2) times its size against THUMB_WIDTH, in
 * quarter steps (the empty boards are cached per scale).
 */
export function thumbScale(cssWidth: number, dpr: number) {
  const k = (Math.min(2, dpr || 1) * (cssWidth || THUMB_WIDTH)) / THUMB_WIDTH;
  return Math.min(4, Math.max(1, Math.ceil(k * 4) / 4));
}

/**
 * Draw a position onto `canvas` at `scale` (its pixel size is set here:
 * layout size × scale). Returns false when the position does not fit the
 * game (the canvas shows the empty board).
 */
export async function drawLiveThumb(
  canvas: HTMLCanvasElement,
  pos: ThumbPosition,
  scale = thumbScale(canvas.clientWidth, globalThis.devicePixelRatio)
): Promise<boolean> {
  const { variant } = pos;
  if (variant === "xiangqi") await loadXiangqiFont();
  const { w, h, cell } = LAYOUTS[variant];
  canvas.width = Math.round(w * scale);
  canvas.height = Math.round(h * scale);
  const ctx = canvas.getContext("2d");
  if (!ctx) return false;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.drawImage(emptyBoard(variant, scale), 0, 0);
  ctx.scale(scale, scale);
  const pieces = parseBoardText(pos.board, variant);
  if (!pieces) return false;
  // the last move: a highlighter dab on both ends (under the pieces)
  const last = parseLastMove(pos.last, variant);
  if (last) {
    ctx.save();
    ctx.fillStyle = "#ffd43b";
    for (const [sq, alpha] of [
      [last.from, 0.4],
      [last.to, 0.7],
    ] as const) {
      if (!sq) continue;
      const [cx, cy] = centre(variant, sq[0], sq[1]);
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.ellipse(cx, cy, cell * 0.56, cell * 0.5, -0.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
  ctx.imageSmoothingQuality = "high";
  const d = cell * (variant === "chess" || variant === "shogi" ? 0.96 : 0.9);
  for (const p of pieces) {
    const [cx, cy] = centre(variant, p.square[0], p.square[1]);
    const img = face(variant, p.side, p.type);
    if (variant === "chess" || variant === "shogi")
      ctx.drawImage(img, cx - d / 2, cy - d / 2, d, d);
    else drawDisc(ctx, img, cx, cy, d);
  }
  if (last && variant === "xiangqi") {
    // a pencil ring round the piece that just moved
    const [cx, cy] = centre(variant, last.to[0], last.to[1]);
    ctx.save();
    ctx.strokeStyle = INK.pencil;
    ctx.globalAlpha = 0.55;
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.arc(cx, cy, d / 2 + 1.2, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  return true;
}
