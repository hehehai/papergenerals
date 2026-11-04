import { describe, expect, it } from "vite-plus/test";
import { parsePgn } from "../chess/pgn";
import { winningMoves } from "../puzzle";
import {
  iccsOf,
  moveOfIccs,
  normalizeXiangqiNotation,
  xiangqiMovesFromNotation,
} from "../xiangqi/import";
import { XiangqiGame } from "../xiangqi/game";

describe("parsePgn", () => {
  it("reads tags, moves, SAN and positions (Scholar's mate)", () => {
    const p = parsePgn(
      '[White "A"]\n[Black "B"]\n[Result "1-0"]\n\n1. e4 e5 2. Bc4 Nc6 3. Qh5 Nf6 4. Qxf7# 1-0'
    );
    expect(p.headers.White).toBe("A");
    expect(p.san).toEqual(["e4", "e5", "Bc4", "Nc6", "Qh5", "Nf6", "Qxf7#"]);
    expect(p.moves[0]).toEqual({ from: [4, 1], to: [4, 3] });
    expect(p.fens).toHaveLength(8);
    expect(p.checkmate).toBe(true);
  });

  it("throws on an illegal move", () => {
    expect(() => parsePgn("1. e4 e5 2. Ke3")).toThrow();
  });
});

describe("xiangqi notation import", () => {
  it("round-trips the notation our engine writes (Chinese and WXF)", () => {
    const g = XiangqiGame.fromMoves(
      ["h2e2", "h9g7", "h0g2", "i9h9", "i0h0", "b9c7", "b2b6", "c6c5"].map(
        moveOfIccs
      )
    );
    const zh = g.moves.map((m) => m.notation);
    const wxf = g.moves.map((m) => m.wxf!);
    expect(zh.slice(0, 2)).toEqual(["炮二平五", "马8进7"]);
    expect(xiangqiMovesFromNotation(zh).map(iccsOf)).toEqual(
      g.moves.map(iccsOf)
    );
    expect(xiangqiMovesFromNotation(wxf).map(iccsOf)).toEqual(
      g.moves.map(iccsOf)
    );
  });

  it("reads traditional characters and full-width digits", () => {
    expect(normalizeXiangqiNotation("砲８進７")).toBe("炮8进7");
    expect(
      xiangqiMovesFromNotation(["炮二平五", "馬８進７"]).map(iccsOf)
    ).toEqual(["h2e2", "h9g7"]);
  });

  it("reads two elephants on one file written with the file number", () => {
    // Black elephants on e7 and e5 (file 5 for Black); a rook on c9 leaves
    // 退 to file 3 to the front one only.
    const fen = "2r1k4/9/4b4/9/4b4/9/9/9/9/3K5 b";
    const front = xiangqiMovesFromNotation(["象5退3"], fen);
    expect(front.map(iccsOf)).toEqual(["e5c7"]);
    expect(xiangqiMovesFromNotation(["前象退3"], fen)).toEqual(front);
    // Both could go: the file number alone is ambiguous, and says so.
    expect(() =>
      xiangqiMovesFromNotation(["象5退3"], "4k4/9/4b4/9/4b4/9/9/9/9/3K5 b")
    ).toThrow(/ambiguous/);
  });

  it("names the ply that does not match", () => {
    expect(() => xiangqiMovesFromNotation(["炮二平五", "车一进五"])).toThrow(
      /Ply 2/
    );
  });
});

describe("winningMoves", () => {
  it("finds the only mate in one (chess back rank)", () => {
    const wins = winningMoves("chess", "6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1");
    expect(wins).toEqual([{ from: [0, 0], to: [0, 7] }]);
  });

  it("finds a xiangqi mate in one (no legal move = a win)", () => {
    // The rook takes rank 8, the facing kings take e9 (白脸将).
    const wins = winningMoves("xiangqi", "3k5/9/9/9/9/9/9/9/9/4K3R w");
    expect(wins.map(iccsOf)).toEqual(["i0i8"]);
  });

  it("finds mates in two", () => {
    const one = winningMoves("chess", "6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1", 2);
    expect(one.length).toBeGreaterThanOrEqual(1);
  });
});
