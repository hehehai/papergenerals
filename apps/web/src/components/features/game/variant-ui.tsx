/**
 * 棋种 (variant) bits of the lobby: a little icon per game, the badge of
 * the room list / waiting page / records, the big picker of the 人机 setup
 * and the chip row of 「创建房间」 / the workshop, and the remembered choices.
 */
import {
  DEFAULT_VARIANT,
  isVariant,
  type Variant,
  VARIANTS,
  variantInfo,
} from "@papergenerals/game";
import { useIntlayer } from "react-intlayer";
import { DoodleBadge, DoodleSegmented, RoughBox } from "@/components/doodle";
import { useGameWords } from "@/game/game-words";
import { cn } from "@/lib/utils";
import { ChessGlyphIcon } from "./chess-glyph-icon";

const LAST_VARIANT_KEY = "pg-last-variant";
const XIANGQI_EMBLEM = "帅"; // i18n-keep: the 帅 piece stands for xiangqi in every language

/** The variant last picked when opening a room (default: xiangqi). */
export function loadLastVariant(): Variant {
  try {
    const v = localStorage.getItem(LAST_VARIANT_KEY);
    return isVariant(v) && variantInfo(v).playable ? v : DEFAULT_VARIANT;
  } catch {
    return DEFAULT_VARIANT;
  }
}

export function saveLastVariant(variant: Variant) {
  try {
    localStorage.setItem(LAST_VARIANT_KEY, variant);
  } catch {
    // storage disabled: not remembered
  }
}

const WORKSHOP_VARIANT_KEY = "pg-workshop-variant";

/**
 * The game the workshop shows pieces for: the last one picked there, else
 * the one last picked for a room (default xiangqi).
 */
export function loadWorkshopVariant(): Variant {
  try {
    const v = localStorage.getItem(WORKSHOP_VARIANT_KEY);
    if (isVariant(v) && variantInfo(v).playable) return v;
  } catch {
    // storage disabled
  }
  return loadLastVariant();
}

export function saveWorkshopVariant(variant: Variant) {
  try {
    localStorage.setItem(WORKSHOP_VARIANT_KEY, variant);
  } catch {
    // storage disabled: not remembered
  }
}

/** Tiny emblem: a 帅 disc for xiangqi, a knight for chess. */
export function VariantIcon({
  variant,
  className,
}: {
  variant: Variant;
  className?: string;
}) {
  if (variant === "chess")
    return (
      <ChessGlyphIcon
        className={cn("inline-block size-[1.3em] shrink-0", className)}
        side="b"
        type="N"
      />
    );
  return (
    <span
      aria-hidden
      className={cn(
        "inline-grid size-[1.25em] shrink-0 place-items-center rounded-full border-[1.5px] border-[#b8401f] bg-[#fff3e8] font-brush text-[0.8em] leading-none text-[#b8401f]",
        className
      )}
    >
      {XIANGQI_EMBLEM}
    </span>
  );
}

/** 「中国象棋」 / 「国际象棋」 with its emblem (room list, waiting page, records). */
export function VariantBadge({
  variant,
  className,
}: {
  variant: Variant;
  className?: string;
}) {
  const words = useGameWords();
  return (
    <DoodleBadge
      className={className}
      tone={variant === "chess" ? "purple" : "yellow"}
    >
      <VariantIcon variant={variant} />
      {words.variantName(variant)}
    </DoodleBadge>
  );
}

/** Chip row (创建房间 popover). */
export function VariantChips({
  value,
  onValueChange,
  ...aria
}: {
  value: Variant;
  onValueChange: (v: Variant) => void;
  "aria-labelledby"?: string;
  "aria-label"?: string;
}) {
  const words = useGameWords();
  return (
    <DoodleSegmented
      {...aria}
      className="gap-1.5"
      onValueChange={onValueChange}
      options={VARIANTS.filter((v) => variantInfo(v).playable).map((v) => ({
        value: v,
        label: (
          <span className="inline-flex items-center gap-1" data-variant={v}>
            <VariantIcon variant={v} />
            {words.variantName(v)}
          </span>
        ),
      }))}
      size="sm"
      tone="purple"
      value={value}
      variant="chip"
    />
  );
}

/** Two big cards (人机 setup). */
export function VariantCards({
  value,
  onValueChange,
}: {
  value: Variant;
  onValueChange: (v: Variant) => void;
}) {
  const words = useGameWords();
  const { variantHint } = useIntlayer("game-words");
  return (
    <div
      aria-label={words.variantName(value)}
      className="grid grid-cols-2 gap-3 lg:gap-4"
      data-testid="variant-cards"
      role="radiogroup"
    >
      {VARIANTS.filter((v) => variantInfo(v).playable).map((v) => {
        const on = v === value;
        return (
          <button
            aria-checked={on}
            className="dd-focus relative isolate flex items-center gap-3 px-4 py-3 text-left transition-transform hover:-rotate-1"
            data-variant={v}
            key={v}
            onClick={() => onValueChange(v)}
            role="radio"
            type="button"
          >
            <RoughBox
              bg={on ? "#efe8fb" : "#fffdf6"}
              fill={on ? "#b9a0e8" : undefined}
              hachureGap={8}
              shadow={on}
              stroke={on ? "#4a3a80" : "#9a93a0"}
              strokeWidth={on ? 2.4 : 1.5}
            />
            <VariantIcon className="text-[34px] lg:text-[44px]" variant={v} />
            <span className="min-w-0">
              <span className="block font-cute text-[20px] leading-tight text-ink lg:text-[24px]">
                {on ? "✓ " : ""}
                {words.variantName(v)}
              </span>
              <span className="block font-hand text-[15px] leading-snug text-pencil lg:text-[17px]">
                {v === "chess" ? variantHint.chess : variantHint.xiangqi}
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
