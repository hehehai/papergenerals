/**
 * 棋子工坊 (/workshop): draw a piece (绘制), dress it up and pick sets
 * (装饰 & 套装), see it in 3D, polish it with AI, save the set. The set and
 * its edits: use-set-editor.ts; the canvas: draw-canvas.ts and
 * use-canvas-gestures.ts; the 3D preview: use-piece-preview.ts.
 */
import {
  aiArtOf,
  DEFAULT_VARIANT,
  type BuiltinArtId,
  builtinArtOf,
  type ImageLayer,
  MAX_STICKERS,
  MAX_STROKES,
  pieceLookOf,
  paperArtOf,
  type PieceSetDesigns,
  SAMPLE_SET,
  SET_PIECE_TYPES,
  type SetPieceType,
  setPieceTypesOf,
  type Side,
  soundPresetOf,
  type Sticker,
  type StickerId,
  stickersOf,
  type Stroke,
  type Variant,
} from "@papergenerals/game";
import { useQuery } from "@tanstack/react-query";
import { useCallback, useEffect, useRef, useState } from "react";
import { useIntlayer, useLocale } from "react-intlayer";
import { orpc } from "@/lib/orpc";
import {
  askConfirm,
  DoodleButton,
  DoodleCard,
  DoodleSegmented,
  DoodleTab,
  DoodleTabs,
  DoodleTabsList,
  DoodleTabsPanel,
  StarGarland,
  StickyNote,
} from "@/components/doodle";
import { loadGameFonts, sideColor } from "@/game/art";
import { toCanvasLocale } from "@/game/canvas-fonts";
import { GameVariantProvider } from "@/game/game-variant";
import { loadWorkshopVariant, saveWorkshopVariant } from "@/game/prefs";
import { usePieceSetText } from "@/game/sets/set-text";
import { useStickerText } from "@/game/stickers/sticker-text";
import { applyTheme, type DecorTheme } from "@/game/stickers/themes";
import { useStickerThumbs } from "@/game/stickers/use-sticker-thumbs";
import { useAfterLoad } from "@/hooks/use-after-load";
import { SlotMark } from "../common/slot-mark";
import { VariantChips } from "../common/variant-ui";
import { AiPolishPanel } from "./ai-polish-panel";
import { CANVAS_BG, CANVAS_PX, drawWorkshopCanvas } from "./draw-canvas";
import { useDrawnLabel, useSlotName } from "./piece-labels";
import {
  mainSetIdOf,
  type PieceSourcePick,
  pieceSourceOf,
} from "./piece-set-picker";
import { useCanvasGestures, type WorkshopMode } from "./use-canvas-gestures";
import { useCollagePlanes, useCollageRenders } from "./use-collage";
import { usePaperCutout } from "./use-paper-cutout";
import { usePiecePreview } from "./use-piece-preview";
import { useSetEditor } from "./use-set-editor";
import { useUnsavedGuard } from "./use-unsaved-guard";
import { DecorControls } from "./workshop-decor-panel";
import { isUploadQuotaError } from "@/lib/app-error";
import { WorkshopImages } from "./workshop-images";
import { WorkshopSaveNote } from "./workshop-save-note";
import { SetCard } from "./workshop-set-card";
import { PieceSoundControls } from "./workshop-sound-panel";
import {
  PenSettings,
  PreviewCard,
  ToolRail,
  type Tool,
} from "./workshop-draw-tools";
import { ERASER_CURSOR, pencilCursor } from "./workshop-ui";

export interface WorkshopViewProps {
  /** Persist to the account (signed-in users). Local storage is always updated. */
  onSaveRemote?: (designs: PieceSetDesigns) => Promise<void>;
  remoteDesigns?: PieceSetDesigns | null;
  signedIn: boolean;
}

/**
 * 棋子工坊. One set serves both games: the workshop shows the pieces of one
 * game at a time (中国象棋 7, 国际象棋 6 — 王车马象兵 are the same designs as
 * 帅车马相兵), picked at the top and remembered; labels, discs, the 3D
 * preview and the gallery follow it (`GameVariantProvider`).
 */
export function WorkshopView(props: WorkshopViewProps) {
  const [variant, setVariant] = useState<Variant>(DEFAULT_VARIANT);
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
  variant === "chess" ? "Q" : variant === "shogi" ? "K" : "N";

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
  const shogi = variant === "shogi";
  const [mode, setMode] = useState<WorkshopMode>("draw");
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
  const [warning, setWarning] = useState<string | null>(null);
  const [aiOpen, setAiOpen] = useState(false);
  // Today's AI touch-ups left, on the button (signed in only). Same query as
  // the panel's, so a polish there updates the button too.
  const aiQuota = useQuery({
    ...orpc.app.ai.quota.queryOptions(),
    enabled: signedIn,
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
  const [fontsReady, setFontsReady] = useState(false);
  const c = useIntlayer("workshop");
  const imageText = useIntlayer("workshop-images");
  const { locale } = useLocale();
  const setText = usePieceSetText();
  const stickerText = useStickerText();
  const drawnLabel = useDrawnLabel();
  const pieceLabel = useSlotName();

  const editor = useSetEditor({
    type,
    remoteDesigns,
    signedIn,
    onSaveRemote,
    onRestore: () => {
      setSelected(null);
      setSelectedImage(null);
    },
  });
  const { designs, current } = editor;
  // Unsaved changes: leaving asks first (G1 §7).
  useUnsavedGuard({
    dirty: editor.dirty,
    save: async () => {
      if (imageEditing) {
        setWarning(imageText.finishEditing.value);
        return false;
      }
      return editor.save();
    },
  });

  // A piece the other game does not have (仕 / 炮 / 后): show one it has.
  useEffect(() => {
    if (!setPieceTypesOf(variant).includes(type)) setType(firstSlotOf(variant));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [variant]);

  useEffect(() => {
    void loadGameFonts(toCanvasLocale(locale)).then(() => setFontsReady(true));
  }, [locale]);

  const imageLayers = current?.collage?.images ?? [];
  const selectedLayer = imageLayers.find((i) => i.id === selectedImage);
  const imageError = () => setWarning(imageText.error.value);
  const planes = useCollagePlanes(current, type, side, imageError);
  useCollageRenders(designs, editor.setDesigns, imageError);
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

  useEffect(() => {
    setSelected(null);
    setSelectedImage(null);
    setImageEditing(false);
    editor.endGesture();
    setArmed(null);
    setWarning(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [type, mode]);

  const redraw = useCallback(
    (extra?: Stroke) => {
      const cv = canvasRef.current;
      if (!cv) return;
      drawWorkshopCanvas(cv, {
        mode,
        variant,
        type,
        side,
        current,
        strokes,
        extra,
        stickers,
        ghost,
        sketch: look === "sketch",
        paper: !!paper,
        paperCut,
        planes,
        selectedLayer,
        selectedSticker: sel,
      });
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
    ]
  );

  useEffect(() => {
    redraw();
  }, [redraw, fontsReady]);

  const preview = usePiecePreview({
    type,
    side,
    current,
    variant,
    idle: designs.anim.idle,
    fontsReady,
  });

  /** While an image is edited the rest of the workshop waits. */
  const busy = () => {
    if (!imageEditing) return false;
    setWarning(imageText.finishEditing.value);
    return true;
  };
  const undo = () => {
    if (!imageEditing) editor.undo();
  };
  const redo = () => {
    if (!imageEditing) editor.redo();
  };
  const save = () => {
    if (!imageEditing) void editor.save();
  };
  const selectType = (t: SetPieceType) => {
    if (busy()) return;
    setType(t);
  };
  const setImages = (images: ImageLayer[]) => {
    if (editor.setImages(images)) return true;
    setWarning(imageText.setComplex.value);
    return false;
  };

  const pickSource = (t: SetPieceType, src: PieceSourcePick) => {
    if (busy()) return;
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
      const art = ai ?? editor.stashedAi(t);
      if (!art) return;
      editor.stashDrawing(t);
      editor.update({ art, display: "paper" }, t);
    } else
      editor.showDrawing(t, src === "drawing" ? editor.drawingStyle(t) : src);
  };
  /** Show a character set's character on piece `t` (mix & match). */
  function pickCharacter(t: SetPieceType, id: BuiltinArtId) {
    if (busy()) return;
    setType(t);
    editor.stashAi(t);
    editor.stashDrawing(t);
    editor.update({ art: { kind: "builtin", id }, display: "paper" }, t);
  }
  /**
   * 一键装扮: a theme's stickers on every piece of the set — both games' (null
   * = remove them all).
   */
  const dressUp = async (theme: DecorTheme | null) => {
    const placed = SET_PIECE_TYPES.reduce(
      (n, t) => n + stickersOf(designs.pieces[t] ?? null).length,
      0
    );
    if (
      placed > 0 &&
      !(await askConfirm(
        theme
          ? {
              title: c.decor.confirmTheme.title({
                theme: stickerText.theme(theme.id),
              }).value,
              description: c.decor.confirmTheme.text({ count: placed }).value,
              confirmText: c.decor.confirmTheme.yes.value,
              tone: "danger",
            }
          : {
              title: c.decor.confirmClear.title.value,
              description: c.decor.confirmClear.text({ count: placed }).value,
              confirmText: c.decor.confirmClear.yes.value,
              tone: "danger",
            }
      ))
    )
      return;
    for (const t of SET_PIECE_TYPES) {
      const d = designs.pieces[t] ?? null;
      const next = theme ? applyTheme(theme, t, d) : [];
      if (next.length || stickersOf(d).length)
        editor.update({ stickers: next }, t);
    }
    setSelected(null);
  };
  const setStickers = (next: Sticker[]) => editor.update({ stickers: next });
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

  const gestures = useCanvasGestures({
    canvasRef,
    mode,
    editor,
    strokes,
    stickers,
    imageLayers,
    tool,
    color,
    width,
    armed,
    setArmed,
    selected,
    setSelected,
    selectedLayer,
    setSelectedImage,
    imageEditing,
    setImages,
    setStickers,
    patchSelected,
    removeSelected,
    redraw,
    // Drawing on a piece that shows its character switches it to the drawing.
    onStroke: (next) =>
      editor.editStrokes(
        next,
        builtinArtOf(current)
          ? { display: editor.drawingStyle(type) }
          : undefined
      ),
    warn: (what) =>
      setWarning(
        what === "maxStrokes"
          ? c.canvas.maxStrokes({ max: MAX_STROKES }).value
          : what === "full"
            ? c.canvas.full.value
            : what === "maxStickers"
              ? c.canvas.maxStickers({ max: MAX_STICKERS }).value
              : null
      ),
  });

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
  const saveStatus =
    editor.saving === "saving"
      ? c.save.saving
      : editor.saving === "saved"
        ? signedIn
          ? c.save.savedAccount
          : c.save.savedLocal
        : editor.saving === "local"
          ? signedIn
            ? c.save.savedOffline
            : c.save.savedLocal
          : editor.saving === "error"
            ? isUploadQuotaError(editor.saveError)
              ? c.save.quotaShort
              : c.save.failed
            : editor.dirty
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
        : gestures.dragging.current
          ? "grabbing"
          : "default";

  const canvas = (
    <canvas
      ref={setCanvas}
      width={CANVAS_PX}
      height={CANVAS_PX}
      className="block aspect-square w-full touch-none rounded-sm"
      style={{ cursor: canvasCursor, background: CANVAS_BG }}
      {...gestures.handlers}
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
        setMode(v as WorkshopMode);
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
            loading={editor.saving === "saving"}
            disabled={imageEditing}
            onClick={save}
          >
            {c.save.button}
          </DoodleButton>
        </div>
        {editor.saving === "error" && (
          <div className="basis-full">
            <WorkshopSaveNote error={editor.saveError} />
          </div>
        )}
      </div>

      {/* breadcrumb + shared piece / side choice */}
      <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2">
        <p className="font-hand text-[22px] text-pencil" data-testid="crumb">
          {c.crumb}{" "}
          <b className="font-normal" style={{ color: sideColorCss }}>
            {label}
          </b>
          <span className="hidden sm:inline">
            {shogi ? c.crumbNoteShogi : chess ? c.crumbNoteChess : c.crumbNote}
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
              label: shogi
                ? c.senteLook.value
                : chess
                  ? c.whiteLook.value
                  : c.redLook.value,
            },
            {
              value: "b",
              label: shogi ? c.goteLook.value : c.blackLook.value,
            },
          ]}
        />
      </div>

      {/* ------------------------------------------------ 绘制 */}
      <DoodleTabsPanel value="draw" className="mt-4">
        <div className="grid grid-cols-1 gap-x-5 gap-y-4 lg:grid-cols-[auto_minmax(0,600px)_minmax(0,1fr)]">
          {/* tool rail */}
          <ToolRail
            tool={tool}
            onTool={setTool}
            onWidth={setWidth}
            canUndo={editor.canUndo}
            canRedo={editor.canRedo}
            onUndo={undo}
            onRedo={redo}
            canClear={strokes.length > 0}
            onClear={() => editor.editStrokes([])}
          />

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
                  {editor.dirty ? c.canvas.unsaved : ""}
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
          <PenSettings
            className="lg:col-start-2 lg:row-start-2"
            color={color}
            onColor={setColor}
            tool={tool}
            onTool={setTool}
            width={width}
            onWidth={setWidth}
            ghost={ghost}
            onGhost={setGhost}
            onSample={
              SAMPLE_SET.pieces[type]
                ? () =>
                    editor.editStrokes(
                      SAMPLE_SET.pieces[type]!.strokes,
                      builtinArtOf(current)
                        ? { display: editor.drawingStyle(type) }
                        : undefined
                    )
                : null
            }
            warning={warningLine}
          />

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
              onGestureStart={editor.beginGesture}
              onGestureEnd={editor.endGesture}
              onEditing={setImageEditing}
            />
          </DoodleCard>

          {/* 3D preview + AI polish sheet */}
          <div className="relative lg:col-start-3 lg:row-start-1">
            <PreviewCard
              slot={preview.slot}
              source={source}
              onSource={(v) => pickSource(type, v)}
              hasAi={editor.hasAi(type)}
            />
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
              {signedIn && aiQuota.data && (
                <span
                  className="ml-2 inline-block -rotate-2 rounded-full border-[1.5px] border-current bg-white/75 px-2.5 py-0.5 text-[0.95em] leading-none whitespace-nowrap tabular-nums"
                  data-testid="ai-open-quota"
                >
                  {c.ai.left({ remaining: aiQuota.data.remaining })}
                </span>
              )}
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
                  editor.stashDrawing(t);
                  editor.update(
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
                onRemoveArt={() => editor.update({ art: null })}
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
            hasAiStash={(t) => !!editor.stashedAi(t)}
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
              editor.pickSet(pieces, sounds);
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
                {shogi
                  ? c.decor.sameLookShogi
                  : chess
                    ? c.decor.sameLookChess
                    : c.decor.sameLook}
              </span>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-3">
              <DoodleCard tone="white" shadow={false} className="p-1.5">
                {canvas}
              </DoodleCard>
              <div className="relative isolate">
                <div ref={preview.slot} className="absolute inset-0" />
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
                disabled={!editor.canUndo || imageEditing}
                onClick={undo}
              >
                {imageText.undo}
              </DoodleButton>
              <DoodleButton
                size="sm"
                tone="ghost"
                disabled={!editor.canRedo || imageEditing}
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
              onIdle={(a) => editor.setAnim({ idle: a })}
              onCapture={(a) => {
                editor.setAnim({ capture: a });
                preview.playCapture(a);
              }}
              onPreviewCapture={() => preview.playCapture(designs.anim.capture)}
              onSave={save}
              extra={
                <PieceSoundControls
                  type={type}
                  side={side}
                  value={soundPresetOf(designs, type)}
                  onPick={editor.setSound}
                />
              }
            />
          </DoodleCard>
        </div>
      </DoodleTabsPanel>
    </DoodleTabs>
  );
}
