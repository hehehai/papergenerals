import { cn } from "@/lib/utils";

/** Native range input with a paper track and a colored-pencil thumb. */
export function DoodleRange({
  value,
  min,
  max,
  step,
  onChange,
  onCommit,
  className,
  ...aria
}: {
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
  /** Released (pointer up / key up), e.g. to preview the new value. */
  onCommit?: () => void;
  className?: string;
  "aria-label"?: string;
}) {
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <input
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
      onKeyUp={onCommit}
      onPointerUp={onCommit}
      className={cn("dd-range dd-focus", className)}
      style={{ "--pct": `${pct}%` } as React.CSSProperties}
      {...aria}
    />
  );
}
