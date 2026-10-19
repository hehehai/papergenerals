import { type CSSProperties, useEffect, useState } from "react";
import { StickyNote } from "@/components/doodle";
import { cn } from "@/lib/utils";
import { useIntlayer } from "react-intlayer";

const SEEN_KEY = "pg-board-nudge-hint";
const SHOW_AFTER_MS = 1500;
const HIDE_AFTER_MS = 14000;

const seen = () => {
  try {
    return localStorage.getItem(SEEN_KEY) === "1";
  } catch {
    return false;
  }
};

export function markBoardNudgeHintSeen() {
  try {
    localStorage.setItem(SEEN_KEY, "1");
  } catch {
    // storage disabled: shown once per page
  }
}

/**
 * One-time 「右键拖动可以挪棋盘」 hint: true while it should show. It shows
 * once per device, a moment after `active` turns on, and goes away for good
 * when dismissed, when the player pans, or after a while.
 */
export function useBoardNudgeHint(active: boolean) {
  const [phase, setPhase] = useState<"wait" | "show" | "done">(() =>
    typeof window === "undefined" || seen() ? "done" : "wait"
  );
  useEffect(() => {
    if (phase !== "wait" || !active) return;
    const t = setTimeout(() => setPhase("show"), SHOW_AFTER_MS);
    return () => clearTimeout(t);
  }, [phase, active]);
  useEffect(() => {
    if (phase !== "show") return;
    const t = setTimeout(() => setPhase("done"), HIDE_AFTER_MS);
    return () => clearTimeout(t);
  }, [phase]);
  useEffect(() => {
    if (phase === "done") markBoardNudgeHintSeen();
  }, [phase]);
  const dismiss = () => setPhase("done");
  return [phase === "show" && active, dismiss] as const;
}

const coarse = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(hover: none) and (pointer: coarse)").matches;

export function BoardNudgeHint({
  onDismiss,
  className,
  style,
}: {
  onDismiss: () => void;
  className?: string;
  style?: CSSProperties;
}) {
  const [touch] = useState(coarse);
  const { nudge: c } = useIntlayer("board");
  return (
    <div
      className={cn("pointer-events-none absolute z-10", className)}
      style={style}
    >
      <StickyNote
        className="pointer-events-auto relative flex items-start gap-2 py-2 pr-2 pl-4 font-hand text-ink animate-in fade-in slide-in-from-bottom-2 duration-500"
        data-testid="board-nudge-hint"
        rotate={-1.5}
        tape={false}
        tone="blue"
      >
        <div className="leading-tight">
          <div className="whitespace-nowrap text-[20px]">
            {touch ? c.touch : c.mouse}
          </div>
          <div className="mt-0.5 whitespace-nowrap font-cute text-[13px] text-pencil">
            {touch ? c.resetTouch : c.resetMouse}
          </div>
        </div>
        <button
          aria-label={c.gotIt.value}
          className="-mt-0.5 px-1 font-cute text-[18px] leading-none text-pencil hover:text-ink"
          onClick={onDismiss}
          type="button"
        >
          ✕
        </button>
      </StickyNote>
    </div>
  );
}
