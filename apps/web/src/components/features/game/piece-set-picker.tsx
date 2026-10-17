/**
 * Workshop bits for the built-in sets: the starting-set picker (森林套装 /
 * 线条套装 / 经典棋子) and the per-piece source toggle (角色 / 自绘 / AI).
 */
import {
  aiArtOf,
  BUILTIN_SETS,
  type BuiltinSetId,
  builtinArtOf,
  paperArtOf,
  PIECE_NAMES,
  type PieceDesign,
  type PieceSetDesigns,
  SAMPLE_SET,
  type Side,
} from "@papergenerals/game";
import { useEffect, useRef } from "react";
import { FONTS, INK, sideColor } from "@/game/art";
import { drawStrokes } from "@/game/draw-strokes";
import { PieceCharacter } from "./piece-character";

/** Which built-in set the designs are exactly (pieces only), if any. */
export function builtinSetIdOf(designs: PieceSetDesigns): BuiltinSetId | null {
  const key = JSON.stringify(designs.pieces);
  return (
    BUILTIN_SETS.find((s) => JSON.stringify(s.set.pieces) === key)?.id ?? null
  );
}

function SetThumb({ id, side }: { id: BuiltinSetId; side: Side }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const ctx = cv.getContext("2d")!;
    ctx.save();
    ctx.globalCompositeOperation = "destination-out";
    ctx.fillRect(0, 0, cv.width, cv.height);
    ctx.restore();
    if (id === "lines")
      drawStrokes(ctx, SAMPLE_SET.pieces.N ?? null, side, cv.width, 1.6);
    else if (id === "classic") {
      const S = cv.width;
      ctx.save();
      ctx.fillStyle = "#fbf3e2";
      ctx.strokeStyle = sideColor(side);
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(S / 2, S / 2, S * 0.38, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = side === "r" ? INK.rDeep : INK.bDeep;
      ctx.font = `${S * 0.42}px ${FONTS.brush}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(PIECE_NAMES[side].N, S / 2, S / 2 + S * 0.03);
      ctx.restore();
    }
  }, [id, side]);
  if (id === "forest") return <PieceCharacter type="N" side={side} size={44} />;
  return <canvas ref={ref} width={88} height={88} className="size-11" />;
}

/** 起步套装: replace the whole set (keeps the animations) with a built-in one. */
export function StarterSetPicker({
  designs,
  side,
  onPick,
}: {
  designs: PieceSetDesigns;
  side: Side;
  onPick: (pieces: PieceSetDesigns["pieces"]) => void;
}) {
  const current = builtinSetIdOf(designs);
  return (
    <div
      className="mt-4 flex flex-wrap items-center gap-2"
      data-testid="starter-sets"
    >
      <span className="pg-hand text-lg text-[var(--pg-muted)]">
        从内置套装开始：
      </span>
      {BUILTIN_SETS.map((s) => {
        const on = current === s.id;
        return (
          <button
            key={s.id}
            type="button"
            data-set={s.id}
            aria-pressed={on}
            title={s.hint}
            className="pg-card flex items-center gap-1.5 py-0.5 pr-3 pl-1 transition-transform hover:-rotate-1"
            style={{
              outline: on ? `3px solid ${sideColor(side)}` : undefined,
            }}
            onClick={() => {
              if (on) return;
              const custom = current === null;
              if (
                custom &&
                !window.confirm(
                  `换成「${s.name}」会替换现在的 7 种棋子（自绘、贴纸、AI 图的选择都会换掉），确定吗？`
                )
              )
                return;
              onPick(structuredClone(s.set.pieces));
            }}
          >
            <SetThumb id={s.id} side={side} />
            <span className="pg-hand text-lg leading-tight">
              {s.name}
              {on ? " ✓" : ""}
            </span>
          </button>
        );
      })}
    </div>
  );
}

export type PieceSource = "builtin" | "wire" | "paper";

/** What a piece shows: its built-in character, the own drawing, or AI art. */
export function pieceSourceOf(d: PieceDesign | null): PieceSource {
  if (builtinArtOf(d)) return "builtin";
  return paperArtOf(d) ? "paper" : "wire";
}

/** Small segmented control on a workshop tile: 角色 / 自绘 / AI. */
export function PieceSourceToggle({
  design,
  hasAi,
  onPick,
}: {
  design: PieceDesign | null;
  /** An AI picture is available (on the piece or set aside this session). */
  hasAi: boolean;
  onPick: (source: PieceSource) => void;
}) {
  const now = pieceSourceOf(design);
  const options: [PieceSource, string, string][] = [
    ["builtin", "角色", "森林套装的角色"],
    [
      "wire",
      "自绘",
      design?.strokes.length ? "我画的线条" : "我画的线条（没画就用经典棋子）",
    ],
  ];
  if (hasAi || aiArtOf(design)) options.push(["paper", "AI", "AI 纸片版"]);
  return (
    <fieldset
      className="pg-hand mt-1 flex overflow-hidden rounded-md border-[1.5px] border-[var(--pg-ink)] text-xs leading-5 whitespace-nowrap"
      aria-label="显示方式"
      data-testid="display-toggle"
    >
      {options.map(([v, short, label]) => {
        const on = now === v;
        return (
          <button
            key={v}
            type="button"
            aria-pressed={on}
            data-display={v}
            className="px-1 lg:px-1.5"
            title={label}
            style={{
              background: on ? "var(--pg-ink)" : undefined,
              color: on ? "var(--pg-paper-light)" : undefined,
            }}
            onClick={() => onPick(v)}
          >
            {short}
          </button>
        );
      })}
    </fieldset>
  );
}
