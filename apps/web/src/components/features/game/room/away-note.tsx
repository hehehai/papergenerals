/**
 * The opponent left the live game (G1, docs/方案-离开与结束对局.md §3.B):
 * a sticky note with the countdown until the game ends, and — once they
 * have been away AWAY_END_AFTER_MS — 「不等了，结束对局」.
 */
import type { AwayInfo } from "@papergenerals/game";
import { useIntlayer } from "react-intlayer";
import { askConfirm, DoodleButton, StickyNote } from "@/components/doodle";
import { formatClock } from "@/game/clock";
import { awayPhase } from "@/game/leave-rules";
import { cn } from "@/lib/utils";
import { useTimeLeft } from "../hud/use-countdown";

export function AwayNote({
  name,
  away,
  offset,
  onEnd,
  className,
}: {
  name: string;
  away: AwayInfo;
  /** Server time = device time + offset. */
  offset: number;
  onEnd: () => void;
  className?: string;
}) {
  const { away: c } = useIntlayer("room");
  const left = useTimeLeft(away.until, offset) ?? 0;
  const phase = awayPhase(away, away.until - left);
  if (phase === "hidden") return null;
  const endable = phase === "endable";
  return (
    <StickyNote
      className={cn(
        // (Clicks go through to the board, except on the button.)
        "pointer-events-none absolute z-20 w-[240px] text-center font-hand text-ink animate-in zoom-in-75 fade-in duration-300",
        className
      )}
      data-testid="away-note"
      rotate={1.5}
      tone="pink"
    >
      <p className="text-[24px] leading-tight">{c.title({ name })}</p>
      <p
        className="font-cute text-[17px] text-crayon-red tabular-nums"
        data-testid="away-countdown"
      >
        {c.countdown({ time: formatClock(left) })}
      </p>
      {endable ? (
        <div className="pointer-events-auto mt-2 flex justify-center">
          <DoodleButton
            data-testid="away-end"
            onClick={async () => {
              const ok = await askConfirm({
                title: c.confirmTitle.value,
                description: c.confirmText({ name }).value,
                confirmText: c.confirmYes.value,
                cancelText: c.confirmNo.value,
              });
              if (ok) onEnd();
            }}
            size="sm"
          >
            {c.end}
          </DoodleButton>
        </div>
      ) : (
        <p className="mt-1 font-cute text-[14px] leading-snug text-pencil">
          {c.wait}
        </p>
      )}
    </StickyNote>
  );
}
