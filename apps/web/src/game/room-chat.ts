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
