/**
 * /players/paul-morphy (project threads/92.md): verifies Louis Paulsen vs.
 * Paul Morphy (1857) move by move against our rules engine, verifies both
 * 「试一试」 puzzles are legal and valid, and checks dictionary / data
 * alignment and SEO title length limits.
 */
import {
  type ChessGame,
  createGame,
  gameFromMoves,
} from "@papergenerals/game";
import { describe, expect, it } from "vite-plus/test";
import dict from "@/components/features/content/paul-morphy.content";
import { CHESS_START_FEN } from "../checkmates/scholars-mate";
import { ALL_FIGURES } from "../figures";
import {
  BAUCHER_SAC_PUZZLE,
  MORPHY_FIGURES,
  MORPHY_PUZZLES,
  MORPHY_SOURCES,
  MORPHY_TIMELINE_IDS,
  OPENING_PRINCIPLES,
  PAULSEN_MORPHY_GAME,
  PAULSEN_QXF3_FIGURE,
  PAULSEN_SAC_PUZZLE,
  paulsenMorphyMoves,
} from "../players/paul-morphy";

describe("Paul Morphy: Paulsen vs. Morphy (1857)", () => {
  it("plays cleanly through all 56 plies and matches SAN move for move", () => {
    const moves = paulsenMorphyMoves();
    expect(moves).toHaveLength(56);
    expect(PAULSEN_MORPHY_GAME.san).toHaveLength(56);

    const g = gameFromMoves("chess", moves, CHESS_START_FEN);
    expect(g.moves.map((m) => m.notation)).toEqual(PAULSEN_MORPHY_GAME.san);
    expect(g.over).toBe(false);
  });

  it("matches the 17...Qxf3!! figure and puzzle FEN after 17.Qa6", () => {
    const beforeSac = gameFromMoves(
      "chess",
      paulsenMorphyMoves().slice(0, 33),
      CHESS_START_FEN
    );
    const expectedPieces = (beforeSac as ChessGame).fen.split(" ").slice(0, 4);
    expect(PAULSEN_QXF3_FIGURE.fen.split(" ").slice(0, 4)).toEqual(
      expectedPieces
    );
    expect(PAULSEN_SAC_PUZZLE.fen.split(" ").slice(0, 4)).toEqual(
      expectedPieces
    );
  });
});

describe("Paul Morphy: puzzles replay cleanly", () => {
  it("Puzzle 1 (17...Qxf3!!) is a legal queen sacrifice", () => {
    expect(createGame("chess", PAULSEN_SAC_PUZZLE.fen).over).toBe(false);
    const g = gameFromMoves(
      "chess",
      PAULSEN_SAC_PUZZLE.solution,
      PAULSEN_SAC_PUZZLE.fen
    );
    expect(g.moves.map((m) => m.notation)).toEqual(["Qxf3"]);
  });

  it("Puzzle 2 (25.Rxh6+! Kxh6 26.Rd3) replays cleanly", () => {
    expect(createGame("chess", BAUCHER_SAC_PUZZLE.fen).over).toBe(false);
    const g = gameFromMoves(
      "chess",
      BAUCHER_SAC_PUZZLE.solution,
      BAUCHER_SAC_PUZZLE.fen
    );
    expect(g.moves.map((m) => m.notation)).toEqual(["Rxh6+", "Kxh6", "Rd3"]);
  });
});

describe("Paul Morphy: data and dictionary line up", () => {
  it("registers all diagrams in ALL_FIGURES", () => {
    const ids = new Set(ALL_FIGURES.map((f) => f.id));
    for (const f of MORPHY_FIGURES) {
      expect(ids.has(f.id), f.id).toBe(true);
      expect(createGame("chess", f.fen).over).toBe(false);
    }
  });

  it("has dictionary entries for every timeline row, principle and puzzle", () => {
    expect(Object.keys(dict.content.story.rows)).toEqual([
      ...MORPHY_TIMELINE_IDS,
    ]);
    expect(Object.keys(dict.content.principles.items)).toEqual(
      OPENING_PRINCIPLES.map((p) => p.id)
    );
    expect(Object.keys(dict.content.tryIt.puzzles)).toEqual(
      MORPHY_PUZZLES.map((p) => p.id)
    );
    expect(MORPHY_SOURCES.length).toBeGreaterThanOrEqual(8);
  });

  it("keeps meta titles within SEO length limits", () => {
    const enTitle = `${dict.content.meta.title.translation.en} · Paper Generals`;
    const zhTitle = `${dict.content.meta.title.translation.zh} · 纸上谈兵`;
    expect(enTitle.length).toBeLessThanOrEqual(60);
    expect(zhTitle.length).toBeLessThanOrEqual(30);
  });
});
