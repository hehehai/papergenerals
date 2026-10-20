import { describe, expect, it } from "vite-plus/test";
import {
  collageSchema,
  compactDesign,
  customPieceArtSchema,
  emptyPieceSet,
  imageLayerSchema,
  normalizePieceSet,
  publicPieceSet,
  type ImageLayer,
} from "../design";
import { clientMessageSchema } from "../protocol-schema";

const layer: ImageLayer = {
  id: "a3669600-96ab-441d-8b72-8769576149ed",
  source: "a".repeat(64),
  name: "cat.png",
  aspect: 1.5,
  x: 0.5,
  y: 0.5,
  width: 0.6,
  rot: 0.5,
  aboveInk: false,
  crop: { x: 0.1, y: 0.2, w: 0.8, h: 0.7 },
  mask: [
    {
      mode: "erase",
      radius: 0.04,
      pts: [
        [0.2, 0.3],
        [0.3, 0.4],
      ],
    },
    { mode: "restore", radius: 0.02, pts: [[0.25, 0.35]] },
  ],
};
const art = {
  kind: "custom" as const,
  url: `/media/custom/${"b".repeat(64)}.png`,
  urlB: `/media/custom/${"c".repeat(64)}.png`,
};

describe("editable image collages", () => {
  it("round trips crop, placement and ordered erase/restore through saved designs", () => {
    const set = {
      ...emptyPieceSet(),
      pieces: {
        N: {
          v: 1,
          style: "wire",
          strokes: [],
          display: "paper",
          art,
          collage: { images: [layer] },
        },
      },
    };
    const restored = normalizePieceSet(JSON.parse(JSON.stringify(set)));
    expect(restored?.pieces.N?.collage?.images).toEqual([layer]);
    expect(restored?.pieces.N?.art).toEqual(art);
  });
  it("shares only rendered art, without original image IDs or masks", () => {
    const set = normalizePieceSet({
      ...emptyPieceSet(),
      pieces: {
        N: { v: 1, art, display: "paper", collage: { images: [layer] } },
      },
    })!;
    const published = publicPieceSet(set)!;
    expect(published.pieces.N?.art).toEqual(art);
    expect(published.pieces.N).not.toHaveProperty("collage");
    expect(JSON.stringify(published)).not.toContain(layer.source);
    expect(
      clientMessageSchema.safeParse({ t: "designs", designs: published })
        .success
    ).toBe(true);
    expect(set.pieces.N?.collage?.images).toEqual([layer]);
  });
  it("keeps unfinished local edits out of the room until a render is ready", () => {
    const draft = normalizePieceSet({
      ...emptyPieceSet(),
      pieces: {
        N: {
          v: 1,
          display: "paper",
          strokes: [],
          collage: { images: [layer] },
        },
      },
    })!;
    expect(publicPieceSet(draft)?.pieces.N).toBeUndefined();
    expect(compactDesign(draft.pieces.N!).collage?.images[0]?.mask).toEqual(
      layer.mask.map((stroke) => ({
        ...stroke,
        radius: Math.round(stroke.radius * 1000) / 1000,
        pts: stroke.pts.map(([x, y]) => [
          Math.round(x * 1000) / 1000,
          Math.round(y * 1000) / 1000,
        ]),
      }))
    );
  });
  it("rejects off-image crops, excessive masks and duplicate layer IDs", () => {
    expect(
      imageLayerSchema.safeParse({
        ...layer,
        crop: { x: 0.8, y: 0, w: 0.3, h: 1 },
      }).success
    ).toBe(false);
    expect(
      imageLayerSchema.safeParse({
        ...layer,
        mask: Array.from({ length: 13 }, () => ({
          mode: "erase",
          radius: 0.1,
          pts: Array.from({ length: 1000 }, () => [0.5, 0.5]),
        })),
      }).success
    ).toBe(false);
    expect(collageSchema.safeParse({ images: [layer, layer] }).success).toBe(
      false
    );
    expect(
      imageLayerSchema.safeParse({
        ...layer,
        source: "https://example.com/image.png",
      }).success
    ).toBe(false);
  });
  it("accepts only same-origin content-addressed public renders", () => {
    expect(customPieceArtSchema.safeParse(art).success).toBe(true);
    for (const url of [
      "blob:local",
      "data:image/png;base64,a",
      "https://example.com/image.png",
      `/media/workshop-source/${"b".repeat(64)}.png`,
    ]) {
      expect(customPieceArtSchema.safeParse({ ...art, url }).success).toBe(
        false
      );
    }
  });
});
