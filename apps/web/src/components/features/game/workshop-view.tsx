import {
  aiArtOf,
  type AiPieceArt,
  builtinArtOf,
  CAPTURE_ANIMS,
  type CaptureAnim,
  compactDesign,
  emptyPieceSet,
  hasDrawing,
  IDLE_ANIMS,
  type IdleAnim,
  MAX_POINTS_TOTAL,
  MAX_STICKERS,
  MAX_STROKES,
  paperArtOf,
  PIECE_NAMES,
  PIECE_TYPE_LABELS,
  PIECE_TYPES,
  type PieceArt,
  type PieceDesign,
  type PieceDisplay,
  type PieceSetDesigns,
  type PieceType,
  SAMPLE_SET,
  type Side,
  type Sticker,
  STICKER_IDS,
  STICKER_SCALE_MAX,
  STICKER_SCALE_MIN,
  type StickerId,
  stickersOf,
  type Stroke,
} from "@papergenerals/game";
import { useCallback, useEffect, useRef, useState } from "react";
import { FONTS, INK, loadGameFonts, paperGrain, sideColor } from "@/game/art";
import { drawClassicDisc, drawStrokes } from "@/game/draw-strokes";
import { FOREST_NAMES } from "@/game/forest-set";
import { loadLocalDesigns, saveLocalDesigns } from "@/game/guest";
import type { PaperCutout } from "@/game/paper3d";
import type { PiecePreview } from "@/game/piece-preview";
import {
  drawStickers,
  STICKER_COLORS,
  STICKER_INFO,
  STICKER_SIZE,
  stickerThumbs,
} from "@/game/stickers";
import { AiPolishPanel } from "./ai-polish-panel";
import {
  type PieceSource,
  PieceSourceToggle,
  StarterSetPicker,
} from "./piece-set-picker";

const COLORS: [Stroke["color"], string][] = [
  ["auto", "阵营色"],
  ["#e03131", "红"],
  ["#f08c00", "橙"],
  ["#f2c200", "黄"],
  ["#2f9e44", "绿"],
  ["#1c7ed6", "蓝"],
  ["#7048e8", "紫"],
  ["#8d5a2b", "棕"],
  ["#2b2420", "墨"],
];
const WIDTHS: [number, string][] = [
  [0.7, "细"],
  [1, "中"],
  [1.6, "粗"],
];
const IDLE_LABELS: Record<IdleAnim, [string, string]> = {
  breathe: ["呼吸", "鼓起来又瘪下去"],
  sway: ["摇摆", "左右晃悠"],
  bounce: ["跳跳", "原地蹦蹦跳"],
  still: ["不动", "站得笔直"],
};
const CAPTURE_LABELS: Record<CaptureAnim, [string, string]> = {
  scribble: ["墨迹涂掉", "一团墨线划掉，转着圈飞走"],
  crumple: ["纸团飞走", "揉成纸团，扔到一边"],
  eraser: ["橡皮擦除", "橡皮从上往下擦掉"],
};
const CANVAS_PX = 840;

type Mode = "draw" | "decorate";

export interface WorkshopViewProps {
  /** Persist to the account (signed-in users). Local storage is always updated. */
  onSaveRemote?: (designs: PieceSetDesigns) => Promise<void>;
  remoteDesigns?: PieceSetDesigns | null;
  signedIn: boolean;
}

/** Point (canvas units, y up) inside a sticker's art box? */
function hitSticker(s: Sticker, [x, y]: [number, number]) {
  const dx = x - s.x;
  const dy = y - s.y;
  const c = Math.cos(-s.rot);
  const n = Math.sin(-s.rot);
  const lx = dx * c - dy * n;
  const ly = dx * n + dy * c;
  const half = (STICKER_SIZE * s.scale * 0.8) / 2;
  return Math.abs(lx) < half && Math.abs(ly) < half;
}

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

/**
 * The 2D cut-out of a piece's picture: a built-in character (drawn on the
 * client) or an AI picture (loaded lazily with three.js).
 */
function usePaperCutout(art: PieceArt | null, type: PieceType, side: Side) {
  const key = !art
    ? null
    : art.kind === "builtin"
      ? `builtin|${art.id}|${type}|${side}`
      : art.url;
  const [cut, setCut] = useState<{ key: string; cutout: PaperCutout } | null>(
    null
  );
  useEffect(() => {
    if (!art || !key) return;
    let live = true;
    const load =
      art.kind === "builtin"
        ? import("@/game/forest-set").then((m) => m.forestCutout(type, side))
        : import("@/game/paper3d")
            .then(({ loadPaperArt }) => loadPaperArt(art.url))
            .then((a) => a.cutout);
    void load
      .then((cutout) => live && setCut({ key, cutout }))
      .catch(() => undefined);
    return () => {
      live = false;
    };
    // `key` covers art, type and side
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return key && cut?.key === key ? cut.cutout : null;
}

/** Draw a cut-out where it sits on the drawing canvas (canvas coords). */
function drawCutout(
  ctx: CanvasRenderingContext2D,
  cutout: PaperCutout,
  size: number
) {
  const { x0, x1, y0, y1 } = cutout.region;
  ctx.drawImage(
    cutout.front,
    x0 * size,
    (1 - y1) * size,
    (x1 - x0) * size,
    (y1 - y0) * size
  );
}

export function WorkshopView({
  onSaveRemote,
  remoteDesigns,
  signedIn,
}: WorkshopViewProps) {
  const [designs, setDesigns] = useState<PieceSetDesigns>(emptyPieceSet);
  const [mode, setMode] = useState<Mode>("draw");
  const [type, setType] = useState<PieceType>("N");
  const [side, setSide] = useState<Side>("r");
  const [color, setColor] = useState<Stroke["color"]>("auto");
  const [width, setWidth] = useState(1);
  const [ghost, setGhost] = useState(true);
  const [armed, setArmed] = useState<StickerId | null>(null);
  const [selected, setSelected] = useState<number | null>(null);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState<"idle" | "saving" | "saved" | "error">(
    "idle"
  );
  const [warning, setWarning] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const previewBox = useRef<HTMLDivElement>(null);
  const preview = useRef<PiecePreview | null>(null);
  const drawing = useRef<Stroke | null>(null);
  const dragging = useRef<{ index: number; dx: number; dy: number } | null>(
    null
  );
  const [fontsReady, setFontsReady] = useState(false);

  useEffect(() => {
    setDesigns(remoteDesigns ?? loadLocalDesigns());
  }, [remoteDesigns]);

  useEffect(() => {
    void loadGameFonts().then(() => setFontsReady(true));
  }, []);

  const current: PieceDesign | null = designs.pieces[type] ?? null;
  const strokes = current?.strokes ?? [];
  const stickers = stickersOf(current);
  const paper = paperArtOf(current);
  const paperCut = usePaperCutout(paper, type, side);
  const sel = selected !== null ? (stickers[selected] ?? null) : null;

  useEffect(() => {
    setSelected(null);
    setArmed(null);
    setWarning(null);
  }, [type, mode]);

  const redraw = useCallback(
    (extra?: Stroke) => {
      const cv = canvasRef.current;
      if (!cv) return;
      const ctx = cv.getContext("2d")!;
      const W = cv.width;
      paperGrain(ctx, W, W, 5);
      ctx.strokeStyle = "rgba(120,150,200,0.18)";
      ctx.lineWidth = 1;
      for (let i = 1; i < 12; i++) {
        ctx.beginPath();
        ctx.moveTo(0, (i * W) / 12);
        ctx.lineTo(W, (i * W) / 12);
        ctx.moveTo((i * W) / 12, 0);
        ctx.lineTo((i * W) / 12, W);
        ctx.stroke();
      }
      const drawn = strokes.length > 0 || !!extra;
      // Stickers on a paper piece are placed on its picture.
      const onPaper = mode === "decorate" && !!paper;
      const classic = mode === "decorate" && !drawn && !onPaper;
      if (ghost && !classic && !onPaper) {
        ctx.save();
        ctx.globalAlpha = 0.08;
        ctx.fillStyle = sideColor(side);
        ctx.font = `${W * 0.75}px ${FONTS.brush}`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(PIECE_NAMES[side][type], W / 2, W / 2 + W * 0.04);
        ctx.restore();
      }
      if (classic) drawClassicDisc(ctx, PIECE_NAMES[side][type], side, W);
      else {
        ctx.save();
        ctx.setLineDash([10, 10]);
        ctx.strokeStyle = "rgba(90,70,50,0.35)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(W * 0.1, W * 0.85);
        ctx.lineTo(W * 0.9, W * 0.85);
        ctx.stroke();
        ctx.restore();
      }
      if (onPaper) {
        if (paperCut) drawCutout(ctx, paperCut, W);
      } else
        drawStrokes(
          ctx,
          {
            v: 1,
            style: "wire",
            strokes: [...strokes, ...(extra ? [extra] : [])],
          },
          side,
          W
        );
      drawStickers(ctx, stickers, side, W, {
        alpha: mode === "draw" ? 0.35 : 1,
      });
      if (mode === "decorate" && sel) {
        const w = STICKER_SIZE * sel.scale * W * 0.86;
        ctx.save();
        ctx.translate(sel.x * W, (1 - sel.y) * W);
        ctx.rotate(-sel.rot);
        ctx.setLineDash([12, 8]);
        ctx.strokeStyle = INK.b;
        ctx.lineWidth = 3;
        ctx.strokeRect(-w / 2, -w / 2, w, w);
        ctx.restore();
      }
    },
    // stickers/strokes derive from `current`
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [current, ghost, side, type, mode, selected, paperCut]
  );

  useEffect(() => {
    redraw();
  }, [redraw, fontsReady]);

  // 3D preview (lazy three.js). It shows whatever is current once loaded —
  // the account's set may have arrived meanwhile.
  const latest = useRef({ type, side, current, idle: designs.anim.idle });
  latest.current = { type, side, current, idle: designs.anim.idle };
  useEffect(() => {
    let disposed = false;
    void import("@/game/piece-preview").then(({ PiecePreview }) => {
      if (disposed || !previewBox.current) return;
      preview.current = new PiecePreview(previewBox.current);
      if (import.meta.env.DEV)
        (window as unknown as { __pgPreview?: PiecePreview }).__pgPreview =
          preview.current;
      const now = latest.current;
      preview.current.show(now.type, now.side, now.current);
      preview.current.setIdle(now.idle);
    });
    return () => {
      disposed = true;
      preview.current?.dispose();
      preview.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    preview.current?.show(type, side, current);
  }, [type, side, current, fontsReady]);
  useEffect(() => {
    preview.current?.setIdle(designs.anim.idle);
  }, [designs.anim.idle]);

  const touched = () => {
    setDirty(true);
    setSaving("idle");
  };

  /**
   * Change a piece (default: the current one): its strokes, stickers, AI
   * picture (null = remove) and/or display. Nothing left = classic piece.
   */
  const updatePiece = (
    next: {
      strokes?: Stroke[];
      stickers?: Sticker[];
      art?: PieceArt | null;
      display?: PieceDisplay;
    },
    forType: PieceType = type
  ) => {
    setDesigns((d) => {
      const prev = d.pieces[forType];
      const s = next.strokes ?? prev?.strokes ?? [];
      const st = next.stickers ?? stickersOf(prev);
      const art = next.art === null ? undefined : (next.art ?? prev?.art);
      const display = art ? (next.display ?? prev?.display) : undefined;
      const pieces = { ...d.pieces };
      if (s.length || st.length || art)
        pieces[forType] = compactDesign({
          v: 1,
          style: "wire",
          strokes: s,
          ...(st.length ? { decor: { stickers: st } } : {}),
          ...(art ? { art } : {}),
          ...(display === "paper" ? { display } : {}),
        });
      else delete pieces[forType];
      return { ...d, pieces };
    });
    touched();
  };
  /** AI pictures set aside this session while a piece shows its character. */
  const aiStash = useRef<Partial<Record<PieceType, AiPieceArt>>>({});
  const pickSource = (t: PieceType, source: PieceSource) => {
    setType(t);
    const d = designs.pieces[t] ?? null;
    const ai = aiArtOf(d);
    if (source === "builtin") {
      if (ai) aiStash.current[t] = ai;
      updatePiece(
        { art: { kind: "builtin", id: "forest" }, display: "paper" },
        t
      );
    } else if (source === "paper") {
      const art = ai ?? aiStash.current[t];
      if (art) updatePiece({ art, display: "paper" }, t);
    } else updatePiece({ display: "wire" }, t);
  };
  const setStickers = (next: Sticker[]) => updatePiece({ stickers: next });
  const patchSelected = (patch: Partial<Sticker>) => {
    if (selected === null || !sel) return;
    setStickers(
      stickers.map((s, i) => (i === selected ? { ...s, ...patch } : s))
    );
  };
  const removeSelected = () => {
    if (selected === null) return;
    setStickers(stickers.filter((_, i) => i !== selected));
    setSelected(null);
  };

  const setAnim = (patch: Partial<PieceSetDesigns["anim"]>) => {
    setDesigns((d) => ({ ...d, anim: { ...d.anim, ...patch } }));
    touched();
  };

  const pointsUsed = strokes.reduce((n, s) => n + s.pts.length, 0);

  const toNorm = (e: {
    clientX: number;
    clientY: number;
  }): [number, number] => {
    const r = canvasRef.current!.getBoundingClientRect();
    return [(e.clientX - r.left) / r.width, 1 - (e.clientY - r.top) / r.height];
  };

  // ------------------------------------------------------------ draw mode
  const onDrawDown = (e: React.PointerEvent) => {
    if (strokes.length >= MAX_STROKES)
      return setWarning(`最多 ${MAX_STROKES} 笔`);
    if (pointsUsed >= MAX_POINTS_TOTAL)
      return setWarning("这只棋子已经画得够满啦");
    canvasRef.current?.setPointerCapture(e.pointerId);
    drawing.current = { pts: [toNorm(e)], color, width };
  };
  const onDrawMove = (e: React.PointerEvent) => {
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
      redraw(s);
    }
  };
  const onDrawUp = () => {
    const s = drawing.current;
    drawing.current = null;
    if (!s) return;
    if (s.pts.length < 2) s.pts.push([s.pts[0]![0] + 0.005, s.pts[0]![1]]);
    setWarning(null);
    // Drawing on a piece that shows its character switches it to the drawing.
    updatePiece({
      strokes: [...strokes, s],
      ...(builtinArtOf(current) ? { display: "wire" as const } : {}),
    });
  };

  // ------------------------------------------------------------ decorate mode
  const onDecorDown = (e: React.PointerEvent) => {
    const p = toNorm(e);
    // An armed sticker is placed even on top of another one.
    if (!armed)
      for (let i = stickers.length - 1; i >= 0; i--)
        if (hitSticker(stickers[i]!, p)) {
          setSelected(i);
          dragging.current = {
            index: i,
            dx: stickers[i]!.x - p[0],
            dy: stickers[i]!.y - p[1],
          };
          canvasRef.current?.setPointerCapture(e.pointerId);
          return;
        }
    if (armed) {
      if (stickers.length >= MAX_STICKERS)
        return setWarning(`每个棋子最多 ${MAX_STICKERS} 张贴纸`);
      const s: Sticker = {
        id: armed,
        x: clamp01(p[0]),
        y: clamp01(p[1]),
        scale: 1,
        rot: 0,
      };
      setStickers([...stickers, s]);
      setSelected(stickers.length);
      setArmed(null);
      setWarning(null);
      dragging.current = { index: stickers.length, dx: 0, dy: 0 };
      canvasRef.current?.setPointerCapture(e.pointerId);
      return;
    }
    setSelected(null);
  };
  const onDecorMove = (e: React.PointerEvent) => {
    const d = dragging.current;
    if (!d) return;
    const p = toNorm(e);
    const s = stickers[d.index];
    if (!s) return;
    const x = clamp01(p[0] + d.dx);
    const y = clamp01(p[1] + d.dy);
    if (Math.hypot(x - s.x, y - s.y) < 0.002) return;
    setStickers(stickers.map((t, i) => (i === d.index ? { ...t, x, y } : t)));
  };
  const onDecorUp = () => {
    dragging.current = null;
  };

  // wheel = resize the selected sticker (native listener: must not be passive)
  const wheelState = useRef({ mode, sel, patchSelected });
  wheelState.current = { mode, sel, patchSelected };
  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const onWheel = (e: WheelEvent) => {
      const { mode: m, sel: s, patchSelected: patch } = wheelState.current;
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
  }, []);

  // Delete / Backspace removes the selected sticker
  const removeRef = useRef(removeSelected);
  removeRef.current = removeSelected;
  useEffect(() => {
    if (mode !== "decorate" || selected === null) return;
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
  }, [mode, selected]);

  const save = async () => {
    saveLocalDesigns(designs);
    setDirty(false);
    if (!onSaveRemote) return setSaving("saved");
    setSaving("saving");
    try {
      await onSaveRemote(designs);
      setSaving("saved");
    } catch {
      setSaving("error");
    }
  };

  const thumbs = typeof document !== "undefined" ? stickerThumbs() : null;

  return (
    <div className="pg-surface min-h-[calc(100dvh-4rem)] px-4 py-6 md:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-4">
              <h1 className="pg-brush text-5xl">棋子工坊</h1>
              <div className="flex gap-2" role="tablist">
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === "draw"}
                  className="pg-btn"
                  data-tone={mode === "draw" ? "red" : undefined}
                  onClick={() => setMode("draw")}
                >
                  ✎ 绘制
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === "decorate"}
                  className="pg-btn"
                  data-tone={mode === "decorate" ? "red" : undefined}
                  onClick={() => setMode("decorate")}
                >
                  ✿ 装饰
                </button>
              </div>
            </div>
            <p className="pg-hand mt-1 text-xl text-[var(--pg-muted)]">
              {mode === "draw"
                ? builtinArtOf(current)
                  ? `现在用的是森林套装的「${FOREST_NAMES[type]}」。画一笔就换成你画的，棋子格里随时能切回「角色」。`
                  : `画一只你的「${PIECE_TYPE_LABELS[type]}」，每一笔都会变成会转的 3D 彩铅线。没画的棋子用经典样式。`
                : `给「${PIECE_TYPE_LABELS[type]}」贴上小贴纸，再挑整套棋子的待机和吃子动画。经典棋子也能贴哦。`}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="pg-hand text-lg text-[var(--pg-muted)]">
              {saving === "saving"
                ? "保存中…"
                : saving === "saved"
                  ? signedIn
                    ? "已保存到账号 ✓"
                    : "已保存到本机 ✓"
                  : saving === "error"
                    ? "保存失败，请重试"
                    : dirty
                      ? "有未保存的修改"
                      : ""}
            </span>
            <button
              type="button"
              className="pg-btn"
              data-tone="primary"
              data-size="lg"
              onClick={save}
            >
              保存我的套装
            </button>
          </div>
        </div>

        <StarterSetPicker
          designs={designs}
          side={side}
          onPick={(pieces) => {
            setDesigns((d) => ({ ...d, pieces }));
            touched();
          }}
        />

        {/* set overview */}
        <div className="mt-5 grid grid-cols-4 gap-3 sm:grid-cols-7">
          {PIECE_TYPES.map((t) => {
            const d = designs.pieces[t] ?? null;
            const n = stickersOf(d).length;
            const onPaper = paperArtOf(d)?.kind === "paper";
            const onBuiltin = !!builtinArtOf(d);
            return (
              <div
                key={t}
                className="pg-card relative flex flex-col items-center p-2 transition-transform hover:-rotate-1"
                style={{
                  outline:
                    t === type ? `3px solid ${sideColor(side)}` : undefined,
                }}
                data-piece-tile={t}
              >
                <button
                  type="button"
                  onClick={() => setType(t)}
                  className="flex w-full flex-col items-center"
                  aria-pressed={t === type}
                >
                  <Thumb design={d} side={side} type={t} ready={fontsReady} />
                  <span className="pg-hand text-lg">
                    {PIECE_TYPE_LABELS[t]}
                  </span>
                  <span className="pg-hand text-sm text-[var(--pg-muted)]">
                    {onBuiltin
                      ? FOREST_NAMES[t]
                      : onPaper
                        ? "AI 纸片"
                        : hasDrawing(d)
                          ? "自绘"
                          : "经典"}
                    {n ? ` · ${n} 贴纸` : ""}
                  </span>
                </button>
                {onPaper && (
                  <span
                    className="pg-ai-badge absolute top-1 right-1 px-1.5 text-xs"
                    data-testid="ai-badge"
                  >
                    AI
                  </span>
                )}
                <PieceSourceToggle
                  design={d}
                  hasAi={!!aiStash.current[t]}
                  onPick={(v) => pickSource(t, v)}
                />
              </div>
            );
          })}
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,520px)_1fr]">
          <div>
            <canvas
              ref={canvasRef}
              width={CANVAS_PX}
              height={CANVAS_PX}
              className="aspect-square w-full touch-none rounded-md border-[2.5px] border-[var(--pg-ink)] bg-white"
              style={{
                cursor:
                  mode === "draw" || armed
                    ? "crosshair"
                    : dragging.current
                      ? "grabbing"
                      : "default",
              }}
              onPointerDown={mode === "draw" ? onDrawDown : onDecorDown}
              onPointerMove={mode === "draw" ? onDrawMove : onDecorMove}
              onPointerUp={mode === "draw" ? onDrawUp : onDecorUp}
              onPointerCancel={mode === "draw" ? onDrawUp : onDecorUp}
            />
            {mode === "draw" ? (
              <>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  {COLORS.map(([c, label]) => (
                    <button
                      key={c}
                      type="button"
                      title={label}
                      onClick={() => setColor(c)}
                      className="pg-hand h-8 rounded-full border-2 border-black/40 text-xs text-white"
                      style={{
                        width: c === "auto" ? 52 : 32,
                        background:
                          c === "auto"
                            ? `linear-gradient(90deg, ${INK.r} 50%, ${INK.b} 50%)`
                            : c,
                        outline:
                          color === c ? "3px solid var(--pg-ink)" : undefined,
                        outlineOffset: 2,
                      }}
                    >
                      {c === "auto" ? "阵营色" : ""}
                    </button>
                  ))}
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  {WIDTHS.map(([w, label]) => (
                    <button
                      key={w}
                      type="button"
                      className="pg-btn"
                      data-size="sm"
                      data-tone={width === w ? "primary" : undefined}
                      onClick={() => setWidth(w)}
                    >
                      {label}
                    </button>
                  ))}
                  <button
                    type="button"
                    className="pg-btn"
                    data-size="sm"
                    disabled={!strokes.length}
                    onClick={() =>
                      updatePiece({ strokes: strokes.slice(0, -1) })
                    }
                  >
                    撤销
                  </button>
                  <button
                    type="button"
                    className="pg-btn"
                    data-size="sm"
                    disabled={!strokes.length}
                    onClick={() => updatePiece({ strokes: [] })}
                  >
                    清空（用经典）
                  </button>
                  <button
                    type="button"
                    className="pg-btn"
                    data-size="sm"
                    data-tone={ghost ? "green" : undefined}
                    onClick={() => setGhost((g) => !g)}
                  >
                    描摹底字
                  </button>
                  {SAMPLE_SET.pieces[type] && (
                    <button
                      type="button"
                      className="pg-btn"
                      data-size="sm"
                      onClick={() =>
                        updatePiece({
                          strokes: SAMPLE_SET.pieces[type]!.strokes,
                        })
                      }
                    >
                      示例线稿
                    </button>
                  )}
                </div>
              </>
            ) : (
              <div className="mt-3">
                <div className="flex items-baseline gap-2">
                  <h3 className="pg-hand text-2xl">贴纸</h3>
                  <span className="pg-hand text-base text-[var(--pg-muted)]">
                    已贴 {stickers.length}/{MAX_STICKERS} ·
                    先点贴纸，再点画布放上去；拖动摆放，滚轮缩放
                  </span>
                </div>
                <div className="mt-2 grid grid-cols-5 gap-2 sm:grid-cols-10">
                  {STICKER_IDS.map((id) => (
                    <button
                      key={id}
                      type="button"
                      title={STICKER_INFO[id].label}
                      aria-label={STICKER_INFO[id].label}
                      aria-pressed={armed === id}
                      data-sticker={id}
                      onClick={() => setArmed((a) => (a === id ? null : id))}
                      className="pg-card flex aspect-square items-center justify-center p-1 transition-transform hover:-rotate-3"
                      style={{
                        outline:
                          armed === id ? `3px solid ${INK.r}` : undefined,
                        background: armed === id ? "#ffe8d6" : undefined,
                      }}
                    >
                      {thumbs && (
                        <img
                          src={thumbs[id]}
                          alt=""
                          className="size-full object-contain"
                          draggable={false}
                        />
                      )}
                    </button>
                  ))}
                </div>
                {sel ? (
                  <div className="pg-card mt-3 space-y-2 p-3">
                    <div className="flex items-center justify-between">
                      <span className="pg-hand text-xl">
                        选中：{STICKER_INFO[sel.id].label}
                      </span>
                      <button
                        type="button"
                        className="pg-btn"
                        data-size="sm"
                        data-tone="red"
                        onClick={removeSelected}
                      >
                        删除
                      </button>
                    </div>
                    <label className="pg-hand flex items-center gap-3 text-lg">
                      <span className="w-10 shrink-0">大小</span>
                      <input
                        type="range"
                        className="pg-range flex-1"
                        min={STICKER_SCALE_MIN}
                        max={STICKER_SCALE_MAX}
                        step={0.05}
                        value={sel.scale}
                        onChange={(e) =>
                          patchSelected({ scale: Number(e.target.value) })
                        }
                      />
                    </label>
                    <label className="pg-hand flex items-center gap-3 text-lg">
                      <span className="w-10 shrink-0">旋转</span>
                      <input
                        type="range"
                        className="pg-range flex-1"
                        min={-180}
                        max={180}
                        step={5}
                        value={Math.round((sel.rot * 180) / Math.PI)}
                        onChange={(e) =>
                          patchSelected({
                            rot: (Number(e.target.value) * Math.PI) / 180,
                          })
                        }
                      />
                    </label>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="pg-hand w-10 shrink-0 text-lg">
                        颜色
                      </span>
                      {STICKER_COLORS.map(([c, label]) => (
                        <button
                          key={c ?? "own"}
                          type="button"
                          title={label}
                          aria-label={label}
                          onClick={() => patchSelected({ color: c })}
                          className="pg-hand h-7 rounded-full border-2 border-black/40 text-xs"
                          style={{
                            width: c && c !== "auto" ? 28 : 48,
                            color: c === "auto" ? "#fff" : "var(--pg-ink)",
                            background:
                              c === undefined
                                ? "#fffdf6"
                                : c === "auto"
                                  ? `linear-gradient(90deg, ${INK.r} 50%, ${INK.b} 50%)`
                                  : c,
                            outline:
                              sel.color === c
                                ? "3px solid var(--pg-ink)"
                                : undefined,
                            outlineOffset: 2,
                          }}
                        >
                          {c === undefined
                            ? "原色"
                            : c === "auto"
                              ? "阵营"
                              : ""}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  <p className="pg-hand mt-3 text-lg text-[var(--pg-muted)]">
                    点画布上的贴纸可以选中它：调大小、旋转、换颜色或删除（Delete
                    键）。
                  </p>
                )}
                {stickers.length > 0 && (
                  <button
                    type="button"
                    className="pg-btn mt-3"
                    data-size="sm"
                    onClick={() => {
                      setStickers([]);
                      setSelected(null);
                    }}
                  >
                    撕掉这只棋子的全部贴纸
                  </button>
                )}
              </div>
            )}
            {warning && (
              <p className="pg-hand mt-2 text-lg text-[var(--pg-red)]">
                {warning}
              </p>
            )}
          </div>

          <div className="flex flex-col">
            <div className="flex items-center justify-between">
              <h2 className="pg-hand text-3xl">3D 预览</h2>
              <div className="flex gap-2">
                <button
                  type="button"
                  className="pg-btn"
                  data-size="sm"
                  data-tone={side === "r" ? "red" : undefined}
                  onClick={() => setSide("r")}
                >
                  红方看看
                </button>
                <button
                  type="button"
                  className="pg-btn"
                  data-size="sm"
                  data-tone={side === "b" ? "blue" : undefined}
                  onClick={() => setSide("b")}
                >
                  黑方看看
                </button>
              </div>
            </div>
            <div
              ref={previewBox}
              className="mt-2 h-[360px] rounded-xl border-2 border-dashed border-black/30 lg:h-[470px]"
              style={{
                background:
                  "radial-gradient(circle at 50% 70%, #fffdf6, #efe7d4)",
              }}
            />
            <p className="pg-hand mt-2 text-lg text-[var(--pg-muted)]">
              ↔ 拖动旋转 ·「阵营色」的线会自动变成红方朱红 /
              黑方圆珠笔蓝，一套画两边都能用。
            </p>
            {mode === "decorate" ? (
              <div className="pg-card mt-3 p-4" data-testid="anim-panel">
                <h3 className="pg-hand text-2xl">
                  待机动画
                  <span className="ml-2 text-base text-[var(--pg-muted)]">
                    整套棋子一起
                  </span>
                </h3>
                <div className="mt-2 flex flex-wrap gap-2">
                  {IDLE_ANIMS.map((a) => (
                    <button
                      key={a}
                      type="button"
                      title={IDLE_LABELS[a][1]}
                      className="pg-btn"
                      data-size="sm"
                      data-tone={
                        designs.anim.idle === a ? "primary" : undefined
                      }
                      aria-pressed={designs.anim.idle === a}
                      onClick={() => setAnim({ idle: a })}
                    >
                      {IDLE_LABELS[a][0]}
                      {designs.anim.idle === a ? " ✓" : ""}
                    </button>
                  ))}
                </div>
                <h3 className="pg-hand mt-4 text-2xl">
                  吃子动画
                  <span className="ml-2 text-base text-[var(--pg-muted)]">
                    你的棋子吃掉对手时的演出
                  </span>
                </h3>
                <div className="mt-2 grid grid-cols-3 gap-2">
                  {CAPTURE_ANIMS.map((a) => (
                    <button
                      key={a}
                      type="button"
                      data-capture={a}
                      aria-pressed={designs.anim.capture === a}
                      className="pg-card px-2 py-2 text-center transition-transform hover:-rotate-1"
                      style={{
                        outline:
                          designs.anim.capture === a
                            ? `3px solid ${INK.r}`
                            : undefined,
                        background:
                          designs.anim.capture === a ? "#ffe8d6" : undefined,
                      }}
                      onClick={() => {
                        setAnim({ capture: a });
                        void preview.current?.playCapture(a);
                      }}
                    >
                      <span className="pg-hand block text-xl">
                        {CAPTURE_LABELS[a][0]}
                        {designs.anim.capture === a ? " ✓" : ""}
                      </span>
                      <span className="pg-hand block text-sm text-[var(--pg-muted)]">
                        {CAPTURE_LABELS[a][1]}
                      </span>
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  className="pg-btn mt-3"
                  data-tone="green"
                  onClick={() =>
                    void preview.current?.playCapture(designs.anim.capture)
                  }
                >
                  ▶ 预览吃子动画
                </button>
              </div>
            ) : (
              <>
                <AiPolishPanel
                  signedIn={signedIn}
                  type={type}
                  side={side}
                  design={current}
                  onUse={(t, r) =>
                    updatePiece(
                      {
                        art: { kind: "paper", url: r.url, aiId: r.id },
                        display: "paper",
                      },
                      t
                    )
                  }
                  onRemoveArt={() => updatePiece({ art: null })}
                />
                <div
                  className="pg-sticky mt-4 text-lg"
                  style={{ transform: "rotate(-1deg)" }}
                >
                  小贴士：棋子的底座永远保留汉字，对手一眼就能认出是什么棋。
                  {!signedIn && " 登录后套装会存到账号里，换设备也能用。"}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function Thumb({
  design,
  side,
  type,
  ready,
}: {
  design: PieceDesign | null;
  side: Side;
  type: PieceType;
  ready: boolean;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const paper = paperArtOf(design);
  const cutout = usePaperCutout(paper, type, side);
  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const ctx = cv.getContext("2d")!;
    const S = cv.width;
    ctx.save();
    ctx.globalCompositeOperation = "destination-out";
    ctx.fillRect(0, 0, S, S);
    ctx.restore();
    const stickers = stickersOf(design);
    if (paper && cutout) drawCutout(ctx, cutout, S);
    else if (hasDrawing(design)) drawStrokes(ctx, design, side, S, 1.6);
    else if (stickers.length)
      drawClassicDisc(ctx, PIECE_NAMES[side][type], side, S);
    else {
      ctx.save();
      ctx.strokeStyle = sideColor(side);
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(S / 2, S / 2, S * 0.38, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = side === "r" ? INK.rDeep : INK.bDeep;
      ctx.font = `${S * 0.45}px ${FONTS.brush}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(PIECE_NAMES[side][type], S / 2, S / 2 + S * 0.03);
      ctx.restore();
    }
    drawStickers(ctx, stickers, side, S);
  }, [design, side, type, ready, paper, cutout]);
  return (
    <canvas ref={ref} width={120} height={120} className="size-16 md:size-20" />
  );
}
