/**
 * /tactics/chess, /tactics/chess/fork and /openings/chess
 * (docs/内容页开发.md): every puzzle passes the 每日一题 checks (one answer
 * that wins a piece, or the only mate that fast), the answers shown are
 * what the rules write, the opening lines replay with the SAN shown, and
 * every picture of a line is the position after its ply.
 */
import { gameFromMoves, parsePgn } from "@papergenerals/game";
import { describe, expect, it } from "vite-plus/test";
import forkWords from "@/components/features/content/tactics-fork.content";
import tacticsWords from "@/components/features/content/tactics-chess.content";
import { lineMoves, OPENING_FIGURES, OPENING_LINES } from "../openings/chess";
import { answerText } from "../puzzles/answer";
import { puzzleProblems } from "../puzzles/check";
import {
  FORK_KINDS,
  FORK_PUZZLES,
  TACTIC_IDS,
  TACTIC_PUZZLES,
  type TacticPuzzle,
} from "../tactics/chess";

const ALL: TacticPuzzle[] = [...Object.values(TACTIC_PUZZLES), ...FORK_PUZZLES];

describe.each(ALL.map((p) => [p.id, p] as const))("puzzle %s", (_, p) => {
  const daily = {
    id: p.id,
    variant: "chess" as const,
    // ★★ win a piece, ★★★ mate in two (★ mate in one).
    level: (p.goal === "material" ? 2 : p.solution.length > 1 ? 3 : 1) as
      | 1
      | 2
      | 3,
    fen: p.fen,
    solution: p.solution,
  };

  it("passes the daily-puzzle checks", () => {
    expect(puzzleProblems(daily)).toEqual([]);
  });

  it("shows the answer the rules write", () => {
    expect(answerText(daily, "en")).toBe(p.answer);
    expect(answerText(daily, "zh")).toBe(p.answer);
  });

  it("starts at move 1, White to move", () => {
    expect(p.fen.endsWith(" w - - 0 1")).toBe(true);
    expect(p.ref).toMatch(/^[0-9A-Za-z]{5,8}$/);
  });
});

describe("words match the data", () => {
  it("tactics are in the order of the puzzles", () => {
    expect(tacticsWords.content.tactics.map((t) => t.id)).toEqual([
      ...TACTIC_IDS,
    ]);
  });

  it("fork kinds and puzzles are in order", () => {
    expect(forkWords.content.kinds.map((k) => k.id)).toEqual([...FORK_KINDS]);
    expect(forkWords.content.puzzles.map((p) => p.id)).toEqual(
      FORK_PUZZLES.map((p) => p.id)
    );
  });
});

describe.each(OPENING_LINES.map((l) => [l.id, l] as const))(
  "opening line %s",
  (_, l) => {
    it("replays with the SAN shown", () => {
      const parsed = parsePgn(l.san.join(" "));
      expect(parsed.san).toEqual(l.san);
      const g = gameFromMoves("chess", lineMoves(l));
      expect(g.moves.map((m) => m.notation)).toEqual(l.san);
      expect(g.over).toBe(false);
    });

    it("draws the positions of its plies", () => {
      const { fens } = parsePgn(l.san.join(" "));
      for (const f of OPENING_FIGURES.filter((x) => x.line === l.id))
        expect(f.fen, f.id).toBe(fens[f.ply]);
    });
  }
);
