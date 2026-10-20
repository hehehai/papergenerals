/**
 * Pointer gestures on the workshop's canvas. 绘制: draw a stroke, rub
 * strokes out with the eraser, move the selected image. 装饰: place the
 * armed sticker, drag a sticker or an image, the wheel resizes the selected
 * sticker, Delete / Backspace removes it.
 */
import {
  type ImageLayer,
  MAX_POINTS_TOTAL,
  MAX_STICKERS,
  MAX_STROKES,
  type Sticker,
  STICKER_SCALE_MAX,
  STICKER_SCALE_MIN,
  type StickerId,
  type Stroke,
} from "@papergenerals/game";
import { type RefObject, useEffect, useRef } from "react";
import { hitImage } from "@/game/image-layers";
import { clamp01, hitStroke, hitSticker } from "./canvas-hit";
import type { SetEditor } from "./use-set-editor";

export type WorkshopMode = "draw" | "decorate";

export interface GestureOptions {
  canvasRef: RefObject<HTMLCanvasElement | null>;
  mode: WorkshopMode;
  editor: SetEditor;
  /** The current piece's strokes, stickers and image layers. */
  strokes: Stroke[];
  stickers: Sticker[];
  imageLayers: ImageLayer[];
  /** 绘制: the pen ("eraser" rubs out) and its colour / width. */
  tool: string;
  color: Stroke["color"];
  width: number;
  /** 装饰: the sticker placed by the next click. */
  armed: StickerId | null;
  setArmed: (id: StickerId | null) => void;
  /** Index of the selected sticker. */
  selected: number | null;
  setSelected: (i: number | null) => void;
  selectedLayer: ImageLayer | undefined;
  setSelectedImage: (id: string | null) => void;
  /** An image is being edited (cropped / masked): the canvas is locked. */
  imageEditing: boolean;
  setImages: (images: ImageLayer[]) => void;
  setStickers: (stickers: Sticker[]) => void;
  patchSelected: (patch: Partial<Sticker>) => void;
  removeSelected: () => void;
  /** Draw the canvas with the stroke in progress. */
  redraw: (extra?: Stroke) => void;
  /** A finished stroke (drawing on a character switches it to the drawing). */
  onStroke: (strokes: Stroke[]) => void;
  /** Too many strokes / points / stickers: say so (null clears it). */
  warn: (what: "maxStrokes" | "full" | "maxStickers" | null) => void;
}

export function useCanvasGestures(o: GestureOptions) {
  const drawing = useRef<Stroke | null>(null);
  const erasing = useRef<{ base: Stroke[]; gone: Set<Stroke> } | null>(null);
  const dragging = useRef<{ index: number; dx: number; dy: number } | null>(
    null
  );
  const imageDrag = useRef<{ id: string; dx: number; dy: number } | null>(null);
  const { canvasRef, editor, strokes, stickers, imageLayers } = o;
  const pointsUsed = strokes.reduce((n, s) => n + s.pts.length, 0);

  const toNorm = (e: {
    clientX: number;
    clientY: number;
  }): [number, number] => {
    const r = canvasRef.current!.getBoundingClientRect();
    return [(e.clientX - r.left) / r.width, 1 - (e.clientY - r.top) / r.height];
  };

  const dragImage = (e: React.PointerEvent) => {
    const image = imageDrag.current;
    if (!image) return false;
    const p = toNorm(e);
    o.setImages(
      imageLayers.map((layer) =>
        layer.id === image.id
          ? {
              ...layer,
              x: clamp01(p[0] + image.dx),
              y: clamp01(p[1] + image.dy),
            }
          : layer
      )
    );
    return true;
  };

  // ------------------------------------------------------------ draw mode
  const eraseAt = (p: [number, number]) => {
    const er = erasing.current;
    if (!er) return;
    for (let i = er.base.length - 1; i >= 0; i--) {
      const s = er.base[i]!;
      if (er.gone.has(s) || !hitStroke(s, p, 0.025)) continue;
      er.gone.add(s);
      editor.update({ strokes: er.base.filter((x) => !er.gone.has(x)) });
      return;
    }
  };
  const onDrawDown = (e: React.PointerEvent) => {
    if (o.imageEditing || (e.pointerType === "mouse" && e.button !== 0)) return;
    const p = toNorm(e);
    const selected = o.selectedLayer;
    if (selected && hitImage(selected, p[0], p[1])) {
      editor.beginGesture();
      imageDrag.current = {
        id: selected.id,
        dx: selected.x - p[0],
        dy: selected.y - p[1],
      };
      canvasRef.current?.setPointerCapture(e.pointerId);
      return;
    }
    if (o.tool === "eraser") {
      editor.beginGesture();
      canvasRef.current?.setPointerCapture(e.pointerId);
      erasing.current = { base: strokes, gone: new Set() };
      eraseAt(toNorm(e));
      return;
    }
    if (strokes.length >= MAX_STROKES) return o.warn("maxStrokes");
    if (pointsUsed >= MAX_POINTS_TOTAL) return o.warn("full");
    canvasRef.current?.setPointerCapture(e.pointerId);
    drawing.current = { pts: [toNorm(e)], color: o.color, width: o.width };
  };
  const onDrawMove = (e: React.PointerEvent) => {
    if (dragImage(e)) return;
    if (erasing.current) return eraseAt(toNorm(e));
    const s = drawing.current;
    if (!s) return;
    const p = toNorm(e);
    const last = s.pts[s.pts.length - 1]!;
    if (
      Math.hypot(p[0] - last[0], p[1] - last[1]) > 0.008 &&
      pointsUsed + s.pts.length < MAX_POINTS_TOTAL &&
      s.pts.length < 400
    ) {
      s.pts.push([
        Math.min(1.05, Math.max(-0.05, p[0])),
        Math.min(1.05, Math.max(-0.05, p[1])),
      ]);
      o.redraw(s);
    }
  };
  const onDrawUp = () => {
    if (imageDrag.current) {
      imageDrag.current = null;
      editor.endGesture();
      return;
    }
    erasing.current = null;
    editor.endGesture();
    const s = drawing.current;
    drawing.current = null;
    if (!s) return;
    if (s.pts.length < 2) s.pts.push([s.pts[0]![0] + 0.005, s.pts[0]![1]]);
    o.warn(null);
    o.onStroke([...strokes, s]);
  };

  // ------------------------------------------------------------ decorate mode
  const onDecorDown = (e: React.PointerEvent) => {
    if (o.imageEditing || (e.pointerType === "mouse" && e.button !== 0)) return;
    const p = toNorm(e);
    editor.beginGesture();
    const armed = o.armed;
    // An armed sticker is placed even on top of another one.
    if (!armed)
      for (let i = stickers.length - 1; i >= 0; i--)
        if (hitSticker(stickers[i]!, p)) {
          o.setSelected(i);
          o.setSelectedImage(null);
          dragging.current = {
            index: i,
            dx: stickers[i]!.x - p[0],
            dy: stickers[i]!.y - p[1],
          };
          canvasRef.current?.setPointerCapture(e.pointerId);
          return;
        }
    if (!armed) {
      const ordered = [
        ...imageLayers.filter((l) => !l.aboveInk),
        ...imageLayers.filter((l) => l.aboveInk),
      ];
      for (const layer of ordered.reverse())
        if (hitImage(layer, p[0], p[1])) {
          o.setSelectedImage(layer.id);
          o.setSelected(null);
          imageDrag.current = {
            id: layer.id,
            dx: layer.x - p[0],
            dy: layer.y - p[1],
          };
          canvasRef.current?.setPointerCapture(e.pointerId);
          return;
        }
      o.setSelectedImage(null);
    }
    if (armed) {
      o.setSelectedImage(null);
      if (stickers.length >= MAX_STICKERS) return o.warn("maxStickers");
      const s: Sticker = {
        id: armed,
        x: clamp01(p[0]),
        y: clamp01(p[1]),
        scale: 1,
        rot: 0,
      };
      o.setStickers([...stickers, s]);
      o.setSelected(stickers.length);
      o.setArmed(null);
      o.warn(null);
      dragging.current = { index: stickers.length, dx: 0, dy: 0 };
      canvasRef.current?.setPointerCapture(e.pointerId);
      return;
    }
    o.setSelected(null);
  };
  const onDecorMove = (e: React.PointerEvent) => {
    if (dragImage(e)) return;
    const d = dragging.current;
    if (!d) return;
    const p = toNorm(e);
    const s = stickers[d.index];
    if (!s) return;
    const x = clamp01(p[0] + d.dx);
    const y = clamp01(p[1] + d.dy);
    if (Math.hypot(x - s.x, y - s.y) < 0.002) return;
    o.setStickers(stickers.map((t, i) => (i === d.index ? { ...t, x, y } : t)));
  };
  const onDecorUp = () => {
    editor.endGesture();
    imageDrag.current = null;
    dragging.current = null;
  };

  // wheel = resize the selected sticker (native listener: must not be passive).
  // Each tab has its own canvas element, so re-attach on tab change.
  const sel = o.selected !== null ? (stickers[o.selected] ?? null) : null;
  const wheelState = useRef({ mode: o.mode, sel, patch: o.patchSelected });
  wheelState.current = { mode: o.mode, sel, patch: o.patchSelected };
  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const onWheel = (e: WheelEvent) => {
      const { mode: m, sel: s, patch } = wheelState.current;
      if (m !== "decorate" || !s) return;
      e.preventDefault();
      const scale = Math.min(
        STICKER_SCALE_MAX,
        Math.max(STICKER_SCALE_MIN, s.scale * Math.exp(-e.deltaY * 0.0015))
      );
      patch({ scale });
    };
    cv.addEventListener("wheel", onWheel, { passive: false });
    return () => cv.removeEventListener("wheel", onWheel);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [o.mode]);

  // Delete / Backspace removes the selected sticker
  const removeRef = useRef(o.removeSelected);
  removeRef.current = o.removeSelected;
  useEffect(() => {
    if (o.mode !== "decorate" || o.selected === null) return;
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      if (el?.closest("input, textarea, [contenteditable]")) return;
      if (e.key === "Delete" || e.key === "Backspace") {
        e.preventDefault();
        removeRef.current();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [o.mode, o.selected]);

  const draw = o.mode === "draw";
  return {
    /** A sticker is being dragged (the cursor shows it). */
    dragging,
    handlers: {
      onPointerDown: draw ? onDrawDown : onDecorDown,
      onPointerMove: draw ? onDrawMove : onDecorMove,
      onPointerUp: draw ? onDrawUp : onDecorUp,
      onPointerCancel: draw ? onDrawUp : onDecorUp,
    },
  };
}
