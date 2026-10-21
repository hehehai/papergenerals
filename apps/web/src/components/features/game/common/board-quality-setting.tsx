/**
 * 设置 → 画质: 自动 / 高 / 中 / 低 / 2D (game/quality.ts), with what the
 * board runs at now and why. In the in-game settings popover and on the
 * account 设置 page; the choice is synced with the account.
 */
import { useIntlayer } from "react-intlayer";
import { DoodleSegmented } from "@/components/doodle";
import {
  QUALITY_CHOICES,
  type QualityChoice,
  setQualityChoice,
} from "@/game/quality";
import { useBoardQuality } from "@/game/use-board-quality";
import { cn } from "@/lib/utils";

export function BoardQualitySetting({
  compact,
  className,
}: {
  compact?: boolean;
  className?: string;
}) {
  const c = useIntlayer("board-quality");
  const q = useBoardQuality();
  const options = QUALITY_CHOICES.map((value) => ({
    value,
    label: (
      <span
        className={cn("font-cute", compact ? "text-[14px]" : "text-[15px]")}
      >
        {c.choice[value]}
      </span>
    ),
  }));
  return (
    <div
      className={cn("flex flex-col gap-2", className)}
      data-quality-tier={q.tier}
      data-testid="board-quality"
    >
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
        <span
          className="shrink-0 whitespace-nowrap text-[17px]"
          id="board-quality-title"
        >
          {c.title}
        </span>
        <span
          className="min-w-0 font-hand text-[15px] leading-tight text-pencil"
          data-testid="board-quality-now"
        >
          {c.now}
          {c.tier[q.tier]}
          {" · "}
          {c.reason[q.reason]}
        </span>
      </div>
      <DoodleSegmented<QualityChoice>
        aria-labelledby="board-quality-title"
        onValueChange={setQualityChoice}
        options={options}
        size="sm"
        value={q.choice}
      />
      {!compact && <p className="font-hand text-[16px] text-faint">{c.hint}</p>}
      {q.reducedMotion && (
        <p className="font-hand text-[15px] text-faint">{c.reducedMotion}</p>
      )}
    </div>
  );
}
