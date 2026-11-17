/**
 * 第四批 C (project threads/51.md): the data behind /rules/xiangqi/pieces
 * and /benefits-of-chess — the pieces' table matches the rules (names,
 * counts, values), the 「试一试」 board has one answer and its two decoys
 * are illegal for the reason the page gives. (Every diagram's position is
 * checked in content.test.ts.)
 */
import {
  boardFromFen,
  createGame,
  PIECE_NAMES,
  WXF_LETTERS,
  whyIllegalXiangqi,
} from "@papergenerals/game";
import { describe, expect, it } from "vite-plus/test";
import { XIANGQI_VALUES } from "../piece-values";
import { puzzleProblems } from "../puzzles/check";
import {
  BOARD_FIGURE,
  PIECES_PUZZLE,
  PIECES_PUZZLE_DECOYS,
  PIECE_NAMES_TABLE,
} from "../xiangqi-pieces";

describe("xiangqi pieces", () => {
  it("lists every piece once, with the rules' WXF letter", () => {
    expect(PIECE_NAMES_TABLE.map((p) => p.type).sort()).toEqual(
      Object.keys(PIECE_NAMES.r).sort()
    );
    for (const p of PIECE_NAMES_TABLE) expect(p.wxf).toBe(WXF_LETTERS[p.type]);
    for (const p of PIECE_NAMES_TABLE)
      expect(
        XIANGQI_VALUES.some((v) => v.type === p.type),
        p.type
      ).toBe(true);
  });

  it("counts 16 pieces a side, as many as the starting position has", () => {
    expect(PIECE_NAMES_TABLE.reduce((n, p) => n + p.count, 0)).toBe(16);
    const { board } = boardFromFen(BOARD_FIGURE.fen);
    for (const p of PIECE_NAMES_TABLE) {
      const n = board
        .flat()
        .filter((x) => x && x.side === "r" && x.type === p.type).length;
      expect(n, p.type).toBe(p.count);
    }
  });

  it("the try-it board wins the chariot like a daily ★★ puzzle (only answer)", () => {
    expect(
      puzzleProblems({
        id: PIECES_PUZZLE.id,
        variant: "xiangqi",
        level: 2,
        fen: PIECES_PUZZLE.fen,
        solution: PIECES_PUZZLE.solution,
      })
    ).toEqual([]);
  });

  it("its decoys: the horse's leg is hobbled, the elephant can't cross the river", () => {
    const game = createGame("xiangqi", PIECES_PUZZLE.fen);
    expect(whyIllegalXiangqi(game.board, "r", PIECES_PUZZLE_DECOYS.horse)).toBe(
      "horse_leg"
    );
    expect(
      whyIllegalXiangqi(game.board, "r", PIECES_PUZZLE_DECOYS.elephant)
    ).toBe("elephant_river");
  });
});
