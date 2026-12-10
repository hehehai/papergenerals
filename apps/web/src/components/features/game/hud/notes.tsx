/**
 * Sticky notes over the board: 「将军!」 with its arrow, the first-check
 * hint, a draw offer, and short-lived toasts.
 */
import { useEffect, useMemo, useState } from "react";
import { useIntlayer } from "react-intlayer";
import { DoodleButton, StickyNote } from "@/components/doodle";
import { Pen } from "@/components/doodle/lib/pen";
import { useGameVariant } from "@/game/game-variant";
import { hintSeen, markHintSeen } from "@/game/prefs";
import { cn } from "@/lib/utils";

/** Hand-drawn arrow (mockup 03 「将军!」). Points from bottom-right to top-left. */
function InkArrow({ className }: { className?: string }) {
  const paths = useMemo(() => {
    const p = new Pen(11);
    return [
      p.curve(
        [
          [92, 54],
          [60, 26],
          [10, 14],
        ],
        { stroke: "#b0281e", sw: 2.6 }
      ),
      p.line(
        [
          [10, 14],
          [24, 6],
        ],
        { stroke: "#b0281e", sw: 2.6 }
      ),
      p.line(
        [
          [10, 14],
          [22, 24],
        ],
        { stroke: "#b0281e", sw: 2.6 }
      ),
    ];
  }, []);
  return (
    <svg
      aria-hidden
      className={cn("pointer-events-none overflow-visible", className)}
      viewBox="0 0 100 60"
    >
      {paths}
    </svg>
  );
}

/**
 * 「将军!」 pink sticky pointing at the king in check. `at` = where that king
 * stands on screen (bottom = the viewer's own side).
 */
export function CheckNote({
  at,
  compact,
}: {
  at: "top" | "bottom";
  compact?: boolean;
}) {
  const { check } = useIntlayer("game-hud");
  return (
    <div
      className={cn(
        "pointer-events-none absolute z-20 animate-in zoom-in-50 fade-in duration-300",
        compact
          ? at === "bottom"
            ? "bottom-[150px] left-[calc(50%+56px)]"
            : "top-[150px] left-[calc(50%+56px)]"
          : at === "bottom"
            ? "bottom-[5%] left-[calc(50%+96px)]"
            : "top-[13%] left-[calc(50%+110px)]"
      )}
      data-testid="check-note"
    >
      <InkArrow
        className={cn(
          "absolute",
          compact ? "-top-9 -left-12 w-14" : "-top-12 -left-[84px] w-24",
          at === "top" && "-scale-y-100",
          at === "top" && (compact ? "top-6" : "top-8")
        )}
      />
      <StickyNote
        className={cn(
          "whitespace-nowrap font-brush leading-none text-[#b0281e]",
          compact ? "px-4 py-1 text-[30px]" : "px-6 py-1.5 text-[48px]"
        )}
        rotate={-5}
        tone="pink"
      >
        {check}
      </StickyNote>
    </div>
  );
}

/**
 * True while the viewer is in check for the first time on this device (the
 * 「只有能解将的走法会亮起」 hint).
 */
export function useFirstCheckHint(inCheck: boolean) {
  const [phase, setPhase] = useState<"idle" | "show" | "done">(() =>
    hintSeen("checkHintSeen") ? "done" : "idle"
  );
  // Adjust during render: show for the first check, hide once it is solved.
  if (phase === "idle" && inCheck) setPhase("show");
  if (phase === "show" && !inCheck) setPhase("done");
  useEffect(() => {
    if (phase !== "show") return;
    // (storage disabled: shown once per page)
    markHintSeen("checkHintSeen");
  }, [phase]);
  return phase === "show";
}

export function CheckHintNote({ compact }: { compact?: boolean }) {
  const { checkHint: c } = useIntlayer("game-hud");
  const variant = useGameVariant();
  return (
    <StickyNote
      className={cn(
        "pointer-events-none absolute z-20 font-hand leading-tight text-ink animate-in fade-in slide-in-from-left-2 duration-500",
        compact
          ? "bottom-[150px] left-3 w-36 px-3 py-2 text-[16px]"
          : "top-[58%] left-[max(290px,calc(50%-430px))] w-[160px] px-3 py-2.5 text-[19px]"
      )}
      data-testid="check-hint"
      rotate={3}
      tape={false}
      tone="blue"
    >
      {c.line1}
      <br />
      {c.line2}
      <br />
      {variant === "xiangqi" ? c.line3 : c.line3Chess}
    </StickyNote>
  );
}

export function DrawOfferNote({
  onAnswer,
  className,
}: {
  onAnswer: (accept: boolean) => void;
  className?: string;
}) {
  const { drawOffer: c } = useIntlayer("game-hud");
  return (
    <StickyNote
      className={cn(
        "pointer-events-auto absolute z-20 w-[230px] text-center font-hand text-[24px] text-ink animate-in zoom-in-75 fade-in duration-300",
        className
      )}
      data-testid="draw-offer"
      rotate={-2}
    >
      {c.title}
      <p className="font-cute text-[15px] text-pencil">{c.hint}</p>
      <div className="mt-2 flex justify-center gap-2">
        <DoodleButton onClick={() => onAnswer(true)} size="sm" tone="green">
          {c.accept}
        </DoodleButton>
        <DoodleButton onClick={() => onAnswer(false)} size="sm">
          {c.decline}
        </DoodleButton>
      </div>
    </StickyNote>
  );
}

/** Short-lived sticky (notices like 「对方拒绝了和棋」 or 提示：马二进三). */
export function HudToast({
  text,
  className,
}: {
  text: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "pointer-events-none absolute top-[108px] left-1/2 z-30 -translate-x-1/2",
        className
      )}
    >
      <StickyNote
        className="whitespace-nowrap px-5 py-2 font-hand text-[24px] text-ink animate-in zoom-in-75 fade-in duration-200"
        data-testid="hud-toast"
        rotate={-1.5}
        tape={false}
      >
        {text}
      </StickyNote>
    </div>
  );
}
