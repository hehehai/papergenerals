import type { ShogiHandPieceType, Side } from "@papergenerals/game";
import { useIntlayer } from "react-intlayer";
import { DoodleCard } from "@/components/doodle";
import { useGameWords } from "@/game/game-words";
import { saveShogiFace } from "@/game/prefs";
import { shogiStickerUrl } from "@/game/shogi-stickers";
import { cn } from "@/lib/utils";
import { ShogiPieceIcon, useShogiFaceStyle } from "../common/shogi-piece-icon";
import { PAPER_INK } from "./layout";

const SHOGI_HAND_ORDER: readonly ShogiHandPieceType[] = [
  "R",
  "B",
  "G",
  "S",
  "N",
  "L",
  "P",
];

function ShogiHandPieceThumb({
  type,
  side,
  faceStyle,
  classicOnly,
  className,
}: {
  type: ShogiHandPieceType;
  side: Side;
  faceStyle: "kanji" | "intl";
  classicOnly: boolean;
  className: string;
}) {
  const url = !classicOnly ? shogiStickerUrl(type) : null;
  if (!url) {
    return (
      <ShogiPieceIcon
        className={className}
        faceStyle={faceStyle}
        side={side}
        type={type}
      />
    );
  }
  return (
    <span
      className={cn(
        "relative inline-flex items-center justify-center rounded-md border-[1.5px] p-0.5 shadow-2xs",
        side === "r"
          ? "border-[#b53824]/75 bg-[#fffaf0]"
          : "border-[#284785]/75 bg-[#edf4fc]",
        className
      )}
      data-shogi-sticker-thumb={type}
    >
      <img
        alt=""
        aria-hidden="true"
        className="size-full object-contain drop-shadow-[0_1px_0.5px_rgba(43,36,32,0.22)]"
        decoding="async"
        draggable={false}
        src={url}
      />
    </span>
  );
}

export interface ShogiHandRackProps {
  side: Side;
  hand: Readonly<Record<ShogiHandPieceType, number>>;
  /** True for the player's own interactive hand rack. */
  interactive?: boolean;
  /** Currently selected hand piece waiting to be dropped. */
  selected?: ShogiHandPieceType | null;
  onSelect?: (piece: ShogiHandPieceType) => void;
  /** Show the kanji / international icons toggle button (shown on own rack). */
  showFaceToggle?: boolean;
  /** Show classic kanji/intl faces instead of mini paper sticker thumbnails. */
  classicOnly?: boolean;
  compact?: boolean;
  className?: string;
}

/**
 * Shogi hand rack (驹台) shared by both 3D and 2D boards.
 * - Desktop (`!compact`): paper card tucked beside PlayerHud.
 * - Mobile (`compact`): 36px read-only opponent bar / 48px touch-friendly own bar;
 *   collapses automatically when empty so the 9×9 board stays roomy on 390px screens.
 */
export function ShogiHandRack({
  side,
  hand,
  interactive = false,
  selected = null,
  onSelect,
  showFaceToggle = false,
  classicOnly = false,
  compact = false,
  className,
}: ShogiHandRackProps) {
  const c = useIntlayer("shogi-hand-rack");
  const words = useGameWords();
  const faceStyle = useShogiFaceStyle();

  const items = SHOGI_HAND_ORDER.filter((type) => (hand[type] ?? 0) > 0);
  const toggleFace = () =>
    saveShogiFace(faceStyle === "kanji" ? "intl" : "kanji");

  // On compact mobile screens, collapse empty opponent rack (and empty own rack without face toggle)
  if (compact && items.length === 0 && !showFaceToggle) return null;

  if (compact) {
    return (
      <div
        className={cn(
          "pointer-events-auto flex items-center gap-1 overflow-x-auto rounded-lg border border-pencil/25 bg-[rgb(255_251_240/0.92)] px-1.5 shadow-xs",
          interactive ? "h-12" : "h-9",
          className
        )}
        data-testid={`shogi-hand-${side}`}
      >
        <span className="shrink-0 font-cute text-[12px] text-faint">
          {c.label}
        </span>
        {items.length === 0 ? (
          <span className="truncate font-cute text-[12px] text-faint/80">
            {c.empty}
          </span>
        ) : (
          <div className="flex items-center gap-1">
            {items.map((type) => {
              const count = hand[type] ?? 0;
              const isSelected = interactive && selected === type;
              return (
                <button
                  aria-label={`${words.piece(type)} ×${count}`}
                  aria-pressed={interactive ? isSelected : undefined}
                  className={cn(
                    "relative inline-flex shrink-0 items-center justify-center rounded-md transition-transform",
                    interactive
                      ? "h-11 min-w-11 cursor-pointer active:scale-95"
                      : "size-8 cursor-default",
                    isSelected &&
                      "-translate-y-1 bg-amber-100/90 ring-2 ring-amber-600"
                  )}
                  data-hand-piece={type}
                  disabled={!interactive}
                  key={type}
                  onClick={() => interactive && onSelect?.(type)}
                  title={words.piece(type)}
                  type="button"
                >
                  <ShogiHandPieceThumb
                    classicOnly={classicOnly}
                    className={interactive ? "size-9" : "size-7"}
                    faceStyle={faceStyle}
                    side={side}
                    type={type}
                  />
                  {count > 1 && (
                    <span
                      className="pointer-events-none absolute -top-0.5 -right-0.5 grid min-w-4 place-items-center rounded-full px-1 font-cute text-[11px] leading-4 text-white shadow-xs"
                      style={{ backgroundColor: PAPER_INK[side] }}
                    >
                      ×{count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}
        {showFaceToggle && (
          <button
            className="ml-auto shrink-0 rounded-md border border-pencil/30 bg-white/80 px-2 py-1 font-cute text-[12px] text-ink hover:bg-amber-50"
            data-testid="shogi-face-toggle"
            onClick={toggleFace}
            title={c.faceToggleTitle.value}
            type="button"
          >
            {faceStyle === "kanji" ? c.faceIntl : c.faceKanji}
          </button>
        )}
      </div>
    );
  }

  return (
    <DoodleCard
      className={cn("pointer-events-auto px-2.5 py-2", className)}
      data-testid={`shogi-hand-${side}`}
      rotate={side === "r" ? 0.4 : -0.4}
      strokeWidth={1.6}
      tone="white"
    >
      <div className="mb-1 flex items-center justify-between gap-2">
        <span className="font-cute text-[13px] text-pencil">
          {c.label}
          {selected && interactive ? (
            <span className="ml-1.5 text-amber-700">· {c.dropHint}</span>
          ) : null}
        </span>
        {showFaceToggle && (
          <button
            className="rounded-md border border-pencil/30 bg-[#fffdf6] px-1.5 py-0.5 font-cute text-[12px] text-ink transition-colors hover:bg-amber-50"
            data-testid="shogi-face-toggle"
            onClick={toggleFace}
            title={c.faceToggleTitle.value}
            type="button"
          >
            {faceStyle === "kanji" ? c.faceIntl : c.faceKanji}
          </button>
        )}
      </div>
      {items.length === 0 ? (
        <div className="py-1 font-cute text-[13px] text-faint">{c.empty}</div>
      ) : (
        <div className="flex flex-wrap gap-1.5">
          {items.map((type) => {
            const count = hand[type] ?? 0;
            const isSelected = interactive && selected === type;
            return (
              <button
                aria-label={`${words.piece(type)} ×${count}`}
                aria-pressed={interactive ? isSelected : undefined}
                className={cn(
                  "relative inline-flex items-center justify-center rounded-lg border border-transparent p-0.5 transition-transform",
                  interactive
                    ? "size-11 cursor-pointer hover:-translate-y-0.5 hover:border-pencil/30 active:scale-95"
                    : "size-9 cursor-default",
                  isSelected &&
                    "-translate-y-1 border-amber-600 bg-amber-100/80 shadow-xs"
                )}
                data-hand-piece={type}
                disabled={!interactive}
                key={type}
                onClick={() => interactive && onSelect?.(type)}
                title={words.piece(type)}
                type="button"
              >
                <ShogiHandPieceThumb
                  classicOnly={classicOnly}
                  className={interactive ? "size-9" : "size-8"}
                  faceStyle={faceStyle}
                  side={side}
                  type={type}
                />
                {count > 1 && (
                  <span
                    className="pointer-events-none absolute -top-1 -right-1 grid min-w-4.5 place-items-center rounded-full px-1 font-cute text-[11px] leading-4 text-white shadow-xs"
                    style={{ backgroundColor: PAPER_INK[side] }}
                  >
                    ×{count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}
    </DoodleCard>
  );
}
