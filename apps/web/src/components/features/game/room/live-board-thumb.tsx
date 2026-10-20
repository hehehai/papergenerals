import type { Variant } from "@papergenerals/game";
import { useEffect, useRef, useState } from "react";
import { useNearViewport } from "@/hooks/use-near-viewport";
import { drawLiveThumb, thumbSize } from "@/game/live-thumb";
import { cn } from "@/lib/utils";

/**
 * The 2D board of a 「正在对局」 entry (game/live-thumb.ts). Drawn when it
 * comes near the screen and when the position changes, in idle time; until
 * then a paper box of the same size (no layout shift).
 */
export function LiveBoardThumb({
  variant,
  board,
  last,
  label,
  className,
}: {
  variant: Variant;
  board: string;
  last: string;
  /** What it shows (alt text). */
  label: string;
  className?: string;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const near = useNearViewport(ref, "150px");
  const [drawn, setDrawn] = useState(false);
  const { w, h } = thumbSize(variant);

  useEffect(() => {
    const canvas = ref.current;
    if (!near || !canvas) return;
    let live = true;
    const draw = () =>
      void drawLiveThumb(canvas, { variant, board, last }).then(() => {
        if (live) setDrawn(true);
      });
    const idle = window.requestIdleCallback
      ? window.requestIdleCallback(draw, { timeout: 500 })
      : window.setTimeout(draw, 16);
    return () => {
      live = false;
      if (window.cancelIdleCallback) window.cancelIdleCallback(idle);
      else window.clearTimeout(idle);
    };
  }, [near, variant, board, last]);

  return (
    <canvas
      aria-label={label}
      className={cn(
        "block h-auto rounded-[3px] bg-[#fbf6ea] shadow-[1px_2px_0_rgb(47_43_58/0.12)] outline-1 outline-[rgb(47_43_58/0.18)] outline-dashed",
        !drawn && "opacity-70",
        className
      )}
      data-board={board}
      data-drawn={drawn || undefined}
      data-testid="live-thumb"
      height={h}
      ref={ref}
      role="img"
      style={{ aspectRatio: `${w} / ${h}` }}
      width={w}
    />
  );
}
