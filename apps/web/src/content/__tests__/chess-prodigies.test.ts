/**
 * /players/chess-prodigies (project threads/73.md): verifies Magnus Carlsen
 * (13) vs. Sipke Ernst (2004) move by move against our rules engine, verifies
 * both 「试一试」 puzzles have unique forced checkmates, and checks dictionary
 * / data alignment.
 */
import {
  type ChessGame,
  createGame,
  gameFromMoves,
  sameSquare,
  winningMoves,
} from "@papergenerals/game";
import { describe, expect, it } from "vite-plus/test";
import dict from "@/components/features/content/chess-prodigies.content";
import { CHESS_START_FEN } from "../checkmates/scholars-mate";
import { ALL_FIGURES } from "../figures";
import {
  CARLSEN_ERNST_GAME,
  CARLSEN_MATE_PUZZLE,
  carlsenErnstMoves,
  GM_RECORD_IDS,
  POLGAR_MATE_PUZZLE,
  PRODIGY_CARDS,
  PRODIGY_FIGURES,
  PRODIGY_PUZZLES,
  PRODIGY_SOURCES,
} from "../players/chess-prodigies";

describe("chess prodigies: Carlsen vs. Ernst (2004)", () => {
  it("plays cleanly to checkmate and matches SAN move for move", () => {
    const moves = carlsenErnstMoves();
    expect(moves).toHaveLength(57);
    expect(CARLSEN_ERNST_GAME.san).toHaveLength(57);

    const g = gameFromMoves("chess", moves, CHESS_START_FEN);
    expect(g.moves.map((m) => m.notation)).toEqual(CARLSEN_ERNST_GAME.san);
    expect(g.reason).toBe("checkmate");
    expect(g.result).toBe("r");
  });

  it("matches Carlsen mate puzzle FEN before the final move 29.Qd7#", () => {
    const before = gameFromMoves(
      "chess",
      carlsenErnstMoves().slice(0, -1),
      CHESS_START_FEN
    );
    expect((before as ChessGame).fen.split(" ").slice(0, 4)).toEqual(
      CARLSEN_MATE_PUZZLE.fen.split(" ").slice(0, 4)
    );
  });
});

describe("chess prodigies: puzzles have unique forced mates", () => {
  it("Carlsen puzzle (29.Qd7#) has exactly one mate in 1", () => {
    const wins = winningMoves("chess", CARLSEN_MATE_PUZZLE.fen, 1);
    expect(wins).toHaveLength(1);
    const answer = CARLSEN_MATE_PUZZLE.solution[0]!;
    expect(
      sameSquare(wins[0]!.from!, answer.from!) &&
        sameSquare(wins[0]!.to, answer.to)
    ).toBe(true);
    const g = gameFromMoves(
      "chess",
      CARLSEN_MATE_PUZZLE.solution,
      CARLSEN_MATE_PUZZLE.fen
    );
    expect(g.reason).toBe("checkmate");
    expect(createGame("chess", CARLSEN_MATE_PUZZLE.fen).over).toBe(false);
  });

  it("Polgár puzzle (1.Qe8+ Kg7 2.Nf5#) has exactly one forced mate in 2", () => {
    expect(winningMoves("chess", POLGAR_MATE_PUZZLE.fen, 1)).toHaveLength(0);
    const wins = winningMoves("chess", POLGAR_MATE_PUZZLE.fen, 2);
    expect(wins).toHaveLength(1);
    const first = POLGAR_MATE_PUZZLE.solution[0]!;
    expect(
      sameSquare(wins[0]!.from!, first.from!) &&
        sameSquare(wins[0]!.to, first.to)
    ).toBe(true);
    const g = gameFromMoves(
      "chess",
      POLGAR_MATE_PUZZLE.solution,
      POLGAR_MATE_PUZZLE.fen
    );
    expect(g.moves.map((m) => m.notation)).toEqual(["Qe8+", "Kg7", "Nf5#"]);
    expect(g.reason).toBe("checkmate");
    expect(createGame("chess", POLGAR_MATE_PUZZLE.fen).over).toBe(false);
  });
});

describe("chess prodigies: data and dictionary line up", () => {
  it("registers all diagrams in ALL_FIGURES", () => {
    const ids = new Set(ALL_FIGURES.map((f) => f.id));
    for (const f of PRODIGY_FIGURES) {
      expect(ids.has(f.id), f.id).toBe(true);
      expect(createGame("chess", f.fen).over).toBe(false);
    }
  });

  it("has dictionary entries for every record, story card and puzzle", () => {
    expect(Object.keys(dict.content.records.rows)).toEqual([...GM_RECORD_IDS]);
    expect(Object.keys(dict.content.stories.items)).toEqual(
      PRODIGY_CARDS.map((c) => c.id)
    );
    expect(Object.keys(dict.content.tryIt.puzzles)).toEqual(
      PRODIGY_PUZZLES.map((p) => p.id)
    );
    expect(PRODIGY_SOURCES.length).toBeGreaterThanOrEqual(8);
  });

  it("keeps meta titles within SEO length limits", () => {
    const enTitle = `${dict.content.meta.title.translation.en} · Paper Generals`;
    const zhTitle = `${dict.content.meta.title.translation.zh} · 纸上谈兵`;
    expect(enTitle.length).toBeLessThanOrEqual(60);
    expect(zhTitle.length).toBeLessThanOrEqual(30);
  });
});
