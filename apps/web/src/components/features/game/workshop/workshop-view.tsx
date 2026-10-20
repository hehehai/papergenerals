import { WorkshopImages } from "./workshop-images";
import {
  collageKey,
  renderCollageArt,
  prepareCollage,
  drawCollageImages,
  hitImage,
  imageHeight,
} from "@/game/image-layers";
import { saveCollages } from "@/game/save-collages";
import { pruneImageBlobs } from "@/game/image-assets";
import type { ImageLayer, PieceCollage } from "@papergenerals/game";
import {
  aiArtOf,
  type AiPieceArt,
  type BuiltinArtId,
  builtinArtOf,
  compactDesign,
  drawingDisplayOf,
  emptyPieceSet,
  MAX_SET_MASK_POINTS,
  MAX_POINTS_TOTAL,
  MAX_STICKERS,
  MAX_STROKES,
  SET_PIECE_TYPES,
  paperArtOf,
  type PieceArt,
  type PieceDesign,
  type PieceDisplay,
  pieceLookOf,
  type PieceSetDesigns,
  type SetPieceType,
  SAMPLE_SET,
  setPieceTypesOf,
  type Side,
  type SoundPresetId,
  soundPresetOf,
  type Sticker,
  STICKER_SCALE_MAX,
  STICKER_SCALE_MIN,
  type StickerId,
  stickersOf,
  type Stroke,
  type Variant,
} from "@papergenerals/game";
import { useCallback, useEffect, useRef, useState } from "react";
import { useIntlayer, useLocale } from "react-intlayer";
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
import { INK, loadGameFonts, sideColor } from "@/game/art";
import {
  drawClassicPiece,
  drawSlotMark,
  drawStrokes,
} from "@/game/draw-strokes";
import { GameVariantProvider } from "@/game/game-variant";
import { loadLocalDesigns, saveLocalDesigns } from "@/game/guest";
import type { PiecePreview } from "@/game/piece-preview";
import { usePieceSetText } from "@/game/sets/set-text";
import { useStickerText } from "@/game/stickers/sticker-text";
import { toCanvasLocale } from "@/game/canvas-fonts";
import { drawStickers, STICKER_SIZE } from "@/game/stickers";
import { useStickerThumbs } from "@/game/stickers/use-sticker-thumbs";
import { useAfterLoad } from "@/hooks/use-after-load";
import { applyTheme, type DecorTheme } from "@/game/stickers/themes";
import { AiPolishPanel } from "./ai-polish-panel";
import {
  mainSetIdOf,
  type PieceSource,
  type PieceSourcePick,
  pieceSourceOf,
} from "./piece-set-picker";
import { DecorControls } from "./workshop-decor-panel";
import { SlotMark } from "../common/slot-mark";
import { loadWorkshopVariant, saveWorkshopVariant } from "@/game/prefs";
import { VariantChips } from "../common/variant-ui";
import { PieceSoundControls } from "./workshop-sound-panel";
import {
  drawCutout,
  drawSketchCutout,
  SetCard,
  useDrawnLabel,
  usePaperCutout,
  usePieceLabel,
} from "./workshop-set-card";
import {
  DoodleRange,
  ERASER_CURSOR,
  pencilCursor,
  SketchArrow,
  Swatch,
  ToolButton,
} from "./workshop-ui";
import { testHooks } from "@/lib/test-hooks";

/** Pen colours, with the key of their name in workshop.content.ts `colors`. */
const COLORS = [
  ["auto", "auto"],
  ["#e03131", "red"],
  ["#f08c00", "orange"],
  ["#f2c200", "yellow"],
  ["#2f9e44", "green"],
  ["#1c7ed6", "blue"],
  ["#7048e8", "purple"],
  ["#8d5a2b", "brown"],
  ["#2b2420", "ink"],
] as const satisfies readonly [Stroke["color"], string][];
/** Pen tools = stroke width presets (names: workshop.content.ts `tools`). */
const PENS = [
  { id: "pencil", width: 0.7 },
  { id: "marker", width: 1.6 },
  { id: "crayon", width: 1 },
] as const;
type Tool = (typeof PENS)[number]["id"] | "eraser";
const WIDTH_MIN = 0.4;
const WIDTH_MAX = 2.4;
const CANVAS_PX = 840;
const CANVAS_BG = "#fffdf7";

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
  type: SetPieceType;
  past: (PieceDesign | null)[];
  future: (PieceDesign | null)[];
}

/**
 * 棋子工坊. One set serves both games: the workshop shows the pieces of one
 * game at a time (中国象棋 7, 国际象棋 6 — 王车马象兵 are the same designs as
 * 帅车马相兵), picked at the top and remembered; labels, discs, the 3D
 * preview and the gallery follow it (`GameVariantProvider`).
 */
export function WorkshopView(props: WorkshopViewProps) {
  const [variant, setVariant] = useState<Variant>("xiangqi");
  useEffect(() => setVariant(loadWorkshopVariant()), []);
  return (
    <GameVariantProvider value={variant}>
      <WorkshopEditor
        {...props}
        variant={variant}
        onVariant={(v) => {
          setVariant(v);
          saveWorkshopVariant(v);
        }}
      />
    </GameVariantProvider>
  );
}

/** The slot to show when the game changes and the current one is not in it. */
const firstSlotOf = (variant: Variant): SetPieceType =>
  variant === "chess" ? "Q" : "N";

function WorkshopEditor({
  onSaveRemote,
  remoteDesigns,
  signedIn,
  variant,
  onVariant,
}: WorkshopViewProps & {
  variant: Variant;
  onVariant: (v: Variant) => void;
}) {
  const slots = setPieceTypesOf(variant);
  const chess = variant === "chess";
  const [designs, setDesigns] = useState<PieceSetDesigns>(emptyPieceSet);
  const [mode, setMode] = useState<Mode>("draw");
  const afterLoad = useAfterLoad();
  const [type, setType] = useState<SetPieceType>("N");
  const [side, setSide] = useState<Side>("r");
  const [color, setColor] = useState<Stroke["color"]>("auto");
  const [width, setWidth] = useState(1);
  const [tool, setTool] = useState<Tool>("crayon");
  const [ghost, setGhost] = useState(true);
  const [armed, setArmed] = useState<StickerId | null>(null);
  const [selected, setSelected] = useState<number | null>(null);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [imageEditing, setImageEditing] = useState(false);
  const imageDrag = useRef<{ id: string; dx: number; dy: number } | null>(null);
  const gesture = useRef(false);
  const gestureRecorded = useRef(false);
  const beginGesture = () => {
    gesture.current = true;
    gestureRecorded.current = false;
  };
  const endGesture = () => {
    gesture.current = false;
    gestureRecorded.current = false;
  };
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
  const c = useIntlayer("workshop");
  const imageText = useIntlayer("workshop-images");
  const { locale } = useLocale();
  const setText = usePieceSetText();
  const stickerText = useStickerText();
  const drawnLabel = useDrawnLabel();
  const pieceLabel = usePieceLabel();

  useEffect(() => {
    setDesigns(remoteDesigns ?? loadLocalDesigns());
  }, [remoteDesigns]);

  // A piece the other game does not have (仕 / 炮 / 后): show one it has.
  useEffect(() => {
    if (!setPieceTypesOf(variant).includes(type)) setType(firstSlotOf(variant));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [variant]);

  useEffect(() => {
    void loadGameFonts(toCanvasLocale(locale)).then(() => setFontsReady(true));
  }, [locale]);

  const designsLive = useRef(designs);
  designsLive.current = designs;
  const current: PieceDesign | null = designs.pieces[type] ?? null;
  const imageLayers = current?.collage?.images ?? [];
  const selectedLayer = imageLayers.find((i) => i.id === selectedImage);
  const planesKey = JSON.stringify([
    type,
    side,
    current?.collage?.base,
    current?.collage?.images.map((layer) => [
      layer.id,
      layer.source,
      layer.mask,
    ]),
  ]);
  const [planes, setPlanes] = useState<{
    key: string;
    base: HTMLCanvasElement;
    images: HTMLCanvasElement[];
  } | null>(null);
  useEffect(() => {
    if (!current?.collage) return;
    let live = true;
    prepareCollage(current, type, side)
      .then((p) => {
        if (live) setPlanes({ key: planesKey, ...p });
      })
      .catch(() => {
        if (live) setWarning(imageText.error.value);
      });
    return () => {
      live = false;
    };
    // Strokes are drawn synchronously over these image planes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [planesKey]);
  const collageRevision = JSON.stringify(
    Object.entries(designs.pieces)
      .filter(([, d]) => d?.collage)
      .map(([t, d]) => collageKey(d!, t as SetPieceType))
  );
  useEffect(() => {
    let live = true;
    const timer = window.setTimeout(() => {
      for (const [slot, design] of Object.entries(designs.pieces)) {
        if (!design?.collage) continue;
        const t = slot as SetPieceType,
          key = collageKey(design, t);
        renderCollageArt(design, t)
          .then((art) => {
            if (!live) return;
            setDesigns((d) => {
              const now = d.pieces[t];
              if (
                !now?.collage ||
                collageKey(now, t) !== key ||
                JSON.stringify(now.art) === JSON.stringify(art)
              )
                return d;
              return {
                ...d,
                pieces: { ...d.pieces, [t]: { ...now, art, display: "paper" } },
              };
            });
          })
          .catch(() => {
            if (live) setWarning(imageText.error.value);
          });
      }
    }, 160);
    return () => {
      live = false;
      window.clearTimeout(timer);
    };
    // Derived render URLs are not edits and do not enter undo history.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [collageRevision]);
  const strokes = current?.strokes ?? [];
  const stickers = stickersOf(current);
  const paper = paperArtOf(current);
  const paperCut = usePaperCutout(paper, type, side);
  const look = pieceLookOf(current);
  const sel = selected !== null ? (stickers[selected] ?? null) : null;
  const source = pieceSourceOf(current);
  const builtin = builtinArtOf(current);
  /** 「章鱼船长」: the current piece's character. */
  const characterName = builtin ? setText.character(builtin.id, type) : null;
  const hist: History =
    history.type === type ? history : { type, past: [], future: [] };

  useEffect(() => {
    setSelected(null);
    setSelectedImage(null);
    setImageEditing(false);
    endGesture();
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
      const drawn = strokes.length > 0 || !!extra || !!current?.collage;
      // Stickers on a paper piece are placed on its picture (or on the
      // drawing's paper cut-out).
      const sketch = mode === "decorate" && look === "sketch";
      const onPaper = mode === "decorate" && (!!paper || sketch);
      const classic = mode === "decorate" && !drawn && !onPaper;
      if (ghost && !classic && !onPaper) {
        // 模板描摹: the faint character and, where there is one, the sample
        // doodle as a dashed outline to trace.
        drawSlotMark(
          ctx,
          variant,
          type,
          side,
          W / 2,
          W / 2 + W * 0.04,
          W * 0.75,
          "rgba(120,110,140,0.08)"
        );
        ctx.save();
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
      if (classic) drawClassicPiece(ctx, variant, type, side, W);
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
      if (current?.collage) {
        if (planes?.key === planesKey) {
          ctx.drawImage(planes.base, 0, 0, W, W);
          drawCollageImages(ctx, current, planes, W, false);
          drawStrokes(
            ctx,
            { ...current, strokes: [...strokes, ...(extra ? [extra] : [])] },
            side,
            W
          );
          drawCollageImages(ctx, current, planes, W, true);
        }
      } else if (onPaper && !sketch) {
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
        alpha: mode === "draw" && !current?.collage ? 0.35 : 1,
      });
      if (selectedLayer) {
        const l = selectedLayer,
          w = l.width * W,
          h = imageHeight(l) * W;
        ctx.save();
        ctx.translate(l.x * W, (1 - l.y) * W);
        ctx.rotate(-l.rot);
        ctx.strokeStyle = INK.b;
        ctx.lineWidth = 2;
        ctx.setLineDash([10, 6]);
        ctx.strokeRect(-w / 2, -h / 2, w, h);
        ctx.restore();
      }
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
    [
      current,
      ghost,
      side,
      type,
      mode,
      selected,
      paperCut,
      look,
      variant,
      selectedLayer,
      planes,
      planesKey,
    ]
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
  const latest = useRef({
    type,
    side,
    current,
    variant,
    idle: designs.anim.idle,
  });
  latest.current = { type, side, current, variant, idle: designs.anim.idle };
  useEffect(() => {
    let disposed = false;
    void import("@/game/piece-preview").then(({ PiecePreview }) => {
      if (disposed || !previewHost) return;
      preview.current = new PiecePreview(previewHost);
      if (testHooks())
        (window as unknown as { __pgPreview?: PiecePreview }).__pgPreview =
          preview.current;
      const now = latest.current;
      preview.current.show(now.type, now.side, now.current, now.variant);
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
    preview.current?.show(type, side, current, variant);
  }, [type, side, current, fontsReady, variant]);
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
      collage?: PieceCollage | null;
    },
    forType: SetPieceType = type
  ) => {
    const d = designsLive.current,
      prev = d.pieces[forType] ?? null;
    const s = next.strokes ?? prev?.strokes ?? [],
      st = next.stickers ?? stickersOf(prev);
    const art = next.art === null ? undefined : (next.art ?? prev?.art);
    let collage =
      next.collage === null ? undefined : (next.collage ?? prev?.collage);
    if (collage && next.art && next.art.kind !== "custom")
      collage = { ...collage, base: next.art };
    let display = collage
      ? ("paper" as const)
      : (next.display ?? prev?.display);
    if (display === "paper" && !art && !collage)
      display = drawStash.current[forType];
    const value =
      s.length || st.length || art || collage
        ? compactDesign({
            v: 1,
            style: "wire",
            strokes: s,
            ...(st.length ? { decor: { stickers: st } } : {}),
            ...(art ? { art } : {}),
            ...(display ? { display } : {}),
            ...(collage ? { collage } : {}),
          })
        : null;
    if (JSON.stringify(value) === JSON.stringify(prev)) return;
    if (forType === type && (!gesture.current || !gestureRecorded.current)) {
      setHistory((h) => ({
        type,
        past: [...(h.type === type ? h.past : []).slice(-49), prev],
        future: [],
      }));
      if (gesture.current) gestureRecorded.current = true;
    }
    const pieces = { ...d.pieces };
    if (value) pieces[forType] = value;
    else delete pieces[forType];
    const { classicQueen: _, ...rest } = d;
    const result = pieces.Q
      ? { ...rest, pieces }
      : { ...rest, pieces, classicQueen: true as const };
    designsLive.current = result;
    setDesigns(result);
    touched();
  };
  const editStrokes = (next: Stroke[], extra?: { display?: PieceDisplay }) =>
    updatePiece({ strokes: next, ...extra });
  const canUndo = hist.past.length > 0 || strokes.length > 0;
  const restorePiece = (value: PieceDesign | null) => {
    endGesture();
    const d = designsLive.current,
      pieces = { ...d.pieces };
    if (value) pieces[type] = value;
    else delete pieces[type];
    const result = { ...d, pieces, classicQueen: !pieces.Q || undefined };
    designsLive.current = result;
    setDesigns(result);
    touched();
    setSelected(null);
    setSelectedImage(null);
  };
  const undo = () => {
    if (!canUndo || imageEditing) return;
    const previous = hist.past.length
      ? hist.past.at(-1)!
      : current
        ? { ...current, strokes: strokes.slice(0, -1) }
        : null;
    setHistory({
      type,
      past: hist.past.slice(0, -1),
      future: [...hist.future, current],
    });
    restorePiece(previous);
  };
  const redo = () => {
    if (!hist.future.length || imageEditing) return;
    setHistory({
      type,
      past: [...hist.past, current],
      future: hist.future.slice(0, -1),
    });
    restorePiece(hist.future.at(-1)!);
  };
  const selectType = (t: SetPieceType) => {
    if (imageEditing) {
      setWarning(imageText.finishEditing.value);
      return;
    }
    setType(t);
  };
  const setImages = (images: ImageLayer[]) => {
    const d = designsLive.current.pieces[type];
    const otherPoints = Object.entries(designsLive.current.pieces).reduce(
      (sum, [slot, design]) =>
        slot === type
          ? sum
          : sum +
            (design?.collage?.images.reduce(
              (points, layer) =>
                points +
                layer.mask.reduce((n, stroke) => n + stroke.pts.length, 0),
              0
            ) ?? 0),
      0
    );
    const nextPoints = images.reduce(
      (sum, layer) =>
        sum + layer.mask.reduce((n, stroke) => n + stroke.pts.length, 0),
      0
    );
    if (otherPoints + nextPoints > MAX_SET_MASK_POINTS) {
      setWarning(imageText.setComplex.value);
      return false;
    }
    if (!images.length) {
      updatePiece({
        collage: null,
        art: d?.collage?.base ?? null,
        display: d?.collage?.base ? "paper" : "sketch",
      });
      return true;
    }
    const base =
      d?.collage?.base ??
      (d?.display === "paper" && d.art?.kind !== "custom" ? d.art : undefined);
    updatePiece({
      collage: { images, ...(base ? { base } : {}) },
      display: "paper",
    });
    return true;
  };

  /** AI pictures set aside this session while a piece shows its character. */
  const aiStash = useRef<Partial<Record<SetPieceType, AiPieceArt>>>({});
  /**
   * The drawing style (纸片 / 彩色铁丝) of pieces that show a picture now,
   * to go back to; missing = 纸片.
   */
  const drawStash = useRef<Partial<Record<SetPieceType, "sketch" | "wire">>>(
    {}
  );
  /** Remember piece `t`'s drawing style before it shows a picture. */
  const stashDrawing = (t: SetPieceType) => {
    const d = designs.pieces[t] ?? null;
    if (d?.display !== "paper") drawStash.current[t] = drawingDisplayOf(d);
  };
  /** The drawing style piece `t` goes back to. */
  const drawingStyle = (t: SetPieceType) => {
    const d = designs.pieces[t] ?? null;
    return d?.display === "paper"
      ? (drawStash.current[t] ?? "sketch")
      : drawingDisplayOf(d);
  };
  const pickSource = (t: SetPieceType, src: PieceSourcePick) => {
    if (imageEditing) {
      setWarning(imageText.finishEditing.value);
      return;
    }
    setType(t);
    const d = designs.pieces[t] ?? null;
    if (
      d?.collage &&
      (src === "wire" || src === "sketch" || src === "drawing")
    ) {
      setWarning(imageText.paperOnly.value);
      return;
    }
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
  function pickCharacter(t: SetPieceType, id: BuiltinArtId) {
    if (imageEditing) {
      setWarning(imageText.finishEditing.value);
      return;
    }
    setType(t);
    const ai = aiArtOf(designs.pieces[t] ?? null);
    if (ai) aiStash.current[t] = ai;
    stashDrawing(t);
    updatePiece({ art: { kind: "builtin", id }, display: "paper" }, t);
  }
  /**
   * 一键装扮: a theme's stickers on every piece of the set — both games' (null
   * = remove them all).
   */
  const dressUp = (theme: DecorTheme | null) => {
    const placed = SET_PIECE_TYPES.reduce(
      (n, t) => n + stickersOf(designs.pieces[t] ?? null).length,
      0
    );
    if (
      placed > 0 &&
      !window.confirm(
        theme
          ? c.decor.confirmTheme({
              theme: stickerText.theme(theme.id),
              count: placed,
            }).value
          : c.decor.confirmClear({ count: placed }).value
      )
    )
      return;
    for (const t of SET_PIECE_TYPES) {
      const d = designs.pieces[t] ?? null;
      const next = theme ? applyTheme(theme, t, d) : [];
      if (next.length || stickersOf(d).length)
        updatePiece({ stickers: next }, t);
    }
    setSelected(null);
  };
  const hasAi = (t: SetPieceType) =>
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
      er.gone.add(s);
      updatePiece({ strokes: er.base.filter((x) => !er.gone.has(x)) });
      return;
    }
  };
  const onDrawDown = (e: React.PointerEvent) => {
    if (imageEditing || (e.pointerType === "mouse" && e.button !== 0)) return;
    const p = toNorm(e);
    const selected = selectedLayer;
    if (selected && hitImage(selected, p[0], p[1])) {
      beginGesture();
      imageDrag.current = {
        id: selected.id,
        dx: selected.x - p[0],
        dy: selected.y - p[1],
      };
      canvasRef.current?.setPointerCapture(e.pointerId);
      return;
    }
    if (tool === "eraser") {
      beginGesture();
      canvasRef.current?.setPointerCapture(e.pointerId);
      erasing.current = { base: strokes, gone: new Set() };
      eraseAt(toNorm(e));
      return;
    }
    if (strokes.length >= MAX_STROKES)
      return setWarning(c.canvas.maxStrokes({ max: MAX_STROKES }).value);
    if (pointsUsed >= MAX_POINTS_TOTAL) return setWarning(c.canvas.full.value);
    canvasRef.current?.setPointerCapture(e.pointerId);
    drawing.current = { pts: [toNorm(e)], color, width };
  };
  const onDrawMove = (e: React.PointerEvent) => {
    const image = imageDrag.current;
    if (image) {
      const p = toNorm(e);
      setImages(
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
      return;
    }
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
    if (imageDrag.current) {
      imageDrag.current = null;
      endGesture();
      return;
    }
    erasing.current = null;
    endGesture();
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
    if (imageEditing || (e.pointerType === "mouse" && e.button !== 0)) return;
    const p = toNorm(e);
    beginGesture();
    // An armed sticker is placed even on top of another one.
    if (!armed)
      for (let i = stickers.length - 1; i >= 0; i--)
        if (hitSticker(stickers[i]!, p)) {
          setSelected(i);
          setSelectedImage(null);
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
          setSelectedImage(layer.id);
          setSelected(null);
          imageDrag.current = {
            id: layer.id,
            dx: layer.x - p[0],
            dy: layer.y - p[1],
          };
          canvasRef.current?.setPointerCapture(e.pointerId);
          return;
        }
      setSelectedImage(null);
    }
    if (armed) {
      setSelectedImage(null);
      if (stickers.length >= MAX_STICKERS)
        return setWarning(c.canvas.maxStickers({ max: MAX_STICKERS }).value);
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
    const image = imageDrag.current;
    if (image) {
      const p = toNorm(e);
      setImages(
        imageLayers.map((l) =>
          l.id === image.id
            ? { ...l, x: clamp01(p[0] + image.dx), y: clamp01(p[1] + image.dy) }
            : l
        )
      );
      return;
    }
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
    endGesture();
    imageDrag.current = null;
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
    if (imageEditing || saving === "saving") return;
    const snapshot = designsLive.current;
    setSaving("saving");
    try {
      const finished = await saveCollages(snapshot, signedIn);
      if (onSaveRemote) await onSaveRemote(finished);
      saveLocalDesigns(finished);
      const keep = new Set<string>();
      for (const design of [
        ...Object.values(finished.pieces),
        ...Object.values(designsLive.current.pieces),
      ]) {
        if (design?.collage)
          for (const layer of design.collage.images) keep.add(layer.source);
        if (design?.art?.kind === "custom") {
          for (const url of [design.art.url, design.art.urlB]) {
            const id = /\/media\/custom\/([a-f0-9]{64})\.png$/.exec(url)?.[1];
            if (id) keep.add(id);
          }
        }
      }
      void pruneImageBlobs(keep).catch(() => undefined);
      // Edits made while uploading must remain dirty and must not be overwritten.
      const unchanged =
        Object.entries(snapshot.pieces).every(([t, d]) => {
          const now = designsLive.current.pieces[t as SetPieceType];
          return (
            JSON.stringify({ ...d, art: d?.collage ? undefined : d?.art }) ===
            JSON.stringify({ ...now, art: now?.collage ? undefined : now?.art })
          );
        }) &&
        Object.keys(snapshot.pieces).length ===
          Object.keys(designsLive.current.pieces).length &&
        JSON.stringify(snapshot.anim) ===
          JSON.stringify(designsLive.current.anim) &&
        JSON.stringify(snapshot.sounds) ===
          JSON.stringify(designsLive.current.sounds);
      if (unchanged) {
        designsLive.current = finished;
        setDesigns(finished);
        setDirty(false);
        setSaving("saved");
      } else setSaving("idle");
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

  // Palette thumbnails: drawn a few at a time once the page is up (or the
  // decorate tab opens), the placed stickers first.
  const thumbOf = useStickerThumbs(
    stickers.map((s) => s.id),
    afterLoad || mode === "decorate"
  );
  const label = pieceLabel(type);
  const sourceStyle: Record<PieceSource, string> = {
    sketch: c.preview.sourceSketch.value,
    wire: c.preview.sourceWire.value,
    builtin: c.preview.sourceBuiltin.value,
    paper: c.preview.sourcePaper.value,
  };
  const saveStatus =
    saving === "saving"
      ? c.save.saving
      : saving === "saved"
        ? signedIn
          ? c.save.savedAccount
          : c.save.savedLocal
        : saving === "error"
          ? c.save.failed
          : dirty
            ? c.save.dirty
            : "";
  const sideColorCss = sideColor(side);
  const canvasCursor =
    mode === "draw"
      ? selectedLayer
        ? "move"
        : tool === "eraser"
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
      aria-label={
        mode === "draw"
          ? c.canvas.drawAria({ piece: label }).value
          : c.canvas.decorAria({ piece: label }).value
      }
    />
  );

  const canvasNote = current?.collage
    ? imageText.paperOnly
    : source === "builtin" && builtin
      ? c.canvas.builtinNote({
          set: setText.setName(builtin.id),
          character: characterName ?? "",
        })
      : source === "paper"
        ? c.canvas.paperNote
        : c.canvas.drawNote({ piece: label });

  const warningLine = warning && (
    <p className="font-hand text-lg text-crayon-red" aria-live="polite">
      {warning}
    </p>
  );

  return (
    <DoodleTabs
      value={mode}
      onValueChange={(v) => {
        if (imageEditing) {
          setWarning(imageText.finishEditing.value);
          return;
        }
        setMode(v as Mode);
      }}
      className="relative mx-auto max-w-[1400px] px-4 pt-4 pb-10 md:px-8"
    >
      {/* ------------------------------------------------ header */}
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <h1 className="font-brush text-5xl leading-none">{c.title}</h1>
        <DoodleTabsList aria-label={c.modes.value}>
          <DoodleTab value="draw">{c.modeDraw}</DoodleTab>
          <DoodleTab value="decorate">{c.modeDecorate}</DoodleTab>
        </DoodleTabsList>
        <div
          className="flex flex-wrap items-center gap-x-2 gap-y-1"
          data-testid="workshop-variant"
        >
          <span className="font-hand text-xl text-ink-soft">
            {c.variant.label}
          </span>
          <VariantChips
            aria-label={c.variant.aria.value}
            value={variant}
            onValueChange={(v) => {
              if (imageEditing) {
                setWarning(imageText.finishEditing.value);
                return;
              }
              onVariant(v);
            }}
          />
          <span
            className="hidden font-hand text-base text-faint xl:inline"
            title={c.variant.shared.value}
          >
            {c.variant.sharedShort}
          </span>
        </div>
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
            disabled={imageEditing}
            onClick={save}
          >
            {c.save.button}
          </DoodleButton>
        </div>
      </div>

      {/* breadcrumb + shared piece / side choice */}
      <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2">
        <p className="font-hand text-[22px] text-pencil" data-testid="crumb">
          {c.crumb}{" "}
          <b className="font-normal" style={{ color: sideColorCss }}>
            {label}
          </b>
          <span className="hidden sm:inline">
            {chess ? c.crumbNoteChess : c.crumbNote}
          </span>
        </p>
        <DoodleSegmented
          aria-label={c.pickPiece.value}
          variant="circle"
          tone={side === "r" ? "red" : "blue"}
          outlined={false}
          size="sm"
          value={type}
          onValueChange={selectType}
          className="gap-0.5"
          options={slots.map((t) => ({
            value: t,
            label: (
              <span
                className="inline-flex text-2xl leading-none"
                title={pieceLabel(t)}
                data-piece-chip={t}
              >
                <SlotMark type={t} side={side} />
              </span>
            ),
          }))}
        />
        <DoodleSegmented
          aria-label={c.previewSide.value}
          size="sm"
          tone={side === "r" ? "red" : "blue"}
          value={side}
          onValueChange={setSide}
          className="ml-auto"
          options={[
            {
              value: "r",
              label: chess ? c.whiteLook.value : c.redLook.value,
            },
            { value: "b", label: c.blackLook.value },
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
            aria-label={c.tools.label.value}
          >
            {PENS.map((p) => (
              <ToolButton
                key={p.id}
                kind={p.id}
                label={c.tools[p.id].value}
                title={
                  p.id === "pencil"
                    ? c.tools.pencilHint.value
                    : p.id === "marker"
                      ? c.tools.markerHint.value
                      : c.tools.crayonHint.value
                }
                active={tool === p.id}
                onClick={() => {
                  setTool(p.id);
                  setWidth(p.width);
                }}
              />
            ))}
            <ToolButton
              kind="eraser"
              label={c.tools.eraser.value}
              title={c.tools.eraserHint.value}
              active={tool === "eraser"}
              onClick={() => setTool("eraser")}
            />
            <span
              aria-hidden="true"
              className="h-12 shrink-0 border-l-[1.5px] border-dashed border-[#b8b2bc] lg:mx-0 lg:my-1 lg:h-0 lg:w-14 lg:border-t-[1.5px] lg:border-l-0"
            />
            <ToolButton
              kind="undo"
              label={c.tools.undo.value}
              disabled={!canUndo}
              onClick={undo}
            />
            <ToolButton
              kind="redo"
              label={c.tools.redo.value}
              disabled={!hist.future.length}
              onClick={redo}
            />
            <ToolButton
              kind="clear"
              label={c.tools.clear.value}
              title={c.tools.clearHint.value}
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
                  {c.canvas.strokes({ n: strokes.length, max: MAX_STROKES })}
                  {dirty ? c.canvas.unsaved : ""}
                </p>
              </div>
            </DoodleCard>
            {(source === "sketch" || source === "wire") && (
              <StickyNote
                tone="green"
                rotate={4}
                className="pointer-events-none absolute -right-5 bottom-12 hidden w-44 text-lg leading-snug sm:block"
              >
                {source === "wire" ? c.canvas.tipWire : c.canvas.tipSketch}
              </StickyNote>
            )}
          </div>

          {/* colour / width / tracing */}
          <div className="space-y-2.5 lg:col-start-2 lg:row-start-2">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <div className="flex flex-wrap items-center gap-1">
                <span className="mr-1 font-hand text-[22px] text-ink-soft">
                  {c.canvas.color}
                </span>
                {COLORS.map(([col, name]) => (
                  <Swatch
                    key={col}
                    label={c.colors[name].value}
                    selected={color === col}
                    color={
                      col === "auto"
                        ? `linear-gradient(90deg, ${INK.r} 50%, ${INK.b} 50%)`
                        : col
                    }
                    onClick={() => {
                      setColor(col);
                      if (tool === "eraser") setTool("crayon");
                    }}
                  >
                    {col === "auto" ? c.colors.autoMark : null}
                  </Swatch>
                ))}
              </div>
              <div className="flex items-center gap-2">
                <span className="font-hand text-[22px] text-ink-soft">
                  {c.canvas.width}
                </span>
                <DoodleRange
                  aria-label={c.canvas.width.value}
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
                    {c.canvas.trace}
                  </span>
                }
                hint={
                  <span className="hidden sm:inline">{c.canvas.traceHint}</span>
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
                  {c.canvas.sample}
                </DoodleButton>
              )}
            </div>
            {warningLine}
            <div className="pointer-events-none hidden items-end gap-1 lg:flex">
              <Grass className="w-11" />
              <Flower className="w-8" color="pink" />
            </div>
          </div>

          <DoodleCard
            tone="white"
            className="p-4 sm:p-5 lg:col-start-2 lg:row-start-3"
          >
            <WorkshopImages
              key={type}
              images={imageLayers}
              selected={selectedImage}
              onSelect={(id) => {
                setSelectedImage(id);
                setSelected(null);
                setArmed(null);
              }}
              onChange={setImages}
              onGestureStart={beginGesture}
              onGestureEnd={endGesture}
              onEditing={setImageEditing}
            />
          </DoodleCard>

          {/* 3D preview + AI polish sheet */}
          <div className="relative lg:col-start-3 lg:row-start-1">
            <DoodleCard
              tone="white"
              className="flex h-[420px] flex-col p-4 sm:h-[520px] lg:h-full lg:min-h-[480px]"
            >
              <div className="flex flex-wrap items-baseline gap-x-3">
                <h2 className="font-hand text-[34px] leading-tight">
                  {c.preview.title}
                </h2>
                <span
                  className="text-[15px] text-faint"
                  data-testid="preview-style"
                >
                  {sourceStyle[source]}
                  {c.preview.drag}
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
                {c.preview.spin}
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
                <span className="font-hand text-[22px] text-ink-soft">
                  {c.preview.style}
                </span>
                <DoodleSegmented
                  aria-label={c.preview.styleAria.value}
                  size="sm"
                  tone="red"
                  value={source}
                  onValueChange={(v) => pickSource(type, v)}
                  options={[
                    { value: "sketch", label: c.preview.sketch.value },
                    { value: "wire", label: c.preview.wire.value },
                    { value: "builtin", label: c.preview.builtin.value },
                    {
                      value: "paper",
                      label: c.preview.paper.value,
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
              {aiOpen ? c.ai.close : c.ai.open}
            </DoodleButton>
            <DoodleButton tone="green" className="flex-1" onClick={save}>
              {c.save.toMyPieces}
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
            onSelect={selectType}
            onDraw={(t) => {
              if (imageEditing) {
                setWarning(imageText.finishEditing.value);
                return;
              }
              setType(t);
              setMode("draw");
            }}
            onPickSource={pickSource}
            onPickCharacter={pickCharacter}
            onPickSet={(pieces, sounds) => {
              if (imageEditing) {
                setWarning(imageText.finishEditing.value);
                return;
              }
              // a character set brings its suggested voices (or none)
              const { pieces: _oldPieces, ...rest } = designsLive.current;
              const next = {
                ...rest,
                pieces,
                sounds:
                  sounds === undefined
                    ? designsLive.current.sounds
                    : Object.keys(sounds).length
                      ? sounds
                      : undefined,
              };
              designsLive.current = next;
              setDesigns(next);
              setHistory({ type, past: [], future: [] });
              touched();
            }}
          />
          <DoodleCard className="p-4 sm:p-6" data-testid="decor-panel">
            <div className="flex flex-wrap items-baseline gap-x-3">
              <h2 className="font-hand text-4xl">
                {c.decor.title}
                <SlotMark
                  type={type}
                  side={side}
                  style={{ color: sideColorCss }}
                />
              </h2>
              <span className="text-[15px] text-faint">
                {source === "builtin"
                  ? characterName
                  : source === "paper"
                    ? c.decor.aiPaper
                    : strokes.length
                      ? drawnLabel(current)
                      : c.decor.classic}
                {chess ? c.decor.sameLookChess : c.decor.sameLook}
              </span>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-3">
              <DoodleCard tone="white" shadow={false} className="p-1.5">
                {canvas}
              </DoodleCard>
              <div className="relative isolate">
                <div ref={previewSlot} className="absolute inset-0" />
                <span className="pointer-events-none absolute bottom-0 left-0 hidden w-full text-center font-hand text-lg text-faint sm:block">
                  {c.preview.decorSpin}
                </span>
              </div>
            </div>
            {warningLine}
            <div className="mt-2 flex gap-2">
              <DoodleButton
                size="sm"
                tone="ghost"
                disabled={!canUndo || imageEditing}
                onClick={undo}
              >
                {imageText.undo}
              </DoodleButton>
              <DoodleButton
                size="sm"
                tone="ghost"
                disabled={!hist.future.length || imageEditing}
                onClick={redo}
              >
                {imageText.redo}
              </DoodleButton>
            </div>
            <DecorControls
              stickers={stickers}
              armed={armed}
              onArm={(id) => {
                setArmed(id);
                setSelectedImage(null);
              }}
              thumbOf={thumbOf}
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
