import { describe, expect, it } from "vite-plus/test";
import { winningMoves } from "../puzzle";
import {
  forcedWins,
  MATE_SCORE,
  materialRival,
  materialScores,
  sideToMoveLost,
} from "../tactics";

const BACK_RANK = "6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1";

describe("forcedWins", () => {
  it("agrees with winningMoves on mates in one and two", () => {
    expect(forcedWins("chess", BACK_RANK)).toEqual(
      winningMoves("chess", BACK_RANK)
    );
    const xq = "3k5/9/9/9/9/9/9/9/9/4K3R w";
    expect(forcedWins("xiangqi", xq)).toEqual(winningMoves("xiangqi", xq));
    expect(forcedWins("chess", BACK_RANK, 2).length).toBe(
      winningMoves("chess", BACK_RANK, 2).length
    );
  });

  it("does not count chess stalemate as a win", () => {
    // Qb6 / Qc7 would stalemate the a8 king: no mate in one here.
    const fen = "k7/8/1K6/8/8/8/8/2Q5 w - - 0 1";
    const wins = forcedWins("chess", fen);
    expect(wins).toEqual(winningMoves("chess", fen));
    expect(sideToMoveLost("chess", "k7/2Q5/1K6/8/8/8/8/8 b - - 0 1")).toBe(
      false
    );
  });
});

describe("material search", () => {
  it("takes a hanging rook, and nothing else wins as much", () => {
    // White's knight takes the undefended rook on a7.
    const fen = "4k3/r7/8/1N6/8/8/8/4K3 w - - 0 1";
    const { now, moves } = materialScores("chess", fen, 1);
    expect(now).toBe(-2);
    expect(moves[0]!.move).toEqual({ from: [1, 4], to: [0, 6] });
    expect(moves[0]!.score).toBe(3);
    const r = materialRival("chess", fen, 1, moves[0]!.move, 2);
    expect(r).toEqual({ now: -2, score: 3, rival: null });
  });

  it("with otherGain 0, any other move that wins something is a rival", () => {
    // Nxa7 wins the rook; Kxe2 only a pawn — far behind, but not nothing.
    const fen = "4k3/r7/8/1N6/8/8/4p3/4K3 w - - 0 1";
    const take = { from: [1, 4], to: [0, 6] } as const;
    expect(materialRival("chess", fen, 1, take, 2)?.rival).toBeNull();
    const r = materialRival("chess", fen, 1, take, 2, 0);
    expect(r?.rival?.move).toEqual({ from: [4, 0], to: [4, 1] });
  });

  it("finds a knight fork two moves deep", () => {
    // Nc7+ forks king and rook: after the king moves, Nxa8.
    const fen = "r3k3/8/8/3N4/8/8/8/4K3 w - - 0 1";
    const deep = materialScores("chess", fen, 3).moves[0]!;
    expect(deep.move).toEqual({ from: [3, 4], to: [2, 6] });
    expect(deep.score).toBe(3);
  });

  it("scores a mate above any material", () => {
    const { moves } = materialScores("chess", BACK_RANK, 0);
    expect(moves[0]!.score).toBeGreaterThan(MATE_SCORE - 10);
  });
});
