import { beforeEach, describe, expect, it } from "vite-plus/test";
import { STORAGE_KEYS } from "@/lib/storage";
import {
  DEFAULT_FOCUS,
  parseFocusPrefs,
  readFocusPrefs,
  resolveFocus,
  writeFocusPrefs,
} from "../focus-prefs";
import {
  type MemoryStorage,
  useDeniedStorage,
  useMemoryStorage,
} from "../../test/memory-storage";

let storage: MemoryStorage;
beforeEach(() => {
  storage = useMemoryStorage();
});

describe("专注设置", () => {
  it("defaults when nothing (or junk) is stored", () => {
    expect(readFocusPrefs()).toEqual(DEFAULT_FOCUS);
    storage.setItem(STORAGE_KEYS.roomFocus, "{not json");
    expect(readFocusPrefs()).toEqual(DEFAULT_FOCUS);
    expect(
      parseFocusPrefs({ chat: "sideways", notify: 3, bench: "yes", sound: 1 })
    ).toEqual(DEFAULT_FOCUS);
  });

  it("stores and reads back", () => {
    const prefs = {
      ...DEFAULT_FOCUS,
      chat: "open" as const,
      notify: "dot" as const,
      bench: false,
      sound: false,
    };
    expect(writeFocusPrefs(prefs)).toBe(true);
    expect(readFocusPrefs()).toEqual(prefs);
  });

  it("no storage: defaults, writes report false", () => {
    useDeniedStorage();
    expect(readFocusPrefs()).toEqual(DEFAULT_FOCUS);
    expect(writeFocusPrefs(DEFAULT_FOCUS)).toBe(false);
  });

  it("players: chat folded while playing, open after; sound on", () => {
    const live = resolveFocus(DEFAULT_FOCUS, { player: true, live: true });
    expect(live.chatOpen).toBe(false);
    expect(live.sound).toBe(true);
    expect(
      resolveFocus(DEFAULT_FOCUS, { player: true, live: false }).chatOpen
    ).toBe(true);
  });

  it("spectators: chat open, sound off by default", () => {
    const f = resolveFocus(DEFAULT_FOCUS, { player: false, live: true });
    expect(f.chatOpen).toBe(true);
    expect(f.sound).toBe(false);
    expect(
      resolveFocus(
        { ...DEFAULT_FOCUS, chat: "closed", sound: true },
        { player: false, live: true }
      )
    ).toMatchObject({ chatOpen: false, sound: true });
  });

  it("一键专注 turns everything off for players only", () => {
    const prefs = { ...DEFAULT_FOCUS, focus: true, chat: "open" as const };
    expect(resolveFocus(prefs, { player: true, live: true })).toEqual({
      chatOpen: false,
      notify: "off",
      bench: false,
      emotes: false,
      sound: false,
      quickOnly: false,
    });
    expect(resolveFocus(prefs, { player: false, live: true }).chatOpen).toBe(
      true
    );
  });
});

describe("只看快捷语 (内容安全 M1)", () => {
  it("off by default; stored, read back, applied for players and spectators", () => {
    expect(DEFAULT_FOCUS.quickOnly).toBe(false);
    expect(parseFocusPrefs({ quickOnly: "yes" }).quickOnly).toBe(false);
    const prefs = { ...DEFAULT_FOCUS, quickOnly: true };
    expect(writeFocusPrefs(prefs)).toBe(true);
    expect(readFocusPrefs().quickOnly).toBe(true);
    // the synced value is the same stored string (pg-room-focus)
    expect(JSON.parse(storage.getItem(STORAGE_KEYS.roomFocus)!)).toMatchObject(
      { quickOnly: true }
    );
    for (const player of [true, false])
      expect(resolveFocus(prefs, { player, live: true }).quickOnly).toBe(true);
    // 一键专注 keeps it as set
    expect(
      resolveFocus({ ...prefs, focus: true }, { player: true, live: true })
        .quickOnly
    ).toBe(true);
  });
});

describe("常用贴图", () => {
  it("keeps the last 8, newest first, no repeats, only known ids", async () => {
    const { readRecentEmotes, rememberEmote } =
      await import("../emotes/recent");
    expect(readRecentEmotes()).toEqual([]);
    for (const id of [
      "clap",
      "nice",
      "666",
      "wow",
      "huh",
      "tea",
      "cry",
      "love",
      "boom",
    ] as const)
      rememberEmote(id);
    rememberEmote("clap");
    const list = readRecentEmotes();
    expect(list).toHaveLength(8);
    expect(list[0]).toBe("clap");
    expect(list).not.toContain("nice");
    storage.setItem(STORAGE_KEYS.emoteRecent, '["clap","<b>",3,"clap"]');
    expect(readRecentEmotes()).toEqual(["clap"]);
  });
});
