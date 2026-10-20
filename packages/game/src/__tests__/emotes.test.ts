import { describe, expect, it } from "vite-plus/test";
import { EMOTE_GROUPS, EMOTE_IDS, emoteIndex, isEmoteId } from "../emotes";

describe("emotes", () => {
  it("has 30 unique ids", () => {
    expect(EMOTE_IDS).toHaveLength(30);
    expect(new Set(EMOTE_IDS).size).toBe(30);
  });

  it("groups cover every id once, in order", () => {
    let next = 0;
    for (const g of EMOTE_GROUPS) {
      expect(g.from).toBe(next);
      expect(g.to).toBeGreaterThanOrEqual(g.from);
      next = g.to + 1;
    }
    expect(next).toBe(EMOTE_IDS.length);
  });

  it("validates ids", () => {
    expect(isEmoteId("clap")).toBe(true);
    expect(isEmoteId("666")).toBe(true);
    expect(isEmoteId("no-way")).toBe(true);
    for (const bad of [
      "",
      "Clap",
      "clap ",
      "toString",
      "__proto__",
      666,
      null,
      {},
    ])
      expect(isEmoteId(bad)).toBe(false);
  });

  it("indexes the sprite in id order", () => {
    EMOTE_IDS.forEach((id, i) => expect(emoteIndex(id)).toBe(i));
  });
});
