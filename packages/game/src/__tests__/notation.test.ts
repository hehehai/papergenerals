import { describe, expect, it } from "vite-plus/test";
import { XiangqiGame } from "../game";
import { QUICK_CHAT_FALLBACK, QUICK_CHAT_IDS } from "../protocol";
import { clientMessageSchema } from "../protocol-schema";
import {
  type Board,
  emptyBoard,
  initialBoard,
  type Move,
  notation,
  type PieceType,
  type Side,
  wxfNotation,
} from "../rules";

function place(pieces: [number, number, Side, PieceType][]): Board {
  const b = emptyBoard();
  pieces.forEach(([x, y, side, type], id) => {
    b[y]![x] = { side, type, id };
  });
  return b;
}

const both = (b: Board, from: [number, number], to: [number, number]) => {
  const m: Move = { from, to };
  return [notation(b, m), wxfNotation(b, m)];
};

/** Kings tucked away so they never share a file with the test pieces. */
const KINGS: [number, number, Side, PieceType][] = [
  [3, 0, "r", "K"],
  [5, 9, "b", "K"],
];

describe("WXF notation (English pages)", () => {
  it("writes the usual opening moves", () => {
    const b = initialBoard();
    expect(both(b, [7, 2], [4, 2])).toEqual(["炮二平五", "C2.5"]);
    expect(both(b, [7, 9], [6, 7])).toEqual(["马8进7", "H8+7"]);
    expect(both(b, [0, 0], [0, 1])).toEqual(["车九进一", "R9+1"]);
    expect(both(b, [1, 0], [2, 2])).toEqual(["马八进七", "H8+7"]);
    expect(both(b, [2, 0], [4, 2])).toEqual(["相七进五", "E7+5"]);
    expect(both(b, [5, 0], [4, 1])).toEqual(["仕四进五", "A4+5"]);
    expect(both(b, [6, 3], [6, 4])).toEqual(["兵三进一", "P3+1"]);
    expect(both(b, [2, 6], [2, 5])).toEqual(["卒3进1", "P3+1"]);
    expect(both(b, [1, 7], [1, 0])).toEqual(["炮2进7", "C2+7"]);
  });

  it("writes retreats and sideways moves for both sides", () => {
    const b = place([
      ...KINGS,
      [4, 5, "r", "R"],
      [6, 4, "b", "N"],
      [4, 1, "r", "A"],
      [4, 7, "b", "A"],
    ]);
    expect(both(b, [4, 5], [4, 2])).toEqual(["车五退三", "R5-3"]);
    expect(both(b, [4, 5], [0, 5])).toEqual(["车五平九", "R5.9"]);
    expect(both(b, [6, 4], [5, 6])).toEqual(["马7退6", "H7-6"]);
    expect(both(b, [4, 1], [5, 0])).toEqual(["仕五退四", "A5-4"]);
    expect(both(b, [4, 7], [3, 8])).toEqual(["士5退4", "A5-4"]);
    expect(both(b, [3, 0], [3, 1])).toEqual(["帅六进一", "K6+1"]);
    expect(both(b, [5, 9], [5, 8])).toEqual(["将6进1", "K6+1"]);
  });

  it("marks two alike pieces on one file as front / rear", () => {
    const b = place([
      ...KINGS,
      [1, 2, "r", "R"],
      [1, 6, "r", "R"],
      [7, 3, "b", "C"],
      [7, 8, "b", "C"],
      [6, 2, "r", "N"],
      [6, 4, "r", "N"],
    ]);
    // Red: the front piece is the one further up the board (higher y).
    expect(both(b, [1, 6], [1, 8])).toEqual(["前车进二", "R++2"]);
    expect(both(b, [1, 2], [4, 2])).toEqual(["后车平五", "R-.5"]);
    expect(both(b, [6, 4], [7, 6])).toEqual(["前马进二", "H++2"]);
    expect(both(b, [6, 2], [4, 1])).toEqual(["后马退五", "H--5"]);
    // Black: front is lower y (closer to Red).
    expect(both(b, [7, 3], [4, 3])).toEqual(["前炮平5", "C+.5"]);
    expect(both(b, [7, 8], [7, 9])).toEqual(["后炮退1", "C--1"]);
  });

  it("numbers three or more soldiers on one file from the front", () => {
    const b = place([
      ...KINGS,
      [4, 5, "r", "P"],
      [4, 6, "r", "P"],
      [4, 7, "r", "P"],
      [2, 3, "b", "P"],
      [2, 4, "b", "P"],
      [2, 2, "b", "P"],
    ]);
    expect(both(b, [4, 7], [4, 8])).toEqual(["前兵进一", "15+1"]);
    expect(both(b, [4, 6], [5, 6])).toEqual(["中兵平四", "25.4"]);
    expect(both(b, [4, 5], [3, 5])).toEqual(["后兵平六", "35.6"]);
    // Black soldiers on file 3 (x = 2): front is y = 2.
    expect(both(b, [2, 2], [2, 1])).toEqual(["前卒进1", "13+1"]);
    expect(both(b, [2, 4], [1, 4])).toEqual(["后卒平2", "33.2"]);
  });

  it("writes two soldiers on one file as front / rear", () => {
    const b = place([...KINGS, [8, 5, "r", "P"], [8, 6, "r", "P"]]);
    expect(both(b, [8, 6], [7, 6])).toEqual(["前兵平二", "P+.2"]);
    expect(both(b, [8, 5], [8, 6])).toEqual(["后兵进一", "P-+1"]);
  });

  it("is kept on every record of a game", () => {
    const g = XiangqiGame.fromMoves([
      { from: [7, 2], to: [4, 2] },
      { from: [7, 9], to: [6, 7] },
      { from: [7, 0], to: [6, 2] },
      { from: [8, 9], to: [7, 9] },
    ]);
    expect(g.moves.map((m) => m.wxf)).toEqual(["C2.5", "H8+7", "H2+3", "R9.8"]);
    expect(g.moves.map((m) => m.notation)).toEqual([
      "炮二平五",
      "马8进7",
      "马二进三",
      "车9平8",
    ]);
  });
});

describe("quick chat", () => {
  it("accepts quick phrase ids and rejects unknown ones", () => {
    expect(
      clientMessageSchema.safeParse({ t: "quick", id: "hello" }).success
    ).toBe(true);
    expect(
      clientMessageSchema.safeParse({ t: "quick", id: "nope" }).success
    ).toBe(false);
    // Typed chat still works as before.
    expect(
      clientMessageSchema.safeParse({ t: "chat", text: "hi" }).success
    ).toBe(true);
  });

  it("has a Chinese fallback for every phrase", () => {
    for (const id of QUICK_CHAT_IDS)
      expect(QUICK_CHAT_FALLBACK[id]).toBeTruthy();
  });
});
