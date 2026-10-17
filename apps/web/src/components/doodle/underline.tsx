import { type ReactNode, useMemo } from "react";
import { Pen } from "./lib/pen";
import { useStableSeed } from "./rough-box";
import { cn } from "@/lib/utils";

/*
 * These SVGs use a fixed viewBox stretched with preserveAspectRatio="none" and
 * non-scaling strokes (see doodle.css), so they need no measuring and render
 * identically on the server.
 */

export interface UnderlineProps {
  children?: ReactNode;
  /** Pen color. Default vermilion. */
  color?: string;
  /** One stroke instead of the mockups' double swoosh. */
  single?: boolean;
  /** Keep the text but hide the line (e.g. inactive tabs). */
  hidden?: boolean;
  seed?: number | string;
  className?: string;
}

/** Hand-drawn swoosh under inline text (titles, active nav item, links). */
export function Underline({
  children,
  color = "#e0572e",
  single = false,
  hidden = false,
  seed,
  className,
}: UnderlineProps) {
  const s = useStableSeed(seed);
  const lines = useMemo(() => {
    const p = new Pen(s);
    const out = [
      p.curve(
        [
          [4, 6],
          [70, 0],
          [150, 4],
          [230, -1],
          [296, 3],
        ],
        { stroke: color, sw: 2.6 }
      ),
    ];
    if (!single)
      out.push(
        p.curve(
          [
            [30, 12],
            [120, 7],
            [200, 11],
            [270, 6],
          ],
          { stroke: color, sw: 1.8 }
        )
      );
    return out;
  }, [s, color, single]);

  return (
    <span className={cn("dd-underline", className)}>
      {children}
      {!hidden && (
        <svg
          aria-hidden="true"
          className="dd-stretch"
          focusable="false"
          preserveAspectRatio="none"
          viewBox="0 -4 300 20"
        >
          {lines}
        </svg>
      )}
    </span>
  );
}

export interface ScribbleProps {
  children?: ReactNode;
  color?: string;
  /** Hachure the inside with this color (e.g. a selected time control). */
  fill?: string;
  seed?: number | string;
  className?: string;
}

/** Pencil loop drawn around inline text (the circled 马5进4 in mockup 03). */
export function Scribble({
  children,
  color = "#e0572e",
  fill,
  seed,
  className,
}: ScribbleProps) {
  const s = useStableSeed(seed);
  const loop = useMemo(() => {
    const p = new Pen(s);
    return p.blob(
      "M4,26 C4,8 34,3 52,3 C76,3 97,10 97,26 C97,42 72,48 50,48 C26,48 3,42 5,24 C6,14 20,6 34,5",
      {
        stroke: color,
        sw: 1.5,
        fill,
        gap: 5,
        rough: 0.9,
      }
    );
  }, [s, color, fill]);
  return (
    <span className={cn("dd-scribble", className)}>
      <svg
        aria-hidden="true"
        className="dd-stretch"
        focusable="false"
        preserveAspectRatio="none"
        viewBox="0 0 100 50"
      >
        {loop}
      </svg>
      <span className="relative">{children}</span>
    </span>
  );
}

/** Highlighter-marker swipe behind text (CSS only). */
export function Highlight({
  children,
  color,
  className,
}: {
  children?: ReactNode;
  /** Any CSS color; default soft yellow. */
  color?: string;
  className?: string;
}) {
  return (
    <span
      className={cn("dd-highlight", className)}
      style={color ? ({ "--dd-hl": color } as React.CSSProperties) : undefined}
    >
      {children}
    </span>
  );
}

export interface DoodleDividerProps {
  /** Text in the middle, e.g. 「或者」. */
  label?: ReactNode;
  /** Dashed pencil line instead of a wobbly ink line. */
  dashed?: boolean;
  color?: string;
  seed?: number | string;
  className?: string;
}

/** Wobbly horizontal rule, optionally with a centred handwritten label. */
export function DoodleDivider({
  label,
  dashed = false,
  color = "#9a93a0",
  seed,
  className,
}: DoodleDividerProps) {
  const s = useStableSeed(seed);
  const line = useMemo(
    () =>
      dashed
        ? null
        : new Pen(s).curve(
            [
              [0, 4],
              [80, 2.5],
              [170, 5],
              [240, 3],
              [300, 4.5],
            ],
            { stroke: color, sw: 1.5, rough: 0.8 }
          ),
    [s, color, dashed]
  );
  const rule = (
    <span
      aria-hidden="true"
      className="block h-2 min-w-6 flex-1"
      style={
        dashed ? { borderTop: `2px dashed ${color}`, marginTop: 8 } : undefined
      }
    >
      {line && (
        <svg
          className="dd-stretch block h-2 w-full overflow-visible"
          focusable="false"
          preserveAspectRatio="none"
          viewBox="0 0 300 8"
        >
          {line}
        </svg>
      )}
    </span>
  );
  if (!label) return <div className={cn("flex", className)}>{rule}</div>;
  return (
    <div
      className={cn(
        "flex items-center gap-3 font-hand text-faint text-xl",
        className
      )}
    >
      {rule}
      <span className="shrink-0">{label}</span>
      {rule}
    </div>
  );
}
