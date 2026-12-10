/**
 * /players/judit-polgar (project threads/91.md): verifies Judit Polgár vs.
 * Garry Kasparov (Moscow 2002) move by move against our rules engine, verifies
 * both 「试一试」 puzzles have unique forced checkmates, and checks dictionary
 * / data alignment and SEO title length limits.
 */
import {
  type ChessGame,
  createGame,
  gameFromMoves,
  sameSquare,
  winningMoves,
} from "@papergenerals/game";
import { describe, expect, it } from "vite-plus/test";
import dict from "@/components/features/content/judit-polgar.content";
import { CHESS_START_FEN } from "../checkmates/scholars-mate";
import { ALL_FIGURES } from "../figures";
import {
  CHAMPION_IDS,
  LESSON_CARDS,
  POLGAR_CHILINGIROVA_PUZZLE,
  POLGAR_FIGURES,
  POLGAR_KASPAROV_FIGURE,
  POLGAR_KASPAROV_GAME,
  POLGAR_OVIEDO_PUZZLE,
  POLGAR_PUZZLES,
  POLGAR_SOURCES,
  polgarKasparovMoves,
} from "../players/judit-polgar";

describe("judit polgar: Polgár vs. Kasparov (Moscow 2002)", () => {
  it("plays cleanly through all 84 plies and matches SAN move for move", () => {
    const moves = polgarKasparovMoves();
    expect(moves).toHaveLength(84);
    expect(POLGAR_KASPAROV_GAME.san).toHaveLength(84);

    const g = gameFromMoves("chess", moves, CHESS_START_FEN);
    expect(g.moves.map((m) => m.notation)).toEqual(POLGAR_KASPAROV_GAME.san);
  });

  it("matches the 30.Re6 turning-point diagram FEN after 29...cxd6", () => {
    const before30 = gameFromMoves(
      "chess",
      polgarKasparovMoves().slice(0, 58),
      CHESS_START_FEN
    );
    expect((before30 as ChessGame).fen.split(" ").slice(0, 4)).toEqual(
      POLGAR_KASPAROV_FIGURE.fen.split(" ").slice(0, 4)
    );
  });
});

describe("judit polgar: puzzles have unique forced mates", () => {
  it("Oviedo 1992 puzzle (24...Qa3#) has exactly one mate in 1", () => {
    const wins = winningMoves("chess", POLGAR_OVIEDO_PUZZLE.fen, 1);
    expect(wins).toHaveLength(1);
    const answer = POLGAR_OVIEDO_PUZZLE.solution[0]!;
    expect(
      sameSquare(wins[0]!.from!, answer.from!) &&
        sameSquare(wins[0]!.to, answer.to)
    ).toBe(true);
    const g = gameFromMoves(
      "chess",
      POLGAR_OVIEDO_PUZZLE.solution,
      POLGAR_OVIEDO_PUZZLE.fen
    );
    expect(g.moves.map((m) => m.notation)).toEqual(["Qa3#"]);
    expect(g.reason).toBe("checkmate");
    expect(createGame("chess", POLGAR_OVIEDO_PUZZLE.fen).over).toBe(false);
  });

  it("Thessaloniki 1988 puzzle (18.Bh6+ Kg8 19.Re8#) has exactly one forced mate in 2", () => {
    expect(
      winningMoves("chess", POLGAR_CHILINGIROVA_PUZZLE.fen, 1)
    ).toHaveLength(0);
    const wins = winningMoves("chess", POLGAR_CHILINGIROVA_PUZZLE.fen, 2);
    expect(wins).toHaveLength(1);
    const first = POLGAR_CHILINGIROVA_PUZZLE.solution[0]!;
    expect(
      sameSquare(wins[0]!.from!, first.from!) &&
        sameSquare(wins[0]!.to, first.to)
    ).toBe(true);
    const g = gameFromMoves(
      "chess",
      POLGAR_CHILINGIROVA_PUZZLE.solution,
      POLGAR_CHILINGIROVA_PUZZLE.fen
    );
    expect(g.moves.map((m) => m.notation)).toEqual(["Bh6+", "Kg8", "Re8#"]);
    expect(g.reason).toBe("checkmate");
    expect(createGame("chess", POLGAR_CHILINGIROVA_PUZZLE.fen).over).toBe(
      false
    );
  });
});

describe("judit polgar: data and dictionary line up", () => {
  it("registers all diagrams in ALL_FIGURES", () => {
    const ids = new Set(ALL_FIGURES.map((f) => f.id));
    for (const f of POLGAR_FIGURES) {
      expect(ids.has(f.id), f.id).toBe(true);
      expect(createGame("chess", f.fen).over).toBe(false);
    }
  });

  it("has dictionary entries for every champion, lesson card, and puzzle", () => {
    expect(Object.keys(dict.content.champions.rows)).toEqual([...CHAMPION_IDS]);
    expect(Object.keys(dict.content.lessons.items)).toEqual(
      LESSON_CARDS.map((c) => c.id)
    );
    expect(Object.keys(dict.content.tryIt.puzzles)).toEqual(
      POLGAR_PUZZLES.map((p) => p.id)
    );
    expect(POLGAR_SOURCES.length).toBeGreaterThanOrEqual(8);
  });

  it("keeps meta titles within SEO length limits", () => {
    const enTitle = `${dict.content.meta.title.translation.en} · Paper Generals`;
    const zhTitle = `${dict.content.meta.title.translation.zh} · 纸上谈兵`;
    expect(enTitle.length).toBeLessThanOrEqual(60);
    expect(zhTitle.length).toBeLessThanOrEqual(30);
  });
});
