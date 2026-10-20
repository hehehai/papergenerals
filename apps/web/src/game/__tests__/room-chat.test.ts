import type { ChatLine } from "@papergenerals/game";
import { describe, expect, it } from "vite-plus/test";
import { channelShown, mergeChat, shownLines } from "../room-chat";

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
