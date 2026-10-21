/**
 * A small note on the 2D board when the page switched to it by itself
 * (画质 自动: too slow, no WebGL, the 3D context was lost): why, and a way
 * back to 3D. Not shown when the player picked 2D. Once per page load.
 */
import { type CSSProperties, useEffect, useState } from "react";
import { useIntlayer } from "react-intlayer";
import { StickyNote } from "@/components/doodle";
import {
  getQuality,
  type QualityReason,
  setQualityChoice,
} from "@/game/quality";
import { cn } from "@/lib/utils";

const HIDE_AFTER_MS = 12_000;
let dismissedThisPage = false;

export function FlatBoardNote({
  reason,
  className,
  style,
}: {
  reason: QualityReason;
  className?: string;
  style?: CSSProperties;
}) {
  const { flat: c } = useIntlayer("board");
  const [open, setOpen] = useState(() => !dismissedThisPage);
  useEffect(() => {
    if (!open) return;
    const t = setTimeout(() => setOpen(false), HIDE_AFTER_MS);
    return () => clearTimeout(t);
  }, [open]);
  if (!open || reason === "choice") return null;
  const close = () => {
    dismissedThisPage = true;
    setOpen(false);
  };
  const text =
    reason === "no-webgl"
      ? c.noWebgl
      : reason === "context-lost"
        ? c.contextLost
        : c.slow;
  // Back to 3D: the lowest tier, picked (自动 would only step down again);
  // after a lost context, the same choice as before (tries 3D again).
  const back =
    reason === "no-webgl"
      ? null
      : () => {
          close();
          setQualityChoice(
            reason === "context-lost" ? getQuality().choice : "low"
          );
        };
  return (
    <div
      className={cn("pointer-events-none absolute z-10", className)}
      style={style}
    >
      <StickyNote
        className="pointer-events-auto relative flex max-w-[min(340px,calc(100vw-32px))] items-start gap-2 py-2 pr-2 pl-4 font-hand text-ink animate-in fade-in slide-in-from-bottom-2 duration-500"
        data-testid="flat-board-note"
        rotate={-1.2}
        tape={false}
        tone="yellow"
      >
        <div className="leading-tight">
          <div className="text-[18px]">{text}</div>
          {back && (
            <button
              className="mt-1 font-cute text-[14px] text-blue-700 underline decoration-wavy underline-offset-4 hover:text-ink"
              data-testid="flat-board-back"
              onClick={back}
              type="button"
            >
              {c.back3d}
            </button>
          )}
        </div>
        <button
          aria-label={c.close.value}
          className="-mt-0.5 px-1 font-cute text-[18px] leading-none text-pencil hover:text-ink"
          onClick={close}
          type="button"
        >
          ✕
        </button>
      </StickyNote>
    </div>
  );
}
