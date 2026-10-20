import { describe, expect, it } from "vite-plus/test";
import { createGame, gameFromMoves, type Move } from "@papergenerals/game";
import { boardClick } from "../board-click";

const mv = (fx: number, fy: number, tx: number, ty: number): Move => ({
  from: [fx, fy],
  to: [tx, ty],
});

describe("boardClick (xiangqi)", () => {
  const game = createGame("xiangqi");

  it("selects one of my pieces with its targets", () => {
    const c = boardClick(game, "r", null, [1, 2]); // red cannon
    expect(c.kind).toBe("select");
    if (c.kind !== "select") return;
    expect(c.square).toEqual([1, 2]);
    expect(c.targets.length).toBeGreaterThan(0);
  });

  it("moves the selected piece to a legal target", () => {
    expect(boardClick(game, "r", [1, 2], [4, 2])).toEqual({
      kind: "move",
      from: [1, 2],
      to: [4, 2],
    });
  });

  it("an illegal target drops the selection; a foe's piece shakes", () => {
    expect(boardClick(game, "r", [1, 2], [3, 4])).toEqual({
      kind: "clear",
      shake: false,
    });
    expect(boardClick(game, "r", null, [0, 9])).toEqual({
      kind: "clear",
      shake: true,
    });
  });

  it("another of my pieces switches the selection", () => {
    expect(boardClick(game, "r", [1, 2], [7, 2]).kind).toBe("select");
  });

  it("not my turn: my piece shakes, anything else is ignored", () => {
    expect(boardClick(game, "b", null, [0, 9])).toEqual({
      kind: "wait",
      shake: true,
    });
    expect(boardClick(game, "b", null, [0, 0])).toEqual({
      kind: "wait",
      shake: false,
    });
  });
});

describe("boardClick (chess)", () => {
  it("a pawn reaching the last rank asks for a piece", () => {
    // White pawn on b7 after a few moves; a8 rook still home: b7xa8.
    const g = gameFromMoves("chess", [
      mv(1, 1, 1, 3), // b4
      mv(0, 6, 0, 4), // a5
      mv(1, 3, 0, 4), // bxa5
      mv(1, 6, 1, 5), // b6
      mv(0, 4, 1, 5), // axb6
      mv(2, 6, 2, 5), // c6
      mv(1, 5, 1, 6), // b7
      mv(2, 5, 2, 4), // c5
    ]);
    expect(g.turn).toBe("r");
    expect(boardClick(g, "r", [1, 6], [0, 7])).toEqual({
      kind: "promote",
      from: [1, 6],
      to: [0, 7],
    });
  });
});
