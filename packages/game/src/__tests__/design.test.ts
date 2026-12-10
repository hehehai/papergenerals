import { describe, expect, it } from "vite-plus/test";
import {
  aiArtOf,
  aiArtUrlOf,
  BUILTIN_ART_IDS,
  BUILTIN_SETS,
  builtinSet,
  builtinArtOf,
  builtinDesign,
  compactDesign,
  DEFAULT_PIECE_ANIM,
  DEFAULT_SET,
  drawingDisplayOf,
  FOREST_SET,
  MAX_STICKERS,
  normalizePieceSet,
  paperArtOf,
  pieceDesignSchema,
  pieceLookOf,
  pieceSetDesignsSchema,
  LEGACY_SAMPLE_P,
  SAMPLE_SET,
  SIDE_INK,
  SOUND_PRESETS,
  STICKER_IDS,
  stickerSchema,
  soundPresetOf,
  type Sticker,
  strokeColorOf,
  derivedQueen,
  designOf,
  SET_PIECE_TYPES,
  setPieceTypeOf,
  setPieceTypesOf,
} from "../design";
import { clientMessageSchema } from "../protocol-schema";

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

describe("AI paper art", () => {
  const art = { kind: "paper", url: "/media/ai/user_1/abc-DEF_9.png" };
  const ok = (d: unknown) => pieceDesignSchema.safeParse(d).success;

  it("accepts art next to strokes, and art alone", () => {
    const r = pieceDesignSchema.safeParse({
      ...legacyDesign,
      art: { ...art, aiId: "abc-DEF_9" },
      display: "paper",
    });
    expect(r.success).toBe(true);
    expect(r.data?.art).toMatchObject({ url: art.url });
    expect(paperArtOf(r.data)).toEqual({ ...art, aiId: "abc-DEF_9" });
    expect(ok({ v: 1, art, display: "paper" })).toBe(true);
    // art without strokes but shown as wire = classic disc
    expect(ok({ v: 1, art })).toBe(true);
  });

  it("keeps the art hidden without the paper display", () => {
    const d = pieceDesignSchema.parse({ ...legacyDesign, art });
    expect(d.display).toBeUndefined();
    expect(paperArtOf(d)).toBe(null);
    // the drawing shows (as a paper cut-out by default)
    expect(pieceLookOf(d)).toBe("sketch");
    expect(paperArtOf(pieceDesignSchema.parse(legacyDesign))).toBe(null);
    expect(paperArtOf(null)).toBe(null);
  });

  it("needs art for the paper display", () => {
    expect(ok({ ...legacyDesign, display: "paper" })).toBe(false);
    expect(ok({ ...legacyDesign, display: "clay" })).toBe(false);
  });

  it("only allows images from our own media route", () => {
    const withUrl = (url: string) =>
      ok({ ...legacyDesign, art: { kind: "paper", url } });
    expect(withUrl("/media/ai/u/x.jpeg")).toBe(true);
    expect(withUrl("/media/ai/u/x.jpg")).toBe(true);
    expect(withUrl("/media/ai/u/x.webp")).toBe(true);
    expect(withUrl("https://evil.example/x.png")).toBe(false);
    expect(withUrl("//evil.example/media/ai/u/x.png")).toBe(false);
    expect(withUrl("/media/ai/../secret/x.png")).toBe(false);
    expect(withUrl("/media/ai/u/x.svg")).toBe(false);
    expect(withUrl("/media/ai/u/x.png?x=1")).toBe(false);
    expect(withUrl("/media/ai/u/sub/x.png")).toBe(false);
    expect(withUrl("javascript:alert(1)")).toBe(false);
    expect(withUrl("/media/ai/u/x.png\n")).toBe(false);
    expect(ok({ ...legacyDesign, art: { kind: "clay", url: art.url } })).toBe(
      false
    );
    expect(ok({ ...legacyDesign, art: { ...art, aiId: "../x" } })).toBe(false);
  });

  it("keeps art through compaction, sets and the room protocol", () => {
    const d = pieceDesignSchema.parse({
      ...legacyDesign,
      art,
      display: "paper",
    });
    expect(compactDesign(d).art).toEqual(art);
    expect(compactDesign(d).display).toBe("paper");
    const set = { pieces: { N: d, R: { v: 1, art, display: "paper" } } };
    expect(normalizePieceSet(set)?.pieces.R?.art).toEqual(art);
    // legacy flat record with art still migrates
    expect(normalizePieceSet({ N: d })?.pieces.N?.display).toBe("paper");
    const r = clientMessageSchema.safeParse({ t: "designs", designs: set });
    expect(r.success).toBe(true);
    // one bad URL invalidates the whole set
    expect(
      normalizePieceSet({
        pieces: { N: { ...d, art: { kind: "paper", url: "http://x/y.png" } } },
      })
    ).toBe(null);
  });
});

describe("AI art per side (红方 / 黑方 pictures)", () => {
  const red = "/media/ai/user_1/abc-DEF_9.jpeg";
  const blue = "/media/ai/user_1/abc-DEF_9-b.jpeg";
  const pair = { kind: "paper", url: red, urlB: blue, aiId: "abc-DEF_9" };
  const ok = (d: unknown) => pieceDesignSchema.safeParse(d).success;

  it("keeps both pictures and picks the side's one", () => {
    const d = pieceDesignSchema.parse({ v: 1, art: pair, display: "paper" });
    expect(d.art).toEqual(pair);
    const art = aiArtOf(d)!;
    expect(aiArtUrlOf(art, "r")).toBe(red);
    expect(aiArtUrlOf(art, "b")).toBe(blue);
    expect(compactDesign(d).art).toEqual(pair);
  });

  it("old single-picture art still parses and shows on both sides", () => {
    const old = { kind: "paper", url: red, aiId: "abc-DEF_9" };
    const d = pieceDesignSchema.parse({
      ...legacyDesign,
      art: old,
      display: "paper",
    });
    expect(d.art).toEqual(old);
    expect("urlB" in d.art!).toBe(false);
    const art = paperArtOf(d);
    expect(art?.kind).toBe("paper");
    if (art?.kind !== "paper") throw new Error("not paper");
    expect(aiArtUrlOf(art, "r")).toBe(red);
    expect(aiArtUrlOf(art, "b")).toBe(red);
    // a legacy flat set with it still migrates
    expect(normalizePieceSet({ R: d })?.pieces.R?.art).toEqual(old);
  });

  it("the black picture must be one of our own media URLs too", () => {
    const withB = (urlB: unknown) =>
      ok({ v: 1, art: { ...pair, urlB }, display: "paper" });
    expect(withB(blue)).toBe(true);
    expect(withB("https://evil.example/x.png")).toBe(false);
    expect(withB("/media/ai/u/x.svg")).toBe(false);
    expect(withB("")).toBe(false);
    expect(withB(42)).toBe(false);
  });

  it("goes through sets and the room protocol", () => {
    const set = {
      pieces: { N: { ...legacyDesign, art: pair, display: "paper" } },
    };
    expect(normalizePieceSet(set)?.pieces.N?.art).toEqual(pair);
    const r = clientMessageSchema.safeParse({ t: "designs", designs: set });
    expect(r.success).toBe(true);
    if (!r.success || r.data.t !== "designs") throw new Error("no designs");
    expect(r.data.designs?.pieces.N?.art).toEqual(pair);
  });
});

describe("side colours of strokes", () => {
  it('"auto" becomes the side colour, custom colours stay', () => {
    expect(strokeColorOf("auto", "r")).toBe(SIDE_INK.r);
    expect(strokeColorOf("auto", "b")).toBe(SIDE_INK.b);
    expect(SIDE_INK).toEqual({ r: "#d9480f", b: "#3b4cc0" });
    for (const side of ["r", "b"] as const)
      expect(strokeColorOf("#2f9e44", side)).toBe("#2f9e44");
  });
});

describe("drawing display (纸片 / 彩色铁丝)", () => {
  const ok = (d: unknown) => pieceDesignSchema.safeParse(d).success;
  const art = { kind: "paper", url: "/media/ai/u/x.png" };

  it("shows a drawing as a paper cut-out by default", () => {
    const d = pieceDesignSchema.parse(legacyDesign);
    expect(d.display).toBeUndefined();
    expect(pieceLookOf(d)).toBe("sketch");
    expect(drawingDisplayOf(d)).toBe("sketch");
    expect(paperArtOf(d)).toBe(null);
    expect(builtinArtOf(d)).toBe(null);
  });

  it("keeps an explicit wire display as wire", () => {
    const d = pieceDesignSchema.parse({ ...legacyDesign, display: "wire" });
    expect(pieceLookOf(d)).toBe("wire");
    expect(drawingDisplayOf(d)).toBe("wire");
    expect(compactDesign(d).display).toBe("wire");
    const withArt = pieceDesignSchema.parse({
      ...legacyDesign,
      art,
      display: "wire",
    });
    expect(pieceLookOf(withArt)).toBe("wire");
    expect(paperArtOf(withArt)).toBe(null);
  });

  it("accepts the sketch display, with or without hidden art", () => {
    expect(ok({ ...legacyDesign, display: "sketch" })).toBe(true);
    const d = pieceDesignSchema.parse({
      ...legacyDesign,
      art,
      display: "sketch",
      decor: { stickers: [sticker()] },
    });
    expect(pieceLookOf(d)).toBe("sketch");
    expect(paperArtOf(d)).toBe(null);
    expect(aiArtOf(d)?.url).toBe(art.url);
    expect(compactDesign(d).display).toBe("sketch");
    const set = { pieces: { R: d } };
    expect(normalizePieceSet(set)?.pieces.R?.display).toBe("sketch");
    expect(
      clientMessageSchema.safeParse({ t: "designs", designs: set }).success
    ).toBe(true);
  });

  it("art shown as paper wins over the drawing", () => {
    const d = pieceDesignSchema.parse({
      ...legacyDesign,
      art,
      display: "paper",
    });
    expect(pieceLookOf(d)).toBe("paper");
    // the drawing style to go back to
    expect(drawingDisplayOf(d)).toBe("sketch");
  });

  it("without strokes there is nothing to cut out: the classic disc", () => {
    const stickersOnly = { v: 1, decor: { stickers: [sticker()] } };
    expect(pieceLookOf(pieceDesignSchema.parse(stickersOnly))).toBe("classic");
    expect(
      pieceLookOf(
        pieceDesignSchema.parse({ ...stickersOnly, display: "sketch" })
      )
    ).toBe("classic");
    expect(pieceLookOf(pieceDesignSchema.parse({ v: 1, art }))).toBe("classic");
    expect(pieceLookOf(null)).toBe("classic");
  });

  it("old saved designs parse unchanged", () => {
    expect(pieceDesignSchema.parse(legacyDesign)).toEqual({
      ...legacyDesign,
      strokes: [stroke],
    });
    expect(normalizePieceSet({ N: legacyDesign })?.pieces.N?.display).toBe(
      undefined
    );
  });

  it("still rejects unknown displays", () => {
    expect(ok({ ...legacyDesign, display: "clay" })).toBe(false);
    expect(ok({ ...legacyDesign, display: "" })).toBe(false);
  });

  it("线条套装 keeps its wire doodles", () => {
    for (const d of Object.values(SAMPLE_SET.pieces))
      expect(pieceLookOf(d)).toBe("wire");
  });
});

describe("built-in character art", () => {
  const forest = { kind: "builtin", id: "forest" };
  const ok = (d: unknown) => pieceDesignSchema.safeParse(d).success;

  it("accepts built-in art alone, with strokes and with stickers", () => {
    expect(ok({ v: 1, art: forest, display: "paper" })).toBe(true);
    expect(ok({ ...legacyDesign, art: forest, display: "paper" })).toBe(true);
    expect(ok({ ...legacyDesign, art: forest })).toBe(true);
    expect(
      ok({
        v: 1,
        art: forest,
        display: "paper",
        decor: { stickers: [sticker()] },
      })
    ).toBe(true);
  });

  it("rejects unknown built-in ids and smuggled URLs", () => {
    expect(ok({ v: 1, art: { kind: "builtin", id: "atlantis" } })).toBe(false);
    expect(ok({ v: 1, art: { kind: "builtin", id: "lines" } })).toBe(false);
    expect(ok({ v: 1, art: { kind: "builtin", id: "" } })).toBe(false);
    expect(ok({ v: 1, art: { kind: "builtin" } })).toBe(false);
    // a builtin ref never carries a URL through
    const d = pieceDesignSchema.parse({
      v: 1,
      art: { ...forest, url: "https://evil.example/x.png" },
      display: "paper",
    });
    expect(d.art).toEqual(forest);
  });

  it("tells built-in and AI art apart", () => {
    const b = pieceDesignSchema.parse({ v: 1, art: forest, display: "paper" });
    expect(builtinArtOf(b)).toEqual(forest);
    expect(aiArtOf(b)).toBe(null);
    const wire = pieceDesignSchema.parse({ v: 1, art: forest });
    expect(builtinArtOf(wire)).toBe(null);
    const ai = pieceDesignSchema.parse({
      v: 1,
      art: { kind: "paper", url: "/media/ai/u/x.png" },
      display: "paper",
    });
    expect(builtinArtOf(ai)).toBe(null);
    expect(aiArtOf(ai)?.url).toBe("/media/ai/u/x.png");
  });

  it("FOREST_SET is the default and uses the characters everywhere", () => {
    expect(DEFAULT_SET).toBe(FOREST_SET);
    expect(Object.keys(FOREST_SET.pieces).sort()).toEqual(
      ["A", "B", "C", "G", "K", "L", "N", "P", "Q", "R", "S"].sort()
    );
    for (const d of Object.values(FOREST_SET.pieces))
      expect(builtinArtOf(d)).toEqual(forest);
    expect(normalizePieceSet(FOREST_SET)).toEqual(FOREST_SET);
    expect(compactDesign(builtinDesign())).toEqual(builtinDesign());
    const r = clientMessageSchema.safeParse({
      t: "designs",
      designs: FOREST_SET,
    });
    expect(r.success).toBe(true);
  });

  it("knows every built-in character set id", () => {
    expect(BUILTIN_ART_IDS[0]).toBe("forest");
    expect(BUILTIN_ART_IDS).toContain("ocean");
    expect(new Set(BUILTIN_ART_IDS).size).toBe(BUILTIN_ART_IDS.length);
    for (const id of BUILTIN_ART_IDS) {
      expect(id).toMatch(/^[a-z][a-z0-9-]*$/);
      expect(["lines", "classic"]).not.toContain(id);
      expect(ok({ v: 1, art: { kind: "builtin", id }, display: "paper" })).toBe(
        true
      );
    }
  });

  it("builds a built-in set from all 11 pieces of one character set", () => {
    const ocean = builtinSet("ocean");
    expect(Object.keys(ocean.pieces).sort()).toEqual(
      ["A", "B", "C", "G", "K", "L", "N", "P", "Q", "R", "S"].sort()
    );
    for (const d of Object.values(ocean.pieces))
      expect(builtinArtOf(d)).toEqual({ kind: "builtin", id: "ocean" });
    expect(normalizePieceSet(ocean)).toEqual(ocean);
    expect(
      clientMessageSchema.safeParse({ t: "designs", designs: ocean }).success
    ).toBe(true);
    // mix & match: an ocean general with forest soldiers and a drawn horse
    const mixed = {
      pieces: {
        ...FOREST_SET.pieces,
        K: builtinDesign("ocean"),
        N: legacyDesign,
      },
      anim: DEFAULT_PIECE_ANIM,
    };
    expect(normalizePieceSet(mixed)?.pieces.K?.art).toEqual({
      kind: "builtin",
      id: "ocean",
    });
  });

  it("old saved forest sets parse unchanged", () => {
    const old = {
      pieces: { K: { v: 1, strokes: [], art: forest, display: "paper" } },
    };
    expect(normalizePieceSet(old)?.pieces.K).toEqual(builtinDesign("forest"));
  });

  it("offers every character set, then lines / classic as starting sets", () => {
    expect(BUILTIN_SETS.map((s) => s.id)).toEqual([
      ...BUILTIN_ART_IDS,
      "lines",
      "classic",
    ]);
    for (const s of BUILTIN_SETS)
      expect(normalizePieceSet(s.set)).toEqual(s.set);
  });
});

describe("piece sets", () => {
  it("defaults to still idle animation while staying compatible with saved sway sets", () => {
    expect(DEFAULT_PIECE_ANIM).toEqual({
      idle: "still",
      capture: "scribble",
    });
    expect(
      normalizePieceSet({
        pieces: {},
        anim: { idle: "sway", capture: "scribble" },
      })?.anim
    ).toEqual({ idle: "sway", capture: "scribble" });
  });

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

describe("piece voices", () => {
  it("sets without sounds stay valid and use the default voice", () => {
    const set = normalizePieceSet({ pieces: {}, anim: DEFAULT_PIECE_ANIM });
    expect(set).not.toBe(null);
    expect(set?.sounds).toBeUndefined();
    expect(soundPresetOf(set, "N")).toBe("default");
    expect(soundPresetOf(null, "K")).toBe("default");
    // legacy flat record still migrates
    expect(normalizePieceSet({ N: legacyDesign })?.sounds).toBeUndefined();
  });

  it("parses per-piece presets", () => {
    const set = normalizePieceSet({
      pieces: {},
      sounds: { C: "spring", K: "bell", P: "mute" },
    });
    expect(set?.sounds).toEqual({ C: "spring", K: "bell", P: "mute" });
    expect(soundPresetOf(set, "C")).toBe("spring");
    expect(soundPresetOf(set, "N")).toBe("default");
    for (const id of SOUND_PRESETS)
      expect(
        normalizePieceSet({ pieces: {}, sounds: { R: id } })?.sounds
      ).toEqual({ R: id });
  });

  it("never lets a bad voice invalidate the set", () => {
    // unknown preset (e.g. from a newer client) -> default
    expect(
      normalizePieceSet({ pieces: {}, sounds: { N: "kazoo", R: "drum" } })
        ?.sounds
    ).toEqual({ N: "default", R: "drum" });
    // malformed -> voices dropped, set kept
    for (const sounds of ["loud", [1], { Z: "drum" }, 42]) {
      const set = normalizePieceSet({ pieces: { N: legacyDesign }, sounds });
      expect(set).not.toBe(null);
      expect(set?.sounds).toBeUndefined();
      expect(set?.pieces.N?.strokes).toHaveLength(1);
    }
  });

  it("travels through the room protocol", () => {
    const r = clientMessageSchema.safeParse({
      t: "designs",
      designs: { ...SAMPLE_SET, sounds: { N: "whistle" } },
    });
    expect(r.success).toBe(true);
    if (r.success && r.data.t === "designs")
      expect(r.data.designs?.sounds).toEqual({ N: "whistle" });
  });
});

describe("sticker ids", () => {
  it("are unique, kebab/lowercase ids and all valid in a sticker", () => {
    expect(new Set(STICKER_IDS).size).toBe(STICKER_IDS.length);
    for (const id of STICKER_IDS) {
      expect(id).toMatch(/^[a-z][a-z0-9-]*$/);
      expect(
        stickerSchema.safeParse({ id, x: 0.5, y: 0.5, scale: 1, rot: 0 })
          .success
      ).toBe(true);
    }
  });

  it("keeps the original 10 ids (saved designs refer to them)", () => {
    expect(STICKER_IDS.slice(0, 10)).toEqual([
      "tophat",
      "crown",
      "flower",
      "bow",
      "scarf",
      "glasses",
      "star",
      "heart",
      "sprout",
      "moustache",
    ]);
    expect(
      stickerSchema.safeParse({ id: "nope", x: 0.5, y: 0.5, scale: 1, rot: 0 })
        .success
    ).toBe(false);
  });
});

describe("the queen slot (后, phase ⑥)", () => {
  /** A set as saved before the queen existed: the 7 xiangqi slots. */
  const old = (id: (typeof BUILTIN_ART_IDS)[number]) => {
    const { Q: _q, ...pieces } = builtinSet(id).pieces;
    return { pieces, anim: { ...DEFAULT_PIECE_ANIM } };
  };

  it("has 11 slots; each game uses its own", () => {
    expect(SET_PIECE_TYPES).toEqual([
      "K",
      "A",
      "B",
      "N",
      "R",
      "C",
      "P",
      "Q",
      "G",
      "S",
      "L",
    ]);
    expect(setPieceTypeOf("Q")).toBe("Q");
    expect(setPieceTypeOf("G")).toBe("G");
    expect(setPieceTypeOf("S")).toBe("S");
    expect(setPieceTypeOf("L")).toBe("L");
    expect(setPieceTypeOf("+R")).toBe("R");
    expect(setPieceTypeOf("+P")).toBe("P");
    expect(setPieceTypesOf("xiangqi")).toEqual([
      "K",
      "A",
      "B",
      "N",
      "R",
      "C",
      "P",
    ]);
    expect(setPieceTypesOf("chess")).toEqual(["K", "Q", "R", "B", "N", "P"]);
    expect(setPieceTypesOf("shogi")).toEqual([
      "K",
      "R",
      "B",
      "G",
      "S",
      "N",
      "L",
      "P",
    ]);
  });

  it("derives G/S/L for built-in sets saved before Shogi slots existed and maps promoted pieces", () => {
    const {
      G: _g,
      S: _s,
      L: _l,
      ...legacyPieces
    } = builtinSet("forest").pieces;
    const legacy = { pieces: legacyPieces, anim: { ...DEFAULT_PIECE_ANIM } };
    expect(designOf(legacy, "G")).toEqual(builtinDesign("forest"));
    expect(designOf(legacy, "S")).toEqual(builtinDesign("forest"));
    expect(designOf(legacy, "L")).toEqual(builtinDesign("forest"));
    expect(designOf(FOREST_SET, "+R")).toBe(FOREST_SET.pieces.R);
    expect(designOf(FOREST_SET, "+P")).toBe(FOREST_SET.pieces.P);
  });

  it("built-in sets carry their queen", () => {
    for (const id of BUILTIN_ART_IDS)
      expect(builtinSet(id).pieces.Q).toEqual(builtinDesign(id));
    expect(designOf(FOREST_SET, "Q")).toBe(FOREST_SET.pieces.Q);
  });

  it("old character sets get their set's queen", () => {
    for (const id of BUILTIN_ART_IDS) {
      const set = old(id);
      expect(set.pieces).not.toHaveProperty("Q");
      // parsing (account, rooms, local storage) fills it in…
      expect(normalizePieceSet(set)?.pieces.Q).toEqual(builtinDesign(id));
      expect(normalizePieceSet(set)).toEqual(builtinSet(id));
      // …and the board finds it on an unparsed set too
      expect(designOf(set, "Q")).toEqual(builtinDesign(id));
    }
    // the legacy bare-record shape too
    const { Q: _q, ...bare } = builtinSet("cats").pieces;
    expect(normalizePieceSet(bare)?.pieces.Q).toEqual(builtinDesign("cats"));
  });

  it("follows the king, else most of the pieces", () => {
    const mixed = {
      pieces: {
        ...old("forest").pieces,
        K: builtinDesign("ocean"),
      },
    };
    expect(derivedQueen(mixed)).toEqual(builtinDesign("ocean"));
    // drawn king, mostly dinos
    const drawnKing = {
      pieces: {
        ...old("dinos").pieces,
        K: { ...legacyDesign, strokes: [stroke] } as never,
      },
    };
    expect(derivedQueen(drawnKing)).toEqual(builtinDesign("dinos"));
    // drawn king and one character among drawings: classic queen
    const drawn = {
      pieces: {
        K: legacyDesign as never,
        N: legacyDesign as never,
        R: legacyDesign as never,
        P: builtinDesign("space"),
      },
    };
    expect(derivedQueen(drawn)).toBeNull();
    expect(designOf(drawn, "Q")).toBeNull();
  });

  it("keeps the classic queen for drawn, AI, classic and empty sets", () => {
    expect(normalizePieceSet({ N: legacyDesign })?.pieces.Q).toBeUndefined();
    expect(normalizePieceSet({ pieces: {} })?.pieces).toEqual({});
    expect(derivedQueen({ pieces: {} })).toBeNull();
    const ai = {
      kind: "paper" as const,
      url: "/media/ai/u1/a.png",
      urlB: "/media/ai/u1/b.png",
    };
    expect(
      normalizePieceSet({
        pieces: { K: { ...legacyDesign, art: ai, display: "paper" } },
      })?.pieces.Q
    ).toBeUndefined();
  });

  it("an old 线条套装 gets the sample queen doodle", () => {
    const { Q, ...pieces } = SAMPLE_SET.pieces;
    expect(Q?.strokes.length).toBeGreaterThan(0);
    expect(normalizePieceSet({ pieces })?.pieces.Q).toEqual(Q);
    expect(normalizePieceSet(SAMPLE_SET)).toEqual(SAMPLE_SET);
    // not when a doodle was changed
    const changed = { ...pieces, N: { ...pieces.N!, strokes: [stroke] } };
    expect(normalizePieceSet({ pieces: changed })?.pieces.Q).toBeUndefined();
  });

  it("an old 线条套装 saved with the mushroom soldier still gets the sample queen", () => {
    const { Q, ...pieces } = SAMPLE_SET.pieces;
    const old = { ...pieces, P: LEGACY_SAMPLE_P };
    expect(normalizePieceSet({ pieces: old })?.pieces.Q).toEqual(Q);
    expect(normalizePieceSet({ pieces: old })?.pieces.P).toEqual(
      LEGACY_SAMPLE_P
    );
  });

  it("a queen picked classic on purpose stays classic", () => {
    const set = { ...old("forest"), classicQueen: true as const };
    const parsed = normalizePieceSet(set);
    expect(parsed?.pieces.Q).toBeUndefined();
    expect(parsed?.classicQueen).toBe(true);
    expect(designOf(set, "Q")).toBeNull();
    // a set with a queen ignores the flag; junk values are dropped
    expect(
      normalizePieceSet({ ...FOREST_SET, classicQueen: true })?.pieces.Q
    ).toEqual(builtinDesign("forest"));
    expect(
      normalizePieceSet({ ...old("forest"), classicQueen: "yes" })?.pieces.Q
    ).toEqual(builtinDesign("forest"));
  });

  it("queens travel in rooms and keep their voice", () => {
    const set = {
      ...FOREST_SET,
      sounds: { Q: "bell" as const },
    };
    const r = clientMessageSchema.safeParse({ t: "designs", designs: set });
    expect(r.success).toBe(true);
    expect(soundPresetOf(set, "Q")).toBe("bell");
    expect(soundPresetOf(FOREST_SET, "Q")).toBe("default");
    // an old set arriving in a room gets its queen
    const r2 = clientMessageSchema.safeParse({
      t: "designs",
      designs: old("heroes"),
    });
    expect(
      r2.success && r2.data.t === "designs" && r2.data.designs?.pieces.Q
    ).toEqual(builtinDesign("heroes"));
  });
});
