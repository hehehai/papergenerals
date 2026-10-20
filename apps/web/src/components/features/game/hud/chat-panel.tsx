import {
  type AvatarConfig,
  type ChatChannel,
  type ChatLine,
  QUICK_CHAT_IDS,
  type QuickChatId,
  type Side,
} from "@papergenerals/game";
import {
  lazy,
  type ReactNode,
  Suspense,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useIntlayer } from "react-intlayer";
import {
  DoodleButton,
  DoodleCard,
  DoodleInput,
  PgAvatar,
  RoughBox,
  Underline,
} from "@/components/doodle";
import { chatItems } from "@/game/room-chat";
import { cn } from "@/lib/utils";
import { MaskedText } from "./masked-text";

// Sticker lines: the sprite code and sheets load with the first one.
const EmoteSprite = lazy(() =>
  import("../emotes/emote-sprite").then((m) => ({ default: m.EmoteSprite }))
);

/** Quick phrases in the page's language, by id. */
function useQuickChat(): Record<QuickChatId, string> {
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

/**
 * The room's two channels (docs/方案-观战.md §5.4): 「对局」 and 「观众席」
 * tabs, who may speak on the open one, unread dots.
 */
export interface ChatChannels {
  tabs: ChatChannel[];
  tab: ChatChannel;
  onTab: (tab: ChatChannel) => void;
  unread: Record<ChatChannel, number>;
  /** I may speak on the open tab. */
  canSpeak: boolean;
  /** Why not (instead of the input). */
  hint?: ReactNode;
}

export function ChatPanel({
  lines,
  mySide,
  onSend,
  onQuick,
  canChat,
  className,
  bare,
  channels,
  onFold,
  focusAt,
  isMine,
  speakerOf,
  emoteButton,
  stillEmote,
  hidden,
}: {
  lines: readonly ChatLine[];
  mySide: Side | null;
  onSend: (text: string) => void;
  /** Send a quick phrase by id (shown in each player's language). */
  onQuick: (id: QuickChatId) => void;
  canChat: boolean;
  className?: string;
  /** No card / header (inside the mobile sheet). */
  bare?: boolean;
  /** Two channels as tabs (rooms); absent: one list. */
  channels?: ChatChannels;
  /** 「收起」 in the header (desktop rooms). */
  onFold?: () => void;
  /** Scroll to and highlight this line (its `at`). */
  focusAt?: number | null;
  /** Mine (right-aligned); default: same side as me. */
  isMine?: (line: ChatLine) => boolean;
  /** The 贴图 button next to the input (rooms). */
  emoteButton?: ReactNode;
  /** Show this sticker line still (观众的贴图 off, or old lines). */
  stillEmote?: (line: ChatLine) => boolean;
  /** Hidden lines (只看快捷语): folded into 「N 条消息已隐藏」, openable. */
  hidden?: (line: ChatLine) => boolean;
  /** Small avatar next to others' names. */
  speakerOf?: (line: ChatLine) => {
    avatar: AvatarConfig | null;
    seed: string;
  };
}) {
  const [text, setText] = useState("");
  const ref = useRef<HTMLDivElement>(null);
  const { chat: c } = useIntlayer("game-hud");
  const quick = useQuickChat();
  const tab = channels?.tab;
  const [revealed, setRevealed] = useState<ReadonlySet<string>>(new Set());
  const shown = useMemo(
    () =>
      tab
        ? lines.filter(
            (l) => (l.channel === "audience" ? "audience" : "game") === tab
          )
        : lines,
    [lines, tab]
  );
  const items = useMemo(
    () => chatItems(shown, hidden ?? (() => false), revealed),
    [shown, hidden, revealed]
  );
  useEffect(() => {
    const box = ref.current;
    if (!box) return;
    const target =
      focusAt != null
        ? box.querySelector<HTMLElement>(`[data-at="${focusAt}"]`)
        : null;
    if (target) target.scrollIntoView({ block: "center" });
    else box.scrollTo({ top: box.scrollHeight });
  }, [shown.length, focusAt, tab]);
  const speak = canChat && (channels?.canSpeak ?? true);
  const tabBar = channels && channels.tabs.length > 1 && (
    <div className="flex items-center gap-3" role="tablist">
      {channels.tabs.map((t) => (
        <button
          aria-selected={t === channels.tab}
          className="relative font-cute text-[17px] text-ink"
          data-chat-tab={t}
          key={t}
          onClick={() => channels.onTab(t)}
          role="tab"
          type="button"
        >
          <Underline hidden={t !== channels.tab} single>
            {t === "game" ? c.tabGame : c.tabAudience}
          </Underline>
          {t !== channels.tab && channels.unread[t] > 0 && (
            <span className="absolute -top-0.5 -right-2 size-2 rounded-full bg-crayon-red" />
          )}
        </button>
      ))}
    </div>
  );
  const body = (
    <>
      {!bare && (
        <div className="flex items-baseline gap-3 px-1">
          {tabBar || (
            <Underline className="font-cute text-[19px] text-ink" single>
              {c.title}
            </Underline>
          )}
          {onFold && (
            <button
              aria-label={c.fold.value}
              className="ml-auto font-cute text-[15px] text-pencil hover:text-ink"
              data-testid="chat-fold"
              onClick={onFold}
              type="button"
            >
              {c.fold} ›
            </button>
          )}
        </div>
      )}
      {bare && tabBar && <div className="px-1">{tabBar}</div>}
      <div
        className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto px-1 py-2 [scrollbar-width:thin]"
        data-testid="chat-lines"
        ref={ref}
      >
        {shown.length === 0 && (
          <p className="font-hand text-[18px] text-faint">
            {tab === "audience" ? c.emptyAudience : c.empty}
          </p>
        )}
        {items.map((item) => {
          if (item.kind === "hidden")
            return (
              <button
                className="self-start px-1 font-cute text-[14px] text-faint hover:text-ink"
                data-testid="chat-hidden"
                key={`hidden-${item.key}`}
                onClick={() =>
                  setRevealed((r) => new Set([...r, item.key]))
                }
                type="button"
              >
                ✎ {c.hiddenLines(item.lines.length)} ·{" "}
                <span className="underline decoration-dotted underline-offset-2">
                  {c.showHidden}
                </span>
              </button>
            );
          const l = item.line;
          const mine = isMine
            ? isMine(l)
            : l.from !== null && l.from === mySide;
          const who = !mine && speakerOf ? speakerOf(l) : null;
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
              data-at={l.at}
              data-mine={mine ? "" : undefined}
              key={`${l.at}-${l.name}-${l.text}`}
            >
              {!mine && (l.from === null || mySide === null || !!tab) && (
                <span className="flex items-center gap-1 px-1 font-cute text-[13px] text-faint">
                  {who && (
                    <PgAvatar config={who.avatar} seed={who.seed} size={18} />
                  )}
                  {l.name}
                  {l.from === null && !tab && c.spectatorTag}
                </span>
              )}
              {l.emote ? (
                <div
                  className={cn(
                    "grid size-16 place-items-center transition-transform",
                    focusAt === l.at && "-rotate-3 scale-110"
                  )}
                  data-emote-line={l.emote}
                >
                  <Suspense
                    fallback={<span className="text-faint">{l.text}</span>}
                  >
                    <EmoteSprite
                      id={l.emote}
                      label={l.text}
                      play={stillEmote?.(l) ? "still" : "once"}
                      size={64}
                    />
                  </Suspense>
                </div>
              ) : (
                <div
                  className={cn(
                    "relative isolate px-3 py-1.5 font-hand text-[19px] leading-snug break-all text-ink transition-transform",
                    focusAt === l.at && "-rotate-1 scale-105"
                  )}
                >
                  <RoughBox
                    bg={focusAt === l.at ? "#fff3b0" : tint.bg}
                    radius={14}
                    stroke={tint.stroke}
                    strokeWidth={1.5}
                  />
                  {l.quick ? (
                    (quick[l.quick] ?? l.text)
                  ) : l.masked ? (
                    <MaskedText text={l.text} />
                  ) : (
                    l.text
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
      {channels?.hint && (
        <p
          className="px-1 pb-2 font-hand text-[17px] leading-snug text-pencil"
          data-testid="chat-hint"
        >
          {channels.hint}
        </p>
      )}
      <div
        className={cn("flex flex-wrap gap-1.5 px-1 pb-2", !speak && "hidden")}
      >
        {QUICK_CHAT_IDS.map((id) => (
          <button
            className="relative isolate px-2 py-0.5 font-cute text-[15px] text-ink hover:-rotate-1 disabled:opacity-50"
            data-quick={id}
            disabled={!speak}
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
        className={cn(
          "flex items-center gap-1.5 px-1",
          !speak && channels && "hidden"
        )}
        onSubmit={(e) => {
          e.preventDefault();
          if (text.trim() && speak) onSend(text.trim());
          setText("");
        }}
      >
        {emoteButton}
        <DoodleInput
          aria-label={c.label.value}
          frameClassName="min-w-0 flex-1"
          end={
            <DoodleButton disabled={!speak} size="xs" type="submit">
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
