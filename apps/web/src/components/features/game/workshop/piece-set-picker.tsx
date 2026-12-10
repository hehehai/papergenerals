/**
 * Workshop bits for the built-in sets: the starting-set gallery (every
 * character set grouped by category, 线条套装, 经典棋子), the per-piece
 * source toggle (角色 / 自绘 / AI; 自绘 = the drawing as 纸片 or 彩色铁丝) and the per-piece character picker (mix
 * & match: an ocean 帅 with forest 兵…).
 */
import {
  aiArtOf,
  BUILTIN_SETS,
  type BuiltinArtId,
  type BuiltinSetId,
  builtinArtOf,
  drawingDisplayOf,
  paperArtOf,
  type PieceDesign,
  type PieceSetDesigns,
  type PieceSounds,
  type SetPieceType,
  SAMPLE_SET,
  type Side,
} from "@papergenerals/game";
import { useEffect, useMemo, useRef, useState } from "react";
import { useIntlayer } from "react-intlayer";
import { askConfirm, RoughBox } from "@/components/doodle";
import { LocalizedLink } from "@/components/i18n/localized-link";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { INK, sideColor } from "@/game/art";
import { drawSlotMark, drawStrokes } from "@/game/draw-strokes";
import { useGameVariant } from "@/game/game-variant";
import { shogiStickerUrl } from "@/game/shogi-stickers";
import {
  CHARACTER_SET_IDS,
  CHARACTER_SETS,
  isCharacterSetId,
  loadSet,
  SET_CATEGORIES,
} from "@/game/sets";
import { usePieceSetText } from "@/game/sets/set-text";
import { cn } from "@/lib/utils";
import { PieceCharacter } from "../common/piece-character";
import { SlotMark } from "../common/slot-mark";

/** Gallery group of 线条套装 / 经典棋子. */
const PLAIN_CATEGORY = "plain";

/** Every starting set with its gallery group, in gallery order. */
const STARTER_SETS = BUILTIN_SETS.map((s) => ({
  ...s,
  category: isCharacterSetId(s.id)
    ? CHARACTER_SETS[s.id].category
    : PLAIN_CATEGORY,
}));

/** Starting sets with their names in the page's language. */
function useStarterSets() {
  const names = usePieceSetText();
  const { gallery: c } = useIntlayer("workshop");
  return useMemo(
    () =>
      STARTER_SETS.map((s) => ({
        ...s,
        ...(isCharacterSetId(s.id)
          ? { name: names.setName(s.id), hint: names.setHint(s.id) }
          : s.id === "lines"
            ? { name: c.lines.value, hint: c.linesHint.value }
            : { name: c.classic.value, hint: c.classicHint.value }),
        categoryName:
          s.category === PLAIN_CATEGORY
            ? c.plain.value
            : names.category(
                s.category as Parameters<typeof names.category>[0]
              ),
      })),
    [names, c]
  );
}

/** Which built-in set the designs are exactly (pieces only), if any. */
function builtinSetIdOf(designs: PieceSetDesigns): BuiltinSetId | null {
  const key = JSON.stringify(designs.pieces);
  return (
    BUILTIN_SETS.find((s) => JSON.stringify(s.set.pieces) === key)?.id ?? null
  );
}

/** The character set most pieces of the design use (for new 角色 picks). */
export function mainSetIdOf(designs: PieceSetDesigns): BuiltinArtId {
  const n = new Map<BuiltinArtId, number>();
  for (const d of Object.values(designs.pieces))
    if (d?.art?.kind === "builtin") n.set(d.art.id, (n.get(d.art.id) ?? 0) + 1);
  let best: BuiltinArtId = "forest";
  let max = 0;
  for (const [id, c] of n)
    if (c > max) {
      best = id;
      max = c;
    }
  return best;
}

/** Three little 2D pieces for the non-character sets' cards. */
function PlainThumb({ id }: { id: "lines" | "classic" }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const variant = useGameVariant();
  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const ctx = cv.getContext("2d")!;
    const S = cv.height;
    ctx.clearRect(0, 0, cv.width, cv.height);
    const chess = variant === "chess";
    const types: SetPieceType[] =
      id === "lines"
        ? chess
          ? ["N", "R", "Q"]
          : ["N", "R", "C"]
        : chess
          ? ["K", "Q", "N"]
          : ["K", "N", "P"];
    types.forEach((t, i) => {
      ctx.save();
      ctx.translate(i * S, 0);
      if (id === "lines")
        drawStrokes(ctx, SAMPLE_SET.pieces[t] ?? null, "r", S, 1.6);
      else {
        ctx.fillStyle = "#fbf3e2";
        ctx.strokeStyle = sideColor("r");
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(S / 2, S / 2, S * 0.36, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        drawSlotMark(
          ctx,
          variant,
          t,
          "r",
          S / 2,
          S / 2 + S * 0.03,
          S * 0.4,
          chess ? "#fffaf0" : INK.rDeep,
          chess ? INK.rDeep : undefined
        );
      }
      ctx.restore();
    });
  }, [id, variant]);
  return (
    <canvas
      ref={ref}
      width={3 * 88}
      height={88}
      className="h-11 w-[132px]"
      aria-hidden="true"
    />
  );
}

/** Pieces shown on a gallery card, per game. */
const CARD_PIECES: Record<"xiangqi" | "chess" | "shogi", SetPieceType[]> = {
  xiangqi: ["K", "N", "P"],
  chess: ["K", "Q", "N"],
  shogi: ["K", "R", "P"],
};

/** A hand-drawn filter chip. */
function Chip({
  on,
  onClick,
  children,
  ...rest
}: {
  on: boolean;
  onClick: () => void;
  children: React.ReactNode;
} & Record<`data-${string}`, string>) {
  return (
    <button
      {...rest}
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className="dd-focus relative isolate shrink-0 px-3 py-0.5 font-hand text-lg whitespace-nowrap transition-transform hover:-rotate-2"
    >
      <RoughBox
        shape="pill"
        bg={on ? "#fde6d4" : "#fffdf6"}
        stroke={on ? "#8f3a20" : "#9a93a0"}
        strokeWidth={on ? 2 : 1.3}
      />
      {children}
    </button>
  );
}

/**
 * 套装画廊: replace the whole set (keeps the animations) with a built-in
 * one. Cards grouped by category, with filter chips.
 */
export function SetGallery({
  designs,
  onPick,
}: {
  designs: PieceSetDesigns;
  /**
   * New pieces, and for character sets their suggested voices (`{}` = all
   * default); undefined = keep the current voices.
   */
  onPick: (pieces: PieceSetDesigns["pieces"], sounds?: PieceSounds) => void;
}) {
  const current = builtinSetIdOf(designs);
  const { gallery: c } = useIntlayer("workshop");
  const names = usePieceSetText();
  const starters = useStarterSets();
  const variant = useGameVariant();
  const [filter, setFilter] = useState<string>("all");
  const categories: string[] = [
    ...SET_CATEGORIES.filter((cat) =>
      STARTER_SETS.some((s) => s.category === cat)
    ),
    PLAIN_CATEGORY,
  ];
  const categoryName = (cat: string) =>
    cat === "all"
      ? c.all.value
      : cat === PLAIN_CATEGORY
        ? c.plain.value
        : names.category(cat as (typeof SET_CATEGORIES)[number]);
  const shown = starters.filter(
    (s) => filter === "all" || s.category === filter
  );
  const pick = async (s: (typeof starters)[number]) => {
    if (current === s.id) return;
    if (
      current === null &&
      !(await askConfirm({
        title: c.confirm.title({ set: s.name }).value,
        description: c.confirm.text.value,
        confirmText: c.confirm.yes.value,
        tone: "danger",
      }))
    )
      return;
    const sounds = isCharacterSetId(s.id)
      ? await loadSet(s.id).then(
          (d) => ({ ...d.sounds }),
          () => ({})
        )
      : undefined;
    onPick(structuredClone(s.set.pieces), sounds);
  };
  return (
    <div data-testid="starter-sets">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <h3 className="font-hand text-2xl text-ink-soft">{c.title}</h3>
        <span className="text-[15px] text-faint">{c.note}</span>
      </div>
      <div
        className="-mx-1 mt-1.5 flex gap-1.5 overflow-x-auto px-1 pb-1"
        data-testid="set-filters"
      >
        {["all", ...categories].map((cat) => (
          <Chip
            data-category={cat}
            key={cat}
            on={filter === cat}
            onClick={() => setFilter(cat)}
          >
            {categoryName(cat)}
          </Chip>
        ))}
      </div>
      <div className="mt-2 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
        {shown.map((s) => {
          const on = current === s.id;
          return (
            <button
              key={s.id}
              type="button"
              data-set={s.id}
              aria-pressed={on}
              title={s.hint}
              className="dd-focus relative isolate flex min-w-0 flex-col items-center px-2 pt-2 pb-1.5 text-center transition-transform hover:-rotate-1"
              onClick={() => void pick(s)}
            >
              {on ? (
                <RoughBox
                  bg="#fde6d4"
                  fill="#f6b48e"
                  hachureGap={12}
                  radius={12}
                  stroke="#8f3a20"
                  strokeWidth={2.4}
                />
              ) : (
                <RoughBox
                  bg="#fffdf6"
                  radius={12}
                  stroke="#9a93a0"
                  strokeWidth={1.4}
                />
              )}
              <span className="flex h-12 items-end justify-center gap-0.5">
                {isCharacterSetId(s.id) ? (
                  variant === "shogi" && s.id === "forest" ? (
                    CARD_PIECES.shogi.map((t) => (
                      <img
                        alt=""
                        aria-hidden="true"
                        className="size-11 object-contain"
                        decoding="async"
                        draggable={false}
                        key={t}
                        src={shogiStickerUrl(t)!}
                      />
                    ))
                  ) : (
                    CARD_PIECES[variant].map((t) => (
                      <PieceCharacter
                        key={t}
                        type={t}
                        side="r"
                        size={44}
                        set={s.id as BuiltinArtId}
                        label=""
                      />
                    ))
                  )
                ) : (
                  <PlainThumb id={s.id as "lines" | "classic"} />
                )}
              </span>
              <span className="mt-1 max-w-full rounded-md bg-paper-white/85 px-1.5">
                <span className="block font-hand text-xl leading-tight whitespace-nowrap">
                  {s.name}
                  {on ? " ✓" : ""}
                </span>
                <span className="block truncate text-[13px] leading-4 text-pencil">
                  {s.categoryName} · {s.hint}
                </span>
              </span>
            </button>
          );
        })}
      </div>
      {shown.some((s) => s.id === "forest") && (
        <p className="mt-2 text-[15px] text-faint" data-testid="open-set">
          {c.openSet}{" "}
          <LocalizedLink
            className="dd-focus text-crayon-blue underline decoration-dashed underline-offset-4"
            to="/pieces"
          >
            {c.openSetLink}
          </LocalizedLink>
        </p>
      )}
    </div>
  );
}

/**
 * What a piece shows: its built-in character, the own drawing as a paper
 * cut-out (纸片, the default) or as 3D wire (彩色铁丝), or the AI picture.
 * A piece without strokes shows the classic disc in either drawing style.
 */
export type PieceSource = "builtin" | "sketch" | "wire" | "paper";

export function pieceSourceOf(d: PieceDesign | null): PieceSource {
  if (d?.collage || d?.art?.kind === "custom") return "sketch";
  if (builtinArtOf(d)) return "builtin";
  return paperArtOf(d) ? "paper" : drawingDisplayOf(d);
}

/** 「自绘」 on a tile: back to the drawing, in the style it had. */
export type PieceSourcePick = PieceSource | "drawing";

/**
 * Every character set's character for one piece type (mix & match). Loads
 * the sets' chunks when shown.
 */
function CharacterPicker({
  type,
  side,
  value,
  onPick,
}: {
  type: SetPieceType;
  side: Side;
  value: BuiltinArtId | null;
  onPick: (id: BuiltinArtId) => void;
}) {
  const names = usePieceSetText();
  return (
    <div className="grid grid-cols-3 gap-1.5" data-testid="character-picker">
      {CHARACTER_SET_IDS.map((id) => {
        const on = value === id;
        const name = names.character(id, type);
        return (
          <button
            key={id}
            type="button"
            aria-pressed={on}
            data-set={id}
            title={`${names.setName(id)} · ${name}`}
            onClick={() => onPick(id)}
            className={cn(
              "dd-focus relative isolate flex min-w-0 flex-col items-center px-1 pt-1 pb-0.5 transition-transform hover:-rotate-2"
            )}
          >
            <RoughBox
              bg={on ? "#fde6d4" : "#fffdf6"}
              radius={9}
              stroke={on ? "#8f3a20" : "#b8b2bc"}
              strokeWidth={on ? 2.2 : 1.2}
            />
            <PieceCharacter type={type} side={side} size={56} set={id} />
            <span className="w-full truncate text-center text-[13px] leading-4">
              {name}
            </span>
            <span className="w-full truncate text-center text-[11px] leading-3 text-faint">
              {names.setName(id)}
            </span>
          </button>
        );
      })}
    </div>
  );
}

/** Small segmented control on a workshop tile: 角色▾ / 自绘 / AI. */
export function PieceSourceToggle({
  design,
  type,
  side,
  hasAi,
  onPick,
  onPickCharacter,
}: {
  design: PieceDesign | null;
  type: SetPieceType;
  side: Side;
  /** An AI picture is available (on the piece or set aside this session). */
  hasAi: boolean;
  onPick: (source: PieceSourcePick) => void;
  /** Show this character set's character for the piece. */
  onPickCharacter: (id: BuiltinArtId) => void;
}) {
  const now = pieceSourceOf(design);
  const [open, setOpen] = useState(false);
  const builtin = builtinArtOf(design);
  const drawn = now === "sketch" || now === "wire";
  const { source: c } = useIntlayer("workshop");
  const options: [PieceSourcePick, string, string, boolean][] = [
    [
      "builtin",
      now === "builtin" ? c.builtinOpen.value : c.builtin.value,
      c.builtinHint.value,
      now === "builtin",
    ],
    [
      "drawing",
      c.drawing.value,
      !design?.strokes.length
        ? c.drawingEmpty.value
        : now === "wire"
          ? c.drawingWire.value
          : c.drawingPaper.value,
      drawn,
    ],
  ];
  if (hasAi || aiArtOf(design))
    options.push(["paper", c.ai.value, c.aiHint.value, now === "paper"]);
  const style = (on: boolean) =>
    on
      ? {
          background:
            "repeating-linear-gradient(-41deg, #f6b48e 0 2px, #fde6d4 2px 5px)",
          color: "#8f3a20",
          boxShadow: "inset 0 0 0 1.5px #8f3a20",
        }
      : { color: "#6a6470" };
  return (
    <fieldset
      className="mt-1.5 flex items-center gap-0.5 rounded-[10px_4px_9px_5px/5px_9px_4px_10px] border-[1.5px] border-ink-soft/70 bg-paper-white p-0.5 text-sm leading-5 whitespace-nowrap"
      aria-label={c.label.value}
      data-testid="display-toggle"
    >
      {options.map(([v, short, label, on]) => {
        if (v === "builtin" && on)
          return (
            <Popover key={v} open={open} onOpenChange={setOpen}>
              <PopoverTrigger
                render={
                  <button
                    type="button"
                    aria-pressed
                    aria-label={c.pickOther({ label: short }).value}
                    data-display={v}
                    className="dd-focus rounded-md px-1.5 transition-colors"
                    title={label}
                    style={style(true)}
                  />
                }
              >
                {short}
              </PopoverTrigger>
              <PopoverContent
                className="w-[min(20rem,calc(100vw-1.5rem))] gap-2 bg-paper-white px-3 pt-2.5 pb-3 font-cute text-base"
                data-testid="character-popover"
              >
                <p className="font-hand text-2xl leading-none">
                  {c.swap}{" "}
                  <SlotMark
                    type={type}
                    side={side}
                    style={{ color: sideColor(side) }}
                  />
                </p>
                <CharacterPicker
                  type={type}
                  side={side}
                  value={builtin?.id ?? null}
                  onPick={(id) => {
                    onPickCharacter(id);
                    setOpen(false);
                  }}
                />
              </PopoverContent>
            </Popover>
          );
        return (
          <button
            key={v}
            type="button"
            aria-pressed={on}
            data-display={v}
            className="dd-focus rounded-md px-1.5 transition-colors"
            title={label}
            style={style(on)}
            onClick={() => onPick(v)}
          >
            {short}
          </button>
        );
      })}
    </fieldset>
  );
}
