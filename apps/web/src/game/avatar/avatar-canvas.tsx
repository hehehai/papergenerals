/**
 * `<AvatarCanvas>`: an avatar drawn straight onto a canvas, right away — for
 * the editor's big preview. PgAvatar goes through the shared queue of PNG
 * data URLs (fine for many small avatars, but the editor's 30-odd
 * thumbnails would come first); this one skips the queue and the PNG
 * encoding, and keeps showing the last drawing until the next one is there.
 */
import { type AvatarConfig, serializeAvatar } from "@papergenerals/game";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { avatarPx, preloadAvatarRenderer } from "./use-avatar-url";

export function AvatarCanvas({
  config,
  size,
  className,
  onDrawn,
}: {
  config: AvatarConfig;
  /** Width and height in CSS px. */
  size: number;
  className?: string;
  /** After each drawing (e.g. to start the less urgent work). */
  onDrawn?: () => void;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [drawn, setDrawn] = useState(false);
  const onDrawnRef = useRef(onDrawn);
  onDrawnRef.current = onDrawn;
  const key = serializeAvatar(config);
  useEffect(() => {
    let live = true;
    void preloadAvatarRenderer().then((m) => {
      const c = ref.current;
      if (!live || !c) return;
      const px = avatarPx(size);
      // Resizing clears the canvas; otherwise draw over the last avatar
      // (every avatar covers the same frame) — wipe it first all the same.
      if (c.width !== px) c.width = c.height = px;
      const ctx = c.getContext("2d")!;
      ctx.clearRect(0, 0, px, px);
      m.drawAvatar(ctx, config, px);
      c.dataset.drawn = key;
      setDrawn(true);
      onDrawnRef.current?.();
    });
    return () => {
      live = false;
    };
    // config is captured by key
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, size]);
  return (
    <span
      aria-hidden="true"
      className={cn(
        "relative inline-flex shrink-0 select-none items-center justify-center",
        className
      )}
      data-avatar={`${config.base}-${config.expr}`}
      style={{ width: size, height: size }}
    >
      {!drawn && (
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
      <canvas
        className={cn(
          "pointer-events-none absolute inset-0 size-full",
          !drawn && "invisible"
        )}
        height={1}
        ref={ref}
        width={1}
      />
    </span>
  );
}
