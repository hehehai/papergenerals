import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import type { CSSProperties } from "react";
import { type DoodleToneInput, resolveTone, TONES } from "./lib/tones";
import { RoughBox } from "./rough-box";
import { cn } from "@/lib/utils";

export type TapePosition =
  | "top"
  | "top-left"
  | "top-right"
  | "corners"
  | "none";

export interface DoodleCardProps extends useRender.ComponentProps<"div"> {
  /**
   * paper (default) = cream sheet, white = brighter sheet, ghost = dashed
   * grey placeholder ("未绘制"), or a pencil tone for a tinted card (seat
   * cards, highlighted rows).
   */
  tone?: "paper" | "white" | "ghost" | DoodleToneInput;
  /** Rotation in degrees (e.g. -1.5 for a casually placed sheet). */
  rotate?: number;
  tape?: boolean | TapePosition;
  shadow?: boolean;
  /** Hachure the tint (only for pencil tones). */
  hatched?: boolean;
  strokeWidth?: number;
  seed?: number | string;
}

/** Paper card with a rough ink border, optional tape and slight rotation. */
export function DoodleCard({
  tone = "paper",
  rotate,
  tape = false,
  shadow = true,
  hatched = false,
  strokeWidth = 2,
  seed,
  render,
  className,
  style,
  children,
  ...rest
}: DoodleCardProps) {
  let box: React.ComponentProps<typeof RoughBox>;
  if (tone === "paper")
    box = { bg: "rgba(253,250,242,.94)", stroke: "#2f2b3a" };
  else if (tone === "white") box = { bg: "#fffdf6", stroke: "#2f2b3a" };
  else if (tone === "ghost")
    box = { stroke: "#9a93a0", roughness: 1.6, strokeWidth: 1.6 };
  else {
    const t = TONES[resolveTone(tone)];
    box = {
      bg: t.bg,
      stroke: t.stroke,
      fill: hatched ? t.fill : undefined,
      hachureGap: 9,
    };
  }
  const tapes: Exclude<TapePosition, "none">[] =
    tape === true ? ["top"] : tape && tape !== "none" ? [tape] : [];

  return useRender({
    defaultTagName: "div",
    render,
    props: mergeProps<"div">(
      {
        className: cn("dd-card", className),
        style: rotate
          ? ({ transform: `rotate(${rotate}deg)` } as CSSProperties)
          : undefined,
        children: (
          <>
            <RoughBox
              seed={seed}
              shadow={shadow && tone !== "ghost"}
              strokeWidth={strokeWidth}
              {...box}
            />
            {tapes.flatMap((p) =>
              p === "corners" ? (
                [
                  <Tape key="tl" position="top-left" />,
                  <Tape key="tr" position="top-right" />,
                ]
              ) : (
                <Tape key={p} position={p} />
              )
            )}
            {children}
          </>
        ),
      },
      { ...rest, style }
    ),
  });
}

export interface TapeProps {
  position?: Exclude<TapePosition, "corners" | "none">;
  /** Override rotation (deg). */
  rotate?: number;
  width?: number;
  className?: string;
  style?: CSSProperties;
}

const TAPE_POS: Record<NonNullable<TapeProps["position"]>, CSSProperties> = {
  top: { left: "50%", top: -11, translate: "-50% 0", rotate: "-3deg" },
  "top-left": { left: -18, top: 6, rotate: "-38deg" },
  "top-right": { right: -18, top: 6, rotate: "38deg" },
};

/** A strip of masking tape. Place inside a `position: relative` element. */
export function Tape({
  position = "top",
  rotate,
  width,
  className,
  style,
}: TapeProps) {
  return (
    <span
      aria-hidden="true"
      className={cn("dd-tape", className)}
      style={{
        ...TAPE_POS[position],
        ...(rotate !== undefined && { rotate: `${rotate}deg` }),
        ...(width && { width }),
        ...style,
      }}
    />
  );
}

export interface StickyNoteProps extends useRender.ComponentProps<"div"> {
  tone?: "yellow" | "blue" | "green" | "pink";
  /** Rotation in degrees. Default -2. */
  rotate?: number;
  tape?: boolean;
}

/** Sticky note (CSS only): gradient paper, soft shadow, optional tape. */
export function StickyNote({
  tone = "yellow",
  rotate = -2,
  tape = true,
  render,
  className,
  style,
  children,
  ...rest
}: StickyNoteProps) {
  return useRender({
    defaultTagName: "div",
    render,
    props: mergeProps<"div">(
      {
        className: cn("dd-sticky", className),
        style: rotate ? { transform: `rotate(${rotate}deg)` } : undefined,
        children: (
          <>
            {tape && <Tape rotate={-4} width={60} />}
            {children}
          </>
        ),
      },
      { ...rest, style, "data-tone": tone } as React.ComponentProps<"div">
    ),
  });
}
