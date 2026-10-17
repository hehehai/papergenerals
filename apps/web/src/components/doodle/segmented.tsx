import { Tabs as TabsPrimitive } from "@base-ui/react/tabs";
import { type KeyboardEvent, type ReactNode, useRef } from "react";
import { type DoodleToneInput, resolveTone, TONES } from "./lib/tones";
import { RoughBox } from "./rough-box";
import { Underline } from "./underline";
import { cn } from "@/lib/utils";

export interface SegmentOption<V extends string> {
  value: V;
  label: ReactNode;
  disabled?: boolean;
}

type ChipVariant = "chip" | "circle";
type ChipSize = "sm" | "md" | "lg";

/** Selected / unselected chip look shared by segmented controls and tabs. */
function ChipFrame({
  selected,
  variant,
  tone,
  outlined = true,
}: {
  selected: boolean;
  variant: ChipVariant;
  tone: DoodleToneInput;
  outlined?: boolean;
}) {
  const t = TONES[resolveTone(tone)];
  if (variant === "circle")
    return selected ? (
      <RoughBox
        fill={t.fill}
        hachureGap={6}
        shape="ellipse"
        stroke={t.accent}
        strokeWidth={2.2}
      />
    ) : outlined ? (
      <RoughBox radius={10} stroke="#9a93a0" strokeWidth={1.4} />
    ) : null;
  return selected ? (
    <RoughBox
      bg={t.bg}
      fill={t.fill}
      hachureGap={7}
      stroke={t.stroke}
      strokeWidth={2}
    />
  ) : (
    <RoughBox radius={10} stroke="#9a93a0" strokeWidth={1.4} />
  );
}

export interface DoodleSegmentedProps<V extends string> {
  value: V;
  onValueChange: (value: V) => void;
  options: SegmentOption<V>[];
  /** chip = hatched chip (积分赛/友谊赛), circle = pencil loop (10+5 / 红方先手). */
  variant?: ChipVariant;
  tone?: DoodleToneInput;
  size?: ChipSize;
  /** circle variant: thin frames around unselected options (计时). Default true. */
  outlined?: boolean;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  className?: string;
}

/**
 * Single-choice chips (radiogroup): arrow keys move the choice, like native
 * radio buttons.
 */
export function DoodleSegmented<V extends string>({
  value,
  onValueChange,
  options,
  variant = "chip",
  tone = "blue",
  size = "md",
  outlined = true,
  className,
  ...aria
}: DoodleSegmentedProps<V>) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const enabled = options.filter((o) => !o.disabled);

  const onKeyDown = (e: KeyboardEvent) => {
    const dir =
      e.key === "ArrowRight" || e.key === "ArrowDown"
        ? 1
        : e.key === "ArrowLeft" || e.key === "ArrowUp"
          ? -1
          : 0;
    if (!dir || enabled.length === 0) return;
    e.preventDefault();
    const i = enabled.findIndex((o) => o.value === value);
    const next = enabled[(i + dir + enabled.length) % enabled.length]!;
    onValueChange(next.value);
    refs.current[options.indexOf(next)]?.focus();
  };

  return (
    <div
      className={cn("flex flex-wrap items-center gap-2.5", className)}
      onKeyDown={onKeyDown}
      role="radiogroup"
      {...aria}
    >
      {options.map((o, i) => {
        const selected = o.value === value;
        return (
          <button
            aria-checked={selected}
            className="dd-chip dd-focus"
            data-selected={selected ? "" : undefined}
            data-size={size}
            data-variant={variant}
            disabled={o.disabled}
            key={o.value}
            onClick={() => onValueChange(o.value)}
            ref={(el) => {
              refs.current[i] = el;
            }}
            role="radio"
            tabIndex={
              selected || (!options.some((x) => x.value === value) && i === 0)
                ? 0
                : -1
            }
            type="button"
          >
            <ChipFrame
              outlined={outlined}
              selected={selected}
              tone={tone}
              variant={variant}
            />
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

// ---------- Tabs (Base UI Tabs with doodle looks) ----------

export const DoodleTabs = TabsPrimitive.Root;
export const DoodleTabsPanel = TabsPrimitive.Panel;

export function DoodleTabsList({
  className,
  ...props
}: TabsPrimitive.List.Props) {
  return (
    <TabsPrimitive.List
      className={cn("flex flex-wrap items-center gap-3", className)}
      {...props}
    />
  );
}

export interface DoodleTabProps extends Omit<
  TabsPrimitive.Tab.Props,
  "render"
> {
  /**
   * chip = hatched chip (绘制 / 装饰 & 套装), underline = red scribble under the
   * active tab (聊天 / 观战).
   */
  variant?: ChipVariant | "underline";
  tone?: DoodleToneInput;
  size?: ChipSize;
  children?: ReactNode;
}

export function DoodleTab({
  variant = "chip",
  tone = "red",
  size = "md",
  className,
  children,
  ...props
}: DoodleTabProps) {
  return (
    <TabsPrimitive.Tab
      className={cn("dd-chip dd-focus", className)}
      data-size={size}
      data-variant={variant}
      render={(p, state) => (
        <button
          {...p}
          data-selected={state.active ? "" : undefined}
          type="button"
        >
          {variant === "underline" ? (
            <Underline
              color={TONES[resolveTone(tone)].accent}
              hidden={!state.active}
            >
              {children}
            </Underline>
          ) : (
            <>
              <ChipFrame
                selected={state.active}
                tone={tone}
                variant={variant}
              />
              {children}
            </>
          )}
        </button>
      )}
      {...props}
    />
  );
}
