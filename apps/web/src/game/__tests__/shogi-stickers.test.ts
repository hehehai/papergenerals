import { describe, expect, it } from "vite-plus/test";
import { shogiBaseOf, shogiStickerUrl } from "../shogi-stickers";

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
});
