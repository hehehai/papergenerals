import { describe, expect, it } from "vite-plus/test";
import { createGame, gameFromMoves, type Move } from "@papergenerals/game";
import {
  animDue,
  BOIL_MS,
  boilDue,
  idleFps,
  idleSleep,
} from "../board/frame-policy";
import { moveChanges } from "../board/move-diff";

const mv = (fx: number, fy: number, tx: number, ty: number): Move => ({
  from: [fx, fy],
  to: [tx, ty],
});

describe("frame policy (on-demand rendering)", () => {
  it("idle rate: the liveliest animation of the two sets, 0 without pieces", () => {
    expect(idleFps(["still", "still"], 32)).toBe(0);
    expect(idleFps(["sway", "still"], 32)).toBe(15);
    expect(idleFps(["sway", "bounce"], 32)).toBe(30);
    expect(idleFps(["breathe", "sway"], 0)).toBe(0);
  });

  it("the lines boil every 125 ms", () => {
    expect(boilDue(1000, 1000 - BOIL_MS + 1)).toBe(false);
    expect(boilDue(1000, 1000 - BOIL_MS)).toBe(true);
  });

  it("an animation frame is due a few ms early, never at 0 fps", () => {
    expect(animDue(1000, 1000 - 60, 15)).toBe(false);
    expect(animDue(1000, 1000 - 63, 15)).toBe(true); // 66.7 - 4
    expect(animDue(1000, 0, 0)).toBe(false);
  });

  it("sleeps until the next boil or animation frame", () => {
    // boil only: next boil 125 ms after the last
    expect(idleSleep(1000, 950, 950, 0)).toBe(75);
    // 15 fps: next frame 66.7 ms after the last render
    expect(idleSleep(1000, 990, 950, 15)).toBeCloseTo(16.7, 1);
    expect(idleSleep(1000, 0, 0, 0)).toBe(0);
  });
});

describe("moveChanges", () => {
  it("xiangqi: the piece on the target square is captured", () => {
    const g = gameFromMoves("xiangqi", [mv(7, 2, 4, 2), mv(7, 7, 4, 7)]);
    const ch = moveChanges(g.board, [4, 2], [4, 6])!;
    expect(ch.piece.type).toBe("C");
    expect(ch.captured).toMatchObject({ side: "b", at: [4, 6] });
    expect(ch.board[6]![4]).toBe(ch.piece);
    expect(ch.board[2]![4]).toBeNull();
    // the original board is not changed
    expect(g.board[2]![4]).toBe(ch.piece);
    expect(ch.companions).toEqual([]);
    expect(ch.promoteTo).toBeNull();
  });

  it("nothing on the square: null", () => {
    expect(moveChanges(createGame("xiangqi").board, [4, 4], [4, 5])).toBeNull();
  });

  it("chess castling: the rook moves along", () => {
    const g = gameFromMoves("chess", [
      mv(4, 1, 4, 3),
      mv(4, 6, 4, 4),
      mv(6, 0, 5, 2),
      mv(1, 7, 2, 5),
      mv(5, 0, 2, 3),
      mv(5, 7, 2, 4),
    ]);
    const before = g.board;
    const res = g.play(mv(4, 0, 6, 0), g.turn);
    expect(res.ok).toBe(true);
    const ch = moveChanges(before, [4, 0], [6, 0], g.board)!;
    expect(ch.piece.type).toBe("K");
    expect(ch.captured).toBeNull();
    expect(ch.companions).toEqual([
      { id: before[0]![7]!.id, from: [7, 0], to: [5, 0] },
    ]);
  });

  it("chess en passant: the pawn beside is captured; promotion changes type", () => {
    const g = gameFromMoves("chess", [
      mv(4, 1, 4, 3),
      mv(0, 6, 0, 5),
      mv(4, 3, 4, 4),
      mv(3, 6, 3, 4),
    ]);
    const before = g.board;
    expect(g.play(mv(4, 4, 3, 5), g.turn).ok).toBe(true);
    const ep = moveChanges(before, [4, 4], [3, 5], g.board)!;
    expect(ep.captured).toMatchObject({ side: "b", at: [3, 4] });

    const p = gameFromMoves("chess", [
      mv(1, 1, 1, 3),
      mv(0, 6, 0, 4),
      mv(1, 3, 0, 4),
      mv(1, 6, 1, 5),
      mv(0, 4, 1, 5),
      mv(2, 6, 2, 5),
      mv(1, 5, 1, 6),
      mv(2, 5, 2, 4),
    ]);
    const b2 = p.board;
    expect(p.play({ ...mv(1, 6, 0, 7), promotion: "Q" }, p.turn).ok).toBe(true);
    const pr = moveChanges(b2, [1, 6], [0, 7], p.board)!;
    expect(pr.promoteTo).toBe("Q");
    expect(pr.captured).toMatchObject({ side: "b", at: [0, 7] });
  });
});
