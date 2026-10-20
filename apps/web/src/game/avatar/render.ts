/**
 * Draws a 手绘组合头像 (avatar config → canvas / PNG data URL): a paper
 * cut-out frame (round or a wobbly square) in the background's paper colour
 * and pattern, the character with its expression clipped inside, a pencil
 * edge, then the stickers on top. 100-unit box centred on (0, 0), y down.
 * Browser only; results are cached per config and size.
 */
import {
  type AvatarBg,
  type AvatarConfig,
  serializeAvatar,
  type Sticker,
} from "@papergenerals/game";
import rough from "roughjs";
import { pencil, rng, setSeed } from "../art";
import type { Pen } from "../sets/kit";
import { STICKERS, stickerCanvases } from "../stickers";
import { AVATAR_BASE_DEFS } from "./bases";
import { drawExpression } from "./exprs";
import { AVATAR_FURS, type Fur } from "./meta";

type Ctx = CanvasRenderingContext2D;

interface BgDef {
  paper: string;
  ink: string;
  shape: "round" | "square";
  pattern: (ctx: Ctx, ink: string) => void;
}

const R = 41; // frame radius (units)
const INK_EDGE = "#2b2420";
const PAPER_WHITE = "#fffdf8";

const BGS: Record<AvatarBg, BgDef> = {
  grid: {
    paper: "#fbf5e4",
    ink: "#8fb0d8",
    shape: "round",
    pattern(ctx, ink) {
      ctx.strokeStyle = ink;
      ctx.globalAlpha = 0.55;
      ctx.lineWidth = 0.55;
      for (let v = -48; v <= 48; v += 8) {
        ctx.beginPath();
        ctx.moveTo(v, -50);
        ctx.lineTo(v + 0.6, 50);
        ctx.moveTo(-50, v);
        ctx.lineTo(50, v + 0.6);
        ctx.stroke();
      }
    },
  },
  dots: {
    paper: "#fde2e0",
    ink: "#f4a3a8",
    shape: "round",
    pattern(ctx, ink) {
      ctx.fillStyle = ink;
      ctx.globalAlpha = 0.75;
      for (let y = -48, row = 0; y <= 48; y += 9, row++)
        for (let x = -48 + (row % 2) * 4.5; x <= 48; x += 9) {
          ctx.beginPath();
          ctx.arc(x, y, 1.8, 0, Math.PI * 2);
          ctx.fill();
        }
    },
  },
  stripes: {
    paper: "#e2f2df",
    ink: "#a9d6a0",
    shape: "square",
    pattern(ctx, ink) {
      ctx.strokeStyle = ink;
      ctx.globalAlpha = 0.8;
      ctx.lineWidth = 3.4;
      ctx.lineCap = "round";
      for (let v = -100; v <= 100; v += 10) {
        ctx.beginPath();
        ctx.moveTo(v - 50, 50);
        ctx.lineTo(v + 50, -50);
        ctx.stroke();
      }
    },
  },
  rays: {
    paper: "#fff0b8",
    ink: "#f7c95a",
    shape: "round",
    pattern(ctx, ink) {
      ctx.fillStyle = ink;
      ctx.globalAlpha = 0.65;
      const n = 14;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        const b = a + Math.PI / n;
        ctx.beginPath();
        ctx.moveTo(0, 4);
        ctx.lineTo(Math.cos(a) * 80, 4 + Math.sin(a) * 80);
        ctx.lineTo(Math.cos(b) * 80, 4 + Math.sin(b) * 80);
        ctx.closePath();
        ctx.fill();
      }
    },
  },
  stars: {
    paper: "#dce8fa",
    ink: "#8eaee8",
    shape: "square",
    pattern(ctx, ink) {
      const r = rng(17);
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.1;
      ctx.lineJoin = "round";
      ctx.globalAlpha = 0.9;
      for (const [x, y, s] of [
        [-32, -30, 5],
        [30, -34, 4],
        [-36, 4, 3.4],
        [36, 2, 4.4],
        [-14, -40, 2.8],
        [16, -22, 2.6],
        [-26, 30, 3],
        [30, 30, 2.6],
        [-4, 38, 2.4],
      ] as const) {
        ctx.beginPath();
        for (let i = 0; i <= 10; i++) {
          const a = -Math.PI / 2 + (i * Math.PI) / 5 + (r() - 0.5) * 0.1;
          const rr = i % 2 ? s * 0.45 : s;
          const px = x + Math.cos(a) * rr;
          const py = y + Math.sin(a) * rr;
          if (i) ctx.lineTo(px, py);
          else ctx.moveTo(px, py);
        }
        ctx.stroke();
      }
    },
  },
  waves: {
    paper: "#ece3f8",
    ink: "#c3aee6",
    shape: "square",
    pattern(ctx, ink) {
      ctx.strokeStyle = ink;
      ctx.globalAlpha = 0.85;
      ctx.lineWidth = 1.6;
      ctx.lineCap = "round";
      for (let y = -46; y <= 50; y += 8) {
        ctx.beginPath();
        for (let x = -50; x <= 50; x += 2) {
          const py = y + Math.sin(x / 5 + y) * 1.8;
          if (x === -50) ctx.moveTo(x, py);
          else ctx.lineTo(x, py);
        }
        ctx.stroke();
      }
    },
  },
};

/** The frame outline (a circle, or a slightly tilted wobbly square). */
function framePath(shape: BgDef["shape"]): Path2D {
  const p = new Path2D();
  if (shape === "round") {
    p.ellipse(0, 1, R, R, 0, 0, Math.PI * 2);
    return p;
  }
  // wobbly rounded square, tilted a little like a cut-out photo
  const s = R * 0.88;
  const k = 10;
  p.moveTo(-s + k, -s);
  p.lineTo(s - k, -s + 0.9);
  p.quadraticCurveTo(s, -s, s + 0.5, -s + k);
  p.lineTo(s - 0.4, s - k);
  p.quadraticCurveTo(s, s, s - k, s + 0.6);
  p.lineTo(-s + k, s - 0.3);
  p.quadraticCurveTo(-s, s, -s - 0.6, s - k);
  p.lineTo(-s + 0.2, -s + k);
  p.quadraticCurveTo(-s, -s, -s + k, -s);
  p.closePath();
  const out = new Path2D();
  out.addPath(p, new DOMMatrix().translate(0, 1).rotate(-2.5));
  return out;
}

function framePoints(shape: BgDef["shape"]): [number, number][] {
  // points along the outline for the wobbly pencil edge
  const c = document.createElement("canvas").getContext("2d")!;
  const p = framePath(shape);
  const out: [number, number][] = [];
  for (let i = 0; i <= 72; i++) {
    const a = (i / 72) * Math.PI * 2;
    // march inward from outside until we hit the shape
    for (let r = 60; r > 0; r -= 0.5) {
      const x = Math.cos(a) * r;
      const y = Math.sin(a) * r + 1;
      if (c.isPointInPath(p, x, y)) {
        out.push([x, y]);
        break;
      }
    }
  }
  return out;
}

const edgeCache = new Map<string, [number, number][]>();

function stickerTint(s: Sticker, fur: Fur) {
  if (!s.color) return STICKERS[s.id].color;
  return s.color === "auto" ? fur.fill : s.color;
}

/** Draw the avatar onto `ctx` at `size` px (the 100-unit box fills it). */
export function drawAvatar(
  ctx: Ctx,
  config: AvatarConfig,
  size: number,
  { stickers = true }: { stickers?: boolean } = {}
) {
  const bg = BGS[config.bg];
  const base = AVATAR_BASE_DEFS[config.base];
  const fur = config.color ? AVATAR_FURS[config.color] : base.natural;
  const k = size / 100;
  const frame = framePath(bg.shape);

  ctx.save();
  ctx.setTransform(k, 0, 0, k, size / 2, size / 2);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  // paper cut-out: ink edge, white border
  ctx.save();
  ctx.strokeStyle = INK_EDGE;
  ctx.lineWidth = 10.5;
  ctx.stroke(frame);
  ctx.strokeStyle = PAPER_WHITE;
  ctx.lineWidth = 8.2;
  ctx.stroke(frame);
  ctx.fillStyle = bg.paper;
  ctx.fill(frame);
  ctx.restore();

  ctx.save();
  ctx.clip(frame);
  ctx.save();
  bg.pattern(ctx, bg.ink);
  ctx.restore();

  // character + expression
  const pen: Pen = {
    ctx,
    rc: rough.canvas(ctx.canvas),
    mode: "art",
    grow: 0,
    seed: 101 + config.base.length * 7,
  };
  base.draw(pen, fur);
  drawExpression(pen, config.expr, base.face);
  ctx.restore();

  // pencil edge just inside the white border
  let edge = edgeCache.get(bg.shape);
  if (!edge) {
    edge = framePoints(bg.shape);
    edgeCache.set(bg.shape, edge);
  }
  setSeed(config.bg.length * 13 + 5);
  pencil(ctx, edge, {
    color: "#5a4a3a",
    width: 1.1,
    amp: 0.35,
    passes: 1,
    alpha: 0.75,
  });

  if (stickers)
    for (const s of config.stickers) {
      const { front } = stickerCanvases(s.id, stickerTint(s, fur));
      const w = 30 * s.scale;
      ctx.save();
      ctx.translate((s.x - 0.5) * 100, (0.5 - s.y) * 100);
      ctx.rotate(-s.rot);
      ctx.drawImage(front, -w / 2, -w / 2, w, w);
      ctx.restore();
    }
  ctx.restore();
}

/** A fresh canvas with the avatar drawn at `px` × `px`. */
export function renderAvatar(config: AvatarConfig, px: number) {
  const c = document.createElement("canvas");
  c.width = c.height = Math.max(8, Math.round(px));
  // CPU-backed: it is read back as a PNG at once; a GPU canvas would wait
  // for the WebGL work queued in the GPU process (see sets/kit.ts `canvas`).
  drawAvatar(
    c.getContext("2d", { willReadFrequently: true })!,
    config,
    c.width
  );
  return c;
}

const urls = new Map<string, string>();
const MAX_CACHE = 600;

/** Cache key of a config at a pixel size. */
export const avatarKey = (config: AvatarConfig, px: number) =>
  `${px}|${serializeAvatar(config)}`;

/** Cached PNG data URL, if this config was drawn at `px` already. */
export const cachedAvatarUrl = (config: AvatarConfig, px: number) =>
  urls.get(avatarKey(config, px));

/** PNG data URL of the avatar at `px` (cached per config + size). */
export function avatarUrl(config: AvatarConfig, px: number): string {
  const key = avatarKey(config, px);
  let u = urls.get(key);
  if (!u) {
    u = renderAvatar(config, px).toDataURL("image/png");
    if (urls.size >= MAX_CACHE) urls.delete(urls.keys().next().value!);
    urls.set(key, u);
  }
  return u;
}
