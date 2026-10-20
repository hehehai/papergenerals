/**
 * A bench reaction: the sticker pops up over the sender's avatar, plays,
 * and fades after 2.5 s; 「×5」 when it was sent several times in a second.
 * Loaded with the first reaction (audience-bench.tsx).
 */
import type { EmoteId } from "@papergenerals/game";
import { useEmoteText } from "@/game/emotes/emote-text";
import { EmoteSprite } from "./emote-sprite";
import "./emote-sprite.css";

export default function EmoteBubble({
  id,
  n,
  size,
}: {
  id: EmoteId;
  n: number;
  size: number;
}) {
  const names = useEmoteText();
  return (
    <span
      className="pg-emote-bubble pointer-events-none absolute bottom-[calc(100%+2px)] left-1/2 z-20 flex items-end"
      data-testid="emote-bubble"
      data-emote-bubble={id}
    >
      <EmoteSprite id={id} label={names.name(id)} size={size} />
      {n > 1 && (
        <span className="-ml-2 rounded-full bg-crayon-red px-1.5 font-cute text-[13px] leading-5 text-white">
          ×{n}
        </span>
      )}
    </span>
  );
}
