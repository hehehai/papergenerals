/**
 * Small presentational pieces of the 棋子工坊 (piece workshop): tool icons,
 * the tool rail button, colour swatches, the pencil slider and the little
 * capture-animation doodles. Drawn with the doodle kit's `Pen` (deterministic
 * rough.js paths), so they look like mockups 04 / 05.
 */
import { type ReactNode, useMemo } from "react";
import { RoughBox } from "@/components/doodle";
import { Pen } from "@/components/doodle/lib/pen";
import { ellipsePath } from "@/components/doodle/lib/rough";
import { cn } from "@/lib/utils";

const INK = "#4a4558";
const WOOD = "#5a4030";

export type ToolIconKind =
  | "pencil"
  | "marker"
  | "crayon"
  | "eraser"
  | "undo"
  | "redo"
  | "clear";

function pencil(p: Pen, color: string, light: string) {
  return p.g({ transform: "rotate(-60) scale(0.3)" }, [
    p.blob("M-60,-9 L40,-9 L40,9 L-60,9 Z", {
      fill: color,
      light,
      stroke: WOOD,
      sw: 3.4,
      gap: 7,
    }),
    p.blob("M40,-9 L64,0 L40,9 Z", {
      fill: "#e3b98a",
      light: "#fdf0da",
      stroke: WOOD,
      sw: 3,
      gap: 6,
    }),
    p.blob("M55,-3.4 L64,0 L55,3.4 Z", {
      fill: color,
      light: color,
      stroke: WOOD,
      sw: 2,
    }),
    p.blob("M-72,-9 L-60,-9 L-60,9 L-72,9 Q-76,0 -72,-9 Z", {
      fill: "#f08ca0",
      light: "#fcd0d8",
      stroke: WOOD,
      sw: 3,
      gap: 6,
    }),
  ]);
}

function arc(p: Pen, flip: 1 | -1) {
  const pts: [number, number][] = [];
  for (let a = 0.6; a < 4.4; a += 0.25)
    pts.push([Math.cos(a) * 13 * flip, Math.sin(a) * 13]);
  const e = pts[pts.length - 1]!;
  return [
    p.curve(pts, { stroke: INK, sw: 2.2 }),
    p.line([[e[0] - 7 * flip, e[1] - 2], e, [e[0] + 2 * flip, e[1] - 8]], {
      stroke: INK,
      sw: 2.2,
    }),
  ];
}

function drawTool(kind: ToolIconKind): ReactNode[] {
  const p = new Pen(11);
  switch (kind) {
    case "pencil":
      return [pencil(p, "#6a6a72", "#d8d8de")];
    case "crayon":
      return [pencil(p, "#e8643a", "#fbc9a6")];
    case "marker":
      return [
        p.blob("M-8,-18 L8,-18 L8,10 L-8,10 Z", {
          fill: "#4357b8",
          light: "#c9d0f2",
          stroke: "#232b6e",
          sw: 1.4,
        }),
        p.blob("M-6,10 L6,10 L3,20 L-3,20 Z", {
          fill: "#2b2430",
          light: "#6a6470",
          stroke: "#232b6e",
          sw: 1.2,
        }),
      ];
    case "eraser":
      return [
        p.blob("M-18,2 L4,-18 L18,-4 L-4,16 Z", {
          fill: "#f08ca0",
          light: "#fcd0d8",
          stroke: "#7a3a4a",
          sw: 1.4,
        }),
        p.blob("M-18,2 L-10,-6 L4,8 L-4,16 Z", {
          fill: "#7a8ad8",
          light: "#dfe3fa",
          stroke: "#7a3a4a",
          sw: 1.2,
        }),
      ];
    case "undo":
      return arc(p, 1);
    case "redo":
      return arc(p, -1);
    case "clear":
      return [
        p.blob("M-12,-10 L12,-10 L9,18 L-9,18 Z", {
          light: "#eee",
          stroke: INK,
          sw: 1.6,
        }),
        p.line(
          [
            [-16, -12],
            [16, -12],
          ],
          { stroke: INK, sw: 2 }
        ),
        p.line(
          [
            [-5, -12],
            [-4, -18],
            [4, -18],
            [5, -12],
          ],
          { stroke: INK, sw: 1.6 }
        ),
      ];
  }
}

export function ToolIcon({
  kind,
  className,
}: {
  kind: ToolIconKind;
  className?: string;
}) {
  const art = useMemo(() => drawTool(kind), [kind]);
  return (
    <svg
      aria-hidden="true"
      className={cn("overflow-visible", className)}
      viewBox="-24 -24 48 48"
    >
      {art}
    </svg>
  );
}

/** A tool on the rail: icon above its label, hatched orange when active. */
export function ToolButton({
  kind,
  label,
  active,
  disabled,
  onClick,
  title,
}: {
  kind: ToolIconKind;
  label: string;
  active?: boolean;
  disabled?: boolean;
  onClick: () => void;
  title?: string;
}) {
  return (
    <button
      type="button"
      aria-pressed={active === undefined ? undefined : active}
      disabled={disabled}
      title={title ?? label}
      onClick={onClick}
      data-tool={kind}
      className="dd-focus relative isolate flex w-[46px] shrink-0 flex-col items-center gap-0.5 rounded-xl px-0 pt-1 pb-1.5 text-[15px] leading-none text-ink-soft transition-transform hover:-rotate-2 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:rotate-0 lg:w-[66px]"
    >
      {active && (
        <RoughBox
          bg="#fff1e2"
          fill="#fbc9a6"
          hachureGap={6}
          radius={12}
          stroke="#8f3a20"
          strokeWidth={2}
        />
      )}
      <ToolIcon kind={kind} className="size-9 lg:size-[42px]" />
      {label}
    </button>
  );
}

/** Pencil-hatched colour dot; a rough ink loop marks the chosen one. */
export function Swatch({
  color,
  label,
  selected,
  onClick,
  disabled,
  children,
}: {
  /** CSS colour, or a full CSS background (gradients for 阵营色). */
  color: string;
  label: string;
  selected: boolean;
  onClick: () => void;
  disabled?: boolean;
  children?: ReactNode;
}) {
  const plain = color.startsWith("#");
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={selected}
      disabled={disabled}
      onClick={onClick}
      className="dd-focus relative isolate grid size-[30px] shrink-0 place-items-center rounded-full transition-transform hover:-rotate-6 disabled:cursor-not-allowed disabled:opacity-40 sm:size-[34px]"
    >
      <span
        className="grid size-[74%] place-items-center rounded-full border-[1.5px] border-[#3a3446] text-[11px] leading-none whitespace-nowrap text-white"
        style={{
          background: plain
            ? `repeating-linear-gradient(-41deg, ${color} 0 2.2px, ${color}88 2.2px 4.4px)`
            : color,
        }}
      >
        {children}
      </span>
      {selected && (
        <RoughBox front shape="ellipse" stroke="#2b2430" strokeWidth={2} />
      )}
    </button>
  );
}

/** Native range input with a pencil look (grey line, orange fill, hatched knob). */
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
      className={cn(
        "dd-focus h-6 cursor-pointer appearance-none bg-transparent",
        "[&::-webkit-slider-runnable-track]:h-[4px] [&::-webkit-slider-runnable-track]:rounded-full [&::-webkit-slider-runnable-track]:bg-[linear-gradient(90deg,#e8643a_var(--pct),#c9c4cc_var(--pct))]",
        "[&::-webkit-slider-thumb]:-mt-[7px] [&::-webkit-slider-thumb]:size-[18px] [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-[#8f3a20] [&::-webkit-slider-thumb]:bg-[repeating-linear-gradient(-41deg,#e8643a_0_2px,#fff1e2_2px_4px)]",
        "[&::-moz-range-track]:h-[4px] [&::-moz-range-track]:rounded-full [&::-moz-range-track]:bg-[#c9c4cc] [&::-moz-range-progress]:h-[4px] [&::-moz-range-progress]:bg-[#e8643a]",
        "[&::-moz-range-thumb]:size-[16px] [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-[#8f3a20] [&::-moz-range-thumb]:bg-[#f39a6a]",
        className
      )}
      style={{ "--pct": `${pct}%` } as React.CSSProperties}
      {...aria}
    />
  );
}

export type CaptureIconKind = "scribble" | "crumple" | "eraser";

function drawCapture(kind: CaptureIconKind): ReactNode[] {
  const p = new Pen(23);
  if (kind === "scribble") {
    const pts: [number, number][] = [];
    for (let i = 0; i <= 26; i++) {
      const a = i * 0.72;
      pts.push([
        40 + Math.cos(a) * (14 + (i % 3) * 3) + i * 0.4,
        24 + Math.sin(a) * (9 + (i % 4) * 2),
      ]);
    }
    return [
      p.blob(ellipsePath(40, 26, 13, 13), {
        fill: "#f39a6a",
        light: "#fde6d4",
        stroke: "#8f3a20",
        sw: 1.2,
        op: 0.7,
      }),
      p.curve(pts, { stroke: "#2b2430", sw: 3, rough: 1.4 }),
    ];
  }
  if (kind === "crumple")
    return [
      p.line(
        [
          [10, 18],
          [20, 21],
        ],
        { stroke: "#9a93a0", sw: 1.4 }
      ),
      p.line(
        [
          [8, 28],
          [19, 28],
        ],
        { stroke: "#9a93a0", sw: 1.4 }
      ),
      p.blob(ellipsePath(34, 28, 11, 10), {
        fill: "#8a8494",
        light: "#e4e1e8",
        stroke: "#4a4558",
        sw: 1.4,
        gap: 2.6,
        fs: "cross-hatch",
      }),
      p.curve(
        [
          [46, 22],
          [58, 12],
          [72, 8],
        ],
        { stroke: "#e0572e", sw: 2 }
      ),
      p.line(
        [
          [64, 5],
          [72, 8],
          [66, 14],
        ],
        { stroke: "#e0572e", sw: 2 }
      ),
    ];
  return [
    p.blob(ellipsePath(30, 30, 10, 10), {
      fill: "#f39a6a",
      light: "#fde6d4",
      stroke: "#8f3a20",
      sw: 1.2,
      op: 0.45,
    }),
    p.blob("M44,22 L58,8 L70,18 L56,32 Z", {
      fill: "#f08ca0",
      light: "#fcd0d8",
      stroke: "#7a3a4a",
      sw: 1.4,
    }),
    p.blob("M44,22 L50,16 L62,26 L56,32 Z", {
      fill: "#7a8ad8",
      light: "#dfe3fa",
      stroke: "#7a3a4a",
      sw: 1.2,
    }),
    p.circle({ cx: 44, cy: 38, r: 1.6, fill: "#9a93a0" }),
    p.circle({ cx: 50, cy: 41, r: 1.2, fill: "#9a93a0" }),
    p.circle({ cx: 38, cy: 42, r: 1.3, fill: "#9a93a0" }),
  ];
}

export function CaptureIcon({ kind }: { kind: CaptureIconKind }) {
  const art = useMemo(() => drawCapture(kind), [kind]);
  return (
    <svg
      aria-hidden="true"
      className="h-12 w-20 overflow-visible"
      viewBox="0 0 80 48"
    >
      {art}
    </svg>
  );
}

/** Curved hand-drawn arrow (the 3D preview's "drag to rotate" hint). */
export function SketchArrow({
  className,
  points,
  viewBox,
}: {
  className?: string;
  points: [number, number][];
  viewBox: string;
}) {
  const art = useMemo(() => {
    const p = new Pen(5);
    const n = points.length;
    const [ax, ay] = points[n - 2]!;
    const [bx, by] = points[n - 1]!;
    const a = Math.atan2(by - ay, bx - ax);
    const head = (d: number): [number, number] => [
      bx - Math.cos(a + d) * 12,
      by - Math.sin(a + d) * 12,
    ];
    return [
      p.curve(points, { stroke: "#6a6470", sw: 2 }),
      p.line([head(0.5), [bx, by], head(-0.5)], { stroke: "#6a6470", sw: 2 }),
    ];
  }, [points]);
  return (
    <svg
      aria-hidden="true"
      className={cn("pointer-events-none overflow-visible", className)}
      viewBox={viewBox}
    >
      {art}
    </svg>
  );
}

/** CSS cursor: a little pencil whose tip is the stroke colour. */
export function pencilCursor(tip: string) {
  const c = encodeURIComponent(tip);
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='32' height='32' viewBox='0 0 32 32'><g stroke='%235a4030' stroke-width='1.4' stroke-linejoin='round'><path d='M3 29 L6 21 L24 3 L29 8 L11 26 Z' fill='%23f6c79a'/><path d='M24 3 L29 8 L26.5 10.5 L21.5 5.5 Z' fill='%23f08ca0'/><path d='M3 29 L6 21 L11 26 Z' fill='%23f4d9b0'/></g><path d='M3 29 L4.4 25.4 L6.6 27.6 Z' fill='${c}'/></svg>`;
  return `url("data:image/svg+xml,${svg}") 3 29, crosshair`;
}

/** CSS cursor for the eraser tool. */
export const ERASER_CURSOR = `url("data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='32' height='32' viewBox='0 0 32 32'><g stroke='%237a3a4a' stroke-width='1.4' stroke-linejoin='round'><path d='M4 20 L18 6 L28 16 L14 30 Z' fill='%23f08ca0'/><path d='M4 20 L9 15 L19 25 L14 30 Z' fill='%237a8ad8'/></g></svg>") 6 26, cell`;
