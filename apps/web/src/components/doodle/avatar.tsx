import { type ReactNode, useState } from "react";
import { DoodleFace } from "./decorations";
import { type DoodleToneInput, resolveTone, TONES } from "./lib/tones";
import { RoughBox } from "./rough-box";
import { cn } from "@/lib/utils";

export interface DoodleAvatarProps {
  src?: string | null;
  /** Used for alt text and the initial fallback. */
  name?: string | null;
  /** Diameter in px. Default 44. */
  size?: number;
  /** Frame tint: red side, blue side, or plain ink. */
  tone?: DoodleToneInput;
  /** Custom fallback (e.g. a piece doodle). Default: initial, else a face. */
  fallback?: ReactNode;
  className?: string;
}

/** Round avatar in a wobbly pencil frame. */
export function DoodleAvatar({
  src,
  name,
  size = 44,
  tone = "plain",
  fallback,
  className,
}: DoodleAvatarProps) {
  const [broken, setBroken] = useState<string | null>(null);
  const t = TONES[resolveTone(tone)];
  const showImg = Boolean(src) && broken !== src;
  const initial = name?.trim().charAt(0).toUpperCase();

  return (
    <span
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center rounded-full",
        className
      )}
      style={{ width: size, height: size, background: t.bg ?? "#fffdf6" }}
    >
      {showImg ? (
        <img
          alt={name ?? ""}
          className="size-full rounded-full object-cover"
          decoding="async"
          height={size}
          onError={() => setBroken(src ?? null)}
          src={src ?? undefined}
          width={size}
        />
      ) : (
        (fallback ??
        (initial ? (
          <span
            aria-hidden={Boolean(name)}
            className="font-brush leading-none"
            style={{ fontSize: size * 0.5, color: t.stroke }}
          >
            {initial}
          </span>
        ) : (
          <DoodleFace className="w-3/4" mood="happy" />
        )))
      )}
      {!showImg && name && <span className="sr-only">{name}</span>}
      <RoughBox
        front
        inset={0}
        shape="ellipse"
        stroke={t.stroke}
        strokeWidth={size > 40 ? 1.8 : 1.5}
      />
    </span>
  );
}

export interface DoodleBadgeProps {
  tone?: DoodleToneInput;
  /** Slight tilt in degrees, like a stamped tag. */
  rotate?: number;
  className?: string;
  children?: ReactNode;
}

/** Small hand-inked tag (已完成 ✓ / 审核中… / 新棋子). CSS only. */
export function DoodleBadge({
  tone = "plain",
  rotate,
  className,
  children,
}: DoodleBadgeProps) {
  const t = TONES[resolveTone(tone)];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 whitespace-nowrap px-2 py-px font-cute text-sm leading-5",
        className
      )}
      style={{
        color: t.stroke,
        background: t.bg ?? "transparent",
        border: `1.5px solid ${t.stroke}`,
        borderRadius: "10px 4px 9px 5px / 5px 9px 4px 10px",
        transform: rotate ? `rotate(${rotate}deg)` : undefined,
      }}
    >
      {children}
    </span>
  );
}
