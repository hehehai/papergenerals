import { describe, expect, it, vi } from "vite-plus/test";
import {
  loadShogiStickerCutout,
  peekShogiStickerCutout,
  shogiBaseOf,
  shogiStickerUrl,
} from "../shogi-stickers";

// The hand rack imports this module even with WebGL off. Catch transitive imports too.
vi.mock("three", () => {
  throw new Error("2D stickers must not load three.js");
});

describe("shogi-stickers", () => {
  it("maps all 8 base and 6 promoted Shogi piece types to sticker WebP URLs", () => {
    const base = ["K", "R", "B", "G", "S", "N", "L", "P"] as const;
    for (const t of base) {
      expect(shogiBaseOf(t)).toBe(t);
      expect(shogiStickerUrl(t)).toBe(`/images/shogi-stickers/${t}.webp`);
    }
    const promoted = [
      ["+R", "R"],
      ["+B", "B"],
      ["+S", "S"],
      ["+N", "N"],
      ["+L", "L"],
      ["+P", "P"],
    ] as const;
    for (const [p, b] of promoted) {
      expect(shogiBaseOf(p)).toBe(b);
      expect(shogiStickerUrl(p)).toBe(`/images/shogi-stickers/${b}.webp`);
    }
  });

  it("returns null for non-Shogi piece types", () => {
    expect(shogiBaseOf("Q")).toBeNull();
    expect(shogiBaseOf("A")).toBeNull();
    expect(shogiBaseOf("C")).toBeNull();
    expect(shogiStickerUrl("Q")).toBeNull();
  });

  it("shares one pending image across sides and promotions and retries after failure", async () => {
    const images: HTMLImageElement[] = [];
    vi.stubGlobal(
      "Image",
      class {
        constructor() {
          images.push(this as unknown as HTMLImageElement);
        }
      }
    );
    try {
      const load = loadShogiStickerCutout("P", "r");
      const promoted = loadShogiStickerCutout("+P", "b");
      expect(peekShogiStickerCutout("P", "r")).toBeNull();
      expect(images).toHaveLength(1);
      expect(images[0].src).toBe(shogiStickerUrl("P"));
      images[0].onerror!(new Event("error"));
      await expect(load).rejects.toThrow("failed to load");
      await expect(promoted).rejects.toThrow("failed to load");
      const retry = loadShogiStickerCutout("P", "r");
      expect(images).toHaveLength(2);
      images[1].onerror!(new Event("error"));
      await expect(retry).rejects.toThrow("failed to load");
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
