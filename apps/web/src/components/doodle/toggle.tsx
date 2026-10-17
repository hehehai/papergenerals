import type { ComponentProps, ReactNode } from "react";
import { RoughBox } from "./rough-box";
import { cn } from "@/lib/utils";

export interface DoodleToggleProps extends Omit<
  ComponentProps<"button">,
  "onChange" | "children"
> {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  size?: "sm" | "md";
  /** Visible label next to the switch (clicking it toggles too). */
  label?: ReactNode;
  /** Extra handwritten note after the label. */
  hint?: ReactNode;
}

/** Pencil switch (mockup 02): green hatched pill when on, grey outline off. */
export function DoodleToggle({
  checked,
  onCheckedChange,
  size = "md",
  label,
  hint,
  className,
  disabled,
  ...props
}: DoodleToggleProps) {
  const sw = (
    <button
      aria-checked={checked}
      className={cn("dd-toggle dd-focus", !label && className)}
      data-size={size}
      disabled={disabled}
      onClick={() => onCheckedChange(!checked)}
      role="switch"
      type="button"
      {...props}
    >
      <RoughBox
        bg={checked ? "#e4f5de" : "#fffdf6"}
        fill={checked ? "#7cc876" : undefined}
        hachureGap={4}
        shape="pill"
        stroke={checked ? "#2f6a2a" : "#9a93a0"}
        strokeWidth={1.8}
      />
      <span className="dd-toggle-knob">
        <RoughBox
          bg="#fff"
          shape="ellipse"
          stroke={checked ? "#2f6a2a" : "#9a93a0"}
          strokeWidth={1.6}
        />
      </span>
    </button>
  );
  if (!label) return sw;
  return (
    <label
      className={cn(
        "inline-flex cursor-pointer items-center gap-3 font-cute",
        disabled && "cursor-not-allowed opacity-60",
        className
      )}
    >
      {sw}
      <span>{label}</span>
      {hint && <span className="font-hand text-faint text-lg">{hint}</span>}
    </label>
  );
}
