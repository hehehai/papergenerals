/** Pieces of the avatar editor: a row of choices, one choice, the big draggable preview. */
import { type AvatarConfig, type Sticker } from "@papergenerals/game";
import { type ReactNode, useMemo, useRef } from "react";
import { RoughBox } from "@/components/doodle";
import { AvatarCanvas } from "@/game/avatar/avatar-canvas";
import { AVATAR_FURS } from "@/game/avatar/meta";
import { STICKER_INFO, stickerCanvases } from "@/game/stickers";
import { useStickerText } from "@/game/stickers/sticker-text";
import { cn } from "@/lib/utils";

import { r3 } from "./avatar-stickers";

export function Row({
  title,
  note,
  children,
}: {
  title: ReactNode;
  note?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="mt-4 first:mt-0">
      <h3 className="mb-1.5 flex flex-wrap items-baseline gap-x-2.5 font-hand text-[26px] leading-tight text-ink-soft">
        {title}
        {note && (
          <small className="font-cute text-[15px] text-faint">{note}</small>
        )}
      </h3>
      {children}
    </section>
  );
}

export function Choice({
  selected,
  label,
  onClick,
  children,
  testId,
}: {
  selected: boolean;
  label: string;
  onClick: () => void;
  children: ReactNode;
  testId?: string;
}) {
  return (
    <button
      aria-label={label}
      aria-pressed={selected}
      className="dd-focus relative isolate flex flex-col items-center gap-0.5 px-0.5 pt-1 pb-0.5 transition-transform hover:-rotate-2"
      data-choice={testId}
      onClick={onClick}
      title={label}
      type="button"
    >
      <RoughBox
        bg={selected ? "#fdeee2" : "transparent"}
        radius={12}
        stroke={selected ? "#e0572e" : "transparent"}
        strokeWidth={selected ? 2.2 : 0}
      />
      {children}
      <span
        className={cn(
          "max-w-full truncate font-cute text-[13px] leading-tight",
          selected ? "text-ink" : "text-pencil"
        )}
      >
        {label}
      </span>
    </button>
  );
}

const tinted = new Map<string, string>();
function stickerUrl(s: Sticker, config: AvatarConfig) {
  const fur = config.color ? AVATAR_FURS[config.color].fill : "#e8643a";
  const color = !s.color
    ? STICKER_INFO[s.id].color
    : s.color === "auto"
      ? fur
      : s.color;
  const key = `${s.id}|${color}`;
  let u = tinted.get(key);
  if (!u) {
    u = stickerCanvases(s.id, color).front.toDataURL();
    tinted.set(key, u);
  }
  return u;
}

/**
 * Big preview: the avatar without stickers (drawn at once on a canvas) +
 * draggable sticker images (client only).
 */
export function Preview({
  config,
  size,
  selected,
  onSelect,
  onMove,
  onDrawn,
  stickers,
  testId = "avatar-preview",
}: {
  config: AvatarConfig;
  size: number;
  selected: number | null;
  onSelect: (i: number | null) => void;
  onMove: (i: number, x: number, y: number) => void;
  onDrawn?: () => void;
  /** Show the stickers (after hydration: they are drawn in the browser). */
  stickers: boolean;
  testId?: string;
}) {
  const box = useRef<HTMLDivElement>(null);
  const stickerText = useStickerText();
  const bare = useMemo(
    () => ({ ...config, stickers: [] }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [config.base, config.expr, config.bg, config.color]
  );
  const drag = useRef<{ i: number; dx: number; dy: number } | null>(null);
  const toUnit = (e: React.PointerEvent) => {
    const r = box.current!.getBoundingClientRect();
    return [(e.clientX - r.left) / r.width, 1 - (e.clientY - r.top) / r.height];
  };
  return (
    <div
      className="relative touch-none select-none"
      data-testid={testId}
      // stickers stop propagation: anything else deselects
      onPointerDown={() => onSelect(null)}
      ref={box}
      style={{ width: size, height: size }}
    >
      <AvatarCanvas config={bare} onDrawn={onDrawn} size={size} />
      {(stickers ? config.stickers : []).map((s, i) => {
        const w = 0.3 * s.scale * size;
        return (
          <img
            alt={stickerText.sticker(s.id)}
            className={cn(
              "absolute cursor-grab active:cursor-grabbing",
              selected === i &&
                "rounded-full outline-2 outline-[#e0572e] outline-dashed outline-offset-[-6px]"
            )}
            data-sticker={s.id}
            draggable={false}
            key={`${s.id}-${i}`}
            onPointerDown={(e) => {
              e.stopPropagation();
              onSelect(i);
              e.currentTarget.setPointerCapture(e.pointerId);
              const [ux, uy] = toUnit(e);
              drag.current = { i, dx: s.x - ux!, dy: s.y - uy! };
            }}
            onPointerMove={(e) => {
              const d = drag.current;
              if (!d || d.i !== i) return;
              const [ux, uy] = toUnit(e);
              onMove(
                i,
                r3(Math.min(1, Math.max(0, ux! + d.dx))),
                r3(Math.min(1, Math.max(0, uy! + d.dy)))
              );
            }}
            onPointerUp={() => {
              drag.current = null;
            }}
            src={stickerUrl(s, config)}
            style={{
              width: w,
              height: w,
              left: s.x * size - w / 2,
              top: (1 - s.y) * size - w / 2,
              transform: `rotate(${-s.rot}rad)`,
            }}
          />
        );
      })}
    </div>
  );
}
