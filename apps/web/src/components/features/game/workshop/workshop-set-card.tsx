/**
 * 我的套装 card of the workshop's 装饰 & 套装 tab (mockup 05): progress line,
 * the piece tiles of the workshop's game (xiangqi 7, chess 6 — the 5 shared
 * ones are the same designs) with their status and 角色 / 自绘 / AI switch,
 * the built-in set picker and the black-side preview row. Also the 2D piece
 * thumbnail shared with the rest of the workshop.
 */
import {
  type BuiltinArtId,
  builtinArtOf,
  drawingDisplayOf,
  hasDrawing,
  aiArtUrlOf,
  paperArtOf,
  type PieceArt,
  type PieceDesign,
  pieceLookOf,
  type PieceSetDesigns,
  type PieceSounds,
  type SetPieceType,
  setPieceTypesOf,
  type Side,
  stickersOf,
} from "@papergenerals/game";
import { useCallback, useEffect, useRef, useState } from "react";
import { useIntlayer } from "react-intlayer";
import {
  DoodleBadge,
  DoodleCard,
  DoodleProgress,
  StickyNote,
} from "@/components/doodle";
import { INK, sideColor } from "@/game/art";
import {
  drawClassicPiece,
  drawSlotMark,
  drawStrokes,
} from "@/game/draw-strokes";
import type { PaperCutout } from "@/game/cutout";
import { useGameVariant } from "@/game/game-variant";
import { useGameWords } from "@/game/game-words";
import { slotChar, slotShortName } from "@/game/piece-names";
import { usePieceSetText } from "@/game/sets/set-text";
import { sketchCutout } from "@/game/sketch-cutout";
import { drawStickers } from "@/game/stickers";
import { cn } from "@/lib/utils";
import {
  type PieceSourcePick,
  PieceSourceToggle,
  SetGallery,
} from "./piece-set-picker";
import { SlotMark } from "../common/slot-mark";

/** What a tile shows as its status. */
export type PieceStatus = "drawn" | "ai" | "builtin" | "classic";

export function pieceStatusOf(d: PieceDesign | null): PieceStatus {
  if (d?.collage || d?.art?.kind === "custom") return "drawn";
  if (builtinArtOf(d)) return "builtin";
  if (paperArtOf(d)?.kind === "paper") return "ai";
  return hasDrawing(d) ? "drawn" : "classic";
}

/**
 * A piece type for labels in the page's language and the current game
 * (`GameVariantProvider`): 「马」「帅/将」 on Chinese pages, "Horse (马)" on
 * English ones; chess 「王」「后」 / "King", "Queen".
 */
export function usePieceLabel() {
  const words = useGameWords();
  const variant = useGameVariant();
  return useCallback(
    (t: SetPieceType) =>
      variant === "chess"
        ? words.piece(t)
        : words.locale === "en"
          ? `${words.piece(t)} (${slotChar(t, "r")})`
          : slotShortName(t),
    [words, variant]
  );
}

/** 「自绘纸片」 / 「自绘铁丝」: a drawn piece's label (its display style). */
export function useDrawnLabel() {
  const { setCard: c } = useIntlayer("workshop");
  return useCallback(
    (d: PieceDesign | null) =>
      drawingDisplayOf(d) === "wire" ? c.drawnWire.value : c.drawnPaper.value,
    [c]
  );
}

/**
 * The 2D cut-out of a piece's picture: a built-in character (drawn on the
 * client) or an AI picture (loaded lazily with three.js).
 */
export function usePaperCutout(
  art: PieceArt | null,
  type: SetPieceType,
  side: Side
) {
  const key = !art
    ? null
    : art.kind === "builtin"
      ? `builtin|${art.id}|${type}|${side}`
      : aiArtUrlOf(art, side);
  const [cut, setCut] = useState<{ key: string; cutout: PaperCutout } | null>(
    null
  );
  useEffect(() => {
    if (!art || !key) return;
    let live = true;
    const load =
      art.kind === "builtin"
        ? Promise.all([
            import("@/game/sets"),
            import("@/game/sets/cutout"),
          ]).then(async ([{ loadSet }, { characterCutout }]) =>
            characterCutout(await loadSet(art.id), type, side)
          )
        : import("@/game/paper3d")
            .then(({ loadPaperArt }) => loadPaperArt(key))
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
export function drawCutout(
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

/**
 * Draw a drawing's paper cut-out (纸片) where it sits on the drawing canvas;
 * false if it could not be cut out (then draw the strokes instead).
 */
export function drawSketchCutout(
  ctx: CanvasRenderingContext2D,
  design: PieceDesign,
  side: Side,
  size: number
) {
  try {
    drawCutout(ctx, sketchCutout(design.strokes, side), size);
    return true;
  } catch (error) {
    console.warn("[paper] drawing cut-out failed", error);
    return false;
  }
}

/**
 * A piece as it looks now (paper cut-out of the drawing, wire strokes,
 * picture or classic disc) + stickers.
 */
export function Thumb({
  design,
  side,
  type,
  ready,
  className,
  faint,
}: {
  design: PieceDesign | null;
  side: Side;
  type: SetPieceType;
  ready: boolean;
  className?: string;
  /** Classic pieces as a faint dashed outline (未绘制). */
  faint?: boolean;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const variant = useGameVariant();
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
    const sketched =
      !paper &&
      !!design &&
      pieceLookOf(design) === "sketch" &&
      drawSketchCutout(ctx, design, side, S);
    if (paper && cutout) drawCutout(ctx, cutout, S);
    else if (sketched) {
      // the drawing's paper cut-out is drawn
    } else if (hasDrawing(design)) drawStrokes(ctx, design, side, S, 1.6);
    else if (stickers.length) drawClassicPiece(ctx, variant, type, side, S);
    else {
      ctx.save();
      ctx.strokeStyle = faint ? "#b8b2bc" : sideColor(side);
      ctx.lineWidth = S * 0.028;
      if (faint) ctx.setLineDash([S * 0.04, S * 0.05]);
      ctx.beginPath();
      ctx.arc(S / 2, S / 2, S * 0.38, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      drawSlotMark(
        ctx,
        variant,
        type,
        side,
        S / 2,
        S / 2 + S * 0.03,
        S * 0.45,
        faint ? "#c9c4cc" : side === "r" ? INK.rDeep : INK.bDeep
      );
    }
    drawStickers(ctx, stickers, side, S);
  }, [design, side, type, ready, paper, cutout, faint, variant]);
  return (
    <canvas
      ref={ref}
      width={200}
      height={200}
      className={cn("size-20", className)}
    />
  );
}

const STATUS_TONE: Record<
  PieceStatus,
  "green" | "purple" | "yellow" | "ghost"
> = { drawn: "green", ai: "purple", builtin: "yellow", classic: "ghost" };

export interface SetCardProps {
  designs: PieceSetDesigns;
  type: SetPieceType;
  side: Side;
  ready: boolean;
  signedIn: boolean;
  /** AI pictures set aside this session, per piece. */
  hasAiStash: (t: SetPieceType) => boolean;
  onSelect: (t: SetPieceType) => void;
  /** 「+ 去绘制」 on an empty tile. */
  onDraw: (t: SetPieceType) => void;
  onPickSource: (t: SetPieceType, source: PieceSourcePick) => void;
  /** Show a character set's character on piece `t` (mix & match). */
  onPickCharacter: (t: SetPieceType, id: BuiltinArtId) => void;
  onPickSet: (pieces: PieceSetDesigns["pieces"], sounds?: PieceSounds) => void;
}

export function SetCard({
  designs,
  type,
  side,
  ready,
  signedIn,
  hasAiStash,
  onSelect,
  onDraw,
  onPickSource,
  onPickCharacter,
  onPickSet,
}: SetCardProps) {
  const { setCard: c } = useIntlayer("workshop");
  const names = usePieceSetText();
  const drawnLabel = useDrawnLabel();
  const pieceLabel = usePieceLabel();
  const variant = useGameVariant();
  const chess = variant === "chess";
  const slots = setPieceTypesOf(variant);
  const badges: Record<PieceStatus, string> = {
    drawn: c.status.drawn.value,
    ai: c.status.ai.value,
    builtin: c.status.builtin.value,
    classic: c.status.classic.value,
  };
  const status = slots.map((t) => pieceStatusOf(designs.pieces[t] ?? null));
  const count = (s: PieceStatus) => status.filter((x) => x === s).length;
  const own = count("drawn") + count("ai");
  const builtin = count("builtin");
  const classic = count("classic");

  return (
    <DoodleCard className="p-4 sm:p-6" data-testid="set-card">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 className="font-hand text-4xl">{c.title}</h2>
        <p className="text-lg" data-testid="set-progress">
          {c.done} <b className="font-normal text-crayon-green-text">{own}</b>
          {builtin > 0 && c.builtinCount({ n: builtin })}
          {c.emptyCount({ n: classic })}
        </p>
      </div>
      <DoodleProgress
        className="mt-2"
        value={own}
        max={slots.length}
        bonus={builtin}
        bonusColor="#f0c040"
        color="#7fae5a"
        height={20}
        label={c.progress({ n: own, total: slots.length }).value}
      />

      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {slots.map((t, i) => {
          const d = designs.pieces[t] ?? null;
          const st = status[i]!;
          const selected = t === type;
          const n = stickersOf(d).length;
          const badge = badges[st];
          const tone = STATUS_TONE[st];
          const art = builtinArtOf(d);
          const sub =
            st === "builtin" && art
              ? names.character(art.id, t)
              : st === "ai"
                ? c.aiPaper.value
                : st === "drawn"
                  ? drawnLabel(d)
                  : c.classic.value;
          return (
            <DoodleCard
              key={t}
              tone={selected ? "red" : st === "classic" ? "ghost" : "white"}
              strokeWidth={selected ? 3 : 1.6}
              shadow={false}
              className="flex flex-col items-center px-1.5 pt-2 pb-2"
              data-piece-tile={t}
              data-selected={selected ? "" : undefined}
            >
              <button
                type="button"
                onClick={() => onSelect(t)}
                aria-pressed={selected}
                aria-label={`${pieceLabel(t)} · ${sub}`}
                title={art ? `${names.setName(art.id)} · ${sub}` : undefined}
                className="dd-focus relative flex w-full flex-col items-center rounded-lg"
              >
                <Thumb
                  design={d}
                  side={side}
                  type={t}
                  ready={ready}
                  faint={st === "classic" && !n}
                  className="mt-3 size-24 sm:size-[104px]"
                />
                <span className="mt-0.5 text-base whitespace-nowrap">
                  <SlotMark
                    type={t}
                    side={side}
                    className="text-xl"
                    style={{
                      color: st === "classic" ? "#9a93a0" : sideColor(side),
                    }}
                  />
                  {" · "}
                  <span className={st === "classic" ? "text-faint" : ""}>
                    {sub}
                  </span>
                </span>
                {n > 0 && (
                  <span className="font-hand text-base leading-4 text-faint">
                    {c.stickers(n)}
                  </span>
                )}
              </button>
              <span className="pointer-events-none absolute top-1.5 right-1.5">
                <DoodleBadge
                  tone={tone}
                  rotate={-2}
                  className="!text-[13px] !leading-4"
                >
                  <span data-testid={st === "ai" ? "ai-badge" : undefined}>
                    {badge}
                  </span>
                </DoodleBadge>
              </span>
              {st === "classic" && !n && (
                <button
                  type="button"
                  onClick={() => onDraw(t)}
                  className="dd-focus absolute top-[38%] left-1/2 -translate-x-1/2 rounded-lg bg-paper-white/90 px-2 font-hand text-2xl whitespace-nowrap text-crayon-blue hover:-rotate-2"
                  data-testid="go-draw"
                >
                  {c.goDraw}
                </button>
              )}
              <PieceSourceToggle
                design={d}
                type={t}
                side={side}
                hasAi={hasAiStash(t)}
                onPick={(v) => onPickSource(t, v)}
                onPickCharacter={(id) => onPickCharacter(t, id)}
              />
            </DoodleCard>
          );
        })}
        <StickyNote
          rotate={-3}
          className="col-span-2 self-center text-base leading-snug sm:col-span-1"
        >
          {chess ? c.tipChess : c.tip}
          {!signedIn && c.tipSignIn}
        </StickyNote>
      </div>

      <div className="mt-5">
        <SetGallery designs={designs} onPick={onPickSet} />
      </div>

      <div
        className="mt-4 flex items-center gap-3 overflow-x-auto pb-1"
        data-testid="black-row"
      >
        <span className="shrink-0 font-hand text-xl text-ink-soft">
          {c.blackRow}
        </span>
        {slots.map((t) => {
          const d = designs.pieces[t] ?? null;
          const name = chess ? pieceLabel(t) : slotChar(t, "b");
          return (
            <button
              key={t}
              type="button"
              title={name}
              aria-label={c.blackPiece({ piece: name }).value}
              onClick={() => onSelect(t)}
              className={cn(
                "dd-focus shrink-0 rounded-lg transition-transform hover:-rotate-3",
                t === type && "bg-crayon-blue-light"
              )}
            >
              <Thumb
                design={d}
                side="b"
                type={t}
                ready={ready}
                faint={pieceStatusOf(d) === "classic" && !stickersOf(d).length}
                className="size-12 sm:size-14"
              />
            </button>
          );
        })}
      </div>
      <p className="mt-3 text-[15px] text-pencil">
        {chess ? c.footer1Chess : c.footer1}{" "}
        <span className="text-crayon-red-line">{c.vermilion}</span> /{" "}
        <span className="text-crayon-blue-line">{c.indigo}</span>
        {chess ? c.footer2Chess : c.footer2}
      </p>
    </DoodleCard>
  );
}
