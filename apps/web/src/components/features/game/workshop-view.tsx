import {
  aiArtOf,
  type AiPieceArt,
  type BuiltinArtId,
  builtinArtOf,
  compactDesign,
  drawingDisplayOf,
  emptyPieceSet,
  MAX_POINTS_TOTAL,
  MAX_STICKERS,
  MAX_STROKES,
  PIECE_NAMES,
  PIECE_TYPES,
  paperArtOf,
  type PieceArt,
  type PieceDesign,
  type PieceDisplay,
  pieceLookOf,
  type PieceSetDesigns,
  type PieceType,
  SAMPLE_SET,
  type Side,
  type SoundPresetId,
  soundPresetOf,
  type Sticker,
  STICKER_SCALE_MAX,
  STICKER_SCALE_MIN,
  type StickerId,
  stickersOf,
  type Stroke,
} from "@papergenerals/game";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  DoodleButton,
  DoodleCard,
  DoodleSegmented,
  DoodleTab,
  DoodleTabs,
  DoodleTabsList,
  DoodleTabsPanel,
  DoodleToggle,
  Flower,
  Grass,
  StarGarland,
  StickyNote,
} from "@/components/doodle";
import { FONTS, INK, loadGameFonts, sideColor } from "@/game/art";
import { drawClassicDisc, drawStrokes } from "@/game/draw-strokes";
import { loadLocalDesigns, saveLocalDesigns } from "@/game/guest";
import type { PiecePreview } from "@/game/piece-preview";
import { setIdsOf } from "@/game/sets";
import { useCharacterSets } from "@/game/sets/use-sets";
import { drawStickers, STICKER_SIZE, stickerThumbs } from "@/game/stickers";
import { applyTheme, type DecorTheme } from "@/game/stickers/themes";
import { AiPolishPanel } from "./ai-polish-panel";
import {
  mainSetIdOf,
  type PieceSource,
  type PieceSourcePick,
  pieceSourceOf,
  setName,
} from "./piece-set-picker";
import { DecorControls } from "./workshop-decor-panel";
import { PieceSoundControls } from "./workshop-sound-panel";
import {
  drawCutout,
  drawnLabel,
  drawSketchCutout,
  pieceShortName,
  SetCard,
  usePaperCutout,
} from "./workshop-set-card";
import {
  DoodleRange,
  ERASER_CURSOR,
  pencilCursor,
  SketchArrow,
  Swatch,
  ToolButton,
} from "./workshop-ui";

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
/** Pen tools = stroke width presets. */
const PENS = [
  { id: "pencil", label: "铅笔", width: 0.7, hint: "细细的铅笔线" },
  { id: "marker", label: "马克笔", width: 1.6, hint: "粗粗的马克笔" },
  { id: "crayon", label: "彩铅", width: 1, hint: "中等粗细的彩铅" },
] as const;
type Tool = (typeof PENS)[number]["id"] | "eraser";
const WIDTH_MIN = 0.4;
const WIDTH_MAX = 2.4;
const CANVAS_PX = 840;
const CANVAS_BG = "#fffdf7";

type Mode = "draw" | "decorate";

const SOURCE_STYLE: Record<PieceSource, string> = {
  sketch: "纸片风格",
  wire: "彩色铁丝风格",
  builtin: "内置角色纸片",
  paper: "AI 纸片立牌",
};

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

/** Point (canvas units) within `tol` of a stroke's polyline? */
function hitStroke(s: Stroke, [x, y]: [number, number], tol: number) {
  for (let i = 0; i < s.pts.length; i++) {
    const [ax, ay] = s.pts[i]!;
    const [bx, by] = s.pts[i + 1] ?? s.pts[i]!;
    const vx = bx - ax;
    const vy = by - ay;
    const len = vx * vx + vy * vy;
    const t = len ? clamp01(((x - ax) * vx + (y - ay) * vy) / len) : 0;
    if (Math.hypot(x - ax - t * vx, y - ay - t * vy) < tol) return true;
  }
  return false;
}

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

interface History {
  type: PieceType;
  past: Stroke[][];
  future: Stroke[][];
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
  const [tool, setTool] = useState<Tool>("crayon");
  const [ghost, setGhost] = useState(true);
  const [armed, setArmed] = useState<StickerId | null>(null);
  const [selected, setSelected] = useState<number | null>(null);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState<"idle" | "saving" | "saved" | "error">(
    "idle"
  );
  const [warning, setWarning] = useState<string | null>(null);
  const [aiOpen, setAiOpen] = useState(false);
  const [history, setHistory] = useState<History>({
    type,
    past: [],
    future: [],
  });
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  // Each tab has its own canvas; the old tab's may unmount after the new one
  // mounted, so only forget the element that is going away.
  const setCanvas = useCallback((el: HTMLCanvasElement | null) => {
    canvasRef.current = el;
    return () => {
      if (canvasRef.current === el) canvasRef.current = null;
    };
  }, []);
  const aiBox = useRef<HTMLDivElement>(null);
  const preview = useRef<PiecePreview | null>(null);
  const drawing = useRef<Stroke | null>(null);
  const erasing = useRef<{ base: Stroke[]; gone: Set<Stroke> } | null>(null);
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
  const look = pieceLookOf(current);
  const sel = selected !== null ? (stickers[selected] ?? null) : null;
  const source = pieceSourceOf(current);
  const builtin = builtinArtOf(current);
  const setDefs = useCharacterSets(setIdsOf(designs));
  /** 「海洋派对 · 章鱼船长」 for the current piece's character. */
  const characterName = builtin
    ? (setDefs[builtin.id]?.names[type] ?? setName(builtin.id))
    : null;
  const hist: History =
    history.type === type ? history : { type, past: [], future: [] };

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
      ctx.fillStyle = CANVAS_BG;
      ctx.fillRect(0, 0, W, W);
      const drawn = strokes.length > 0 || !!extra;
      // Stickers on a paper piece are placed on its picture (or on the
      // drawing's paper cut-out).
      const sketch = mode === "decorate" && look === "sketch";
      const onPaper = mode === "decorate" && (!!paper || sketch);
      const classic = mode === "decorate" && !drawn && !onPaper;
      if (ghost && !classic && !onPaper) {
        // 模板描摹: the faint character and, where there is one, the sample
        // doodle as a dashed outline to trace.
        ctx.save();
        ctx.fillStyle = "rgba(120,110,140,0.08)";
        ctx.font = `${W * 0.75}px ${FONTS.brush}`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(PIECE_NAMES[side][type], W / 2, W / 2 + W * 0.04);
        const sample = mode === "draw" ? SAMPLE_SET.pieces[type] : undefined;
        if (sample) {
          ctx.strokeStyle = "rgba(120,130,170,0.45)";
          ctx.lineWidth = W * 0.004;
          ctx.lineCap = "round";
          ctx.setLineDash([W * 0.005, W * 0.012]);
          const at = ([x, y]: [number, number]) =>
            [x * W, (1 - y) * W] as const;
          for (const { pts } of sample.strokes) {
            // midpoint quadratic smoothing, like drawStrokes
            ctx.beginPath();
            ctx.moveTo(...at(pts[0]!));
            for (let i = 1; i < pts.length - 1; i++) {
              const [ax, ay] = at(pts[i]!);
              const [bx, by] = at(pts[i + 1]!);
              ctx.quadraticCurveTo(ax, ay, (ax + bx) / 2, (ay + by) / 2);
            }
            ctx.lineTo(...at(pts[pts.length - 1]!));
            ctx.stroke();
          }
        }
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
      if (onPaper && !sketch) {
        if (paperCut) drawCutout(ctx, paperCut, W);
      } else if (
        !(sketch && current && drawSketchCutout(ctx, current, side, W))
      )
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
    [current, ghost, side, type, mode, selected, paperCut, look]
  );

  useEffect(() => {
    redraw();
  }, [redraw, fontsReady]);

  // 3D preview (lazy three.js). One instance lives in a detached element that
  // each tab's layout mounts into its own slot, so switching tabs keeps the
  // same WebGL context. It shows whatever is current once loaded — the
  // account's set may have arrived meanwhile.
  const [previewHost] = useState(() => {
    if (typeof document === "undefined") return null;
    const el = document.createElement("div");
    el.style.width = "100%";
    el.style.height = "100%";
    return el;
  });
  const previewSlot = useCallback(
    (slot: HTMLDivElement | null) => {
      if (slot && previewHost) slot.appendChild(previewHost);
    },
    [previewHost]
  );
  const latest = useRef({ type, side, current, idle: designs.anim.idle });
  latest.current = { type, side, current, idle: designs.anim.idle };
  useEffect(() => {
    let disposed = false;
    void import("@/game/piece-preview").then(({ PiecePreview }) => {
      if (disposed || !previewHost) return;
      preview.current = new PiecePreview(previewHost);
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
      let display = next.display ?? prev?.display;
      // no picture to show (any more): back to the drawing's own style
      if (display === "paper" && !art) display = drawStash.current[forType];
      const pieces = { ...d.pieces };
      if (s.length || st.length || art)
        pieces[forType] = compactDesign({
          v: 1,
          style: "wire",
          strokes: s,
          ...(st.length ? { decor: { stickers: st } } : {}),
          ...(art ? { art } : {}),
          ...(display ? { display } : {}),
        });
      else delete pieces[forType];
      return { ...d, pieces };
    });
    touched();
  };

  // ------------------------------------------------------------ stroke history
  /** Replace the current piece's strokes, remembering the old ones for 撤销. */
  const editStrokes = (next: Stroke[], extra?: { display?: PieceDisplay }) => {
    setHistory({
      type,
      past: [...hist.past.slice(-49), strokes],
      future: [],
    });
    updatePiece({ strokes: next, ...extra });
  };
  // Without history (e.g. after a reload) 撤销 removes the last stroke.
  const canUndo = hist.past.length > 0 || strokes.length > 0;
  const undo = () => {
    if (!canUndo) return;
    const prev = hist.past.at(-1) ?? strokes.slice(0, -1);
    setHistory({
      type,
      past: hist.past.slice(0, -1),
      future: [...hist.future, strokes],
    });
    updatePiece({ strokes: prev });
  };
  const redo = () => {
    const next = hist.future.at(-1);
    if (!next) return;
    setHistory({
      type,
      past: [...hist.past, strokes],
      future: hist.future.slice(0, -1),
    });
    updatePiece({ strokes: next });
  };

  /** AI pictures set aside this session while a piece shows its character. */
  const aiStash = useRef<Partial<Record<PieceType, AiPieceArt>>>({});
  /**
   * The drawing style (纸片 / 彩色铁丝) of pieces that show a picture now,
   * to go back to; missing = 纸片.
   */
  const drawStash = useRef<Partial<Record<PieceType, "sketch" | "wire">>>({});
  /** Remember piece `t`'s drawing style before it shows a picture. */
  const stashDrawing = (t: PieceType) => {
    const d = designs.pieces[t] ?? null;
    if (d?.display !== "paper") drawStash.current[t] = drawingDisplayOf(d);
  };
  /** The drawing style piece `t` goes back to. */
  const drawingStyle = (t: PieceType) => {
    const d = designs.pieces[t] ?? null;
    return d?.display === "paper"
      ? (drawStash.current[t] ?? "sketch")
      : drawingDisplayOf(d);
  };
  const pickSource = (t: PieceType, src: PieceSourcePick) => {
    setType(t);
    const d = designs.pieces[t] ?? null;
    const ai = aiArtOf(d);
    if (src === "builtin") {
      // the piece's own (hidden) character, else the set's main one
      const id = d?.art?.kind === "builtin" ? d.art.id : mainSetIdOf(designs);
      pickCharacter(t, id);
    } else if (src === "paper") {
      const art = ai ?? aiStash.current[t];
      if (!art) return;
      stashDrawing(t);
      updatePiece({ art, display: "paper" }, t);
    } else {
      const style = src === "drawing" ? drawingStyle(t) : src;
      drawStash.current[t] = style;
      updatePiece({ display: style }, t);
    }
  };
  /** Show a character set's character on piece `t` (mix & match). */
  function pickCharacter(t: PieceType, id: BuiltinArtId) {
    setType(t);
    const ai = aiArtOf(designs.pieces[t] ?? null);
    if (ai) aiStash.current[t] = ai;
    stashDrawing(t);
    updatePiece({ art: { kind: "builtin", id }, display: "paper" }, t);
  }
  /** 一键装扮: a theme's stickers on all 7 pieces (null = remove them all). */
  const dressUp = (theme: DecorTheme | null) => {
    const placed = PIECE_TYPES.reduce(
      (n, t) => n + stickersOf(designs.pieces[t] ?? null).length,
      0
    );
    if (
      placed > 0 &&
      !window.confirm(
        theme
          ? `「${theme.name}」会换掉 7 种棋子上已经贴的 ${placed} 张贴纸，确定吗？`
          : `撕掉 7 种棋子上的全部 ${placed} 张贴纸，确定吗？`
      )
    )
      return;
    for (const t of PIECE_TYPES) {
      const d = designs.pieces[t] ?? null;
      const next = theme ? applyTheme(theme, t, d) : [];
      if (next.length || stickersOf(d).length)
        updatePiece({ stickers: next }, t);
    }
    setSelected(null);
  };
  const hasAi = (t: PieceType) =>
    !!aiStash.current[t] || !!aiArtOf(designs.pieces[t] ?? null);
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
  const setSound = (preset: SoundPresetId) => {
    setDesigns((d) => {
      const sounds = { ...d.sounds };
      if (preset === "default") delete sounds[type];
      else sounds[type] = preset;
      return { ...d, sounds: Object.keys(sounds).length ? sounds : undefined };
    });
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
  const eraseAt = (p: [number, number]) => {
    const er = erasing.current;
    if (!er) return;
    for (let i = er.base.length - 1; i >= 0; i--) {
      const s = er.base[i]!;
      if (er.gone.has(s) || !hitStroke(s, p, 0.025)) continue;
      if (!er.gone.size)
        setHistory({
          type,
          past: [...hist.past.slice(-49), er.base],
          future: [],
        });
      er.gone.add(s);
      updatePiece({ strokes: er.base.filter((x) => !er.gone.has(x)) });
      return;
    }
  };
  const onDrawDown = (e: React.PointerEvent) => {
    if (tool === "eraser") {
      canvasRef.current?.setPointerCapture(e.pointerId);
      erasing.current = { base: strokes, gone: new Set() };
      eraseAt(toNorm(e));
      return;
    }
    if (strokes.length >= MAX_STROKES)
      return setWarning(`最多 ${MAX_STROKES} 笔`);
    if (pointsUsed >= MAX_POINTS_TOTAL)
      return setWarning("这只棋子已经画得够满啦");
    canvasRef.current?.setPointerCapture(e.pointerId);
    drawing.current = { pts: [toNorm(e)], color, width };
  };
  const onDrawMove = (e: React.PointerEvent) => {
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
      redraw(s);
    }
  };
  const onDrawUp = () => {
    erasing.current = null;
    const s = drawing.current;
    drawing.current = null;
    if (!s) return;
    if (s.pts.length < 2) s.pts.push([s.pts[0]![0] + 0.005, s.pts[0]![1]]);
    setWarning(null);
    // Drawing on a piece that shows its character switches it to the drawing.
    editStrokes(
      [...strokes, s],
      builtinArtOf(current) ? { display: drawingStyle(type) } : undefined
    );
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

  // wheel = resize the selected sticker (native listener: must not be passive).
  // Each tab has its own canvas element, so re-attach on tab change.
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
  }, [mode]);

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

  const openAi = () => {
    setAiOpen((o) => !o);
    // Small screens: the panel sits under the preview, bring it into view.
    if (!aiOpen && window.matchMedia("(max-width: 1023px)").matches)
      requestAnimationFrame(() =>
        aiBox.current?.scrollIntoView({ behavior: "smooth", block: "nearest" })
      );
  };

  const thumbs = typeof document !== "undefined" ? stickerThumbs() : null;
  const label = pieceShortName(type);
  const saveStatus =
    saving === "saving"
      ? "保存中…"
      : saving === "saved"
        ? signedIn
          ? "已保存到账号 ✓"
          : "已保存到本机 ✓"
        : saving === "error"
          ? "保存失败，请重试"
          : dirty
            ? "有未保存的修改"
            : "";
  const sideColorCss = sideColor(side);
  const canvasCursor =
    mode === "draw"
      ? tool === "eraser"
        ? ERASER_CURSOR
        : pencilCursor(color === "auto" ? sideColorCss : color)
      : armed
        ? "copy"
        : dragging.current
          ? "grabbing"
          : "default";

  const canvas = (
    <canvas
      ref={setCanvas}
      width={CANVAS_PX}
      height={CANVAS_PX}
      className="block aspect-square w-full touch-none rounded-sm"
      style={{ cursor: canvasCursor, background: CANVAS_BG }}
      onPointerDown={mode === "draw" ? onDrawDown : onDecorDown}
      onPointerMove={mode === "draw" ? onDrawMove : onDecorMove}
      onPointerUp={mode === "draw" ? onDrawUp : onDecorUp}
      onPointerCancel={mode === "draw" ? onDrawUp : onDecorUp}
      aria-label={mode === "draw" ? `画布：画一只${label}` : `给${label}贴贴纸`}
    />
  );

  const canvasNote =
    source === "builtin" && builtin
      ? `现在是${setName(builtin.id)}的「${characterName}」，画一笔就换成你画的`
      : source === "paper"
        ? "现在显示 AI 纸片版 · 改了线稿可以再润色一张"
        : `画布 · 一笔一笔画出你的${PIECE_NAMES[side][type]}`;

  const warningLine = warning && (
    <p className="font-hand text-lg text-crayon-red" aria-live="polite">
      {warning}
    </p>
  );

  return (
    <DoodleTabs
      value={mode}
      onValueChange={(v) => setMode(v as Mode)}
      className="relative mx-auto max-w-[1400px] px-4 pt-4 pb-10 md:px-8"
    >
      {/* ------------------------------------------------ header */}
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <h1 className="font-brush text-5xl leading-none">棋子工坊</h1>
        <DoodleTabsList aria-label="工坊模式">
          <DoodleTab value="draw">✎ 绘制</DoodleTab>
          <DoodleTab value="decorate">✿ 装饰 & 套装</DoodleTab>
        </DoodleTabsList>
        {mode === "decorate" && (
          <StarGarland className="pointer-events-none hidden w-[380px] xl:block" />
        )}
        <div className="ml-auto flex items-center gap-3">
          <span
            className="font-hand text-xl text-pencil"
            aria-live="polite"
            data-testid="save-status"
          >
            {saveStatus}
          </span>
          <DoodleButton
            size="sm"
            tone="green"
            loading={saving === "saving"}
            onClick={save}
          >
            保存我的套装
          </DoodleButton>
        </div>
      </div>

      {/* breadcrumb + shared piece / side choice */}
      <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2">
        <p className="font-hand text-[22px] text-pencil" data-testid="crumb">
          我的套装 ›{" "}
          <b className="font-normal" style={{ color: sideColorCss }}>
            {label}
          </b>
          <span className="hidden sm:inline">
            （红方 / 黑方共用造型，自动换色）
          </span>
        </p>
        <DoodleSegmented
          aria-label="选择棋子"
          variant="circle"
          tone={side === "r" ? "red" : "blue"}
          outlined={false}
          size="sm"
          value={type}
          onValueChange={setType}
          className="gap-0.5"
          options={PIECE_TYPES.map((t) => ({
            value: t,
            label: (
              <span
                className="font-brush text-2xl leading-none"
                title={pieceShortName(t)}
                data-piece-chip={t}
              >
                {PIECE_NAMES[side][t]}
              </span>
            ),
          }))}
        />
        <DoodleSegmented
          aria-label="预览阵营"
          size="sm"
          tone={side === "r" ? "red" : "blue"}
          value={side}
          onValueChange={setSide}
          className="ml-auto"
          options={[
            { value: "r", label: "红方看看" },
            { value: "b", label: "黑方看看" },
          ]}
        />
      </div>

      {/* ------------------------------------------------ 绘制 */}
      <DoodleTabsPanel value="draw" className="mt-4">
        <div className="grid grid-cols-1 gap-x-5 gap-y-4 lg:grid-cols-[auto_minmax(0,600px)_minmax(0,1fr)]">
          {/* tool rail */}
          <DoodleCard
            className="flex items-center justify-between overflow-x-auto px-1.5 py-2 lg:col-start-1 lg:row-start-1 lg:flex-col lg:gap-2 lg:overflow-visible lg:px-2 lg:py-3"
            role="toolbar"
            aria-label="画笔工具"
          >
            {PENS.map((p) => (
              <ToolButton
                key={p.id}
                kind={p.id}
                label={p.label}
                title={p.hint}
                active={tool === p.id}
                onClick={() => {
                  setTool(p.id);
                  setWidth(p.width);
                }}
              />
            ))}
            <ToolButton
              kind="eraser"
              label="橡皮"
              title="点一下线条就擦掉它"
              active={tool === "eraser"}
              onClick={() => setTool("eraser")}
            />
            <span
              aria-hidden="true"
              className="h-12 shrink-0 border-l-[1.5px] border-dashed border-[#b8b2bc] lg:mx-0 lg:my-1 lg:h-0 lg:w-14 lg:border-t-[1.5px] lg:border-l-0"
            />
            <ToolButton
              kind="undo"
              label="撤销"
              disabled={!canUndo}
              onClick={undo}
            />
            <ToolButton
              kind="redo"
              label="重做"
              disabled={!hist.future.length}
              onClick={redo}
            />
            <ToolButton
              kind="clear"
              label="清空"
              title="清空线条（没画就用经典棋子）"
              disabled={!strokes.length}
              onClick={() => editStrokes([])}
            />
          </DoodleCard>

          {/* canvas */}
          <div className="relative lg:col-start-2 lg:row-start-1">
            <DoodleCard tone="white" className="p-2">
              <div className="relative">
                {canvas}
                <p className="pointer-events-none absolute top-2 left-3 right-3 font-hand text-lg text-faint sm:text-xl">
                  {canvasNote}
                </p>
                <p
                  className="pointer-events-none absolute right-3 bottom-2 text-sm text-faint"
                  data-testid="stroke-count"
                >
                  笔画 {strokes.length}/{MAX_STROKES}
                  {dirty ? " · 还没保存" : ""}
                </p>
              </div>
            </DoodleCard>
            {(source === "sketch" || source === "wire") && (
              <StickyNote
                tone="green"
                rotate={4}
                className="pointer-events-none absolute -right-5 bottom-12 hidden w-44 text-lg leading-snug sm:block"
              >
                {source === "wire"
                  ? "提示：线条闭合越完整，3D 线稿越好看～"
                  : "提示：画完整一点，剪出来的纸片更好看～"}
              </StickyNote>
            )}
          </div>

          {/* colour / width / tracing */}
          <div className="space-y-2.5 lg:col-start-2 lg:row-start-2">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <div className="flex flex-wrap items-center gap-1">
                <span className="mr-1 font-hand text-[22px] text-ink-soft">
                  颜色
                </span>
                {COLORS.map(([c, name]) => (
                  <Swatch
                    key={c}
                    label={name}
                    selected={color === c}
                    color={
                      c === "auto"
                        ? `linear-gradient(90deg, ${INK.r} 50%, ${INK.b} 50%)`
                        : c
                    }
                    onClick={() => {
                      setColor(c);
                      if (tool === "eraser") setTool("crayon");
                    }}
                  >
                    {c === "auto" ? "阵" : null}
                  </Swatch>
                ))}
              </div>
              <div className="flex items-center gap-2">
                <span className="font-hand text-[22px] text-ink-soft">
                  线宽
                </span>
                <DoodleRange
                  aria-label="线宽"
                  className="w-28"
                  min={WIDTH_MIN}
                  max={WIDTH_MAX}
                  step={0.1}
                  value={width}
                  onChange={setWidth}
                />
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <DoodleToggle
                checked={ghost}
                onCheckedChange={setGhost}
                size="sm"
                label={
                  <span className="font-hand text-[22px] whitespace-nowrap">
                    模板描摹
                  </span>
                }
                hint={
                  <span className="hidden sm:inline">
                    （显示淡淡的参考轮廓，照着描就行）
                  </span>
                }
              />
              {SAMPLE_SET.pieces[type] && (
                <DoodleButton
                  size="xs"
                  tone="ghost"
                  className="ml-auto"
                  onClick={() =>
                    editStrokes(
                      SAMPLE_SET.pieces[type]!.strokes,
                      builtinArtOf(current)
                        ? { display: drawingStyle(type) }
                        : undefined
                    )
                  }
                >
                  用示例线稿
                </DoodleButton>
              )}
            </div>
            {warningLine}
            <div className="pointer-events-none hidden items-end gap-1 lg:flex">
              <Grass className="w-11" />
              <Flower className="w-8" color="pink" />
            </div>
          </div>

          {/* 3D preview + AI polish sheet */}
          <div className="relative lg:col-start-3 lg:row-start-1">
            <DoodleCard
              tone="white"
              className="flex h-[420px] flex-col p-4 sm:h-[520px] lg:h-full lg:min-h-[480px]"
            >
              <div className="flex flex-wrap items-baseline gap-x-3">
                <h2 className="font-hand text-[34px] leading-tight">
                  实时 3D 预览
                </h2>
                <span
                  className="text-[15px] text-faint"
                  data-testid="preview-style"
                >
                  {SOURCE_STYLE[source]} · 拖动旋转
                </span>
              </div>
              <div className="relative min-h-0 flex-1">
                <div ref={previewSlot} className="absolute inset-0" />
                <SketchArrow
                  className="absolute top-[18%] left-0 h-32 w-8 opacity-70"
                  viewBox="0 0 60 160"
                  points={[
                    [40, 150],
                    [10, 80],
                    [40, 10],
                  ]}
                />
                <SketchArrow
                  className="absolute bottom-1 left-1/2 h-10 w-44 -translate-x-1/2 opacity-70"
                  viewBox="0 0 200 60"
                  points={[
                    [10, 14],
                    [100, 48],
                    [190, 14],
                  ]}
                />
              </div>
              <p className="text-center font-hand text-xl text-pencil">
                ↻ 360° 旋转
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
                <span className="font-hand text-[22px] text-ink-soft">
                  风格
                </span>
                <DoodleSegmented
                  aria-label="显示风格"
                  size="sm"
                  tone="red"
                  value={source}
                  onValueChange={(v) => pickSource(type, v)}
                  options={[
                    { value: "sketch", label: "纸片" },
                    { value: "wire", label: "彩色铁丝" },
                    { value: "builtin", label: "内置角色" },
                    {
                      value: "paper",
                      label: "AI 纸片",
                      disabled: !hasAi(type),
                    },
                  ]}
                />
              </div>
            </DoodleCard>
          </div>

          {/* actions */}
          <div className="flex flex-wrap gap-3 lg:col-start-3 lg:row-start-2 lg:items-start">
            <DoodleButton
              tone="purple"
              className="flex-1"
              onClick={openAi}
              aria-expanded={aiOpen}
              data-testid="ai-open"
            >
              {aiOpen ? "收起 AI 润色" : "✦ AI 润色"}
            </DoodleButton>
            <DoodleButton tone="green" className="flex-1" onClick={save}>
              保存到我的棋子
            </DoodleButton>
          </div>

          {/* AI polish sheet: under the buttons on small screens, over the
              preview card on large ones (same grid cell, no height of its own) */}
          <div
            ref={aiBox}
            hidden={!aiOpen}
            className="scroll-mt-20 lg:relative lg:z-20 lg:col-start-3 lg:row-start-1"
          >
            <div className="lg:absolute lg:inset-0">
              <AiPolishPanel
                signedIn={signedIn}
                type={type}
                side={side}
                design={current}
                onClose={() => setAiOpen(false)}
                onUse={(t, r) => {
                  stashDrawing(t);
                  updatePiece(
                    {
                      art: {
                        kind: "paper",
                        url: r.url,
                        ...(r.urlB ? { urlB: r.urlB } : {}),
                        aiId: r.id,
                      },
                      display: "paper",
                    },
                    t
                  );
                  setAiOpen(false);
                }}
                onRemoveArt={() => updatePiece({ art: null })}
              />
            </div>
          </div>
        </div>
      </DoodleTabsPanel>

      {/* ------------------------------------------------ 装饰 & 套装 */}
      <DoodleTabsPanel value="decorate" className="mt-4">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
          <SetCard
            designs={designs}
            type={type}
            side={side}
            ready={fontsReady}
            signedIn={signedIn}
            hasAiStash={(t) => !!aiStash.current[t]}
            onSelect={setType}
            onDraw={(t) => {
              setType(t);
              setMode("draw");
            }}
            onPickSource={pickSource}
            onPickCharacter={pickCharacter}
            onPickSet={(pieces, sounds) => {
              // a character set brings its suggested voices (or none)
              setDesigns((d) => ({
                ...d,
                pieces,
                sounds:
                  sounds === undefined
                    ? d.sounds
                    : Object.keys(sounds).length
                      ? sounds
                      : undefined,
              }));
              setHistory({ type, past: [], future: [] });
              touched();
            }}
          />
          <DoodleCard className="p-4 sm:p-6" data-testid="decor-panel">
            <div className="flex flex-wrap items-baseline gap-x-3">
              <h2 className="font-hand text-4xl">
                装饰：
                <span className="font-brush" style={{ color: sideColorCss }}>
                  {PIECE_NAMES[side][type]}
                </span>
              </h2>
              <span className="text-[15px] text-faint">
                {source === "builtin"
                  ? characterName
                  : source === "paper"
                    ? "AI 纸片"
                    : strokes.length
                      ? drawnLabel(current)
                      : "经典棋子"}{" "}
                · 红方 / 黑方同款，自动换色
              </span>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-3">
              <DoodleCard tone="white" shadow={false} className="p-1.5">
                {canvas}
              </DoodleCard>
              <div className="relative isolate">
                <div ref={previewSlot} className="absolute inset-0" />
                <span className="pointer-events-none absolute bottom-0 left-0 hidden w-full text-center font-hand text-lg text-faint sm:block">
                  ↻ 拖动旋转 · 看看动画
                </span>
              </div>
            </div>
            {warningLine}
            <DecorControls
              stickers={stickers}
              armed={armed}
              onArm={setArmed}
              thumbs={thumbs}
              selected={sel}
              onPatch={patchSelected}
              onRemove={removeSelected}
              onClear={() => {
                setStickers([]);
                setSelected(null);
              }}
              onTheme={dressUp}
              idle={designs.anim.idle}
              capture={designs.anim.capture}
              onIdle={(a) => setAnim({ idle: a })}
              onCapture={(a) => {
                setAnim({ capture: a });
                void preview.current?.playCapture(a);
              }}
              onPreviewCapture={() =>
                void preview.current?.playCapture(designs.anim.capture)
              }
              onSave={save}
              extra={
                <PieceSoundControls
                  type={type}
                  side={side}
                  value={soundPresetOf(designs, type)}
                  onPick={setSound}
                />
              }
            />
          </DoodleCard>
        </div>
      </DoodleTabsPanel>
    </DoodleTabs>
  );
}
