/**
 * 专注设置 (docs/方案-观战.md §3.3): what a room shows around the board —
 * the chat panel, notes about new messages, the audience bench, the
 * spectators' emotes, the chat sound, 只看快捷语 (内容安全 M1). Kept on this device (STORAGE_KEYS
 * .roomFocus), one set for every room; defaults depend on whether I play
 * or watch, so unset values stay unset (`"auto"` / `null`).
 */
import { readJson, STORAGE_KEYS, writeJson } from "@/lib/storage";

export type ChatPanelPref = "auto" | "closed" | "open";
export type NotifyPref = "full" | "dot" | "off";

export interface FocusPrefs {
  /** 一键专注: everything below off (players). */
  focus: boolean;
  /** Desktop chat panel; `auto`: folded while I play, open otherwise. */
  chat: ChatPanelPref;
  /** New-message note while the chat is folded: avatar + text / a dot / nothing. */
  notify: NotifyPref;
  /** 观众席 shown. */
  bench: boolean;
  /** 观众的贴图 shown (sending is not affected). */
  emotes: boolean;
  /** 聊天提示音; null: on for players, off for spectators. */
  sound: boolean | null;
  /**
   * 只看快捷语: others' typed lines are hidden (quick phrases and stickers
   * stay); each hidden run can be opened by hand.
   */
  quickOnly: boolean;
}

export const DEFAULT_FOCUS: FocusPrefs = {
  focus: false,
  chat: "auto",
  notify: "full",
  bench: true,
  emotes: true,
  sound: null,
  quickOnly: false,
};

const CHAT: readonly ChatPanelPref[] = ["auto", "closed", "open"];
const NOTIFY: readonly NotifyPref[] = ["full", "dot", "off"];

/** Stored prefs, each value checked (anything unknown: the default). */
export function parseFocusPrefs(raw: unknown): FocusPrefs {
  const o = (raw && typeof raw === "object" ? raw : {}) as Record<
    string,
    unknown
  >;
  const bool = (v: unknown, d: boolean) => (typeof v === "boolean" ? v : d);
  return {
    focus: bool(o.focus, DEFAULT_FOCUS.focus),
    chat: CHAT.includes(o.chat as ChatPanelPref)
      ? (o.chat as ChatPanelPref)
      : DEFAULT_FOCUS.chat,
    notify: NOTIFY.includes(o.notify as NotifyPref)
      ? (o.notify as NotifyPref)
      : DEFAULT_FOCUS.notify,
    bench: bool(o.bench, DEFAULT_FOCUS.bench),
    emotes: bool(o.emotes, DEFAULT_FOCUS.emotes),
    sound: typeof o.sound === "boolean" ? o.sound : null,
    quickOnly: bool(o.quickOnly, DEFAULT_FOCUS.quickOnly),
  };
}

export const readFocusPrefs = () =>
  parseFocusPrefs(readJson(STORAGE_KEYS.roomFocus));

export const writeFocusPrefs = (prefs: FocusPrefs) =>
  writeJson(STORAGE_KEYS.roomFocus, prefs);

/** What a room shows now, from the prefs and my role. */
export interface Focus {
  /** The desktop chat panel is open (before any fold / unfold by hand). */
  chatOpen: boolean;
  notify: NotifyPref;
  bench: boolean;
  emotes: boolean;
  sound: boolean;
  /** Others' typed lines hidden (只看快捷语). */
  quickOnly: boolean;
}

/**
 * Apply the prefs: `player` — I sit in this room; `live` — its game is on.
 * 一键专注 (players only) turns everything off but the board, clocks and
 * moves.
 */
export function resolveFocus(
  prefs: FocusPrefs,
  { player, live }: { player: boolean; live: boolean }
): Focus {
  if (prefs.focus && player)
    return {
      chatOpen: false,
      notify: "off",
      bench: false,
      emotes: false,
      sound: false,
      quickOnly: prefs.quickOnly,
    };
  return {
    chatOpen: prefs.chat === "auto" ? !(player && live) : prefs.chat === "open",
    notify: prefs.notify,
    bench: prefs.bench,
    emotes: prefs.emotes,
    sound: prefs.sound ?? player,
    quickOnly: prefs.quickOnly,
  };
}
