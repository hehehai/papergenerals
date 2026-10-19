import { describe, expect, it } from "vite-plus/test";
import {
  boardFromFen,
  initialBoard,
  positionKey,
  xiangqiPositionProblems,
} from "../xiangqi/rules";
import { XiangqiGame } from "../xiangqi/game";
import { createGame, gameFromMoves } from "../variant-rules";
import { engineSearch } from "../engine/index";

const START = "rnbakabnr/9/1c5c1/p1p1p1p1p/9/9/P1P1P1P1P/1C5C1/9/RNBAKABNR w";

const problemsOf = (fen: string) => {
  const { board, turn } = boardFromFen(fen);
  return xiangqiPositionProblems(board, turn);
};

describe("xiangqi positions from FEN", () => {
  it("reads the initial position like initialBoard()", () => {
    const { board, turn } = boardFromFen(START);
    expect(turn).toBe("r");
    expect(positionKey(board, turn)).toBe(START);
    expect(positionKey(initialBoard(), "r")).toBe(START);
    // Ids are unique, counted from red's back rank.
    const ids = board.flat().flatMap((p) => (p ? [p.id] : []));
    expect(new Set(ids).size).toBe(32);
    expect(board[0]![0]!.id).toBe(0);
  });

  it("accepts r / w for red, b for black, and the h / e letters", () => {
    expect(boardFromFen("4k4/9/9/9/9/9/9/9/9/4K4 b").turn).toBe("b");
    expect(boardFromFen("4k4/9/9/9/9/9/9/9/9/4K4 r").turn).toBe("r");
    expect(boardFromFen("4k4/9/9/9/9/9/9/9/9/4K4").turn).toBe("r");
    const { board } = boardFromFen("4k4/9/9/9/9/9/9/9/4H4/2E1K4 w");
    expect(board[1]![4]!.type).toBe("N");
    expect(board[0]![2]!.type).toBe("B");
  });

  it("throws on a malformed FEN", () => {
    expect(() => boardFromFen("4k4/9/9 w")).toThrow();
    expect(() => boardFromFen("4k5/9/9/9/9/9/9/9/9/4K4 w")).toThrow();
    expect(() => boardFromFen("4x4/9/9/9/9/9/9/9/9/4K4 w")).toThrow();
    expect(() => boardFromFen("4k4/9/9/9/9/9/9/9/9/4K4 x")).toThrow();
  });

  it("finds positions that can't come up in a game", () => {
    expect(problemsOf(START)).toEqual([]);
    expect(problemsOf("3k5/9/9/9/9/9/9/9/9/4K4 w")).toEqual([]);
    expect(problemsOf("9/9/9/9/9/9/9/9/9/4K4 w")).toContain("king_count");
    expect(problemsOf("4k4/9/9/9/9/9/9/9/9/K8 w")).toContain(
      "king_outside_palace"
    );
    // Kings on one open file.
    expect(problemsOf("4k4/9/9/9/9/9/9/9/9/4K4 w")).toEqual(["kings_facing"]);
    expect(problemsOf("3k5/9/9/9/9/9/9/9/9/3A1K3 w")).toEqual([]);
    expect(problemsOf("3k5/9/9/9/9/9/9/9/9/4KA3 w")).toEqual([]);
    expect(problemsOf("3k5/9/9/9/9/9/9/9/4A4/5K3 w")).toEqual([]);
    expect(problemsOf("3k5/9/9/9/9/9/9/9/3A5/5K3 w")).toContain(
      "advisor_square"
    );
    expect(problemsOf("3k5/9/9/9/9/9/9/9/9/1B3K3 w")).toContain(
      "elephant_square"
    );
    // An elephant never crosses the river.
    expect(problemsOf("3k5/9/9/9/2B6/9/9/9/9/5K3 w")).toContain(
      "elephant_square"
    );
    expect(problemsOf("3k5/9/9/9/9/2B6/9/9/9/5K3 w")).toEqual([]);
    expect(problemsOf("3k5/9/9/9/9/9/9/9/P8/5K3 w")).toContain(
      "soldier_square"
    );
    expect(problemsOf("3k5/9/9/9/9/9/1P7/9/9/5K3 w")).toContain(
      "soldier_square"
    );
    // Across the river a soldier may stand on any file.
    expect(problemsOf("3k5/9/9/9/1P7/9/9/9/9/5K3 w")).toEqual([]);
    expect(problemsOf("3k5/9/9/9/9/9/9/9/9/RRR2K3 w")).toContain(
      "too_many_pieces"
    );
    // Red to move while black's general is in check: black just moved into it.
    expect(problemsOf("3k5/9/9/9/9/9/9/9/9/3R1K3 w")).toEqual([
      "waiting_side_in_check",
    ]);
    expect(problemsOf("3k5/9/9/9/9/9/9/9/9/3R1K3 b")).toEqual([]);
  });

  it("plays a game from a position and keeps the start FEN", () => {
    const fen = "3k5/9/9/9/9/9/9/9/9/R4K3 w";
    const game = new XiangqiGame(fen);
    expect(game.startFen).toBe(fen);
    expect(game.turn).toBe("r");
    expect(game.legalTargets([0, 0])).toContainEqual([0, 9]);
    const res = game.play({ from: [0, 0], to: [0, 9] }, "r");
    expect(res.ok && res.record.check).toBe(true);
    expect(game.turn).toBe("b");
    expect(createGame("xiangqi", fen).board[0]![0]!.type).toBe("R");
    expect(
      gameFromMoves("xiangqi", [{ from: [0, 0], to: [0, 8] }], fen).turn
    ).toBe("b");
    expect(() => new XiangqiGame("4k4/9/9/9/9/9/9/9/9/4K4 w")).toThrow(
      /kings_facing/
    );
  });

  it("starts with black to move and judges a mate from there", () => {
    // Black to move, mated: the rook checks along rank 10 (d10 and f10
    // too), the soldier covers e9.
    const game = new XiangqiGame("R3k4/9/4P4/9/9/9/9/9/9/3K5 b");
    expect(game.over).toBe(true);
    expect(game.result).toBe("r");
    expect(game.reason).toBe("checkmate");
    // Black to move, not over: the general steps down.
    const g2 = new XiangqiGame("R3k4/9/9/9/9/9/9/9/9/5K3 b");
    expect(g2.over).toBe(false);
    expect(g2.turn).toBe("b");
  });

  it("lets the engine search from a position", () => {
    // Red: rook, soldier and general against a bare general — mate in one:
    // the rook to a10.
    const fen = "4k4/9/4P4/9/9/9/9/9/9/R2K5 w";
    const r = engineSearch("xiangqi", [], { depth: 3, seed: 1 }, fen);
    expect(r.move).toEqual({ from: [0, 0], to: [0, 9] });
    expect(r.mateIn).toBe(1);
  });
});
