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
const dismissForThisPage = () => {
  dismissedThisPage = true;
};

export function FlatBoardNote({
  reason,
  className,
  style,
}: {
  reason: QualityReason;
  className?: string;
  style?: CSSProperties;
}) {
  const { note: c } = useIntlayer("flat-board");
  const [open, setOpen] = useState(() => !dismissedThisPage);
  useEffect(() => {
    if (!open) return;
    const t = setTimeout(() => setOpen(false), HIDE_AFTER_MS);
    return () => clearTimeout(t);
  }, [open]);
  if (!open || reason === "choice") return null;
  const close = () => {
    dismissForThisPage();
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
        className="pointer-events-auto relative flex items-center gap-2 py-1.5 pr-2 pl-3.5 font-hand text-ink animate-in fade-in slide-in-from-bottom-2 duration-500"
        data-testid="flat-board-note"
        rotate={-1.2}
        tape={false}
        tone="yellow"
      >
        <div className="leading-tight">
          <div className="whitespace-nowrap text-[17px]">{c.title}</div>
          <div className="whitespace-nowrap font-cute text-[13px] text-pencil">
            {text}
            {back && (
              <>
                {" · "}
                <button
                  className="text-blue-700 underline decoration-wavy underline-offset-4 hover:text-ink"
                  data-testid="flat-board-back"
                  onClick={back}
                  type="button"
                >
                  {c.back3d}
                </button>
              </>
            )}
          </div>
        </div>
        <button
          aria-label={c.close.value}
          className="px-1 font-cute text-[18px] leading-none text-pencil hover:text-ink"
          onClick={close}
          type="button"
        >
          ✕
        </button>
      </StickyNote>
    </div>
  );
}
