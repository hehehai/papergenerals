/**
 * /chess-strategy-for-beginners (第五批, threads/62.md): the 「试一试」
 * boards pass the 每日一题 checks (one answer that wins a piece, or the
 * only mate), the answers shown are what the rules write, the lichess
 * puzzles aren't used elsewhere on the site, every legal move of the
 * back-rank defence is in one group (bad ones answered as the words say),
 * the knight pictures dot the knight's real moves, and the dictionary
 * matches the data. Which defences hold and what the pictures claim were
 * judged by Stockfish (threads/62-files/engine.md), not re-run here.
 */
import { createGame, type Move, sameSquare } from "@papergenerals/game";
import { describe, expect, it } from "vite-plus/test";
import words from "@/components/features/content/chess-strategy.content";
import { uciMove } from "../checkmates/scholars-mate";
import { sq } from "../coords";
import { answerText } from "../puzzles/answer";
import { fenOf, puzzleProblems } from "../puzzles/check";
import dailyChess from "../puzzles/chess.json";
import {
  STRATEGY_BLOCKS,
  STRATEGY_DEFEND,
  STRATEGY_FIGURES,
  STRATEGY_TRIES,
} from "../strategy";
import { FORK_PUZZLES, TACTIC_PUZZLES } from "../tactics/chess";
import { LINE_PAGES } from "../tactics/lines";

const c = words.content;
const FILES = "abcdefgh";
const name = ([x, y]: readonly number[]) => `${FILES[x]}${y! + 1}`;

/** Every legal move of the side to move, as UCI (promotions once). */
function legalUci(fen: string): string[] {
  const g = createGame("chess", fen);
  const out: string[] = [];
  for (let y = 0; y < 8; y++)
    for (let x = 0; x < 8; x++) {
      if (g.board[y]![x]?.side !== g.turn) continue;
      for (const to of g.legalTargets([x, y]))
        out.push(`${name([x, y])}${name(to)}`);
    }
  return out;
}

describe.each(STRATEGY_TRIES.map((t) => [t.id, t] as const))(
  "try %s",
  (_, t) => {
    const daily = {
      id: t.id,
      variant: "chess" as const,
      level: (t.goal === "material" ? 2 : 1) as 1 | 2,
      fen: t.fen,
      solution: t.solution,
    };

    it("passes the daily-puzzle checks", () => {
      expect(puzzleProblems(daily)).toEqual([]);
    });

    it("shows the answer the rules write", () => {
      expect(answerText(daily, "en")).toBe(t.answer);
    });

    it("draws the opponent's last move onto a piece that is there", () => {
      if (!t.lastMove) return;
      const g = createGame("chess", t.fen);
      const [x, y] = t.lastMove.to;
      expect(g.board[y]![x]?.side).not.toBe(g.turn);
      const [fx, fy] = t.lastMove.from!;
      expect(g.board[fy]![fx]).toBeFalsy();
    });
  }
);

describe("lichess puzzles", () => {
  it("are not used on another page or in the daily puzzles", () => {
    const old = new Set<string>([
      ...[...Object.values(TACTIC_PUZZLES), ...FORK_PUZZLES].map((p) => p.ref),
      ...Object.values(LINE_PAGES).flatMap((page) =>
        page.puzzles.map((p) => p.ref)
      ),
      ...(dailyChess.puzzles as { ref?: string }[]).flatMap((p) =>
        p.ref ? [p.ref] : []
      ),
    ]);
    for (const t of STRATEGY_TRIES)
      if (t.ref) expect(old.has(t.ref), t.ref).toBe(false);
  });
});

describe("back-rank defence", () => {
  const d = STRATEGY_DEFEND;

  it("every legal move is in exactly one group, and the answer is good", () => {
    const grouped = d.groups.flatMap((g) => g.moves);
    expect([...grouped].sort()).toEqual(legalUci(d.fen).sort());
    expect(new Set(grouped).size).toBe(grouped.length);
    expect(d.groups.find((g) => g.moves.includes(d.best))?.good).toBe(true);
  });

  it("bad moves are answered legally, and the mates are mates", () => {
    for (const gr of d.groups) {
      if (gr.good) expect(gr.reply).toBeUndefined();
      else expect(gr.reply).toBeDefined();
      for (const m of gr.moves) {
        const g = createGame("chess", d.fen);
        expect(g.play(uciMove(m), g.turn).ok, m).toBe(true);
        if (!gr.reply) continue;
        expect(g.play(uciMove(gr.reply), g.turn).ok, `${m} ${gr.reply}`).toBe(
          true
        );
        if (gr.replyMates)
          expect(g.reason, `${m} ${gr.reply}`).toBe("checkmate");
      }
    }
  });

  it("without a defence, ...Re1 is mate (the threat the words name)", () => {
    const g = createGame("chess", d.fen.replace(" w ", " b "));
    expect(g.play(uciMove("e8e1"), g.turn).ok).toBe(true);
    expect(g.reason).toBe("checkmate");
  });

  it("the answer is written as the rules write it", () => {
    const g = createGame("chess", d.fen);
    expect(g.play(uciMove(d.best), g.turn).ok).toBe(true);
    expect(`1. ${g.moves.at(-1)!.notation}`).toBe(d.bestSan);
  });
});

describe("pictures", () => {
  it.each(["strategy-knight-center", "strategy-knight-rim"])(
    "%s dots exactly the knight's moves",
    (id) => {
      const f = STRATEGY_FIGURES.find((x) => x.id === id)!;
      const g = createGame("chess", f.fen);
      const knight = id.endsWith("center") ? sq("d4") : sq("a4");
      const moves = g.legalTargets(knight).map(name).sort();
      const dots = f.marks!.flatMap((m) =>
        m.kind === "dots" ? m.at.map(name) : []
      );
      expect(dots.sort()).toEqual(moves);
      expect(moves).toHaveLength(id.endsWith("center") ? 8 : 4);
    }
  );

  it("the hanging knight is free and the pawn wins it", () => {
    const hanging = STRATEGY_FIGURES.find((x) => x.id === "strategy-hanging")!;
    const g = createGame("chess", hanging.fen);
    expect(g.play(uciMove("b7e4"), g.turn).ok).toBe(true);
    // Nothing of White's can take back on e4.
    expect(legalUci(fenOf(g)).filter((m) => m.endsWith("e4"))).toEqual([]);
    const pawn = STRATEGY_FIGURES.find((x) => x.id === "strategy-pawn-attack")!;
    const p = createGame("chess", pawn.fen);
    expect(p.play(uciMove("d5e4"), p.turn).ok).toBe(true);
    expect(p.play(uciMove("d3e4"), p.turn).ok).toBe(true);
  });
});

describe("words match the data", () => {
  const sections = c.sections.map((s) => s.id as string);

  it("has words for every picture and board", () => {
    expect(Object.keys(c.figures).sort()).toEqual(
      STRATEGY_FIGURES.map((f) => f.id).sort()
    );
    expect(Object.keys(c.tries).sort()).toEqual(
      [...STRATEGY_TRIES.map((t) => t.id), STRATEGY_DEFEND.id].sort()
    );
    expect(Object.keys(c.groups).sort()).toEqual(
      [...new Set(STRATEGY_DEFEND.groups.map((g) => g.key))].sort()
    );
  });

  it("puts blocks only in sections that exist", () => {
    for (const id of Object.keys(STRATEGY_BLOCKS))
      expect(sections, id).toContain(id);
  });

  it("lists 10 tips, each pointing at a section", () => {
    expect(c.tips).toHaveLength(10);
    for (const tip of c.tips) expect(sections).toContain(tip.to);
  });

  it("asks 5 to 8 quick questions and ends with what next", () => {
    expect(c.quick.length).toBeGreaterThanOrEqual(5);
    expect(c.quick.length).toBeLessThanOrEqual(8);
    expect(sections.at(-1)).toBe("next");
  });

  it("each try heading's goal matches the data (a mate says mate)", () => {
    const team = STRATEGY_TRIES.find((t) => t.id === "strategy-try-team")!;
    expect(team.goal).toBe("mate");
    const move: Move = uciMove("d4g7");
    expect(sameSquare(team.solution[0]!.to, move.to)).toBe(true);
  });
});
