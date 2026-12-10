/**
 * 第三批 C (project threads/35.md): the data behind /chess-piece-values,
 * /chess-terms, /chess-for-kids and the cheat sheets — written SAN is the
 * rules', the 「试一试」 boards have one answer, the glossary is A–Z with
 * unique anchors and its diagrams exist.
 */
import {
  createGame,
  gameFromMoves,
  sameSquare,
  winningMoves,
} from "@papergenerals/game";
import { describe, expect, it } from "vite-plus/test";
import terms from "@/components/features/content/chess-terms.content";
import { CHESS_KIDS_PUZZLE } from "../chess-kids";
import { TERM_CN, TERM_FIGURES } from "../chess-terms";
import { ALL_FIGURES } from "../figures";
import { TRADE_PUZZLES, TRADE_QUESTIONS } from "../piece-values";
import { puzzleProblems } from "../puzzles/check";

describe("piece values", () => {
  it.each(TRADE_QUESTIONS.map((q) => [q.id, q] as const))(
    "%s: the trade is legal, captures, and its SAN is the rules'",
    (_, q) => {
      const game = gameFromMoves(q.variant, [q.move], q.fen);
      const played = game.moves[0]!;
      expect(played.captured, "captures").toBeTruthy();
      if (q.san) expect(played.notation).toBe(q.san);
    }
  );

  it.each(TRADE_PUZZLES.map((p) => [p.id, p] as const))(
    "%s: wins a piece like a daily ★★ puzzle (only answer)",
    (_, p) => {
      expect(
        puzzleProblems({
          id: p.id,
          variant: p.variant as "chess" | "xiangqi",
          level: 2,
          fen: p.fen,
          solution: p.solution,
        })
      ).toEqual([]);
      if (p.san)
        expect(
          gameFromMoves(p.variant, p.solution, p.fen).moves[0]!.notation
        ).toBe(p.san);
    }
  );
});

describe("chess for kids", () => {
  it("its puzzle is a mate in one with one answer, written as the rules write it", () => {
    const p = CHESS_KIDS_PUZZLE;
    const after = gameFromMoves(p.variant, p.solution, p.fen);
    expect(after.over).toBe(true);
    expect(after.reason).toBe("checkmate");
    expect(after.result).toBe(createGame(p.variant, p.fen).turn);
    expect(after.moves[0]!.notation).toBe(p.san);
    const wins = winningMoves(p.variant, p.fen, 1);
    expect(wins).toHaveLength(1);
    expect(sameSquare(wins[0]!.to, p.solution[0]!.to)).toBe(true);
  });
});

describe("chess terms", () => {
  const items = terms.content.items;

  it("are in A–Z order of the English word, with unique anchors", () => {
    const words = items.map((i) => i.word.toLowerCase());
    expect(words).toEqual([...words].sort((a, b) => a.localeCompare(b, "en")));
    const ids = items.map((i) => i.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  });

  it("has a Chinese name for every term (and only for those)", () => {
    expect(Object.keys(TERM_CN).sort()).toEqual(items.map((i) => i.id).sort());
  });

  it("has 60–80 terms", () => {
    expect(items.length).toBeGreaterThanOrEqual(60);
    expect(items.length).toBeLessThanOrEqual(80);
  });

  it("shows diagrams that exist, for terms that exist", () => {
    const ids = new Set(items.map((i) => i.id));
    for (const [term, figure] of Object.entries(TERM_FIGURES)) {
      expect(ids.has(term), term).toBe(true);
      expect(
        ALL_FIGURES.some((f) => f.id === figure),
        figure
      ).toBe(true);
    }
  });
});
