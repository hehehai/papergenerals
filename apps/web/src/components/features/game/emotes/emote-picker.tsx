/**
 * The emote picker (贴图面板): 「常用」 (the last 8 I sent) / 「全部」 (by
 * group). Each sticker is still until hovered or focused, then it plays.
 * Loaded with the first open of an EmoteButton.
 */
import { EMOTE_GROUPS, EMOTE_IDS, type EmoteId } from "@papergenerals/game";
import { useState } from "react";
import { useIntlayer } from "react-intlayer";
import { Underline } from "@/components/doodle";
import { readRecentEmotes } from "@/game/emotes/recent";
import { useEmoteText } from "@/game/emotes/emote-text";
import { EmoteSprite } from "./emote-sprite";

function Item({ id, onPick }: { id: EmoteId; onPick: (id: EmoteId) => void }) {
  const [hot, setHot] = useState(false);
  const names = useEmoteText();
  const name = names.name(id);
  return (
    <button
      aria-label={name}
      className="dd-focus grid place-items-center rounded-lg p-0.5 hover:bg-[#f6e7b8]"
      data-pick={id}
      onBlur={() => setHot(false)}
      onClick={() => onPick(id)}
      onFocus={() => setHot(true)}
      onMouseEnter={() => setHot(true)}
      onMouseLeave={() => setHot(false)}
      title={name}
      type="button"
    >
      <EmoteSprite id={id} play={hot ? "loop" : "still"} size={48} />
    </button>
  );
}

export default function EmotePicker({
  onPick,
}: {
  onPick: (id: EmoteId) => void;
}) {
  const c = useIntlayer("emote-picker");
  const names = useEmoteText();
  const [recent] = useState(readRecentEmotes);
  const [tab, setTab] = useState<"recent" | "all">(
    recent.length ? "recent" : "all"
  );
  return (
    <div className="flex w-[300px] flex-col gap-2" data-testid="emote-picker">
      <div className="flex gap-4 px-1" role="tablist">
        {(["recent", "all"] as const).map((t) => (
          <button
            aria-selected={tab === t}
            className="font-cute text-[17px] text-ink"
            data-emote-tab={t}
            key={t}
            onClick={() => setTab(t)}
            role="tab"
            type="button"
          >
            <Underline hidden={tab !== t} single>
              {t === "recent" ? c.recent : c.all}
            </Underline>
          </button>
        ))}
      </div>
      <div className="max-h-[300px] overflow-y-auto pr-1 [scrollbar-width:thin]">
        {tab === "recent" ? (
          recent.length ? (
            <div className="grid grid-cols-5 gap-1">
              {recent.map((id) => (
                <Item id={id} key={id} onPick={onPick} />
              ))}
            </div>
          ) : (
            <p className="px-1 font-hand text-[17px] text-faint">
              {c.noRecent}
            </p>
          )
        ) : (
          EMOTE_GROUPS.map((g) => (
            <div className="mb-2" key={g.id}>
              <p className="px-1 font-cute text-[13px] text-faint">
                {names.group(g.id)}
              </p>
              <div className="grid grid-cols-5 gap-1">
                {EMOTE_IDS.slice(g.from, g.to + 1).map((id) => (
                  <Item id={id} key={id} onPick={onPick} />
                ))}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
