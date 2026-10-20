/**
 * The room chat on the client (docs/方案-观战.md §5.4): the two channels,
 * what this page shows, merging the log the room sends (`chat_log`) with
 * the lines already here, and unread counts.
 */
import type { ChatChannel, ChatLine } from "@papergenerals/game";

/** Lines kept on the page (both channels). */
export const CHAT_KEEP = 100;

/** One line's identity (lines have no id: time + speaker + text). */
export const chatLineKey = (l: ChatLine) => `${l.at}|${l.name}|${l.text}`;

export const lineChannel = (l: ChatLine): ChatChannel =>
  l.channel === "audience" ? "audience" : "game";

/** `lines` plus the ones of `more` not here yet, in time order. */
export function mergeChat(
  lines: readonly ChatLine[],
  more: readonly ChatLine[]
): ChatLine[] {
  const seen = new Set(lines.map(chatLineKey));
  const fresh = more.filter((l) => !seen.has(chatLineKey(l)));
  if (!fresh.length) return lines as ChatLine[];
  return [...lines, ...fresh].sort((a, b) => a.at - b.at).slice(-CHAT_KEEP);
}

/**
 * Whether the page shows a channel: players do not see the 「观众席」
 * while their game is on (the room does not send it either; lines of an
 * earlier game stay hidden too).
 */
export const channelShown = (
  channel: ChatChannel,
  { seated, live }: { seated: boolean; live: boolean }
) => channel === "game" || !(seated && live);

/** The lines this page shows. */
export const shownLines = (
  lines: readonly ChatLine[],
  who: { seated: boolean; live: boolean }
) => lines.filter((l) => channelShown(lineChannel(l), who));

/** Typed by someone (not a quick phrase, not a sticker). */
export const isTypedLine = (l: ChatLine) => !l.quick && !l.emote;

/**
 * 只看快捷语 (内容安全 M1): with it on, others' typed lines are hidden —
 * mine, quick phrases and stickers never are.
 */
export const hiddenByQuickOnly = (
  l: ChatLine,
  quickOnly: boolean,
  mine: boolean
) => quickOnly && !mine && isTypedLine(l);

/**
 * The lines in display order, runs of hidden ones folded into one item
 * (「2 条消息已隐藏」). `revealed`: keys of runs opened by hand (a run's key
 * is its first line's).
 */
export type ChatItem =
  | { kind: "line"; line: ChatLine }
  | { kind: "hidden"; key: string; lines: ChatLine[] };

export function chatItems(
  lines: readonly ChatLine[],
  hidden: (l: ChatLine) => boolean,
  revealed: ReadonlySet<string>
): ChatItem[] {
  const out: ChatItem[] = [];
  for (const line of lines) {
    if (!hidden(line)) {
      out.push({ kind: "line", line });
      continue;
    }
    const last = out.at(-1);
    if (last?.kind === "hidden") last.lines.push(line);
    else out.push({ kind: "hidden", key: chatLineKey(line), lines: [line] });
  }
  return out.flatMap((item) =>
    item.kind === "hidden" && revealed.has(item.key)
      ? item.lines.map((line) => ({ kind: "line" as const, line }))
      : [item]
  );
}

/** A masked line's text in parts: the words between the `***` masks. */
export function maskedParts(text: string): { text: string; mask: boolean }[] {
  const out: { text: string; mask: boolean }[] = [];
  for (const [i, part] of text.split("***").entries()) {
    if (i > 0) out.push({ text: "***", mask: true });
    if (part) out.push({ text: part, mask: false });
  }
  return out;
}
