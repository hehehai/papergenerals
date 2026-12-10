/**
 * /players/xiangqi-masters (threads/74.md): verify Hu Ronghua's 2000 game
 * (all 85 plies legal, labels generated in both languages), both 「试一试」
 * puzzles (legal positions, unique winning solutions, mate-in-2 cannot be
 * solved in 1), and roster alignment with the dictionary.
 */
import {
  boardFromFen,
  createGame,
  gameFromMoves,
  sameSquare,
  winningMoves,
  xiangqiPositionProblems,
} from "@papergenerals/game";
import { describe, expect, it } from "vite-plus/test";
import dict from "@/components/features/content/xiangqi-masters.content";
import {
  huRonghuaLabels,
  huRonghuaMoves,
  MASTER_CARDS,
  MASTER_PUZZLES,
} from "../xiangqi-masters";

describe("players/xiangqi-masters data", () => {
  it("replays Hu Ronghua vs Tang Zhuoguang (2000) cleanly across all 85 plies", () => {
    const moves = huRonghuaMoves();
    expect(moves.length).toBe(85);
    const end = gameFromMoves("xiangqi", moves);
    expect(end.turn).toBe("b");
    expect(huRonghuaLabels("zh").length).toBe(85);
    expect(huRonghuaLabels("en").length).toBe(85);
  });

  it("verifies both xiangqi master puzzles have legal positions and unique solutions", () => {
    expect(MASTER_PUZZLES.length).toBe(2);
    for (const p of MASTER_PUZZLES) {
      const { board, turn } = boardFromFen(p.fen);
      expect(xiangqiPositionProblems(board, turn), p.id).toEqual([]);
      const after = gameFromMoves("xiangqi", p.solution, p.fen);
      expect(after.over, `${p.id}: ends the game`).toBe(true);
      expect(after.result, `${p.id}: solver wins`).toBe(
        createGame("xiangqi", p.fen).turn
      );
      const depth = p.mateIn ?? Math.ceil(p.solution.length / 2);
      const wins = winningMoves("xiangqi", p.fen, depth);
      expect(wins.length, `${p.id}: unique winning first move`).toBe(1);
      expect(
        sameSquare(wins[0]!.from!, p.solution[0]!.from!) &&
          sameSquare(wins[0]!.to, p.solution[0]!.to),
        `${p.id}: matches solution[0]`
      ).toBe(true);
      if (depth > 1) {
        expect(
          winningMoves("xiangqi", p.fen, depth - 1),
          `${p.id}: not solvable faster`
        ).toEqual([]);
      }
    }
  });

  it("keeps roster cards aligned with dictionary entries", () => {
    const keys = Object.keys(dict.content.roster.items).sort();
    expect(MASTER_CARDS.map((c) => c.id).sort()).toEqual(keys);
  });
});
