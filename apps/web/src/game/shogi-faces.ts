/**
 * Hand-drawn Shogi piece faces (14 pieces, zero web-font dependency):
 * - "kanji": classic brush-style kanji SVG paths (玉/王, 飛/龍, 角/馬, 金, 銀/全, 桂/圭, 香/杏, 歩/と)
 * - "intl": international movement-dot / ray-arrow icons so children and beginners
 *   worldwide can read every piece's moves in seconds.
 *
 * Shared by the 3D wedge standees, 2D flat board, live thumbnails, hand racks
 * (驹台), and promotion picker.
 */
import type { PieceType, ShogiPieceType, Side } from "@papergenerals/game";
import { isPromotedShogiPiece } from "@papergenerals/game";
import type { ShogiFaceStyle } from "./prefs";

/** Pentagon silhouette of a traditional Shogi koma, pointing up (-y), in [0..1]×[0..1]. */
export const SHOGI_KOMA_POLY: readonly (readonly [number, number])[] = [
  [0.5, 0.05],
  [0.83, 0.21],
  [0.91, 0.94],
  [0.09, 0.94],
  [0.17, 0.21],
];

/** Pentagon SVG polygon points string in a 100×100 viewBox. */
export const SHOGI_KOMA_SVG_POINTS = SHOGI_KOMA_POLY.map(
  ([x, y]) => `${Math.round(x * 100)},${Math.round(y * 100)}`
).join(" ");

export interface ShogiPalette {
  /** Warm paper/wood fill of the koma face. */
  fill: string;
  /** Subtle inner tint for promoted pieces. */
  promotedFill: string;
  /** Border ink colour distinguishing Sente (r) and Gote (b). */
  border: string;
  /** Main glyph ink colour. */
  ink: string;
  /** Promoted crimson ink colour. */
  promotedInk: string;
  /** Small crown accent on promoted pieces. */
  crown: string;
}

export const SHOGI_PALETTE: Record<Side, ShogiPalette> = {
  // Sente (first player): warm hinoki paper + terracotta red-brown ink
  r: {
    fill: "#fbf4e3",
    promotedFill: "#fff4e6",
    border: "#a63a2b",
    ink: "#2c221b",
    promotedInk: "#c92a2a",
    crown: "#d99100",
  },
  // Gote (second player): crisp cool paper + slate indigo ink
  b: {
    fill: "#eef3f9",
    promotedFill: "#f7eff2",
    border: "#2e4d80",
    ink: "#1c2a42",
    promotedInk: "#c92a2a",
    crown: "#d99100",
  },
};

/**
 * Hand-drawn stroke paths in a 100×100 viewBox (centered around x=50, y=58
 * so the glyph sits comfortably inside the pentagon below the top point).
 * Zero font dependencies: crisp on every OS and never inflates web fonts.
 */
const KANJI_PATHS: Record<ShogiPieceType | "K_SENTE", string> = {
  // 王 (Gote King)
  K: "M30 37 H70 M34 57 H66 M26 78 H74 M50 37 V78",
  // 玉 (Sente King: 王 + dot)
  K_SENTE: "M30 37 H70 M34 57 H66 M26 78 H74 M50 37 V78 M61 65 L67 71",
  // 飛 (Rook)
  R: "M30 34 H66 Q65 44 73 47 M50 34 V82 M33 48 H64 M28 59 H70 Q69 72 76 77 M34 59 Q33 70 26 78 M58 43 L68 38 M59 66 L70 62",
  // 龍 (Promoted Rook / Dragon)
  "+R": "M37 31 V37 M27 38 H47 M32 39 L35 45 M43 39 L40 45 M25 46 H49 M30 53 H44 V78 M30 53 V78 M30 61 H44 M30 69 H44 M56 35 H72 M56 35 V74 Q56 80 65 80 H74 V74 M56 47 H70 M56 58 H71 M56 68 H70",
  // 角 (Bishop)
  B: "M43 30 Q38 38 30 43 M41 35 H59 L52 44 M33 45 H67 V78 Q67 82 61 81 M33 45 V67 Q33 76 26 82 M50 45 V67 M34 56 H66 M34 67 H66",
  // 馬 (Promoted Bishop / Horse)
  "+B": "M34 34 H66 M36 34 V63 H69 Q69 77 62 81 L56 77 M51 35 V62 M36 44 H64 M36 53 H64 M29 70 L25 78 M41 70 L41 78 M52 70 L53 77 M62 69 L65 76",
  // 金 (Gold)
  G: "M50 30 L26 48 M50 30 L74 48 M36 48 H64 M31 59 H69 M50 48 V78 M36 66 L41 74 M64 66 L59 74 M27 78 H73",
  // 銀 (Silver)
  S: "M37 32 L25 47 M37 33 L46 42 M30 47 H44 M28 57 H45 M37 47 V75 M27 77 L46 72 M52 34 H69 V55 H52 Z M53 45 H68 M52 55 V78 L63 72 M71 58 L61 65 M58 61 L73 78",
  // 全 (Promoted Silver)
  "+S": "M50 30 L26 49 M50 30 L74 49 M34 51 H66 M37 64 H63 M50 51 V78 M28 78 H72",
  // 桂 (Knight)
  N: "M27 45 H45 M36 31 V80 M36 47 L26 67 M36 50 L45 60 M51 43 H71 M61 32 V54 M48 54 H74 M51 67 H71 M61 58 V78 M46 78 H75",
  // 圭 (Promoted Knight)
  "+N": "M33 41 H67 M50 31 V53 M27 53 H73 M33 66 H67 M50 57 V78 M26 78 H74",
  // 香 (Lance)
  L: "M64 31 Q50 34 33 36 M28 45 H72 M50 34 V56 M50 45 L29 57 M50 45 L71 57 M34 60 H66 V80 H34 Z M35 70 H65",
  // 杏 (Promoted Lance)
  "+L": "M28 41 H72 M50 31 V57 M50 41 L28 57 M50 41 L72 57 M34 62 H66 V80 H34 Z",
  // 歩 (Pawn)
  P: "M50 31 V52 M50 41 H66 M37 37 V52 M27 52 H73 M50 53 V68 M37 59 L29 68 M63 59 L71 67 M63 65 Q53 77 33 82",
  // と (Promoted Pawn / Tokin)
  "+P": "M41 33 L47 54 M66 44 Q42 52 36 65 Q33 76 50 78 Q62 79 71 75",
};

/** Small crown path drawn near the top tip of promoted pieces. */
export const PROMOTED_CROWN_PATH = "M41 25 L44 19 L50 23 L56 19 L59 25 Z";

/** Movement hints for the "intl" (international beginner/kids) face style. */
export interface IntlMoveHint {
  /** Single-step direction offsets [dx, dy] where dy = -1 is forward (towards opponent). */
  steps: readonly (readonly [number, number])[];
  /** Sliding ray direction offsets [dx, dy]. */
  rays: readonly (readonly [number, number])[];
  /** Knight leap targets (forward 2, left/right 1). */
  knight?: boolean;
  /** Simple central emblem path in 100×100 viewBox. */
  emblem: string;
}

const GOLD_STEPS: readonly (readonly [number, number])[] = [
  [-1, -1],
  [0, -1],
  [1, -1],
  [-1, 0],
  [1, 0],
  [0, 1],
];

const INTL_HINTS: Record<ShogiPieceType, IntlMoveHint> = {
  K: {
    steps: [
      [-1, -1],
      [0, -1],
      [1, -1],
      [-1, 0],
      [1, 0],
      [-1, 1],
      [0, 1],
      [1, 1],
    ],
    rays: [],
    // Crown emblem
    emblem: "M37 64 L39 48 L46 55 L50 44 L54 55 L61 48 L63 64 Z",
  },
  R: {
    steps: [],
    rays: [
      [0, -1],
      [0, 1],
      [-1, 0],
      [1, 0],
    ],
    // Rook tower
    emblem: "M41 64 V48 H45 V52 H48 V48 H52 V52 H55 V48 H59 V64 Z",
  },
  "+R": {
    steps: [
      [-1, -1],
      [1, -1],
      [-1, 1],
      [1, 1],
    ],
    rays: [
      [0, -1],
      [0, 1],
      [-1, 0],
      [1, 0],
    ],
    emblem: "M41 64 V48 H45 V52 H48 V48 H52 V52 H55 V48 H59 V64 Z",
  },
  B: {
    steps: [],
    rays: [
      [-1, -1],
      [1, -1],
      [-1, 1],
      [1, 1],
    ],
    // Diamond / bishop mitre
    emblem: "M50 45 L61 56 L50 67 L39 56 Z",
  },
  "+B": {
    steps: [
      [0, -1],
      [0, 1],
      [-1, 0],
      [1, 0],
    ],
    rays: [
      [-1, -1],
      [1, -1],
      [-1, 1],
      [1, 1],
    ],
    emblem: "M50 45 L61 56 L50 67 L39 56 Z",
  },
  G: {
    steps: GOLD_STEPS,
    rays: [],
    // Shield
    emblem: "M41 48 H59 V58 Q50 67 41 58 Z",
  },
  S: {
    steps: [
      [-1, -1],
      [0, -1],
      [1, -1],
      [-1, 1],
      [1, 1],
    ],
    rays: [],
    // 4-point star
    emblem: "M50 45 L54 53 L62 56 L54 59 L50 67 L46 59 L38 56 L46 53 Z",
  },
  "+S": {
    steps: GOLD_STEPS,
    rays: [],
    emblem: "M50 45 L54 53 L62 56 L54 59 L50 67 L46 59 L38 56 L46 53 Z",
  },
  N: {
    steps: [],
    rays: [],
    knight: true,
    // Stylized horse chevron
    emblem: "M43 66 Q43 52 54 47 L58 53 L51 56 Q55 61 57 66 Z",
  },
  "+N": {
    steps: GOLD_STEPS,
    rays: [],
    emblem: "M43 66 Q43 52 54 47 L58 53 L51 56 Q55 61 57 66 Z",
  },
  L: {
    steps: [],
    rays: [[0, -1]],
    // Spearhead
    emblem: "M50 44 L58 63 H42 Z",
  },
  "+L": {
    steps: GOLD_STEPS,
    rays: [],
    emblem: "M50 44 L58 63 H42 Z",
  },
  P: {
    steps: [[0, -1]],
    rays: [],
    // Simple pawn dome
    emblem:
      "M42 65 Q42 54 50 54 Q58 54 58 65 Z M46 49 A4 4 0 1 0 54 49 A4 4 0 1 0 46 49",
  },
  "+P": {
    steps: GOLD_STEPS,
    rays: [],
    emblem:
      "M42 65 Q42 54 50 54 Q58 54 58 65 Z M46 49 A4 4 0 1 0 54 49 A4 4 0 1 0 46 49",
  },
};

/** Safe cast to ShogiPieceType (falls back to P if ever called unexpectedly). */
function asShogiType(type: PieceType): ShogiPieceType {
  return type in INTL_HINTS ? (type as ShogiPieceType) : "P";
}

/** Kanji SVG path string (in 100×100 viewBox) for a Shogi piece. */
export function shogiKanjiPath(type: PieceType, side: Side): string {
  const t = asShogiType(type);
  if (t === "K" && side === "r") return KANJI_PATHS.K_SENTE;
  return KANJI_PATHS[t];
}

/** International movement hint data for a Shogi piece. */
export function shogiIntlHint(type: PieceType): IntlMoveHint {
  return INTL_HINTS[asShogiType(type)];
}

/** Draw a Shogi koma (pentagon + kanji or international movement glyph) on a 2D canvas. */
export function drawShogiPiece(
  ctx: CanvasRenderingContext2D,
  type: PieceType,
  side: Side,
  cx: number,
  cy: number,
  size: number,
  style: ShogiFaceStyle = "kanji",
  /** Extra rotation in radians (by default Gote pieces rotate 180° to face Sente). */
  rotation = side === "b" ? Math.PI : 0
) {
  const t = asShogiType(type);
  const promoted = isPromotedShogiPiece(t);
  const pal = SHOGI_PALETTE[side];
  const ink = promoted ? pal.promotedInk : pal.ink;

  ctx.save();
  ctx.translate(cx, cy);
  if (rotation) ctx.rotate(rotation);
  const s = size / 100;
  ctx.scale(s, s);
  ctx.translate(-50, -50);

  // 1. Pentagon body with soft paper shadow
  const pentagon = new Path2D();
  for (let i = 0; i < SHOGI_KOMA_POLY.length; i++) {
    const [px, py] = SHOGI_KOMA_POLY[i]!;
    if (i === 0) pentagon.moveTo(px * 100, py * 100);
    else pentagon.lineTo(px * 100, py * 100);
  }
  pentagon.closePath();
  ctx.fillStyle = promoted ? pal.promotedFill : pal.fill;
  ctx.fill(pentagon);

  // Warm wood-grain hint lines
  ctx.save();
  ctx.clip(pentagon);
  ctx.strokeStyle = pal.border;
  ctx.globalAlpha = 0.08;
  ctx.lineWidth = 1.4;
  for (let x = 18; x <= 84; x += 14) {
    ctx.beginPath();
    ctx.moveTo(x, 6);
    ctx.lineTo(x + (x % 28 === 0 ? 2 : -2), 94);
    ctx.stroke();
  }
  ctx.restore();

  // Outer & inner hand-drawn borders (promoted pieces glow with warm gold rim)
  ctx.strokeStyle = promoted ? pal.crown : pal.border;
  ctx.lineWidth = promoted ? 5.2 : 3.8;
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  ctx.stroke(pentagon);

  // Subtle inner rim
  ctx.beginPath();
  ctx.moveTo(50, 11);
  ctx.lineTo(78, 25);
  ctx.lineTo(85, 89);
  ctx.lineTo(15, 89);
  ctx.lineTo(22, 25);
  ctx.closePath();
  ctx.strokeStyle = promoted ? pal.promotedInk : pal.border;
  ctx.globalAlpha = promoted ? 0.58 : 0.25;
  ctx.lineWidth = promoted ? 2.1 : 1.6;
  ctx.stroke();
  ctx.globalAlpha = 1;

  // Promoted crown accent near the top tip
  if (promoted) {
    ctx.fillStyle = pal.crown;
    ctx.fill(new Path2D(PROMOTED_CROWN_PATH));
  }

  // 2. Face glyph: Kanji or International movement icon
  if (style === "kanji") {
    ctx.strokeStyle = ink;
    ctx.lineWidth = t === "+R" || t === "S" || t === "N" ? 4.5 : 5.4;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.stroke(new Path2D(shogiKanjiPath(t, side)));
  } else {
    drawIntlFace(ctx, t, ink, pal.border);
  }

  ctx.restore();
}

function drawIntlFace(
  ctx: CanvasRenderingContext2D,
  type: ShogiPieceType,
  ink: string,
  accent: string
) {
  const hint = INTL_HINTS[type];
  const ox = 50;
  const oy = 56;

  // Central emblem
  ctx.fillStyle = ink;
  ctx.globalAlpha = 0.88;
  ctx.fill(new Path2D(hint.emblem));
  ctx.globalAlpha = 1;

  // Single-step dots around the emblem
  ctx.fillStyle = ink;
  for (const [dx, dy] of hint.steps) {
    const x = ox + dx * 25;
    const y = oy + dy * 25;
    ctx.beginPath();
    ctx.arc(x, y, 4.1, 0, Math.PI * 2);
    ctx.fill();
  }

  // Sliding ray arrows
  ctx.strokeStyle = ink;
  ctx.fillStyle = ink;
  ctx.lineWidth = 3.2;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  for (const [dx, dy] of hint.rays) {
    const len = Math.hypot(dx, dy);
    const ux = dx / len;
    const uy = dy / len;
    const r0 = 15;
    const r1 = 29;
    const x0 = ox + ux * r0;
    const y0 = oy + uy * r0;
    const x1 = ox + ux * r1;
    const y1 = oy + uy * r1;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.stroke();
    // Arrowhead
    const ax = -ux * 6.5;
    const ay = -uy * 6.5;
    const px = -uy * 4.2;
    const py = ux * 4.2;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x1 + ax + px, y1 + ay + py);
    ctx.lineTo(x1 + ax - px, y1 + ay - py);
    ctx.closePath();
    ctx.fill();
  }

  // Knight leap arcs (forward 2, left/right 1)
  if (hint.knight) {
    ctx.strokeStyle = accent;
    ctx.fillStyle = ink;
    ctx.lineWidth = 2.6;
    for (const sx of [-1, 1]) {
      const tx = ox + sx * 22;
      const ty = oy - 26;
      ctx.beginPath();
      ctx.moveTo(ox + sx * 6, oy - 8);
      ctx.quadraticCurveTo(ox + sx * 8, oy - 22, tx, ty);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(tx, ty, 4.3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

/**
 * Render a 256×256 top-face Canvas texture for a 3D Shogi wedge piece.
 * The texture is oriented upright (tip at top); 3D geometry rotation handles
 * facing Sente vs Gote.
 */
export function shogiPieceFaceCanvas(
  type: PieceType,
  side: Side,
  style: ShogiFaceStyle = "kanji",
  size = 256
): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const ctx = c.getContext("2d")!;
  const pal = SHOGI_PALETTE[side];
  const promoted = isPromotedShogiPiece(type);
  ctx.fillStyle = promoted ? pal.promotedFill : pal.fill;
  ctx.fillRect(0, 0, size, size);
  // Draw upright (rotation = 0) so the 3D wedge mesh itself rotates 180° for Gote
  drawShogiPiece(ctx, type, side, size / 2, size / 2, size * 0.96, style, 0);
  return c;
}
