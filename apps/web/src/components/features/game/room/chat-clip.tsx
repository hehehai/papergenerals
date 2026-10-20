/**
 * The folded chat (docs/方案-观战.md §3.1–3.2). Desktop: a narrow paper
 * clip on the right edge with the unread count and the last speakers, and
 * a note sliding out of it for a new message (avatar + first words) that
 * folds back into a red dot. Phone: a one-line note from the top, and the
 * avatar / count on the chat tab.
 */
import type { ChatLine, QuickChatId } from "@papergenerals/game";
import { useIntlayer } from "react-intlayer";
import { PgAvatar, RoughBox } from "@/components/doodle";
import { useEmoteText } from "@/game/emotes/emote-text";
import type { NotifyPref } from "@/game/focus-prefs";
import { cn } from "@/lib/utils";
import type { RoomChat } from "./use-room-chat";

/** A line's first words (quick phrases and sticker names in my language). */
function useSnippet() {
  const { quick } = useIntlayer("game-hud").chat;
  const emotes = useEmoteText();
  return (line: ChatLine, max: number) => {
    if (line.emote) return `🖼 ${emotes.name(line.emote)}`;
    const text = line.quick
      ? ((quick as Record<QuickChatId, { value: string }>)[line.quick]?.value ??
        line.text)
      : line.text;
    const chars = [...text];
    return chars.length > max ? `${chars.slice(0, max).join("")}…` : text;
  };
}

export function ChatClip({
  chat,
  notify,
  className,
}: {
  chat: RoomChat;
  notify: NotifyPref;
  className?: string;
}) {
  const c = useIntlayer("room-focus").clip;
  const snippet = useSnippet();
  const count = chat.unreadTotal;
  const note = chat.note;
  return (
    <div className={cn("pointer-events-auto relative", className)}>
      {note && (
        <button
          className="absolute top-1/2 right-[calc(100%+10px)] isolate flex w-max max-w-[240px] -translate-y-1/2 items-center gap-2 py-2 pr-3 pl-2 text-left animate-in fade-in slide-in-from-right-4 duration-300"
          data-testid="chat-note"
          onClick={() => chat.jumpTo(note)}
          type="button"
        >
          <RoughBox
            bg="#fff8d6"
            radius={12}
            stroke="#a88a3a"
            strokeWidth={1.5}
          />
          <PgAvatar
            config={chat.speakerOf(note).avatar}
            seed={chat.speakerOf(note).seed}
            size={30}
          />
          <span className="min-w-0">
            <span className="block truncate font-cute text-[13px] text-faint">
              {note.name}
            </span>
            <span className="block font-hand text-[18px] leading-tight text-ink">
              {snippet(note, 12)}
            </span>
          </span>
        </button>
      )}
      <button
        aria-label={
          count && notify !== "off"
            ? `${c.open.value} · ${c.unread({ count }).value}`
            : c.open.value
        }
        className="relative isolate flex w-14 flex-col items-center gap-2 py-3"
        data-testid="chat-clip"
        onClick={() => chat.setOpen(true)}
        type="button"
      >
        <RoughBox
          bg="#fffdf6"
          fill="#f6e7b8"
          hachureGap={9}
          radius={12}
          strokeWidth={1.8}
        />
        {/* the clip */}
        <span
          aria-hidden
          className="absolute -top-2 left-1/2 h-4 w-6 -translate-x-1/2 rounded-sm border-2 border-[#8a7f72] bg-[#d9d2c4]"
        />
        <span className="font-cute text-[16px] text-ink [writing-mode:vertical-rl]">
          {c.label}
        </span>
        {notify === "full" && count > 0 && (
          <span
            className="grid min-w-5 place-items-center rounded-full bg-crayon-red px-1 text-[12px] text-white"
            data-testid="chat-clip-count"
          >
            {count > 9 ? "9+" : count}
          </span>
        )}
        {notify === "dot" && count > 0 && (
          <span
            className="size-2.5 rounded-full bg-crayon-red"
            data-testid="chat-clip-dot"
          />
        )}
        {notify === "full" &&
          chat.speakers.map((s) => (
            <span className="relative" key={s.key} title={s.name}>
              <PgAvatar config={s.avatar} seed={s.key} size={30} />
              {s.unread && (
                <span className="absolute -top-0.5 -right-0.5 size-2.5 rounded-full border border-white bg-crayon-red" />
              )}
            </span>
          ))}
      </button>
    </div>
  );
}

/** Phone: a one-line note sliding down from the top. */
export function ChatTopNote({ chat }: { chat: RoomChat }) {
  const snippet = useSnippet();
  const note = chat.note;
  if (!note) return null;
  const who = chat.speakerOf(note);
  return (
    <button
      className="pointer-events-auto absolute inset-x-3 top-[max(env(safe-area-inset-top),8px)] isolate z-[60] flex rounded-xl bg-[#fff8d6] items-center gap-2 px-3 py-1.5 text-left animate-in fade-in slide-in-from-top-6 duration-300"
      data-testid="chat-top-note"
      onClick={() => chat.jumpTo(note)}
      type="button"
    >
      <RoughBox bg="#fff8d6" radius={12} stroke="#a88a3a" strokeWidth={1.5} />
      <PgAvatar config={who.avatar} seed={who.seed} size={24} />
      <span className="shrink-0 font-cute text-[13px] text-faint">
        {note.name}
      </span>
      <span className="min-w-0 truncate font-hand text-[18px] text-ink">
        {snippet(note, 10)}
      </span>
    </button>
  );
}

/** Phone: what the chat tab shows (the last speaker's avatar, the count). */
export function ChatTabBadge({
  chat,
  notify,
}: {
  chat: RoomChat;
  notify: NotifyPref;
}) {
  const count = chat.unreadTotal;
  if (!count || notify === "off") return null;
  if (notify === "dot")
    return (
      <span className="ml-1 inline-block size-2 rounded-full bg-crayon-red" />
    );
  const last = chat.speakers[0];
  return (
    <span
      className="ml-1 inline-flex items-center gap-0.5"
      data-testid="chat-tab-badge"
    >
      {last && <PgAvatar config={last.avatar} seed={last.key} size={18} />}
      <span className="inline-grid size-4 place-items-center rounded-full bg-crayon-red text-[11px] text-white">
        {count > 9 ? "9+" : count}
      </span>
    </span>
  );
}
