import type { ReactNode } from "react";
import { Field, FieldError } from "@/components/ui/field";
import { cn } from "@/lib/utils";

/**
 * Notebook-style form row for user pages: visible label, the control
 * (usually a DoodleInput / DoodleTextarea), an optional note and errors
 * written in red pencil. Purely presentational — wire the control yourself.
 */
export function PaperField({
  label,
  htmlFor,
  hint,
  invalid,
  errors,
  required,
  srOnlyLabel,
  className,
  children,
}: {
  label: ReactNode;
  /** id of the control, so the label is associated with it. */
  htmlFor?: string;
  /** Small note under the control (font-read). */
  hint?: ReactNode;
  invalid?: boolean;
  errors?: Array<{ message?: string } | undefined>;
  required?: boolean;
  srOnlyLabel?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Field className={cn("gap-1.5", className)} data-invalid={invalid}>
      <PaperLabel htmlFor={htmlFor} srOnly={srOnlyLabel}>
        {label}
        {required && (
          <span aria-hidden="true" className="ml-0.5 text-crayon-red">
            *
          </span>
        )}
      </PaperLabel>
      {children}
      {hint && !invalid && <PaperHint>{hint}</PaperHint>}
      {invalid && <PencilError errors={errors} />}
    </Field>
  );
}

export function PaperLabel({
  htmlFor,
  srOnly,
  className,
  children,
}: {
  htmlFor?: string;
  srOnly?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <label
      className={cn(
        "w-fit font-cute text-[0.9375rem] text-ink-soft leading-snug",
        srOnly && "sr-only",
        className
      )}
      htmlFor={htmlFor}
    >
      {children}
    </label>
  );
}

export function PaperHint({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <p
      className={cn(
        "font-read text-pencil-muted text-sm leading-relaxed",
        className
      )}
    >
      {children}
    </p>
  );
}

/** Error text in red pencil (role="alert"). */
export function PencilError({
  errors,
  className,
  children,
}: {
  errors?: Array<{ message?: string } | undefined>;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <FieldError
      className={cn(
        "flex items-start gap-1.5 font-cute text-[0.9375rem] text-destructive leading-snug",
        "before:mt-px before:shrink-0 before:content-['✗'] has-[ul]:before:hidden",
        // several errors: one ✗ per line instead of bullets
        "[&_ul]:ml-0 [&_ul]:list-none [&_ul]:gap-0.5 [&_li]:flex [&_li]:gap-1.5 [&_li]:before:shrink-0 [&_li]:before:content-['✗']",
        className
      )}
      errors={errors}
    >
      {children}
    </FieldError>
  );
}
