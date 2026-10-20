/**
 * Draws the emotes (贴图表情) as paper cut-outs — the art, a white paper
 * border and a thin ink edge, like the built-in characters (sets/cutout.ts)
 * — and lays them out in the sprite sheet. Only the dev page and the sprite
 * script (scripts/emotes.mjs) run this: the site loads the finished WebP
 * sheet (./sprite.ts), not the drawing code.
 */
import { EMOTE_IDS, type EmoteId } from "@papergenerals/game";
import rough from "roughjs";
import { cpuCanvas } from "../canvas";
import { CUT_INK, PAPER_WHITE } from "../cutout";
import type { Pen } from "../sets/kit";
import game from "./game";
import { EMOTE_FRAMES, EMOTE_HALF, type EmoteDraw } from "./kit";
import mood from "./mood";
import praise from "./praise";
import surprise from "./surprise";
import watch from "./watch";
import { EMOTE_CELL, EMOTE_COLS, EMOTE_ROWS } from "./sheet";

/** Every emote's drawing by id. */
export const EMOTE_DRAWS: Record<EmoteId, EmoteDraw> = {
  ...praise,
  ...surprise,
  ...watch,
  ...game,
  ...mood,
};

/**
 * White cut-out border, ink edge and the gap bridged between parts (units):
 * parts closer than 2 × BRIDGE share one piece of paper, holes are filled.
 */
const BORDER = 3.4;
const OUTLINE = 1.2;
const BRIDGE = 4;
/** Supersampling: drawn at 4× and scaled down (sharp pencil lines). */
const SS = 4;
/** The drawing may reach this far from the centre (units), border included. */
const REACH = EMOTE_HALF - 2;

const seedOf = (id: string) =>
  [...id].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 1_000_003, 7);

/** Draw an emote on a `size` canvas showing ±half units, scaled by `fit`. */
function layer(
  id: EmoteId,
  f: number,
  size: number,
  half: number,
  fit: number,
  mode: "art" | "sil",
  grow = 0,
  color = "#000"
) {
  const c = cpuCanvas(size, size);
  const ctx = c.getContext("2d")!;
  const k = (size / (2 * half)) * fit;
  ctx.setTransform(k, 0, 0, k, size / 2, size / 2);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  const pen: Pen = {
    ctx,
    rc: rough.canvas(c),
    mode,
    grow: grow / fit,
    // each frame its own pencil wobble (the boil)
    seed: seedOf(id) + f * 7919,
  };
  EMOTE_DRAWS[id](pen, f);
  return c;
}

/** Union of `src` shifted by up to r px in every direction (raster dilation). */
function dilate(src: HTMLCanvasElement, r: number) {
  const c = cpuCanvas(src.width, src.height);
  const ctx = c.getContext("2d")!;
  ctx.drawImage(src, 0, 0);
  for (const rr of [r, r * 0.7, r * 0.4])
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      ctx.drawImage(src, Math.cos(a) * rr, Math.sin(a) * rr);
    }
  return c;
}

/** The complement of a mask, in `color`. */
function invert(src: HTMLCanvasElement, color = "#000") {
  const c = cpuCanvas(src.width, src.height);
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.globalCompositeOperation = "destination-out";
  ctx.drawImage(src, 0, 0);
  return c;
}

/** `src` shrunk by r px (raster erosion), painted `color`. */
function erode(src: HTMLCanvasElement, r: number, color: string) {
  return invert(dilate(invert(src), r), color);
}

/** A mask painted one colour. */
function tint(src: HTMLCanvasElement, color: string) {
  const c = cpuCanvas(src.width, src.height);
  const ctx = c.getContext("2d")!;
  ctx.drawImage(src, 0, 0);
  ctx.globalCompositeOperation = "source-in";
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, c.width, c.height);
  return c;
}

/**
 * Fill the holes of a mask (a sticker is cut out as one piece of paper):
 * whatever the outside cannot reach from the canvas edge becomes solid.
 */
function fillHoles(src: HTMLCanvasElement) {
  const { width: w, height: h } = src;
  const ctx = src.getContext("2d")!;
  const img = ctx.getImageData(0, 0, w, h);
  const a = img.data;
  const outside = new Uint8Array(w * h);
  const stack: number[] = [];
  const push = (i: number) => {
    if (!outside[i] && a[i * 4 + 3]! < 128) {
      outside[i] = 1;
      stack.push(i);
    }
  };
  for (let x = 0; x < w; x++) {
    push(x);
    push((h - 1) * w + x);
  }
  for (let y = 0; y < h; y++) {
    push(y * w);
    push(y * w + w - 1);
  }
  while (stack.length) {
    const i = stack.pop()!;
    const x = i % w;
    if (x > 0) push(i - 1);
    if (x < w - 1) push(i + 1);
    if (i >= w) push(i - w);
    if (i < w * (h - 1)) push(i + w);
  }
  for (let i = 0; i < w * h; i++)
    if (!outside[i]) {
      a[i * 4 + 3] = 255;
      a[i * 4] = a[i * 4 + 1] = a[i * 4 + 2] = 255;
    }
  ctx.putImageData(img, 0, 0);
  return src;
}

/**
 * How much an emote must shrink to stay inside the cell: the drawing is
 * measured once with its border and scaled down only if it reaches past
 * REACH (most emotes keep their drawn size).
 */
const fits = new Map<EmoteId, number>();
function fitOf(id: EmoteId) {
  const hit = fits.get(id);
  if (hit) return hit;
  const half = 90;
  const size = 360;
  let reach = 0;
  // every frame must fit, with one scale for all (or the flipbook would pump)
  for (let f = 0; f < EMOTE_FRAMES; f++) {
    const c = layer(id, f, size, half, 1, "sil", 2 * (BORDER + OUTLINE));
    const { data } = c.getContext("2d")!.getImageData(0, 0, size, size);
    for (let y = 0; y < size; y++)
      for (let x = 0; x < size; x++)
        if (data[(y * size + x) * 4 + 3]! > 16)
          reach = Math.max(
            reach,
            Math.abs(x + 0.5 - size / 2),
            Math.abs(y + 0.5 - size / 2)
          );
  }
  const fit = Math.min(1, REACH / ((reach * 2 * half) / size));
  fits.set(id, fit);
  return fit;
}

/** Frame `f` of an emote as a cut-out, `px` square (default: a sprite cell). */
export function emoteCanvas(id: EmoteId, px = EMOTE_CELL, f = 0) {
  const big = px * SS;
  const fit = fitOf(id);
  // work on a canvas with room around the cell for the closing below
  const half = EMOTE_HALF + BRIDGE + 4;
  const work = Math.round((big * half) / EMOTE_HALF);
  const unit = (work / (2 * half)) * fit;
  // closing: grow past the border by BRIDGE, then shrink back by BRIDGE
  const bridge = BRIDGE * unit;
  const paper = tint(
    fillHoles(
      erode(
        fillHoles(layer(id, f, work, half, fit, "sil", 2 * (BORDER + BRIDGE))),
        bridge,
        PAPER_WHITE
      )
    ),
    PAPER_WHITE
  );
  const ink = tint(dilate(paper, OUTLINE * unit), CUT_INK);
  const out = cpuCanvas(big, big);
  const ctx = out.getContext("2d")!;
  const o = -(work - big) / 2;
  ctx.drawImage(ink, o, o);
  ctx.drawImage(paper, o, o);
  ctx.drawImage(layer(id, f, work, half, fit, "art"), o, o);
  // halve twice (smoother than one big step)
  let src = out;
  for (let s = big / 2; s >= px; s /= 2) {
    const c = cpuCanvas(s, s);
    const cx = c.getContext("2d")!;
    cx.imageSmoothingQuality = "high";
    cx.drawImage(src, 0, 0, s, s);
    src = c;
  }
  return src;
}

/** The sprite sheet of frame `f`: every emote in EMOTE_IDS order, row by row. */
export function emoteSheet(f = 0) {
  const c = cpuCanvas(EMOTE_COLS * EMOTE_CELL, EMOTE_ROWS * EMOTE_CELL);
  const ctx = c.getContext("2d")!;
  EMOTE_IDS.forEach((id, i) => {
    ctx.drawImage(
      emoteCanvas(id, EMOTE_CELL, f),
      (i % EMOTE_COLS) * EMOTE_CELL,
      Math.floor(i / EMOTE_COLS) * EMOTE_CELL
    );
  });
  return c;
}
