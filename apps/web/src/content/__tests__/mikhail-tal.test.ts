/**
 * /players/mikhail-tal (project threads/93.md): verifies Mikhail Tal vs.
 * Vasily Smyslov (1959 Candidates) move by move against our rules engine,
 * verifies both 「试一试」 puzzles (Tal–Benko 1959 unique M2 and Tal–Smyslov
 * 1959 queen sacrifice), and checks dictionary / data alignment and SEO title
 * length limits.
 */
import {
  type ChessGame,
  createGame,
  gameFromMoves,
  sameSquare,
  winningMoves,
} from "@papergenerals/game";
import { describe, expect, it } from "vite-plus/test";
import dict from "@/components/features/content/mikhail-tal.content";
import { CHESS_START_FEN } from "../checkmates/scholars-mate";
import { ALL_FIGURES } from "../figures";
import {
  MIKHAIL_TAL_FIGURES,
  SACRIFICE_ROW_IDS,
  TAL_BENKO_PUZZLE,
  TAL_MILESTONE_IDS,
  TAL_PITFALL_CARDS,
  TAL_PUZZLES,
  TAL_SMYSLOV_GAME,
  TAL_SMYSLOV_PUZZLE,
  TAL_SOURCES,
  talSmyslovMoves,
} from "../players/mikhail-tal";

describe("mikhail tal: Tal vs. Smyslov (1959 Candidates)", () => {
  it("plays cleanly through 26.Bd4 and matches SAN move for move", () => {
    const moves = talSmyslovMoves();
    expect(moves).toHaveLength(51);
    expect(TAL_SMYSLOV_GAME.san).toHaveLength(51);

    const g = gameFromMoves("chess", moves, CHESS_START_FEN);
    expect(g.moves.map((m) => m.notation)).toEqual(TAL_SMYSLOV_GAME.san);
    expect(g.over).toBe(false);
  });

  it("matches Tal–Smyslov puzzle FEN right before 19.Qxf7!", () => {
    const before = gameFromMoves(
      "chess",
      talSmyslovMoves().slice(0, 36),
      CHESS_START_FEN
    );
    expect((before as ChessGame).fen.split(" ").slice(0, 4)).toEqual(
      TAL_SMYSLOV_PUZZLE.fen.split(" ").slice(0, 4)
    );
  });
});

describe("mikhail tal: puzzles are verified", () => {
  it("Tal–Benko puzzle (30.Rh8+! Bxh8 31.Nh7#) has exactly one forced mate in 2", () => {
    expect(winningMoves("chess", TAL_BENKO_PUZZLE.fen, 1)).toHaveLength(0);
    const wins = winningMoves("chess", TAL_BENKO_PUZZLE.fen, 2);
    expect(wins).toHaveLength(1);
    const first = TAL_BENKO_PUZZLE.solution[0]!;
    expect(
      sameSquare(wins[0]!.from!, first.from!) &&
        sameSquare(wins[0]!.to, first.to)
    ).toBe(true);
    const g = gameFromMoves(
      "chess",
      TAL_BENKO_PUZZLE.solution,
      TAL_BENKO_PUZZLE.fen
    );
    expect(g.moves.map((m) => m.notation)).toEqual(["Rh8+", "Bxh8", "Nh7#"]);
    expect(g.reason).toBe("checkmate");
    expect(createGame("chess", TAL_BENKO_PUZZLE.fen).over).toBe(false);
  });

  it("Tal–Smyslov puzzle (19.Qxf7!) plays cleanly to win the queen back with an extra exchange", () => {
    const g = gameFromMoves(
      "chess",
      TAL_SMYSLOV_PUZZLE.solution,
      TAL_SMYSLOV_PUZZLE.fen
    );
    expect(g.moves.map((m) => m.notation)).toEqual([
      "Qxf7",
      "Qa1+",
      "Kd2",
      "Rxf7",
      "Nxf7+",
      "Kg8",
      "Rxa1",
    ]);
    expect(g.over).toBe(false);
    expect(createGame("chess", TAL_SMYSLOV_PUZZLE.fen).over).toBe(false);
  });
});

describe("mikhail tal: data and dictionary line up", () => {
  it("registers all diagrams in ALL_FIGURES", () => {
    const ids = new Set(ALL_FIGURES.map((f) => f.id));
    for (const f of MIKHAIL_TAL_FIGURES) {
      expect(ids.has(f.id), f.id).toBe(true);
      expect(createGame("chess", f.fen).over).toBe(false);
    }
  });

  it("has dictionary entries for every milestone, sacrifice row, puzzle, and pitfall", () => {
    expect(Object.keys(dict.content.story.rows)).toEqual([
      ...TAL_MILESTONE_IDS,
    ]);
    expect(Object.keys(dict.content.sacrifices.rows)).toEqual([
      ...SACRIFICE_ROW_IDS,
    ]);
    expect(Object.keys(dict.content.tryIt.puzzles)).toEqual(
      TAL_PUZZLES.map((p) => p.id)
    );
    expect(Object.keys(dict.content.pitfalls.items)).toEqual(
      TAL_PITFALL_CARDS.map((c) => c.id)
    );
    expect(TAL_SOURCES.length).toBeGreaterThanOrEqual(8);
  });

  it("keeps meta titles within SEO length limits", () => {
    const enTitle = `${dict.content.meta.title.translation.en} · Paper Generals`;
    const zhTitle = `${dict.content.meta.title.translation.zh} · 纸上谈兵`;
    expect(enTitle.length).toBeLessThanOrEqual(60);
    expect(zhTitle.length).toBeLessThanOrEqual(30);
  });
});
