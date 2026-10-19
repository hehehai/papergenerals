import {
  type AvatarConfig,
  avatarFromSeed,
  parseAvatar,
} from "@papergenerals/game";
import { useMemo } from "react";
import { useAvatarUrl } from "@/game/avatar/use-avatar-url";
import { cn } from "@/lib/utils";
import { useIntlayer } from "react-intlayer";

export interface PgAvatarProps {
  /** Saved avatar (object or JSON text); invalid / missing → `seed`. */
  config?: AvatarConfig | string | null;
  /** Fixed avatar for people without one: user id or `guest:<id>`. */
  seed?: string | null;
  /** Width and height in px. Default 44. */
  size?: number;
  /** Accessible name (e.g. the player's nickname). */
  name?: string | null;
  className?: string;
}

/**
 * 手绘组合头像: a hand-drawn paper cut-out avatar (character + expression +
 * background + stickers, see packages/game/src/avatar.ts). Drawn in the
 * browser; a blank paper disc stands in during SSR and while drawing.
 */
export function PgAvatar({
  config,
  seed,
  size = 44,
  name,
  className,
}: PgAvatarProps) {
  const raw =
    typeof config === "string"
      ? config
      : config
        ? JSON.stringify(config)
        : null;
  const resolved = useMemo(
    () => parseAvatar(raw) ?? (seed ? avatarFromSeed(seed) : null),
    [raw, seed]
  );
  const url = useAvatarUrl(resolved, size);
  const c = useIntlayer("pg-avatar");
  return (
    <span
      className={cn(
        "relative inline-flex shrink-0 select-none items-center justify-center",
        className
      )}
      data-avatar={resolved ? `${resolved.base}-${resolved.expr}` : undefined}
      role={name ? "img" : undefined}
      aria-label={name ? c.of({ name }).value : undefined}
      aria-hidden={name ? undefined : true}
      style={{ width: size, height: size }}
    >
      {url ? (
        <img
          alt=""
          className="pointer-events-none size-full"
          decoding="async"
          draggable={false}
          height={size}
          src={url}
          width={size}
        />
      ) : (
        <span
          className="block rounded-full"
          style={{
            width: size * 0.84,
            height: size * 0.84,
            background: "#fbf5e4",
            boxShadow: `0 0 0 ${Math.max(1.5, size * 0.04)}px #fffdf8, 0 0 0 ${Math.max(2.2, size * 0.055)}px #2b2420`,
          }}
        />
      )}
    </span>
  );
}
