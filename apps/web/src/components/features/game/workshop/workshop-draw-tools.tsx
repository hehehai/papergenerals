/**
 * The 绘制 tab's tools: the pen / eraser / undo rail, colour, width and
 * tracing, and the 3D preview card with the piece's look (纸片 / 铁丝 /
 * 角色 / AI).
 */
import type { Stroke } from "@papergenerals/game";
import type { ReactNode } from "react";
import { useIntlayer } from "react-intlayer";
import {
  DoodleButton,
  DoodleCard,
  DoodleRange,
  DoodleSegmented,
  DoodleToggle,
  Flower,
  Grass,
  Swatch,
} from "@/components/doodle";
import { INK } from "@/game/art";
import { cn } from "@/lib/utils";
import type { PieceSource, PieceSourcePick } from "./piece-set-picker";
import { SketchArrow, ToolButton } from "./workshop-ui";

/** Pen colours, with the key of their name in workshop.content.ts `colors`. */
const COLORS = [
  ["auto", "auto"],
  ["#e03131", "red"],
  ["#f08c00", "orange"],
  ["#f2c200", "yellow"],
  ["#2f9e44", "green"],
  ["#1c7ed6", "blue"],
  ["#7048e8", "purple"],
  ["#8d5a2b", "brown"],
  ["#2b2420", "ink"],
] as const satisfies readonly [Stroke["color"], string][];
/** Pen tools = stroke width presets (names: workshop.content.ts `tools`). */
const PENS = [
  { id: "pencil", width: 0.7 },
  { id: "marker", width: 1.6 },
  { id: "crayon", width: 1 },
] as const;
export type Tool = (typeof PENS)[number]["id"] | "eraser";
const WIDTH_MIN = 0.4;
const WIDTH_MAX = 2.4;

/** Pens, eraser, undo / redo / clear. */
export function ToolRail({
  tool,
  onTool,
  onWidth,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  canClear,
  onClear,
}: {
  tool: Tool;
  onTool: (tool: Tool) => void;
  onWidth: (width: number) => void;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  canClear: boolean;
  onClear: () => void;
}) {
  const c = useIntlayer("workshop");
  return (
    <DoodleCard
      className="flex items-center justify-between overflow-x-auto px-1.5 py-2 lg:col-start-1 lg:row-start-1 lg:flex-col lg:gap-2 lg:overflow-visible lg:px-2 lg:py-3"
      role="toolbar"
      aria-label={c.tools.label.value}
    >
      {PENS.map((p) => (
        <ToolButton
          key={p.id}
          kind={p.id}
          label={c.tools[p.id].value}
          title={
            p.id === "pencil"
              ? c.tools.pencilHint.value
              : p.id === "marker"
                ? c.tools.markerHint.value
                : c.tools.crayonHint.value
          }
          active={tool === p.id}
          onClick={() => {
            onTool(p.id);
            onWidth(p.width);
          }}
        />
      ))}
      <ToolButton
        kind="eraser"
        label={c.tools.eraser.value}
        title={c.tools.eraserHint.value}
        active={tool === "eraser"}
        onClick={() => onTool("eraser")}
      />
      <span
        aria-hidden="true"
        className="h-12 shrink-0 border-l-[1.5px] border-dashed border-[#b8b2bc] lg:mx-0 lg:my-1 lg:h-0 lg:w-14 lg:border-t-[1.5px] lg:border-l-0"
      />
      <ToolButton
        kind="undo"
        label={c.tools.undo.value}
        disabled={!canUndo}
        onClick={onUndo}
      />
      <ToolButton
        kind="redo"
        label={c.tools.redo.value}
        disabled={!canRedo}
        onClick={onRedo}
      />
      <ToolButton
        kind="clear"
        label={c.tools.clear.value}
        title={c.tools.clearHint.value}
        disabled={!canClear}
        onClick={onClear}
      />
    </DoodleCard>
  );
}

/** Colour, width, 模板描摹 and the sample doodle. */
export function PenSettings({
  className,
  color,
  onColor,
  tool,
  onTool,
  width,
  onWidth,
  ghost,
  onGhost,
  onSample,
  warning,
}: {
  className?: string;
  color: Stroke["color"];
  onColor: (color: Stroke["color"]) => void;
  tool: Tool;
  onTool: (tool: Tool) => void;
  width: number;
  onWidth: (width: number) => void;
  ghost: boolean;
  onGhost: (on: boolean) => void;
  /** Put the sample doodle on the canvas (null: this piece has none). */
  onSample: (() => void) | null;
  warning: ReactNode;
}) {
  const c = useIntlayer("workshop");
  return (
    <div className={cn("space-y-2.5", className)}>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <div className="flex flex-wrap items-center gap-1">
          <span className="mr-1 font-hand text-[22px] text-ink-soft">
            {c.canvas.color}
          </span>
          {COLORS.map(([col, name]) => (
            <Swatch
              key={col}
              label={c.colors[name].value}
              selected={color === col}
              color={
                col === "auto"
                  ? `linear-gradient(90deg, ${INK.r} 50%, ${INK.b} 50%)`
                  : col
              }
              onClick={() => {
                onColor(col);
                if (tool === "eraser") onTool("crayon");
              }}
            >
              {col === "auto" ? c.colors.autoMark : null}
            </Swatch>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <span className="font-hand text-[22px] text-ink-soft">
            {c.canvas.width}
          </span>
          <DoodleRange
            aria-label={c.canvas.width.value}
            className="w-28"
            min={WIDTH_MIN}
            max={WIDTH_MAX}
            step={0.1}
            value={width}
            onChange={onWidth}
          />
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <DoodleToggle
          checked={ghost}
          onCheckedChange={onGhost}
          size="sm"
          label={
            <span className="font-hand text-[22px] whitespace-nowrap">
              {c.canvas.trace}
            </span>
          }
          hint={<span className="hidden sm:inline">{c.canvas.traceHint}</span>}
        />
        {onSample && (
          <DoodleButton
            size="xs"
            tone="ghost"
            className="ml-auto"
            onClick={onSample}
          >
            {c.canvas.sample}
          </DoodleButton>
        )}
      </div>
      {warning}
      <div className="pointer-events-none hidden items-end gap-1 lg:flex">
        <Grass className="w-11" />
        <Flower className="w-8" color="pink" />
      </div>
    </div>
  );
}

/** The 3D preview (its slot) and the piece's look. */
export function PreviewCard({
  slot,
  flat,
  source,
  onSource,
  hasAi,
}: {
  slot: ReactNode;
  flat: boolean;
  source: PieceSource;
  onSource: (source: PieceSourcePick) => void;
  /** An AI picture to show (else 「AI」 is off). */
  hasAi: boolean;
}) {
  const c = useIntlayer("workshop");
  const sourceStyle: Record<PieceSource, string> = {
    sketch: c.preview.sourceSketch.value,
    wire: c.preview.sourceWire.value,
    builtin: c.preview.sourceBuiltin.value,
    paper: c.preview.sourcePaper.value,
  };
  return (
    <DoodleCard
      tone="white"
      className="flex h-[420px] flex-col p-4 sm:h-[520px] lg:h-full lg:min-h-[480px]"
    >
      <div className="flex flex-wrap items-baseline gap-x-3">
        <h2 className="font-hand text-[34px] leading-tight">
          {flat ? c.preview.title2d : c.preview.title}
        </h2>
        <span className="text-[15px] text-faint" data-testid="preview-style">
          {sourceStyle[source]}
          {!flat && c.preview.drag}
        </span>
      </div>
      <div className="relative min-h-0 flex-1">
        {slot}
        {!flat && (
          <>
            <SketchArrow
              className="absolute top-[18%] left-0 h-32 w-8 opacity-70"
              viewBox="0 0 60 160"
              points={[
                [40, 150],
                [10, 80],
                [40, 10],
              ]}
            />
            <SketchArrow
              className="absolute bottom-1 left-1/2 h-10 w-44 -translate-x-1/2 opacity-70"
              viewBox="0 0 200 60"
              points={[
                [10, 14],
                [100, 48],
                [190, 14],
              ]}
            />
          </>
        )}
      </div>
      <p
        className={cn(
          "text-center font-hand text-xl text-pencil",
          flat && "invisible"
        )}
      >
        {c.preview.spin}
      </p>
      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
        <span className="font-hand text-[22px] text-ink-soft">
          {c.preview.style}
        </span>
        <DoodleSegmented
          aria-label={c.preview.styleAria.value}
          size="sm"
          tone="red"
          value={source}
          onValueChange={onSource}
          options={[
            { value: "sketch", label: c.preview.sketch.value },
            { value: "wire", label: c.preview.wire.value },
            { value: "builtin", label: c.preview.builtin.value },
            {
              value: "paper",
              label: c.preview.paper.value,
              disabled: !hasAi,
            },
          ]}
        />
      </div>
    </DoodleCard>
  );
}
