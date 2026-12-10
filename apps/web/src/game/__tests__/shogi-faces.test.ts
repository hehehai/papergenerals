import type { ShogiPieceType } from "@papergenerals/game";
import { describe, expect, it } from "vite-plus/test";
import {
  PROMOTED_CROWN_PATH,
  SHOGI_KOMA_POLY,
  shogiIntlHint,
  shogiKanjiPath,
} from "../shogi-faces";

const ALL_SHOGI_PIECES: ShogiPieceType[] = [
  "K",
  "R",
  "+R",
  "B",
  "+B",
  "G",
  "S",
  "+S",
  "N",
  "+N",
  "L",
  "+L",
  "P",
  "+P",
];

describe("shogi-faces", () => {
  it("provides hand-drawn kanji SVG paths for all 14 Shogi pieces (<10 KB total)", () => {
    let totalBytes = PROMOTED_CROWN_PATH.length;
    for (const type of ALL_SHOGI_PIECES) {
      const sente = shogiKanjiPath(type, "r");
      const gote = shogiKanjiPath(type, "b");
      expect(sente.length).toBeGreaterThan(8);
      expect(gote.length).toBeGreaterThan(8);
      totalBytes += sente.length;
    }
    // Sente King (玉) has an extra dot compared to Gote King (王)
    expect(shogiKanjiPath("K", "r")).not.toBe(shogiKanjiPath("K", "b"));
    expect(totalBytes).toBeLessThan(10_000);
  });

  it("provides international movement hints for all 14 pieces", () => {
    for (const type of ALL_SHOGI_PIECES) {
      const hint = shogiIntlHint(type);
      expect(hint.emblem.length).toBeGreaterThan(8);
      const hasMove =
        hint.steps.length > 0 || hint.rays.length > 0 || Boolean(hint.knight);
      expect(hasMove).toBe(true);
    }
    expect(SHOGI_KOMA_POLY).toHaveLength(5);
  });
});
