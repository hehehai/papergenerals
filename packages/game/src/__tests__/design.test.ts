import { describe, expect, it } from "vite-plus/test";
import {
  compactDesign,
  DEFAULT_PIECE_ANIM,
  MAX_STICKERS,
  normalizePieceSet,
  pieceDesignSchema,
  pieceSetDesignsSchema,
  SAMPLE_SET,
  type Sticker,
} from "../design";
import { clientMessageSchema } from "../protocol";

const stroke = {
  pts: [
    [0.1, 0.2],
    [0.5, 0.6],
  ],
  color: "auto",
  width: 1,
};
const legacyDesign = { v: 1, style: "wire", strokes: [stroke] };
const sticker = (over: Partial<Sticker> = {}): Sticker => ({
  id: "crown",
  x: 0.5,
  y: 0.8,
  scale: 1,
  rot: 0,
  ...over,
});

describe("piece designs", () => {
  it("still parses legacy designs (strokes only)", () => {
    const r = pieceDesignSchema.safeParse(legacyDesign);
    expect(r.success).toBe(true);
    expect(r.data?.decor).toBeUndefined();
  });

  it("accepts stickers-only designs (classic disc + stickers)", () => {
    const r = pieceDesignSchema.safeParse({
      v: 1,
      decor: {
        stickers: [sticker(), sticker({ id: "tophat", color: "auto" })],
      },
    });
    expect(r.success).toBe(true);
    expect(r.data?.strokes).toEqual([]);
    expect(r.data?.style).toBe("wire");
  });

  it("rejects empty designs", () => {
    expect(pieceDesignSchema.safeParse({ v: 1, strokes: [] }).success).toBe(
      false
    );
    expect(
      pieceDesignSchema.safeParse({
        v: 1,
        strokes: [],
        decor: { stickers: [] },
      }).success
    ).toBe(false);
  });

  it("enforces sticker limits", () => {
    const ok = (s: unknown) =>
      pieceDesignSchema.safeParse({ ...legacyDesign, decor: { stickers: [s] } })
        .success;
    expect(ok(sticker())).toBe(true);
    expect(ok(sticker({ scale: 0.3 }))).toBe(true);
    expect(ok(sticker({ scale: 2 }))).toBe(true);
    expect(ok(sticker({ scale: 0.2 }))).toBe(false);
    expect(ok(sticker({ scale: 2.5 }))).toBe(false);
    expect(ok(sticker({ x: 1.2 }))).toBe(false);
    expect(ok(sticker({ y: -0.1 }))).toBe(false);
    expect(ok(sticker({ rot: 10 }))).toBe(false);
    expect(ok({ ...sticker(), id: "rocket" })).toBe(false);
    expect(ok(sticker({ color: "#12345" }))).toBe(false);
    expect(ok(sticker({ color: "#1c7ed6" }))).toBe(true);
    const tooMany = Array.from({ length: MAX_STICKERS + 1 }, () => sticker());
    expect(
      pieceDesignSchema.safeParse({
        ...legacyDesign,
        decor: { stickers: tooMany },
      }).success
    ).toBe(false);
  });

  it("compacts sticker numbers", () => {
    const d = pieceDesignSchema.parse({
      v: 1,
      decor: { stickers: [sticker({ x: 0.123456, rot: 1.0000001 })] },
    });
    const c = compactDesign(d);
    expect(c.decor?.stickers[0]?.x).toBe(0.123);
    expect(c.decor?.stickers[0]?.rot).toBe(1);
  });
});

describe("piece sets", () => {
  it("migrates the legacy flat record", () => {
    const r = pieceSetDesignsSchema.safeParse({ N: legacyDesign });
    expect(r.success).toBe(true);
    expect(r.data?.pieces.N?.strokes).toHaveLength(1);
    expect(r.data?.anim).toEqual(DEFAULT_PIECE_ANIM);
  });

  it("migrates an empty legacy set (DB default '{}')", () => {
    expect(normalizePieceSet({})).toEqual({
      pieces: {},
      anim: DEFAULT_PIECE_ANIM,
    });
  });

  it("parses the new shape with animations", () => {
    const set = {
      pieces: {
        K: { v: 1, strokes: [], decor: { stickers: [sticker()] } },
        N: legacyDesign,
      },
      anim: { idle: "bounce", capture: "eraser" },
    };
    const r = pieceSetDesignsSchema.safeParse(set);
    expect(r.success).toBe(true);
    expect(r.data?.anim).toEqual({ idle: "bounce", capture: "eraser" });
    expect(r.data?.pieces.K?.decor?.stickers).toHaveLength(1);
  });

  it("fills in missing anim fields and rejects unknown ones", () => {
    expect(
      normalizePieceSet({ pieces: {}, anim: { idle: "breathe" } })?.anim
    ).toEqual({ idle: "breathe", capture: "scribble" });
    expect(normalizePieceSet({ pieces: {}, anim: { idle: "dance" } })).toBe(
      null
    );
    expect(normalizePieceSet({ pieces: { Z: legacyDesign } })).toBe(null);
    expect(normalizePieceSet(null)).toBe(null);
    expect(normalizePieceSet([1, 2])).toBe(null);
  });

  it("round-trips the sample set", () => {
    expect(normalizePieceSet(SAMPLE_SET)).toEqual(SAMPLE_SET);
  });

  it("keeps the room protocol working for both shapes", () => {
    for (const designs of [{ N: legacyDesign }, SAMPLE_SET, null]) {
      const r = clientMessageSchema.safeParse({ t: "designs", designs });
      expect(r.success).toBe(true);
      if (r.success && r.data.t === "designs" && designs)
        expect(r.data.designs?.anim).toBeDefined();
    }
  });
});
