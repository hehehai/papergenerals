/**
 * Fourth batch B (project threads/50.md): /tactics/chess/pin, /skewer,
 * /discovered-attack and /endgames/chess/king-and-queen.
 *
 * - Every tactics puzzle passes the 每日一题 checks (the only move that wins
 *   a piece, or the only mate that fast) and shows the SAN the rules write.
 * - The dictionaries line up with the data (sections, pictures, puzzles).
 * - King and queen: the replay is legal, written as shown, defended
 *   only by king moves and ends in mate; the pictures are its positions;
 *   the mates are mates and the stalemates stalemates; each puzzle has one
 *   mating move and exactly the stalemating moves listed; the marks say
 *   which squares the king can reach.
 *
 * Strong-engine and tablebase judgements are recorded in the project's
 * threads/50-files/, not re-run here.
 */
import {
  createGame,
  gameFromMoves,
  type Move,
  sameSquare,
  winningMoves,
} from "@papergenerals/game";
import { describe, expect, it } from "vite-plus/test";
import pinWords from "@/components/features/content/tactics-pin.content";
import skewerWords from "@/components/features/content/tactics-skewer.content";
import discoveredWords from "@/components/features/content/tactics-discovered.content";
import kqWords from "@/components/features/content/king-and-queen.content";
import { aiSideAfter } from "@/components/features/content/ai-link";
import { cmv } from "../coords";
import {
  KQK_FIGURES,
  KQK_LINE,
  KQK_PRACTICE,
  KQK_PUZZLES,
  KQK_STALEMATES,
  kqkLineMoves,
} from "../endgames/king-and-queen";
import { answerText } from "../puzzles/answer";
import { fenOf, puzzleProblems } from "../puzzles/check";
import { LINE_PAGES } from "../tactics/lines";
import { TACTIC_PUZZLES, FORK_PUZZLES } from "../tactics/chess";

const WORDS = {
  pin: pinWords,
  skewer: skewerWords,
  "discovered-attack": discoveredWords,
} as const;

describe.each(Object.entries(LINE_PAGES))("%s", (id, page) => {
  const words = WORDS[id as keyof typeof WORDS].content;

  it.each(page.puzzles.map((p) => [p.id, p] as const))(
    "puzzle %s passes the daily-puzzle checks",
    (_, p) => {
      const daily = {
        id: p.id,
        variant: "chess" as const,
        level: (p.goal === "material" ? 2 : 3) as 2 | 3,
        fen: p.fen,
        solution: p.solution,
      };
      expect(puzzleProblems(daily)).toEqual([]);
      expect(answerText(daily, "en")).toBe(p.answer);
      expect(answerText(daily, "zh")).toBe(p.answer);
      expect(p.fen.endsWith(" w - - 0 1")).toBe(true);
      expect(p.ref).toMatch(/^[0-9A-Za-z]{5,8}$/);
    }
  );

  it("has words for its sections, pictures and puzzles, in order", () => {
    expect(words.sections.map((s) => s.id)).toEqual(page.sections);
    expect(words.figures.map((f) => f.id)).toEqual(
      page.figures.map((f) => f.figure.id)
    );
    expect(words.puzzles.map((p) => p.id)).toEqual(
      page.puzzles.map((p) => p.id)
    );
    for (const f of page.figures) {
      const s = words.sections.find((x) => x.id === f.section);
      expect(s, f.figure.id).toBeDefined();
      expect(f.after, f.figure.id).toBeLessThanOrEqual(s!.paragraphs.length);
    }
    expect(words.quick.length).toBeGreaterThanOrEqual(5);
    expect(words.quick.length).toBeLessThanOrEqual(8);
  });

  it("draws legal positions, with the last move's piece in place", () => {
    for (const { figure } of page.figures) {
      const g = createGame("chess", figure.fen);
      expect(g.over, figure.id).toBe(false);
      if (figure.lastMove) {
        const [x, y] = figure.lastMove.to;
        expect(g.board[y]![x], figure.id).toBeTruthy();
      }
    }
  });

  it("uses puzzles of its own (not those of /tactics/chess or the fork page)", () => {
    const old = new Set(
      [...Object.values(TACTIC_PUZZLES), ...FORK_PUZZLES].map((p) => p.ref)
    );
    for (const p of page.puzzles) expect(old.has(p.ref), p.ref).toBe(false);
  });
});

/** Every legal move of the side to move. */
function legalMoves(fen: string): Move[] {
  const g = createGame("chess", fen);
  const out: Move[] = [];
  for (let y = 0; y < 8; y++)
    for (let x = 0; x < 8; x++) {
      if (g.board[y]![x]?.side !== g.turn) continue;
      for (const to of g.legalTargets([x, y])) out.push({ from: [x, y], to });
    }
  return out;
}
const uci = (m: Move) =>
  `${"abcdefgh"[m.from![0]]}${m.from![1] + 1}${"abcdefgh"[m.to[0]]}${m.to[1] + 1}`;
const board = (fen: string) => fen.split(" ").slice(0, 2).join(" ");

describe("/endgames/chess/king-and-queen", () => {
  const moves = kqkLineMoves();
  const fenAfter = (ply: number) =>
    fenOf(gameFromMoves("chess", moves.slice(0, ply), KQK_LINE.figure.fen));

  it("replays the method as written and ends in mate", () => {
    const g = gameFromMoves("chess", moves, KQK_LINE.figure.fen);
    expect(g.moves.map((m) => m.notation)).toEqual([...KQK_LINE.san]);
    expect(g.reason).toBe("checkmate");
    expect(Math.ceil(moves.length / 2)).toBe(KQK_LINE.moves);
  });

  it("shows the replay's positions in its pictures", () => {
    expect(board(KQK_FIGURES.knight.fen)).toBe(board(fenAfter(1)));
    expect(board(KQK_FIGURES.push.fen)).toBe(board(fenAfter(5)));
    expect(board(KQK_FIGURES.hold.fen)).toBe(board(fenAfter(7)));
    expect(board(KQK_FIGURES.mateNext.fen)).toBe(board(fenAfter(19)));
    // Qf7?? instead of 4.Qd7: the corner stalemate.
    expect(
      board(
        fenOf(
          gameFromMoves(
            "chess",
            [...moves.slice(0, 6), cmv("e6f7")],
            KQK_LINE.figure.fen
          )
        )
      )
    ).toBe(board(KQK_FIGURES.stalemateCorner.fen));
  });

  it("draws mates and stalemates", () => {
    for (const f of [KQK_FIGURES.mateNext, KQK_FIGURES.mateEdge])
      expect(createGame("chess", f.fen).reason, f.id).toBe("checkmate");
    for (const f of [KQK_FIGURES.stalemateCorner, KQK_FIGURES.stalemateEdge])
      expect(createGame("chess", f.fen).reason, f.id).toBe("stalemate");
  });

  it("marks the king's squares: dots where it can go, crosses where it can't", () => {
    for (const f of [KQK_FIGURES.knight, KQK_FIGURES.push, KQK_FIGURES.hold]) {
      const targets = legalMoves(f.fen).map((m) => uci(m).slice(2));
      const dots = (f.marks ?? []).find((m) => m.kind === "dots");
      const crosses = (f.marks ?? []).filter((m) => m.kind === "cross");
      const names = (at: unknown) =>
        (at as [number, number][]).map(([x, y]) => `${"abcdefgh"[x]}${y + 1}`);
      expect(
        names((dots as { at: unknown }).at).sort(),
        `${f.id}: dots`
      ).toEqual(targets.sort());
      for (const c of crosses)
        for (const n of names((c as { at: unknown }).at))
          expect(targets, `${f.id}: ${n} crossed`).not.toContain(n);
    }
  });

  it.each(Object.entries(KQK_PUZZLES))(
    "puzzle %s: one mate, and exactly the stalemates listed",
    (key, p) => {
      const g = gameFromMoves("chess", p.solution, p.fen);
      expect(g.reason).toBe("checkmate");
      expect(g.moves.map((m) => m.notation)).toEqual([p.san]);
      const wins = winningMoves("chess", p.fen, 1);
      expect(wins).toHaveLength(1);
      expect(
        sameSquare(wins[0]!.from!, p.solution[0]!.from!) &&
          sameSquare(wins[0]!.to, p.solution[0]!.to)
      ).toBe(true);
      const stale = legalMoves(p.fen)
        .filter(
          (m) => gameFromMoves("chess", [m], p.fen).reason === "stalemate"
        )
        .map(uci)
        .sort();
      expect(stale).toEqual(
        [...KQK_STALEMATES[key as keyof typeof KQK_STALEMATES]].sort()
      );
    }
  );

  it("practice positions are legal, White to move, not over", () => {
    for (const { figure } of KQK_PRACTICE) {
      const g = createGame("chess", figure.fen);
      expect(g.over, figure.id).toBe(false);
      expect(figure.fen.split(" ")[1], figure.id).toBe("w");
    }
  });

  it("has words for every picture, puzzle and practice position", () => {
    const c = kqWords.content;
    expect(Object.keys(c.figures).sort()).toEqual(
      Object.keys(KQK_FIGURES).sort()
    );
    expect(Object.keys(c.puzzles).sort()).toEqual(
      Object.keys(KQK_PUZZLES).sort()
    );
    for (const p of KQK_PRACTICE) expect(c.practice[p.id]).toBeDefined();
    expect(c.quick.length).toBeGreaterThanOrEqual(5);
    expect(c.quick.length).toBeLessThanOrEqual(8);
  });
});

describe("the play-on-against-the-computer link after a board (aiSideAfter)", () => {
  it("a solved win-a-piece puzzle goes on with the solver, not the side to move", () => {
    // White solved it; Black is to move in the final position.
    expect(aiSideAfter("puzzle", "r", "b")).toBe("r");
    // A Black-to-move puzzle stays with Black.
    expect(aiSideAfter("puzzle", "b", "r")).toBe("b");
  });

  it("a defence goes on with the defender (/checkmates/chess/scholars-mate)", () => {
    expect(aiSideAfter("defend", "b", "r")).toBe("b");
    expect(aiSideAfter("defend", "b", "b")).toBe("b");
  });

  it("a replay goes on with the side to move", () => {
    expect(aiSideAfter("replay", "r", "b")).toBe("b");
    expect(aiSideAfter("replay", "r", "r")).toBe("r");
  });
});
