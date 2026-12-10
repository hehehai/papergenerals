/**
 * /openings/chess/italian-game (第五批, project threads/63.md): the lines
 * replay with the SAN shown, every picture is the position after its ply,
 * every legal move of the two defence boards is answered exactly once
 * (good ones without a reply, bad ones with a legal reply), the puzzle
 * passes the 每日一题 checks, and the dictionary lines up with the data.
 * Which defences are good was decided with Stockfish (the record is in the
 * project's threads/63-files/engine.md), not re-run here.
 */
import {
  type ChessGame,
  createGame,
  gameFromMoves,
  type Move,
  parsePgn,
} from "@papergenerals/game";
import { describe, expect, it } from "vite-plus/test";
import words from "@/components/features/content/italian-game.content";
import { cmv } from "../coords";
import { figureById } from "../figures";
import {
  ITALIAN_ALL_FIGURES,
  ITALIAN_BLOCKS,
  ITALIAN_DEFENDS,
  ITALIAN_FIGURE_IDS,
  ITALIAN_FIGURES,
  ITALIAN_LINES,
  ITALIAN_PUZZLE,
  ITALIAN_REPLAYS,
} from "../openings/italian-game";
import { answerText } from "../puzzles/answer";
import { puzzleProblems } from "../puzzles/check";

const START = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
const files = "abcdefgh";
const uci = (m: Move) =>
  `${files[m.from![0]]}${m.from![1] + 1}${files[m.to[0]]}${m.to[1] + 1}`;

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

describe.each(ITALIAN_LINES.map((l) => [l.id, l] as const))(
  "line %s",
  (_, l) => {
    it("replays with the SAN shown", () => {
      expect(parsePgn(l.san.join(" ")).san).toEqual(l.san);
      const g = gameFromMoves("chess", l.uci.split(" ").map(cmv), START);
      expect(g.moves.map((m) => m.notation)).toEqual(l.san);
      // Only the Shilling trap ends (in mate).
      expect(g.over).toBe(l.id === "shilling");
      if (l.id === "shilling") expect(g.reason).toBe("checkmate");
    });

    it("draws the positions of its plies", () => {
      const { fens } = parsePgn(l.san.join(" "));
      for (const f of ITALIAN_FIGURES.filter((x) => x.line === l.id))
        expect(f.fen, f.id).toBe(fens[f.ply]);
    });
  }
);

describe("defence boards", () => {
  it.each(ITALIAN_DEFENDS.map((p) => [p.id, p] as const))(
    "%s: the line reaches the puzzle",
    (_, p) => {
      const g = gameFromMoves("chess", p.line.map(cmv), START);
      expect((g as ChessGame).fen).toBe(p.fen);
    }
  );

  it.each(ITALIAN_DEFENDS.map((p) => [p.id, p] as const))(
    "%s: every legal move is in exactly one group",
    (_, p) => {
      const legal = legalMoves(p.fen).map(uci);
      const grouped = p.groups.flatMap((gr) => gr.moves);
      expect([...grouped].sort()).toEqual([...legal].sort());
      expect(new Set(grouped).size).toBe(grouped.length);
      expect(p.groups.find((gr) => gr.moves.includes(p.best))?.good).toBe(true);
      const game = gameFromMoves("chess", [cmv(p.best)], p.fen);
      expect(`${p.fen.split(" ")[5]}...${game.moves[0]!.notation}`).toBe(
        p.bestSan
      );
    }
  );

  it.each(ITALIAN_DEFENDS.map((p) => [p.id, p] as const))(
    "%s: the bad groups' replies are legal, and the mates are mates",
    (_, p) => {
      for (const gr of p.groups) {
        if (gr.good) expect(gr.reply).toBeUndefined();
        else expect(gr.reply, gr.key).toBeDefined();
        for (const m of gr.moves) {
          const g = createGame("chess", p.fen);
          expect(g.play(cmv(m), g.turn).ok, m).toBe(true);
          if (!gr.reply) continue;
          expect(g.play(cmv(gr.reply), g.turn).ok, `${m} ${gr.reply}`).toBe(
            true
          );
          if (gr.replyMates)
            expect(g.reason, `${m} ${gr.reply}`).toBe("checkmate");
          else expect(g.over, `${m} ${gr.reply}`).toBe(false);
        }
      }
    }
  );

  it.each(ITALIAN_DEFENDS.map((p) => [p.id, p] as const))(
    "%s: every group has its words",
    (id, p) => {
      const groups = words.content.defends[
        id as keyof typeof words.content.defends
      ].groups as Record<string, unknown>;
      expect(Object.keys(groups).sort()).toEqual(
        [...new Set(p.groups.map((g) => g.key))].sort()
      );
    }
  );
});

describe("the f7 puzzle (lichess c6Gnb)", () => {
  const daily = {
    id: ITALIAN_PUZZLE.id,
    variant: "chess" as const,
    level: 3 as const,
    fen: ITALIAN_PUZZLE.fen,
    solution: ITALIAN_PUZZLE.solution,
  };

  it("passes the daily-puzzle checks (the only mate in two)", () => {
    expect(puzzleProblems(daily)).toEqual([]);
  });

  it("shows the answer the rules write", () => {
    expect(answerText(daily, "en")).toBe(ITALIAN_PUZZLE.answer);
  });

  it("is the position after the bishop took on f3", () => {
    // Black's 8...Bxf3 from the lichess position.
    const before =
      "1r1qkb1r/ppp2pp1/2np1n1p/4p3/2B1P1b1/1QP2N1P/PP1P1PP1/RNB1R1K1 b k - 0 8";
    const g = gameFromMoves("chess", [cmv(ITALIAN_PUZZLE.lastMove)], before);
    expect((g as ChessGame).fen).toBe(ITALIAN_PUZZLE.fen);
  });
});

describe("page and dictionary", () => {
  const c = words.content;
  const sections = c.sections.map((s) => [s.id, s] as const);

  it("puts every block within its section's paragraphs, in order", () => {
    for (const [id, blocks] of Object.entries(ITALIAN_BLOCKS)) {
      const s = sections.find(([sid]) => sid === id)?.[1];
      expect(s, id).toBeDefined();
      let last = 0;
      for (const { at } of blocks) {
        expect(at, id).toBeGreaterThanOrEqual(last);
        expect(at, id).toBeLessThanOrEqual(s!.paragraphs.length);
        last = at;
      }
    }
  });

  it("has words for every picture, replay and defence board it shows", () => {
    const blocks = Object.values(ITALIAN_BLOCKS).flatMap((b) =>
      b.map((x) => x.block)
    );
    for (const b of blocks) {
      if (b.kind === "figures")
        for (const id of b.ids) {
          expect(figureById(id), id).toBeDefined();
          expect(c.figures[id as keyof typeof c.figures], id).toBeDefined();
        }
      if (b.kind === "replay") {
        expect(ITALIAN_REPLAYS[b.id], b.id).toBeDefined();
        expect(c.replays[b.id as keyof typeof c.replays], b.id).toBeDefined();
      }
      if (b.kind === "defend")
        expect(c.defends[b.id as keyof typeof c.defends], b.id).toBeDefined();
    }
    // Every picture with words is on the page, and in the structured data.
    const shown = new Set([
      ...blocks.flatMap((b) => (b.kind === "figures" ? b.ids : [])),
      ...blocks.flatMap((b) => (b.kind === "defend" ? [b.id] : [])),
      ...(blocks.some((b) => b.kind === "puzzle") ? [ITALIAN_PUZZLE.id] : []),
    ]);
    expect([...shown].sort()).toEqual([...ITALIAN_FIGURE_IDS].sort());
    for (const id of Object.keys(c.figures))
      expect(shown.has(id), id).toBe(true);
  });

  it("registers its own diagrams once", () => {
    for (const f of ITALIAN_ALL_FIGURES) expect(figureById(f.id)).toBe(f);
  });

  it("has 5–8 quick answers and ends with the next section", () => {
    expect(c.quick.length).toBeGreaterThanOrEqual(5);
    expect(c.quick.length).toBeLessThanOrEqual(8);
    expect(c.sections.at(-1)!.id).toBe("next");
  });
});
