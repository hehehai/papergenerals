/**
 * One emote (贴图表情) from the sprite sheets, moving: its 3-frame flipbook
 * plus its motion preset (game/emotes/motion.ts, emote-sprite.css).
 * `play`: `loop` (the bench bubble, a preview), `once` (a chat message: a
 * moment, then still), `still`. The sheets load on first use (frame 0,
 * then the moving frames); this module is only imported by lazy chunks.
 */
import type { EmoteId } from "@papergenerals/game";
import { type CSSProperties, useEffect, useSyncExternalStore } from "react";
import { EMOTE_STYLE } from "@/game/emotes/motion";
import { emoteCell } from "@/game/emotes/sheet";
import {
  EMOTE_SHEETS,
  emoteSheetsReady,
  loadEmoteSheets,
  subscribeEmoteSheets,
} from "@/game/emotes/sheets";
import { cn } from "@/lib/utils";
import "./emote-sprite.css";

export function useEmoteSheets() {
  useEffect(() => loadEmoteSheets(), []);
  return useSyncExternalStore(
    subscribeEmoteSheets,
    emoteSheetsReady,
    () => 0 as const
  );
}

export function EmoteSprite({
  id,
  size = 64,
  play = "loop",
  label,
  className,
}: {
  id: EmoteId;
  /** CSS px (the sheets are 128 px cells: sharp up to 64 at 2×). */
  size?: number;
  play?: "loop" | "once" | "still";
  /** Accessible name (the emote's name in the page's language). */
  label?: string;
  className?: string;
}) {
  const ready = useEmoteSheets();
  const { col, row } = emoteCell(id);
  const style = {
    "--s": `${size}px`,
    "--x": col,
    "--y": row,
  } as CSSProperties;
  const moving = ready === 3 && play !== "still";
  return (
    <span
      aria-label={label}
      className={cn("pg-emote", className)}
      data-emote={id}
      data-motion={EMOTE_STYLE[id].motion}
      data-play={moving ? play : undefined}
      role={label ? "img" : undefined}
      style={style}
    >
      {ready > 0 &&
        EMOTE_SHEETS.slice(0, moving ? 3 : 1).map((url) => (
          <i key={url} style={{ backgroundImage: `url(${url})` }} />
        ))}
    </span>
  );
}
