/**
 * The room chat around the board (docs/方案-观战.md §3): which channel
 * tab is open, whether the chat is open (desktop panel / phone sheet),
 * what is unread, the note about a new message while the chat is folded
 * (avatar + its first words, then a dot), the chat sound, and jumping to a
 * line from its note. With 只看快捷语 on, others' typed lines are hidden:
 * no note, no sound, not unread (the panel folds them into 「N 条消息已隐藏」).
 */
import type {
  AvatarConfig,
  ChatChannel,
  ChatLine,
  RoomState,
} from "@papergenerals/game";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { audio, useCueOnChange } from "@/game/audio";
import type { Focus } from "@/game/focus-prefs";
import {
  chatLineKey,
  hiddenByQuickOnly,
  lineChannel,
  shownLines,
} from "@/game/room-chat";

/** How long a note stays out before it folds into a dot. */
const NOTE_MS = { wide: 3000, narrow: 2500 };
/** Lines older than this when they arrive are history (no note, no sound). */
const FRESH_MS = 10_000;

export interface ChatSpeaker {
  key: string;
  name: string;
  avatar: AvatarConfig | null;
  /** Has unread lines. */
  unread: boolean;
}

export interface RoomChat {
  lines: ChatLine[];
  tabs: ChatChannel[];
  tab: ChatChannel;
  setTab: (tab: ChatChannel) => void;
  /** The channel I speak in (null: none on this tab). */
  canSpeak: boolean;
  /** Unread lines (not mine) per channel. */
  unread: Record<ChatChannel, number>;
  unreadTotal: number;
  /** The last speakers (newest first, at most 3). */
  speakers: ChatSpeaker[];
  /** The note shown now (a new line while the chat is folded). */
  note: ChatLine | null;
  open: boolean;
  setOpen: (open: boolean) => void;
  /** Open the chat at this line (from its note). */
  jumpTo: (line: ChatLine) => void;
  /** Line to scroll to and highlight (its `at`). */
  focusAt: number | null;
  isMine: (line: ChatLine) => boolean;
  /** Hidden by 只看快捷语 (the panel shows a fold instead). */
  hidden: (line: ChatLine) => boolean;
  speakerOf: (line: ChatLine) => { avatar: AvatarConfig | null; seed: string };
}

export function useRoomChat({
  lines: all,
  state,
  focus,
  wide,
  serverNow,
}: {
  lines: readonly ChatLine[];
  state: RoomState | null;
  focus: Focus;
  wide: boolean;
  /** Server time now (lines carry server times). */
  serverNow: () => number;
}): RoomChat {
  const seated = !!state?.you.side;
  const live = state?.status === "playing";
  const lines = useMemo(
    () => shownLines(all, { seated, live }),
    [all, seated, live]
  );
  const myKey = state?.you.key;
  const mySide = state?.you.side ?? null;
  const isMine = useCallback(
    (l: ChatLine) =>
      l.key ? l.key === myKey : l.from !== null && l.from === mySide,
    [myKey, mySide]
  );
  const hidden = useCallback(
    (l: ChatLine) => hiddenByQuickOnly(l, focus.quickOnly, isMine(l)),
    [focus.quickOnly, isMine]
  );
  /** What notes, unread counts, speakers and the sound go by. */
  const visible = useMemo(
    () => (focus.quickOnly ? lines.filter((l) => !hidden(l)) : lines),
    [lines, hidden, focus.quickOnly]
  );

  // ---------------------------------------------------------- open / folded
  // Folding by hand lasts until the game starts / ends (then the prefs decide).
  const phase = `${state?.status}|${state?.round}|${seated}|${wide}`;
  const [manual, setManual] = useState<{ open: boolean; phase: string }>();
  const open =
    manual?.phase === phase ? manual.open : wide ? focus.chatOpen : false;
  const setOpen = useCallback(
    (v: boolean) => setManual({ open: v, phase }),
    [phase]
  );

  // ---------------------------------------------------------- tabs
  const tabs: ChatChannel[] = seated && live ? ["game"] : ["game", "audience"];
  const [picked, setTab] = useState<ChatChannel | null>(null);
  const tab: ChatChannel =
    picked && tabs.includes(picked) ? picked : seated ? "game" : "audience";
  const canSpeak = seated ? tab === "game" : tab === "audience";

  // ---------------------------------------------------------- unread
  // Lines up to `seenAt` (server time) count as read; on load, the history.
  const [seenAt, setSeenAt] = useState<number | null>(null);
  useEffect(() => {
    if (state && seenAt === null) setSeenAt(state.serverTime);
  }, [state, seenAt]);
  const newest = visible.at(-1)?.at ?? 0;
  useEffect(() => {
    if (open && newest > (seenAt ?? 0)) setSeenAt(newest);
  }, [open, newest, seenAt]);
  const unreadLines = useMemo(
    () => visible.filter((l) => l.at > (seenAt ?? Infinity) && !isMine(l)),
    [visible, seenAt, isMine]
  );
  const unread = {
    game: unreadLines.filter((l) => lineChannel(l) === "game").length,
    audience: unreadLines.filter((l) => lineChannel(l) === "audience").length,
  };

  // ---------------------------------------------------------- speakers
  const speakerOf = useCallback(
    (l: ChatLine) => {
      const key = l.key ?? "";
      const player = state
        ? Object.values(state.players).find((p) => p && key && p.id === key)
        : null;
      const member = state?.audience?.find((m) => key && m.key === key);
      return {
        avatar: player?.avatar ?? member?.avatar ?? null,
        seed: key || l.name,
      };
    },
    [state]
  );
  const speakers = useMemo(() => {
    const out: ChatSpeaker[] = [];
    for (let i = visible.length - 1; i >= 0 && out.length < 3; i--) {
      const l = visible[i]!;
      if (isMine(l)) continue;
      const key = l.key ?? l.name;
      if (out.some((s) => s.key === key)) continue;
      out.push({
        key,
        name: l.name,
        avatar: speakerOf(l).avatar,
        unread: unreadLines.some((u) => (u.key ?? u.name) === key),
      });
    }
    return out;
  }, [visible, isMine, speakerOf, unreadLines]);

  // ---------------------------------------------------------- notes + sound
  const [note, setNote] = useState<ChatLine | null>(null);
  const known = useRef<Set<string> | null>(null);
  const [fresh, setFresh] = useState<ChatLine | null>(null);
  useEffect(() => {
    if (!state) return;
    const keys = new Set(visible.map(chatLineKey));
    const before = known.current;
    known.current = keys;
    if (!before) return; // the history on load
    const now = serverNow();
    const arrived = visible.filter(
      (l) => !before.has(chatLineKey(l)) && !isMine(l) && now - l.at < FRESH_MS
    );
    const last = arrived.at(-1);
    if (!last) return;
    setFresh(last);
    if (!open && focus.notify === "full") setNote(last);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);
  useEffect(() => {
    if (!note) return;
    const t = setTimeout(
      () => setNote(null),
      wide ? NOTE_MS.wide : NOTE_MS.narrow
    );
    return () => clearTimeout(t);
  }, [note, wide]);
  useEffect(() => {
    if (open) setNote(null);
  }, [open]);
  // a typed line: the chat sound; a sticker: its own sound (spectators'
  // stickers only with 观众的贴图 on)
  useCueOnChange(
    state && !fresh?.emote ? (fresh ? chatLineKey(fresh) : null) : undefined,
    focus.sound ? "chat" : null
  );
  useEffect(() => {
    if (!fresh?.emote) return;
    if (fresh.channel === "audience" && !focus.emotes) return;
    audio.emote(fresh.emote);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fresh]);

  // ---------------------------------------------------------- jump
  const [focusAt, setFocusAt] = useState<number | null>(null);
  const jumpTo = useCallback(
    (l: ChatLine) => {
      setTab(lineChannel(l));
      setOpen(true);
      setNote(null);
      setFocusAt(l.at);
    },
    [setOpen]
  );
  useEffect(() => {
    if (focusAt === null) return;
    const t = setTimeout(() => setFocusAt(null), 2500);
    return () => clearTimeout(t);
  }, [focusAt]);

  return {
    lines,
    tabs,
    tab,
    setTab,
    canSpeak,
    unread,
    unreadTotal: unread.game + unread.audience,
    speakers,
    note,
    open,
    setOpen,
    jumpTo,
    focusAt,
    isMine,
    hidden,
    speakerOf,
  };
}
