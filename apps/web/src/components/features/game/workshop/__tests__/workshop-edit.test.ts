import { describe, expect, it } from "vite-plus/test";
import {
  emptyPieceSet,
  type PieceSetDesigns,
  type Stroke,
} from "@papergenerals/game";
import { hitStroke, hitSticker } from "../canvas-hit";
import {
  blobsInUse,
  editPiece,
  maskPointsOf,
  restorePiece,
  sameEdits,
} from "../workshop-edit";

const stroke = (pts: [number, number][]): Stroke => ({
  pts,
  color: "auto",
  width: 1,
});

describe("editPiece", () => {
  it("adds strokes to a classic piece, removes them again", () => {
    const set = emptyPieceSet();
    const a = editPiece(
      set,
      "N",
      {
        strokes: [
          stroke([
            [0.1, 0.1],
            [0.5, 0.5],
          ]),
        ],
      },
      undefined
    )!;
    expect(a.prev).toBeNull();
    expect(a.designs.pieces.N?.strokes).toHaveLength(1);
    // no queen of its own: the set says so
    expect(a.designs.classicQueen).toBe(true);
    expect(set.pieces.N).toBeUndefined();
    const b = editPiece(a.designs, "N", { strokes: [] }, undefined)!;
    expect(b.designs.pieces.N).toBeUndefined();
    expect(b.prev).toEqual(a.designs.pieces.N);
  });

  it("changes nothing: null", () => {
    const set = emptyPieceSet();
    expect(editPiece(set, "N", { strokes: [] }, undefined)).toBeNull();
  });

  it("removing a picture goes back to the stashed drawing style", () => {
    const withArt = editPiece(
      emptyPieceSet(),
      "K",
      {
        strokes: [
          stroke([
            [0.2, 0.2],
            [0.3, 0.4],
          ]),
        ],
        art: { kind: "builtin", id: "ocean" },
        display: "paper",
      },
      undefined
    )!.designs;
    expect(withArt.pieces.K?.display).toBe("paper");
    const back = editPiece(withArt, "K", { art: null }, "wire")!.designs;
    expect(back.pieces.K?.art).toBeUndefined();
    expect(back.pieces.K?.display).toBe("wire");
  });

  it("a set with its own queen drops classicQueen", () => {
    const q = editPiece(
      emptyPieceSet(),
      "Q",
      {
        strokes: [
          stroke([
            [0.2, 0.2],
            [0.3, 0.4],
          ]),
        ],
      },
      undefined
    )!.designs;
    expect("classicQueen" in q).toBe(false);
  });
});

describe("restorePiece / sameEdits / blobs", () => {
  const base: PieceSetDesigns = {
    ...emptyPieceSet(),
    pieces: {
      N: {
        v: 1,
        style: "wire",
        strokes: [
          stroke([
            [0, 0],
            [1, 1],
          ]),
        ],
      },
    },
  };

  it("puts a piece back", () => {
    const empty = restorePiece(base, "N", null);
    expect(empty.pieces.N).toBeUndefined();
    expect(empty.classicQueen).toBe(true);
    expect(restorePiece(empty, "N", base.pieces.N!).pieces.N).toEqual(
      base.pieces.N
    );
  });

  it("an edit while saving is not the saved set", () => {
    expect(sameEdits(base, { ...base })).toBe(true);
    expect(sameEdits(base, restorePiece(base, "N", null))).toBe(false);
    expect(
      sameEdits(base, { ...base, anim: { ...base.anim, idle: "bounce" } })
    ).toBe(false);
  });

  it("keeps the images and uploaded drawings in use", () => {
    const id = "a".repeat(64);
    const set: PieceSetDesigns = {
      ...emptyPieceSet(),
      pieces: {
        K: {
          v: 1,
          style: "wire",
          strokes: [],
          art: { kind: "custom", url: `/media/custom/${id}.png`, urlB: "/x" },
        } as PieceSetDesigns["pieces"]["K"] & object,
      },
    };
    expect([...blobsInUse([set])]).toEqual([id]);
    expect(maskPointsOf([])).toBe(0);
  });
});

describe("canvas hit tests", () => {
  it("a sticker's box, turned with it", () => {
    const s = { id: "star", x: 0.5, y: 0.5, scale: 1, rot: 0 } as const;
    expect(hitSticker(s, [0.5, 0.5])).toBe(true);
    expect(hitSticker(s, [0.9, 0.9])).toBe(false);
  });

  it("near a stroke's polyline", () => {
    const s = stroke([
      [0.1, 0.1],
      [0.9, 0.1],
    ]);
    expect(hitStroke(s, [0.5, 0.11], 0.025)).toBe(true);
    expect(hitStroke(s, [0.5, 0.2], 0.025)).toBe(false);
  });
});
