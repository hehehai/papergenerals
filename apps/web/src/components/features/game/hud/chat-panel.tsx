import {
  type ChatLine,
  QUICK_CHAT_IDS,
  type QuickChatId,
  type Side,
} from "@papergenerals/game";
import { useEffect, useMemo, useRef, useState } from "react";
import { useIntlayer } from "react-intlayer";
import {
  DoodleButton,
  DoodleCard,
  DoodleInput,
  RoughBox,
  Underline,
} from "@/components/doodle";
import { cn } from "@/lib/utils";

/** Quick phrases in the page's language, by id. */
export function useQuickChat(): Record<QuickChatId, string> {
  const { quick } = useIntlayer("game-hud").chat;
  return useMemo(
    () => ({
      hello: quick.hello.value,
      nice_move: quick.nice_move.value,
      hurry: quick.hurry.value,
      rematch: quick.rematch.value,
      haha: quick.haha.value,
    }),
    [quick]
  );
}

export function ChatPanel({
  lines,
  mySide,
  onSend,
  onQuick,
  canChat,
  spectators,
  className,
  bare,
}: {
  lines: readonly ChatLine[];
  mySide: Side | null;
  onSend: (text: string) => void;
  /** Send a quick phrase by id (shown in each player's language). */
  onQuick: (id: QuickChatId) => void;
  canChat: boolean;
  spectators: number;
  className?: string;
  /** No card / header (inside the mobile sheet). */
  bare?: boolean;
}) {
  const [text, setText] = useState("");
  const ref = useRef<HTMLDivElement>(null);
  const { chat: c } = useIntlayer("game-hud");
  const quick = useQuickChat();
  useEffect(() => {
    ref.current?.scrollTo({ top: ref.current.scrollHeight });
  }, [lines.length]);
  const body = (
    <>
      {!bare && (
        <div className="flex items-baseline gap-3 px-1">
          <Underline className="font-cute text-[19px] text-ink" single>
            {c.title}
          </Underline>
          {spectators > 0 && (
            <span className="font-cute text-[15px] text-faint">
              {c.spectators({ count: spectators })}
            </span>
          )}
        </div>
      )}
      <div
        className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto px-1 py-2 [scrollbar-width:thin]"
        data-testid="chat-lines"
        ref={ref}
      >
        {lines.length === 0 && (
          <p className="font-hand text-[18px] text-faint">{c.empty}</p>
        )}
        {lines.map((l) => {
          const mine = l.from !== null && l.from === mySide;
          const tint =
            l.from === "r"
              ? { bg: "#fde3c8", stroke: "#8f3a20" }
              : l.from === "b"
                ? { bg: "#e3e8fb", stroke: "#232b6e" }
                : { bg: "#fffdf6", stroke: "#9a93a0" };
          return (
            <div
              className={cn(
                "flex max-w-[88%] flex-col",
                mine ? "items-end self-end" : "items-start self-start"
              )}
              data-mine={mine ? "" : undefined}
              key={`${l.at}-${l.name}-${l.text}`}
            >
              {!mine && (l.from === null || mySide === null) && (
                <span className="px-1 font-cute text-[13px] text-faint">
                  {l.name}
                  {l.from === null && c.spectatorTag}
                </span>
              )}
              <div className="relative isolate px-3 py-1.5 font-hand text-[19px] leading-snug break-all text-ink">
                <RoughBox
                  bg={tint.bg}
                  radius={14}
                  stroke={tint.stroke}
                  strokeWidth={1.5}
                />
                {l.quick ? (quick[l.quick] ?? l.text) : l.text}
              </div>
            </div>
          );
        })}
      </div>
      <div className="flex flex-wrap gap-1.5 px-1 pb-2">
        {QUICK_CHAT_IDS.map((id) => (
          <button
            className="relative isolate px-2 py-0.5 font-cute text-[15px] text-ink hover:-rotate-1 disabled:opacity-50"
            data-quick={id}
            disabled={!canChat}
            key={id}
            onClick={() => onQuick(id)}
            type="button"
          >
            <RoughBox bg="#fff" radius={10} strokeWidth={1.3} />
            {quick[id]}
          </button>
        ))}
      </div>
      <form
        className="px-1"
        onSubmit={(e) => {
          e.preventDefault();
          if (text.trim() && canChat) onSend(text.trim());
          setText("");
        }}
      >
        <DoodleInput
          aria-label={c.label.value}
          end={
            <DoodleButton disabled={!canChat} size="xs" type="submit">
              {c.send}
            </DoodleButton>
          }
          maxLength={60}
          onChange={(e) => setText(e.target.value)}
          placeholder={c.placeholder.value}
          size="sm"
          value={text}
        />
      </form>
    </>
  );
  if (bare)
    return <div className={cn("flex min-h-0 flex-col", className)}>{body}</div>;
  return (
    <DoodleCard
      className={cn("pointer-events-auto flex min-h-0 flex-col p-3", className)}
      data-testid="chat-panel"
    >
      {body}
    </DoodleCard>
  );
}
