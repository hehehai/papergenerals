import { createGame, VARIANTS } from "@papergenerals/game";
import { describe, expect, it } from "vite-plus/test";
import jaChars from "@/assets/fonts/ja-chars.json";
import { CN_FILES } from "../art/fonts";
import { moveChanges } from "../board/move-diff";
import { demoFrame, demoGame } from "../home-demo";

describe("home demo animation", () => {
  it("covers every shogi rank before the Japanese board is drawn", () => {
    for (const rank of CN_FILES) expect(jaChars.core).toContain(rank);
  });

  for (const variant of VARIANTS) {
    it(`${variant}: every frame matches legal play, including piece ids`, () => {
      const game = createGame(variant);
      const { start, moves } = demoGame(variant);
      expect(start).toEqual(game.board);
      expect(moves).toHaveLength(variant === "chess" ? 10 : 8);
      let rooks = 0;
      for (const { from, to, after } of moves) {
        const change = moveChanges(game.board, from, to, after)!;
        expect(game.play({ from, to }, game.turn).ok).toBe(true);
        expect(change.board).toEqual(game.board);
        rooks += change.companions.length;
      }
      expect(rooks).toBe(variant === "chess" ? 2 : 0);
    });
  }

  it("keeps a promoting pawn's id for the board's landing animation", () => {
    const game = createGame("chess", "4k3/P7/8/8/8/8/8/4K3 w - - 0 1");
    const from = [0, 6] as const;
    const to = [0, 7] as const;
    const after = demoFrame(game.board, from, to, "Q");
    expect(moveChanges(game.board, from, to, after)?.promoteTo).toBe("Q");
    expect(game.play({ from, to, promotion: "Q" }, game.turn).ok).toBe(true);
    expect(after).toEqual(game.board);
  });
});
