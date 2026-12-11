/**
 * 棋种 (variant) bits of the lobby: a little icon per game, the badge of
 * the room list / waiting page / records, the big picker of the 人机 setup
 * and the chip row of 「创建房间」 / the workshop (the remembered choices:
 * game/prefs.ts).
 */
import { type Variant, VARIANTS, variantInfo } from "@papergenerals/game";
import { useIntlayer } from "react-intlayer";
import { DoodleBadge, DoodleSegmented, RoughBox } from "@/components/doodle";
import { useGameWords } from "@/game/game-words";
import { cn } from "@/lib/utils";
import { ChessGlyphIcon } from "./chess-glyph-icon";
import { ShogiPieceIcon } from "./shogi-piece-icon";

const XIANGQI_EMBLEM = "帅"; // i18n-keep: the 帅 piece stands for xiangqi in every language

/** Tiny emblem: a 帅 disc for xiangqi, a knight for chess, a koma for shogi. */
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
  if (variant === "shogi")
    return (
      <ShogiPieceIcon
        className={cn("inline-block size-[1.3em] shrink-0", className)}
        side="r"
        type="K"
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

const BADGE_TONE: Record<Variant, "purple" | "yellow" | "green"> = {
  chess: "purple",
  xiangqi: "yellow",
  shogi: "green",
};

/** 「中国象棋」 / 「国际象棋」 / 「日本将棋」 with its emblem. */
export function VariantBadge({
  variant,
  className,
}: {
  variant: Variant;
  className?: string;
}) {
  const words = useGameWords();
  return (
    <DoodleBadge className={className} tone={BADGE_TONE[variant]}>
      <VariantIcon variant={variant} />
      {words.variantName(variant)}
    </DoodleBadge>
  );
}

/** Chip row (创建房间 popover / home demo board). */
export function VariantChips({
  value,
  onValueChange,
  className,
  labels,
  ...aria
}: {
  value: Variant;
  onValueChange: (v: Variant) => void;
  className?: string;
  labels?: Partial<Record<Variant, string>>;
  "aria-labelledby"?: string;
  "aria-label"?: string;
}) {
  const words = useGameWords();
  return (
    <DoodleSegmented
      {...aria}
      className={cn("gap-1.5", className)}
      onValueChange={onValueChange}
      options={VARIANTS.filter((v) => variantInfo(v).playable).map((v) => ({
        value: v,
        label: (
          <span
            className="inline-flex items-center gap-1 whitespace-nowrap"
            data-variant={v}
          >
            <VariantIcon variant={v} />
            {labels?.[v] ?? words.variantName(v)}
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

/** Three big cards (人机 setup). */
export function VariantCards({
  value,
  onValueChange,
}: {
  value: Variant;
  onValueChange: (v: Variant) => void;
}) {
  const words = useGameWords();
  const { variantHint } = useIntlayer("game-words");
  const hints: Record<Variant, string> = {
    chess: variantHint.chess.value,
    xiangqi: variantHint.xiangqi.value,
    shogi: variantHint.shogi.value,
  };
  return (
    <div
      aria-label={words.variantName(value)}
      className="grid grid-cols-1 gap-3 sm:grid-cols-3 lg:gap-4"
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
            <VariantIcon className="text-[32px] lg:text-[40px]" variant={v} />
            <span className="min-w-0">
              <span className="block font-cute text-[19px] leading-tight text-ink lg:text-[22px]">
                {on ? "✓ " : ""}
                {words.variantName(v)}
              </span>
              <span className="block font-hand text-[14px] leading-snug text-pencil lg:text-[16px]">
                {hints[v]}
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
