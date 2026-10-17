/**
 * Doodle sticker library: each sticker is drawn procedurally with the
 * hand-drawn helpers (pencil outlines + colored-pencil hatching) and then
 * "cut out" of paper: a white border with a wobbly ink edge around it.
 */
import type { Side, Sticker, StickerId } from "@papergenerals/game";
import { hatch, pencil, pencilCircle, setSeed, sideColor } from "./art";

type Ctx = CanvasRenderingContext2D;
type Pt = [number, number];

export const STICKER_INFO: Record<StickerId, { label: string; color: string }> =
  {
    tophat: { label: "礼帽", color: "#5f3dc4" },
    crown: { label: "皇冠", color: "#f2b705" },
    flower: { label: "小花", color: "#f06595" },
    bow: { label: "蝴蝶结", color: "#e03131" },
    scarf: { label: "围巾", color: "#339af0" },
    glasses: { label: "眼镜", color: "#2b2420" },
    star: { label: "星星", color: "#fab005" },
    heart: { label: "爱心", color: "#f03e3e" },
    sprout: { label: "小草", color: "#37b24d" },
    moustache: { label: "胡子", color: "#5c3a21" },
  };

/** Tint choices for stickers (undefined = the sticker's own colour). */
export const STICKER_COLORS: [Sticker["color"], string][] = [
  [undefined, "原色"],
  ["auto", "阵营色"],
  ["#e03131", "红"],
  ["#f06595", "粉"],
  ["#f2b705", "金"],
  ["#37b24d", "绿"],
  ["#339af0", "天蓝"],
  ["#5f3dc4", "紫"],
  ["#2b2420", "墨"],
];

/** Texture size (px) of one sticker; the art lives in a 100-unit box. */
export const STICKER_PX = 256;
const INK = "#2b2420";
const UNIT = STICKER_PX / 116;

export function stickerColor(s: Pick<Sticker, "id" | "color">, side: Side) {
  if (!s.color) return STICKER_INFO[s.id].color;
  return s.color === "auto" ? sideColor(side) : s.color;
}

// ---------------------------------------------------------------- geometry helpers
/** Catmull-Rom through control points. */
function smooth(ctrl: Pt[], closed = true, seg = 6): Pt[] {
  const n = ctrl.length;
  const out: Pt[] = [];
  const get = (i: number) =>
    closed ? ctrl[(i + n) % n]! : ctrl[Math.max(0, Math.min(n - 1, i))]!;
  const last = closed ? n : n - 1;
  for (let i = 0; i < last; i++) {
    const [p0, p1, p2, p3] = [get(i - 1), get(i), get(i + 1), get(i + 2)];
    for (let k = 0; k < seg; k++) {
      const t = k / seg;
      const t2 = t * t;
      const t3 = t2 * t;
      const f = (a: number, b: number, c: number, d: number) =>
        0.5 *
        (2 * b +
          (-a + c) * t +
          (2 * a - 5 * b + 4 * c - d) * t2 +
          (-a + 3 * b - 3 * c + d) * t3);
      out.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
    }
  }
  out.push(closed ? out[0]! : ctrl[n - 1]!);
  return out;
}

function ellipse(cx: number, cy: number, rx: number, ry: number, n = 28) {
  return Array.from({ length: n + 1 }, (_, i): Pt => {
    const a = (i / n) * Math.PI * 2;
    return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
  });
}

/** Outline of a stroke with varying width along a centre line. */
function tapered(center: Pt[], width: (t: number) => number): Pt[] {
  const left: Pt[] = [];
  const right: Pt[] = [];
  center.forEach((p, i) => {
    const a = center[Math.max(0, i - 1)]!;
    const b = center[Math.min(center.length - 1, i + 1)]!;
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const l = Math.hypot(dx, dy) || 1;
    const w = width(i / (center.length - 1)) / 2;
    left.push([p[0] - (dy / l) * w, p[1] + (dx / l) * w]);
    right.push([p[0] + (dy / l) * w, p[1] - (dx / l) * w]);
  });
  return [...left, ...right.reverse(), left[0]!];
}

const mirror = (pts: Pt[]): Pt[] => pts.map(([x, y]) => [-x, y]);

function path(ctx: Ctx, pts: Pt[]) {
  ctx.moveTo(...pts[0]!);
  for (const p of pts.slice(1)) ctx.lineTo(...p);
  ctx.closePath();
}

function bbox(pts: Pt[]): [number, number, number, number] {
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
}

/** Colored-pencil fill: a light wash, hatching, then a pencil outline. */
function blob(
  ctx: Ctx,
  pts: Pt[],
  color: string,
  o: { angle?: number; wash?: number; line?: number; ink?: string } = {}
) {
  const { angle = -0.9, wash = 0.45, line = 2.1, ink = INK } = o;
  ctx.save();
  ctx.globalAlpha = wash;
  ctx.fillStyle = color;
  ctx.beginPath();
  path(ctx, pts);
  ctx.fill();
  ctx.restore();
  hatch(ctx, (c) => path(c, pts), bbox(pts), {
    color,
    spacing: 2.6,
    angle,
    width: 1.2,
    alpha: 0.75,
  });
  pencil(ctx, pts, { color: ink, width: line, amp: 0.45, passes: 2 });
}

function dot(ctx: Ctx, x: number, y: number, r: number, color = INK) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function shine(ctx: Ctx, pts: Pt[], width = 2.2) {
  pencil(ctx, pts, {
    color: "#ffffff",
    width,
    amp: 0.3,
    alpha: 0.9,
    passes: 1,
  });
}

function cuteFace(ctx: Ctx, x: number, y: number, s: number) {
  dot(ctx, x - 7 * s, y, 2.1 * s);
  dot(ctx, x + 7 * s, y, 2.1 * s);
  pencil(
    ctx,
    smooth(
      [
        [x - 4 * s, y + 4 * s],
        [x, y + 7 * s],
        [x + 4 * s, y + 4 * s],
      ],
      false,
      4
    ),
    { color: INK, width: 1.6 * s, amp: 0.2, passes: 1 }
  );
  ctx.save();
  ctx.globalAlpha = 0.35;
  ctx.fillStyle = "#ff6b8b";
  ctx.beginPath();
  ctx.ellipse(x - 12 * s, y + 5 * s, 3.4 * s, 2.2 * s, 0, 0, 7);
  ctx.ellipse(x + 12 * s, y + 5 * s, 3.4 * s, 2.2 * s, 0, 0, 7);
  ctx.fill();
  ctx.restore();
}

// ---------------------------------------------------------------- the stickers
const ART: Record<StickerId, (ctx: Ctx, c: string) => void> = {
  tophat(ctx, c) {
    const crown = smooth([
      [-24, 18],
      [-23, -8],
      [-22, -32],
      [-10, -37],
      [10, -37],
      [22, -32],
      [23, -8],
      [24, 18],
      [0, 22],
    ]);
    blob(ctx, ellipse(0, 20, 42, 10), c, { angle: -0.4 });
    blob(ctx, crown, c);
    // ribbon band
    const band: Pt[] = [
      [-23.5, 4],
      [0, 7],
      [23.5, 4],
      [24, 15],
      [0, 18],
      [-24, 15],
    ];
    blob(ctx, band, "#e03131", { angle: 0.8, line: 1.6 });
    blob(ctx, ellipse(0, -34, 21, 5, 20), c, { wash: 0.7, line: 1.6 });
    shine(ctx, [
      [-15, -24],
      [-15.5, -6],
    ]);
    // a little feather
    blob(
      ctx,
      smooth([
        [16, 6],
        [26, -16],
        [36, -26],
        [32, -10],
        [22, 6],
      ]),
      "#fcc419",
      { line: 1.5 }
    );
  },

  crown(ctx, c) {
    const body: Pt[] = [
      [-36, 24],
      [-39, -14],
      [-19, 3],
      [0, -26],
      [19, 3],
      [39, -14],
      [36, 24],
      [0, 27],
    ];
    blob(ctx, body, c, { wash: 0.55 });
    pencil(
      ctx,
      smooth(
        [
          [-37, 12],
          [0, 15],
          [37, 12],
        ],
        false,
        6
      ),
      { color: INK, width: 1.6, amp: 0.4 }
    );
    for (const [x, y] of [
      [-39, -14],
      [0, -26],
      [39, -14],
    ] as const) {
      blob(ctx, ellipse(x, y - 4, 5.5, 5.5, 14), c, { wash: 0.8, line: 1.6 });
    }
    blob(ctx, ellipse(0, 4, 6, 7, 16), "#e03131", { line: 1.5 });
    blob(ctx, ellipse(-21, 15, 4.5, 4.5, 14), "#339af0", { line: 1.4 });
    blob(ctx, ellipse(21, 15, 4.5, 4.5, 14), "#37b24d", { line: 1.4 });
    shine(ctx, [
      [-30, -2],
      [-29, 14],
    ]);
  },

  flower(ctx, c) {
    blob(
      ctx,
      smooth([
        [2, 20],
        [16, 26],
        [30, 40],
        [12, 38],
      ]),
      "#37b24d",
      { line: 1.6 }
    );
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + (i * Math.PI * 2) / 5;
      const px = Math.cos(a) * 21;
      const py = Math.sin(a) * 21 - 4;
      const pts = ellipse(0, 0, 15, 12, 20).map(([x, y]): Pt => {
        const ca = Math.cos(a);
        const sa = Math.sin(a);
        return [px + x * ca - y * sa, py + x * sa + y * ca];
      });
      blob(ctx, pts, c, { angle: a });
    }
    blob(ctx, ellipse(0, -4, 13, 13, 24), "#fcc419", { wash: 0.7 });
    cuteFace(ctx, 0, -6, 0.6);
  },

  bow(ctx, c) {
    const loop = smooth([
      [-2, -2],
      [-14, -17],
      [-34, -24],
      [-42, -6],
      [-36, 16],
      [-16, 12],
    ]);
    const tail: Pt[] = [
      [-4, 4],
      [-20, 34],
      [-13, 31],
      [-8, 38],
      [3, 6],
    ];
    blob(ctx, tail, c, { angle: 0.5, line: 1.7 });
    blob(ctx, mirror(tail), c, { angle: 0.5, line: 1.7 });
    blob(ctx, loop, c);
    blob(ctx, mirror(loop), c);
    for (const [x, y] of [
      [-28, -10],
      [-20, 4],
      [-33, 6],
      [26, -12],
      [20, 3],
      [33, 4],
    ] as const)
      dot(ctx, x, y, 2.4, "#ffffff");
    blob(ctx, ellipse(0, 0, 9, 11, 18), c, { wash: 0.85, line: 1.8 });
    shine(ctx, [
      [-3, -6],
      [-3, 4],
    ]);
  },

  scarf(ctx, c) {
    const wrap = smooth([
      [-42, -16],
      [0, -6],
      [42, -16],
      [44, 0],
      [0, 12],
      [-44, 0],
    ]);
    const tail = tapered(
      smooth(
        [
          [18, 4],
          [24, 18],
          [22, 34],
          [28, 44],
        ],
        false,
        5
      ),
      (t) => 17 - t * 3
    );
    blob(ctx, tail, c, { angle: 0.6 });
    blob(ctx, wrap, c, { angle: -0.3 });
    // knitted stripes
    for (const x of [-30, -15, 0, 15, 30])
      pencil(
        ctx,
        [
          [x - 1, x === 0 ? -4 : -9 + Math.abs(x) * -0.05],
          [x + 1, x === 0 ? 10 : 6 - Math.abs(x) * 0.1],
        ],
        { color: "#ffffff", width: 3.5, amp: 0.3, alpha: 0.85, passes: 1 }
      );
    for (const y of [16, 27])
      pencil(
        ctx,
        [
          [16, y],
          [32, y + 1],
        ],
        { color: "#ffffff", width: 3.5, amp: 0.3, alpha: 0.85, passes: 1 }
      );
    for (let i = 0; i < 5; i++)
      pencil(
        ctx,
        [
          [21 + i * 3.3, 44 + i * 0.4],
          [20 + i * 3.6, 50 + i * 0.4],
        ],
        { color: INK, width: 1.4, amp: 0.2, passes: 1 }
      );
  },

  glasses(ctx, c) {
    for (const x of [-20, 20]) {
      ctx.save();
      ctx.globalAlpha = 0.45;
      ctx.fillStyle = "#d0ebff";
      ctx.beginPath();
      ctx.arc(x, 0, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      shine(ctx, [
        [x - 8, -5],
        [x - 3, -10],
      ]);
      pencilCircle(ctx, x, 0, 15.5, { color: c, width: 5, amp: 0.4 });
    }
    pencil(
      ctx,
      smooth(
        [
          [-5, -2],
          [0, -7],
          [5, -2],
        ],
        false,
        4
      ),
      { color: c, width: 4, amp: 0.3 }
    );
    pencil(
      ctx,
      [
        [-35, -3],
        [-44, -8],
      ],
      { color: c, width: 4, amp: 0.3 }
    );
    pencil(
      ctx,
      [
        [35, -3],
        [44, -8],
      ],
      { color: c, width: 4, amp: 0.3 }
    );
  },

  star(ctx, c) {
    const pts: Pt[] = [];
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const r = i % 2 ? 19 : 42;
      pts.push([Math.cos(a) * r, Math.sin(a) * r + 3]);
    }
    blob(ctx, smooth(pts, true, 3), c, { wash: 0.55 });
    cuteFace(ctx, 0, 4, 0.9);
    shine(ctx, [
      [-3, -24],
      [-7, -14],
    ]);
  },

  heart(ctx, c) {
    const pts = Array.from({ length: 41 }, (_, i): Pt => {
      const t = (i / 40) * Math.PI * 2;
      return [
        16 * Math.sin(t) ** 3 * 2.5,
        -(
          13 * Math.cos(t) -
          5 * Math.cos(2 * t) -
          2 * Math.cos(3 * t) -
          Math.cos(4 * t)
        ) *
          2.4 -
          2,
      ];
    });
    blob(ctx, pts, c, { wash: 0.55 });
    shine(
      ctx,
      smooth(
        [
          [-27, -14],
          [-22, -25],
          [-12, -27],
        ],
        false,
        4
      ),
      3
    );
  },

  sprout(ctx, c) {
    blob(ctx, ellipse(0, 34, 24, 7, 22), "#a0703c", { angle: 0.2 });
    const stem = tapered(
      smooth(
        [
          [0, 32],
          [-2, 14],
          [2, -4],
        ],
        false,
        6
      ),
      () => 4.5
    );
    blob(ctx, stem, c, { line: 1.5 });
    const leafL = smooth([
      [0, -2],
      [-14, -18],
      [-38, -22],
      [-30, -6],
      [-14, 2],
    ]);
    const leafR = smooth([
      [2, -4],
      [12, -24],
      [36, -36],
      [36, -14],
      [18, -4],
    ]);
    blob(ctx, leafL, c, { angle: 0.9 });
    blob(ctx, leafR, c, { angle: -0.5 });
    pencil(
      ctx,
      smooth(
        [
          [-3, -3],
          [-16, -11],
          [-32, -16],
        ],
        false,
        4
      ),
      { color: INK, width: 1.3, amp: 0.3, passes: 1 }
    );
    pencil(
      ctx,
      smooth(
        [
          [4, -6],
          [18, -16],
          [33, -30],
        ],
        false,
        4
      ),
      { color: INK, width: 1.3, amp: 0.3, passes: 1 }
    );
  },

  moustache(ctx, c) {
    const half = tapered(
      smooth(
        [
          [1, -4],
          [14, 2],
          [28, 0],
          [38, -9],
          [37, -18],
          [30, -16],
        ],
        false,
        6
      ),
      (t) => (t < 0.6 ? 15 - t * 6 : 11.4 * (1 - (t - 0.6) / 0.4) + 2.5)
    );
    blob(ctx, half, c, { angle: -0.4, wash: 0.65 });
    blob(ctx, mirror(half), c, { angle: 0.4, wash: 0.65 });
    shine(ctx, [
      [9, -4],
      [17, -3],
    ]);
    shine(ctx, [
      [-9, -4],
      [-17, -3],
    ]);
  },
};

// ---------------------------------------------------------------- cut-out
function blank() {
  const c = document.createElement("canvas");
  c.width = c.height = STICKER_PX;
  return c;
}

function silhouette(src: HTMLCanvasElement, color: string) {
  const c = blank();
  const ctx = c.getContext("2d")!;
  ctx.drawImage(src, 0, 0);
  ctx.globalCompositeOperation = "source-in";
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, c.width, c.height);
  return c;
}

/** Union of the shape shifted around discs of radius r (cheap dilation). */
function dilate(ctx: Ctx, sil: HTMLCanvasElement, r: number, seed: number) {
  const rings = [1, 0.66, 0.33];
  for (const k of rings)
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2 + seed;
      const rr = r * k * (1 + Math.sin(a * 3 + seed) * 0.08);
      ctx.drawImage(sil, Math.cos(a) * rr, Math.sin(a) * rr);
    }
  ctx.drawImage(sil, 0, 0);
}

export interface StickerCanvases {
  /** Art on a white paper cut-out with an ink edge. */
  front: HTMLCanvasElement;
  /** Plain paper back, mirrored to line up with the front. */
  back: HTMLCanvasElement;
}

const cache = new Map<string, StickerCanvases>();

export function stickerCanvases(id: StickerId, color: string): StickerCanvases {
  const key = `${id}|${color}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const seed = [...id].reduce((n, ch) => n * 31 + ch.charCodeAt(0), 7) % 1e5;
  const art = blank();
  const actx = art.getContext("2d")!;
  actx.translate(STICKER_PX / 2, STICKER_PX / 2);
  actx.scale(UNIT, UNIT);
  setSeed(seed);
  ART[id](actx, color);

  const white = silhouette(art, "#fffdf8");
  const ink = silhouette(art, INK);
  const front = blank();
  const fctx = front.getContext("2d")!;
  dilate(fctx, ink, 12, seed);
  dilate(fctx, white, 9.5, seed);
  fctx.drawImage(art, 0, 0);

  const back = blank();
  const bctx = back.getContext("2d")!;
  bctx.translate(STICKER_PX, 0);
  bctx.scale(-1, 1);
  dilate(bctx, ink, 12, seed);
  dilate(bctx, silhouette(art, "#f1ead9"), 9.5, seed);

  const out = { front, back };
  cache.set(key, out);
  return out;
}

/** Thumbnail data URLs for the palette (own colour). */
let thumbs: Record<StickerId, string> | null = null;
export function stickerThumbs() {
  if (thumbs) return thumbs;
  thumbs = Object.fromEntries(
    (Object.keys(STICKER_INFO) as StickerId[]).map((id) => [
      id,
      stickerCanvases(id, STICKER_INFO[id].color).front.toDataURL(),
    ])
  ) as Record<StickerId, string>;
  return thumbs;
}

/**
 * Size of a scale-1 sticker (the whole cut-out texture) in drawing-canvas
 * units; the 3D figure maps canvas units to world units with its `height`.
 */
export const STICKER_SIZE = 0.3;

/** Draw a design's stickers flat onto a 2D canvas (editor + thumbnails). */
export function drawStickers(
  ctx: Ctx,
  stickers: readonly Sticker[],
  side: Side,
  size: number,
  { alpha = 1, offsetY = 0 }: { alpha?: number; offsetY?: number } = {}
) {
  ctx.save();
  ctx.globalAlpha = alpha;
  for (const s of stickers) {
    const { front } = stickerCanvases(s.id, stickerColor(s, side));
    const w = STICKER_SIZE * s.scale * size;
    ctx.save();
    ctx.translate(s.x * size, (1 - s.y - offsetY) * size);
    ctx.rotate(-s.rot);
    ctx.drawImage(front, -w / 2, -w / 2, w, w);
    ctx.restore();
  }
  ctx.restore();
}
