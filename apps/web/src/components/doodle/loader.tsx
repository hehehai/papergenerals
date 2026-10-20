import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * The small loading doodles (the big one is PageLoader): the same colored
 * pencil drawing a ring as the page loader, in icon size. Plain SVG + CSS
 * (`doodle.css` → `.dd-loader*`), nothing runs in JS; static under
 * `prefers-reduced-motion`.
 */

/** The pencil drawing its ring, sized like an icon (1em by default). */
export function LoaderMark({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={cn("dd-loader-mark", className)}
      fill="none"
      viewBox="0 0 32 32"
    >
      <path
        className="dd-loader-ring"
        d="M16 4.6c6.4-.2 11.6 5 11.4 11.4-.1 6.3-5.2 11.4-11.5 11.4C9.6 27.5 4.5 22.3 4.6 16 4.7 9.9 9.6 4.8 15.8 4.6c2.3 0 4.6.7 6.3 1.8"
        pathLength={100}
        stroke="currentColor"
        strokeLinecap="round"
        strokeWidth="2.6"
      />
      <g className="dd-loader-pencil">
        <g transform="translate(16 4.4) rotate(205) scale(1.3)">
          <path
            d="M0 0 3.6-1.7 3.6 1.7Z"
            fill="#e3b98a"
            stroke="#5a4030"
            strokeWidth=".7"
          />
          <path d="M0 0 1.5-.7 1.5.7Z" fill="currentColor" />
          <rect
            fill="#ffe27a"
            height="3.4"
            stroke="#5a4030"
            strokeWidth=".7"
            width="9"
            x="3.6"
            y="-1.7"
          />
          <path
            d="M12.6-1.7h1.8q1.1 1.7 0 3.4h-1.8Z"
            fill="#f08ca0"
            stroke="#5a4030"
            strokeWidth=".7"
          />
        </g>
      </g>
    </svg>
  );
}

/**
 * Inline loading line: the pencil mark + a handwritten label with bouncing
 * dots (a trailing 「…」 in the label is replaced by them). `delay` (default)
 * keeps it invisible for the first 250 ms, so quick waits don't flash it.
 */
export function DoodleLoader({
  label,
  className,
  delay = true,
  tone = "ink",
}: {
  label?: ReactNode;
  className?: string;
  delay?: boolean;
  /** Pencil color: ink (default), red, blue. */
  tone?: "ink" | "red" | "blue";
}) {
  return (
    <output
      aria-live="polite"
      className={cn("dd-loader", className)}
      data-delay={delay || undefined}
      data-tone={tone}
    >
      <LoaderMark />
      {label !== undefined && (
        <span className="dd-loader-text">
          {stripEllipsis(label)}
          <LoaderDots />
        </span>
      )}
    </output>
  );
}

/** Three dots that bounce one after the other. */
export function LoaderDots() {
  return (
    <span aria-hidden="true" className="dd-page-loader-dots">
      <span />
      <span />
      <span />
    </span>
  );
}

/** 「正在进入房间…」 → 「正在进入房间」 (the dots are drawn). */
export function stripEllipsis(label: ReactNode): ReactNode {
  return typeof label === "string" ? label.replace(/(…|\.{3})\s*$/, "") : label;
}
