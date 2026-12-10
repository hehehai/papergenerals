import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import type { ReactNode } from "react";
import { type DoodleToneInput, resolveTone, TONES } from "./lib/tones";
import { LoaderMark } from "./loader";
import { RoughBox } from "./rough-box";
import { cn } from "@/lib/utils";

export type DoodleButtonSize = "xs" | "sm" | "md" | "lg" | "xl";

const SIZE = {
  xs: { sw: 1.4, gap: 5 },
  sm: { sw: 1.6, gap: 6 },
  md: { sw: 2, gap: 8 },
  lg: { sw: 2.2, gap: 9 },
  xl: { sw: 2.2, gap: 10 },
} as const;

export interface DoodleButtonProps extends useRender.ComponentProps<"button"> {
  tone?: DoodleToneInput;
  size?: DoodleButtonSize;
  /** Leading icon (any SVG/emoji); sized to the button. */
  icon?: ReactNode;
  /** Small handwritten note on the right (e.g. 「约 8 秒」). */
  hint?: ReactNode;
  /** Full width. */
  block?: boolean;
  /** Left-align the label (menu-style buttons). */
  align?: "center" | "start";
  loading?: boolean;
  /** Paper shadow under the button. Default: true for md and up. */
  shadow?: boolean;
  /** Stable rough.js seed (defaults to a per-instance id). */
  seed?: number | string;
}

/**
 * Colored-pencil button: hachure fill over a paper tint, wobbly double ink
 * outline. Renders a `<button>` by default; pass `render={<Link to="/" />}`
 * (or `<a href>`) to render a link with the same look.
 */
export function DoodleButton({
  tone = "plain",
  size = "md",
  icon,
  hint,
  block,
  align = "center",
  loading = false,
  shadow,
  seed,
  disabled,
  render,
  className,
  children,
  type,
  ...rest
}: DoodleButtonProps) {
  const inactive = Boolean(disabled || loading);
  const t = TONES[disabled ? "disabled" : resolveTone(tone)];
  const sz = SIZE[size];
  const isNative = !render;

  const content = (
    <>
      <RoughBox
        bg={t.bg}
        fill={t.fill}
        hachureGap={sz.gap}
        seed={seed}
        shadow={Boolean(t.bg) && (shadow ?? (size !== "xs" && size !== "sm"))}
        stroke={t.stroke}
        strokeWidth={sz.sw}
      />
      {loading ? (
        <span className="dd-btn-icon">
          <Spinner />
        </span>
      ) : (
        icon && <span className="dd-btn-icon">{icon}</span>
      )}
      <span className={hint ? "shrink-0" : "min-w-0 truncate"}>{children}</span>
      {hint && <small className="dd-btn-hint min-w-0 truncate">{hint}</small>}
    </>
  );

  return useRender({
    defaultTagName: "button",
    render,
    props: mergeProps<"button">(
      {
        className: cn("dd-btn dd-focus", className),
        style: { color: t.text },
        children: content,
        ...(isNative
          ? { type: type ?? "button", disabled: inactive }
          : {
              "aria-disabled": inactive || undefined,
              onClick: (e: React.MouseEvent) => {
                if (inactive) e.preventDefault();
              },
            }),
        "aria-busy": loading || undefined,
        "data-tone": disabled ? "disabled" : resolveTone(tone),
        "data-size": size,
        "data-block": block ? "" : undefined,
        "data-align": align,
        "data-disabled": inactive ? "" : undefined,
        "data-busy": loading ? "" : undefined,
      } as React.ComponentProps<"button"> & Record<`data-${string}`, unknown>,
      rest
    ),
  });
}

/**
 * Busy mark of buttons and uploads: the pencil drawing its ring (the small
 * loader, ./loader.tsx; static under reduced motion).
 */
export function Spinner({ className }: { className?: string }) {
  return <LoaderMark className={className} />;
}
