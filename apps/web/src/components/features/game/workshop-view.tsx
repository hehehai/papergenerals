import {
  compactDesign,
  MAX_POINTS_TOTAL,
  MAX_STROKES,
  PIECE_NAMES,
  PIECE_TYPE_LABELS,
  PIECE_TYPES,
  type PieceDesign,
  type PieceSetDesigns,
  type PieceType,
  SAMPLE_SET,
  type Side,
  type Stroke,
} from "@papergenerals/game";
import { useCallback, useEffect, useRef, useState } from "react";
import { FONTS, INK, loadGameFonts, paperGrain, sideColor } from "@/game/art";
import { drawStrokes } from "@/game/draw-strokes";
import { loadLocalDesigns, saveLocalDesigns } from "@/game/guest";
import type { PiecePreview } from "@/game/piece-preview";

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
const CANVAS_PX = 840;

export interface WorkshopViewProps {
  /** Persist to the account (signed-in users). Local storage is always updated. */
  onSaveRemote?: (designs: PieceSetDesigns) => Promise<void>;
  remoteDesigns?: PieceSetDesigns | null;
  signedIn: boolean;
}

export function WorkshopView({
  onSaveRemote,
  remoteDesigns,
  signedIn,
}: WorkshopViewProps) {
  const [designs, setDesigns] = useState<PieceSetDesigns>({});
  const [type, setType] = useState<PieceType>("N");
  const [side, setSide] = useState<Side>("r");
  const [color, setColor] = useState<Stroke["color"]>("auto");
  const [width, setWidth] = useState(1);
  const [ghost, setGhost] = useState(true);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState<"idle" | "saving" | "saved" | "error">(
    "idle"
  );
  const [warning, setWarning] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const previewBox = useRef<HTMLDivElement>(null);
  const preview = useRef<PiecePreview | null>(null);
  const drawing = useRef<Stroke | null>(null);
  const [fontsReady, setFontsReady] = useState(false);

  useEffect(() => {
    setDesigns(remoteDesigns ?? loadLocalDesigns());
  }, [remoteDesigns]);

  useEffect(() => {
    void loadGameFonts().then(() => setFontsReady(true));
  }, []);

  const current: PieceDesign | null = designs[type] ?? null;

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
      if (ghost) {
        ctx.save();
        ctx.globalAlpha = 0.08;
        ctx.fillStyle = sideColor(side);
        ctx.font = `${W * 0.75}px ${FONTS.brush}`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(PIECE_NAMES[side][type], W / 2, W / 2 + W * 0.04);
        ctx.restore();
      }
      ctx.save();
      ctx.setLineDash([10, 10]);
      ctx.strokeStyle = "rgba(90,70,50,0.35)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(W * 0.1, W * 0.85);
      ctx.lineTo(W * 0.9, W * 0.85);
      ctx.stroke();
      ctx.restore();
      const strokes = [...(current?.strokes ?? []), ...(extra ? [extra] : [])];
      drawStrokes(ctx, { v: 1, style: "wire", strokes }, side, W);
    },
    [current, ghost, side, type]
  );

  useEffect(() => {
    redraw();
  }, [redraw, fontsReady]);

  // 3D preview (lazy three.js)
  useEffect(() => {
    let disposed = false;
    void import("@/game/piece-preview").then(({ PiecePreview }) => {
      if (disposed || !previewBox.current) return;
      preview.current = new PiecePreview(previewBox.current);
      preview.current.show(type, side, current);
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

  const update = (next: PieceDesign | null) => {
    setDesigns((d) => {
      const copy = { ...d };
      if (next && next.strokes.length) copy[type] = compactDesign(next);
      else delete copy[type];
      return copy;
    });
    setDirty(true);
    setSaving("idle");
  };

  const pointsUsed = (current?.strokes ?? []).reduce(
    (n, s) => n + s.pts.length,
    0
  );

  const toNorm = (e: React.PointerEvent): [number, number] => {
    const r = canvasRef.current!.getBoundingClientRect();
    return [(e.clientX - r.left) / r.width, 1 - (e.clientY - r.top) / r.height];
  };

  const onPointerDown = (e: React.PointerEvent) => {
    if ((current?.strokes.length ?? 0) >= MAX_STROKES)
      return setWarning(`最多 ${MAX_STROKES} 笔`);
    if (pointsUsed >= MAX_POINTS_TOTAL)
      return setWarning("这只棋子已经画得够满啦");
    canvasRef.current?.setPointerCapture(e.pointerId);
    drawing.current = { pts: [toNorm(e)], color, width };
  };
  const onPointerMove = (e: React.PointerEvent) => {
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
  const onPointerUp = () => {
    const s = drawing.current;
    drawing.current = null;
    if (!s) return;
    if (s.pts.length < 2) s.pts.push([s.pts[0]![0] + 0.005, s.pts[0]![1]]);
    setWarning(null);
    update({ v: 1, style: "wire", strokes: [...(current?.strokes ?? []), s] });
  };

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

  return (
    <div className="pg-surface min-h-[calc(100dvh-4rem)] px-4 py-6 md:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="pg-brush text-5xl">棋子工坊</h1>
            <p className="pg-hand mt-1 text-xl text-[var(--pg-muted)]">
              画一只你的「{PIECE_TYPE_LABELS[type]}」，每一笔都会变成会转的 3D
              彩铅线。没画的棋子用经典样式。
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

        {/* set overview */}
        <div className="mt-5 grid grid-cols-4 gap-3 sm:grid-cols-7">
          {PIECE_TYPES.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setType(t)}
              className="pg-card flex flex-col items-center p-2 transition-transform hover:-rotate-1"
              style={{
                outline:
                  t === type ? `3px solid ${sideColor(side)}` : undefined,
              }}
            >
              <Thumb
                design={designs[t] ?? null}
                side={side}
                type={t}
                ready={fontsReady}
              />
              <span className="pg-hand text-lg">{PIECE_TYPE_LABELS[t]}</span>
              <span className="pg-hand text-sm text-[var(--pg-muted)]">
                {designs[t] ? "自绘" : "经典"}
              </span>
            </button>
          ))}
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,520px)_1fr]">
          <div>
            <canvas
              ref={canvasRef}
              width={CANVAS_PX}
              height={CANVAS_PX}
              className="aspect-square w-full cursor-crosshair touch-none rounded-md border-[2.5px] border-[var(--pg-ink)] bg-white"
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onPointerCancel={onPointerUp}
            />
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
                disabled={!current}
                onClick={() =>
                  update(
                    current
                      ? { ...current, strokes: current.strokes.slice(0, -1) }
                      : null
                  )
                }
              >
                撤销
              </button>
              <button
                type="button"
                className="pg-btn"
                data-size="sm"
                disabled={!current}
                onClick={() => update(null)}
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
              {SAMPLE_SET[type] && (
                <button
                  type="button"
                  className="pg-btn"
                  data-size="sm"
                  onClick={() => update(SAMPLE_SET[type]!)}
                >
                  示例线稿
                </button>
              )}
            </div>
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
            <div
              className="pg-sticky mt-4 text-lg"
              style={{ transform: "rotate(-1deg)" }}
            >
              小贴士：棋子的底座永远保留汉字，对手一眼就能认出是什么棋。
              {!signedIn && " 登录后套装会存到账号里，换设备也能用。"}
            </div>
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
  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const ctx = cv.getContext("2d")!;
    const S = cv.width;
    ctx.clearRect(0, 0, S, S);
    if (design) drawStrokes(ctx, design, side, S, 1.6);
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
  }, [design, side, type, ready]);
  return (
    <canvas ref={ref} width={120} height={120} className="size-16 md:size-20" />
  );
}
