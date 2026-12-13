/**
 * B5 长考上限 (G1 phase 3, docs/方案-离开与结束对局.md §3.B5): in an untimed
 * game, 10 minutes after the side to move began thinking, the other player
 * gets a note with 「结束对局」 (counted as 「对手不走棋」, the win does not
 * count), and the slow one a nudge. Nothing is ended automatically.
 */
import { STALL_END_AFTER_MS } from "@papergenerals/game";
import { useIntlayer } from "react-intlayer";
import { askConfirm, DoodleButton, StickyNote } from "@/components/doodle";
import { cn } from "@/lib/utils";
import { useTimeLeft } from "../hud/use-countdown";

export function StallNote({
  turnSince,
  offset,
  mine,
  name,
  onEnd,
  className,
}: {
  /** Server time the side to move began thinking. */
  turnSince: number;
  /** Server time = device time + offset. */
  offset: number;
  /** I am the slow one (a nudge, no button). */
  mine: boolean;
  /** The slow one's name. */
  name: string;
  onEnd: () => void;
  className?: string;
}) {
  const { stall: c } = useIntlayer("room");
  const left = useTimeLeft(turnSince + STALL_END_AFTER_MS, offset, "expiry");
  if (left === null || left > 0) return null;
  const minutes = String(Math.round(STALL_END_AFTER_MS / 60_000));
  if (mine)
    return (
      <p
        className={cn(
          "pointer-events-none absolute z-20 rounded-md bg-[rgb(244_239_227/0.85)] px-3 py-1 text-center font-cute text-[15px] text-crayon-red",
          className
        )}
        data-testid="stall-mine"
      >
        {c.mine}
      </p>
    );
  return (
    <StickyNote
      className={cn(
        "pointer-events-none absolute z-20 w-[240px] text-center font-hand text-ink animate-in zoom-in-75 fade-in duration-300",
        className
      )}
      data-testid="stall-note"
      rotate={-1.5}
      tone="yellow"
    >
      <p className="text-[22px] leading-tight">{c.title({ name, minutes })}</p>
      <div className="pointer-events-auto mt-2 flex justify-center">
        <DoodleButton
          data-testid="stall-end"
          onClick={async () => {
            const ok = await askConfirm({
              title: c.confirmTitle.value,
              description: c.confirmText({ name }).value,
              confirmText: c.end.value,
              cancelText: c.confirmNo.value,
            });
            if (ok) onEnd();
          }}
          size="sm"
        >
          {c.end}
        </DoodleButton>
      </div>
    </StickyNote>
  );
}
