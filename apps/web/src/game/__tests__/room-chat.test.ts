import type { ChatLine } from "@papergenerals/game";
import { describe, expect, it } from "vite-plus/test";
import {
  channelShown,
  chatItems,
  hiddenByQuickOnly,
  isTypedLine,
  maskedParts,
  mergeChat,
  shownLines,
} from "../room-chat";

const line = (at: number, text: string, audience = false): ChatLine => ({
  from: audience ? null : "r",
  name: audience ? "FAN" : "HOST",
  text,
  at,
  ...(audience ? { channel: "audience" as const } : {}),
});

describe("room chat", () => {
  it("merges a log with what is here, once each, in time order", () => {
    const here = [line(2, "b"), line(5, "e")];
    const merged = mergeChat(here, [line(1, "a"), line(2, "b"), line(3, "c")]);
    expect(merged.map((l) => l.text)).toEqual(["a", "b", "c", "e"]);
    expect(mergeChat(here, [line(2, "b")])).toBe(here);
  });

  it("players do not see the 观众席 while their game is on", () => {
    const lines = [line(1, "hi"), line(2, "psst", true)];
    expect(shownLines(lines, { seated: true, live: true })).toHaveLength(1);
    expect(shownLines(lines, { seated: true, live: false })).toHaveLength(2);
    expect(shownLines(lines, { seated: false, live: true })).toHaveLength(2);
    expect(channelShown("game", { seated: true, live: true })).toBe(true);
  });
});

describe("只看快捷语 and masked lines (内容安全 M1)", () => {
  const typed = line(1, "hello there");
  const quick: ChatLine = { ...line(2, "你好！"), quick: "hello" };
  const sticker: ChatLine = { ...line(3, "[好棋]"), emote: "nice" };

  it("hides others' typed lines only", () => {
    expect(isTypedLine(typed)).toBe(true);
    expect(isTypedLine(quick)).toBe(false);
    expect(isTypedLine(sticker)).toBe(false);
    expect(hiddenByQuickOnly(typed, true, false)).toBe(true);
    expect(hiddenByQuickOnly(typed, true, true)).toBe(false); // mine
    expect(hiddenByQuickOnly(typed, false, false)).toBe(false);
    expect(hiddenByQuickOnly(quick, true, false)).toBe(false);
    expect(hiddenByQuickOnly(sticker, true, false)).toBe(false);
  });

  it("folds runs of hidden lines; a revealed run shows its lines", () => {
    const lines = [
      line(1, "a"),
      line(2, "b"),
      quick,
      line(4, "c"),
      line(5, "d"),
      line(6, "e"),
    ];
    const hidden = (l: ChatLine) => hiddenByQuickOnly(l, true, false);
    const items = chatItems(lines, hidden, new Set());
    expect(
      items.map((i) => (i.kind === "line" ? i.line.text : i.lines.length))
    ).toEqual([2, "你好！", 3]);
    const first = items[0]!;
    if (first.kind !== "hidden") throw new Error("expected a fold");
    const opened = chatItems(lines, hidden, new Set([first.key]));
    expect(
      opened.map((i) => (i.kind === "line" ? i.line.text : i.lines.length))
    ).toEqual(["a", "b", "你好！", 3]);
    expect(chatItems(lines, () => false, new Set())).toHaveLength(6);
  });

  it("masked text splits into words and masks", () => {
    expect(maskedParts("you *** noob ***")).toEqual([
      { text: "you ", mask: false },
      { text: "***", mask: true },
      { text: " noob ", mask: false },
      { text: "***", mask: true },
    ]);
    expect(maskedParts("***")).toEqual([{ text: "***", mask: true }]);
  });
});
