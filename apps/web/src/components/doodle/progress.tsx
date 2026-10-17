import { useMemo } from "react";
import { renderRoughPaths } from "./lib/pen";
import { roughRect } from "./lib/rough";
import { useElementSize, useStableSeed } from "./rough-box";
import { cn } from "@/lib/utils";

export interface DoodleProgressProps {
  value: number;
  max?: number;
  /** Extra segment after `value` (e.g. this game's +18, drawn green). */
  bonus?: number;
  /** Pencil color of the main segment. */
  color?: string;
  bonusColor?: string;
  /** Bar height in px. Default 18. */
  height?: number;
  /** Accessible name, e.g. 「距书生还差 120 分」. */
  label?: string;
  seed?: number | string;
  className?: string;
}

/** Pencil-filled bar (mockups 01 / 06 段位): zigzag scribble inside a rough frame. */
export function DoodleProgress({
  value,
  max = 100,
  bonus = 0,
  color = "#ee7a45",
  bonusColor = "#5fae4a",
  height = 18,
  label,
  seed,
  className,
}: DoodleProgressProps) {
  const [ref, size] = useElementSize<HTMLDivElement>();
  const s = useStableSeed(seed);
  const clamp = (n: number) => Math.min(1, Math.max(0, n / max));
  const a = clamp(value);
  const b = Math.min(1 - a, clamp(bonus));

  const paths = useMemo(() => {
    if (!size) return null;
    const w = size.w;
    const h = height;
    const inner = w - 4;
    const out = [];
    if (a > 0)
      out.push(
        ...renderRoughPaths(
          roughRect(2, 2, inner * a, h - 4, {
            fill: color,
            fillStyle: "zigzag",
            hachureGap: 3.5,
            stroke: "none",
            roughness: 1.3,
            seed: s,
          }),
          "a"
        )
      );
    if (b > 0)
      out.push(
        ...renderRoughPaths(
          roughRect(2 + inner * a, 2, inner * b, h - 4, {
            fill: bonusColor,
            fillStyle: "cross-hatch",
            hachureGap: 3.5,
            stroke: "none",
            roughness: 1.2,
            seed: s + 3,
          }),
          "b"
        )
      );
    out.push(
      ...renderRoughPaths(
        roughRect(1, 1, w - 2, h - 2, {
          stroke: "#4a4558",
          strokeWidth: 1.6,
          roughness: 1,
          seed: s + 7,
        }),
        "o"
      )
    );
    return out;
  }, [size, height, a, b, color, bonusColor, s]);

  return (
    <div
      aria-label={label}
      aria-valuemax={max}
      aria-valuemin={0}
      aria-valuenow={value}
      className={cn("relative w-full", className)}
      ref={ref}
      role="progressbar"
      style={{ height }}
    >
      {paths && size ? (
        <svg
          aria-hidden="true"
          className="absolute inset-0 overflow-visible"
          height={height}
          width={size.w}
        >
          {paths}
        </svg>
      ) : (
        <div
          className="absolute inset-0 border-[1.6px] border-ink-soft"
          style={{ borderRadius: "var(--dd-wobble)" }}
        >
          <div
            className="h-full"
            style={{ width: `${a * 100}%`, background: color, opacity: 0.6 }}
          />
        </div>
      )}
    </div>
  );
}
