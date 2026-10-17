import type { ComponentProps, ReactNode } from "react";
import { RoughBox } from "./rough-box";
import { cn } from "@/lib/utils";

type FieldSize = "sm" | "md" | "lg";

interface FieldFrameProps {
  size?: FieldSize;
  invalid?: boolean;
  disabled?: boolean;
  multiline?: boolean;
  className?: string;
  children: ReactNode;
}

function FieldFrame({
  size = "md",
  invalid,
  disabled,
  multiline,
  className,
  children,
}: FieldFrameProps) {
  return (
    <span
      className={cn("dd-field dd-focus-within", className)}
      data-disabled={disabled ? "" : undefined}
      data-invalid={invalid ? "" : undefined}
      data-multiline={multiline ? "" : undefined}
      data-size={size}
    >
      <RoughBox bg="#fffdf6" strokeWidth={1.6} />
      {children}
    </span>
  );
}

export interface DoodleInputProps extends Omit<
  ComponentProps<"input">,
  "size"
> {
  size?: FieldSize;
  /** Content before the input (icon, 「🔗」…). */
  start?: ReactNode;
  /** Content after the input (button, unit…). */
  end?: ReactNode;
  /** Class for the outer frame; `className` goes to the <input>. */
  frameClassName?: string;
}

/** Text input on a white slip with a rough border; blue pencil when focused. */
export function DoodleInput({
  size = "md",
  start,
  end,
  frameClassName,
  className,
  disabled,
  "aria-invalid": ariaInvalid,
  ...props
}: DoodleInputProps) {
  return (
    <FieldFrame
      className={frameClassName}
      disabled={disabled}
      invalid={ariaInvalid === true || ariaInvalid === "true"}
      size={size}
    >
      {start}
      <input
        aria-invalid={ariaInvalid}
        className={className}
        disabled={disabled}
        {...props}
      />
      {end}
    </FieldFrame>
  );
}

export interface DoodleTextareaProps extends ComponentProps<"textarea"> {
  size?: FieldSize;
  frameClassName?: string;
}

export function DoodleTextarea({
  size = "md",
  frameClassName,
  disabled,
  "aria-invalid": ariaInvalid,
  ...props
}: DoodleTextareaProps) {
  return (
    <FieldFrame
      className={frameClassName}
      disabled={disabled}
      invalid={ariaInvalid === true || ariaInvalid === "true"}
      multiline
      size={size}
    >
      <textarea aria-invalid={ariaInvalid} disabled={disabled} {...props} />
    </FieldFrame>
  );
}
