import { describe, expect, it } from "vite-plus/test";
import {
  type Board,
  emptyBoard,
  initialBoard,
  legalMoves,
  notation,
  positionKey,
  applyMove,
  allLegalMoves,
  other,
  type Side,
  type PieceType,
} from "../rules";
import { XiangqiGame } from "../game";
import { rankFor, updateRating } from "../glicko2";
import { clientMessageSchema } from "../protocol";
import { pieceDesignSchema, SAMPLE_SET } from "../design";

function perft(board: Board, side: Side, depth: number): number {
  if (depth === 0) return 1;
  let n = 0;
  for (const m of allLegalMoves(board, side))
    n += perft(applyMove(board, m).board, other(side), depth - 1);
  return n;
}

function place(pieces: [number, number, Side, PieceType][]): Board {
  const b = emptyBoard();
  pieces.forEach(([x, y, side, type], id) => (b[y]![x] = { side, type, id }));
  return b;
}

describe("rules", () => {
  it("matches known perft counts from the start position", () => {
    const b = initialBoard();
    expect(perft(b, "r", 1)).toBe(44);
    expect(perft(b, "r", 2)).toBe(1920);
    expect(perft(b, "r", 3)).toBe(79666);
  });

  it("serialises the start position as standard FEN", () => {
    expect(positionKey(initialBoard(), "r")).toBe(
      "rnbakabnr/9/1c5c1/p1p1p1p1p/9/9/P1P1P1P1P/1C5C1/9/RNBAKABNR w"
    );
  });

  it("blocks a horse whose leg is occupied", () => {
    const b = place([
      [4, 0, "r", "K"],
      [3, 9, "b", "K"],
      [4, 4, "r", "N"],
      [4, 5, "r", "P"],
    ]);
    const moves = legalMoves(b, 4, 4).map(([x, y]) => `${x},${y}`);
    expect(moves).not.toContain("3,6");
    expect(moves).not.toContain("5,6");
    expect(moves).toContain("2,5");
  });

  it("forbids exposing the kings to each other (flying general)", () => {
    const b = place([
      [4, 0, "r", "K"],
      [4, 9, "b", "K"],
      [4, 5, "r", "R"],
    ]);
    const moves = legalMoves(b, 4, 5).map(([x, y]) => `${x},${y}`);
    expect(moves.every((m) => m.startsWith("4,"))).toBe(true);
  });

  it("writes Chinese notation", () => {
    const b = initialBoard();
    expect(notation(b, { from: [7, 2], to: [4, 2] })).toBe("炮二平五");
    expect(notation(b, { from: [7, 9], to: [6, 7] })).toBe("马8进7");
    expect(notation(b, { from: [0, 0], to: [0, 1] })).toBe("车九进一");
  });
});

describe("XiangqiGame", () => {
  it("rejects illegal and out-of-turn moves", () => {
    const g = new XiangqiGame();
    expect(g.play({ from: [7, 9], to: [6, 7] }, "b")).toEqual({
      ok: false,
      error: "not_your_turn",
    });
    expect(g.play({ from: [0, 0], to: [0, 5] }, "r")).toEqual({
      ok: false,
      error: "illegal",
    });
    expect(g.play({ from: [7, 2], to: [4, 2] }, "r").ok).toBe(true);
    expect(g.turn).toBe("b");
  });

  it("detects checkmate (smothered by cannon + rook)", () => {
    // Red: rook delivers mate on the back rank, guarded by the flying general rule.
    const g = new XiangqiGame();
    g.board = place([
      [4, 0, "r", "K"],
      [3, 9, "b", "K"],
      [0, 8, "r", "R"],
      [8, 7, "r", "R"],
    ]);
    const res = g.play({ from: [8, 7], to: [8, 9] }, "r");
    expect(res.ok).toBe(true);
    expect(g.result).toBe("r");
    expect(g.reason).toBe("checkmate");
  });

  it("draws on threefold repetition without checks", () => {
    const g = new XiangqiGame();
    const cycle = [
      { from: [1, 0], to: [2, 2] },
      { from: [1, 9], to: [2, 7] },
      { from: [2, 2], to: [1, 0] },
      { from: [2, 7], to: [1, 9] },
    ] as const;
    for (let i = 0; i < 2 && !g.over; i++)
      for (const m of cycle) if (!g.over) g.play(m, g.turn);
    expect(g.result).toBe("draw");
    expect(g.reason).toBe("repetition");
  });

  it("replays from a move list", () => {
    const g = XiangqiGame.fromMoves([
      { from: [7, 2], to: [4, 2] },
      { from: [7, 9], to: [6, 7] },
    ]);
    expect(g.moves.map((m) => m.notation)).toEqual(["炮二平五", "马8进7"]);
  });
});

describe("glicko2", () => {
  it("reproduces Glickman's worked example", () => {
    const r = updateRating({ rating: 1500, rd: 200, volatility: 0.06 }, [
      { opponent: { rating: 1400, rd: 30, volatility: 0.06 }, score: 1 },
      { opponent: { rating: 1550, rd: 100, volatility: 0.06 }, score: 0 },
      { opponent: { rating: 1700, rd: 300, volatility: 0.06 }, score: 0 },
    ]);
    expect(r.rating).toBeCloseTo(1464.06, 1);
    expect(r.rd).toBeCloseTo(151.52, 1);
    expect(r.volatility).toBeCloseTo(0.05999, 4);
  });

  it("maps ratings to ranks", () => {
    expect(rankFor(1580).name).toBe("墨客");
    expect(rankFor(1200).name).toBe("白纸");
  });
});

describe("protocol & designs", () => {
  it("validates client messages", () => {
    expect(
      clientMessageSchema.safeParse({
        t: "move",
        from: [7, 2],
        to: [4, 2],
        ply: 0,
      }).success
    ).toBe(true);
    expect(
      clientMessageSchema.safeParse({
        t: "move",
        from: [9, 2],
        to: [4, 2],
        ply: 0,
      }).success
    ).toBe(false);
  });

  it("accepts the built-in sample designs", () => {
    for (const d of Object.values(SAMPLE_SET.pieces))
      expect(pieceDesignSchema.safeParse(d).success).toBe(true);
  });
});
