/**
 * Third batch (threads/33): /checkmates/chess, /checkmates/chess/scholars-mate
 * and /endgames/chess/king-and-rook. Every puzzle has exactly one answer
 * (winningMoves) and ends in checkmate (not stalemate); every picture is
 * the position it says; every legal move of a defence puzzle is answered
 * once; the replays reach the mates they show. Strong-engine judgements
 * (which defences hold, the tablebase move counts) are recorded in the
 * project's threads/33-files/engine/, not re-run here.
 */
import {
  type ChessGame,
  createGame,
  gameFromMoves,
  type Move,
  parsePgn,
  sameSquare,
  winningMoves,
} from "@papergenerals/game";
import { describe, expect, it } from "vite-plus/test";
import {
  CHESS_MATES,
  chessMatePuzzle,
  chessPatternFigure,
  mirrorChessFen,
  STALEMATE_FIGURES,
  STALEMATE_PUZZLE,
} from "../checkmates/chess";
import {
  CHESS_START_FEN,
  DEFEND_PUZZLES,
  QUICK_MATES,
  uciMove,
} from "../checkmates/scholars-mate";
import {
  KQK_PRACTICE,
  KRK_FIGURES,
  KRK_PRACTICE,
  KRK_PUZZLES,
} from "../endgames/king-and-rook";
import type { Puzzle } from "../types";

/** One answer, it mates (not stalemate), and the written SAN is chess.js's. */
function checkMateInOne(p: Puzzle & { san: string }) {
  const g = gameFromMoves("chess", p.solution, p.fen);
  expect(g.reason, `${p.id}: checkmate`).toBe("checkmate");
  expect(g.result, `${p.id}: White wins`).toBe("r");
  expect(
    g.moves.map((m) => m.notation),
    `${p.id}: SAN`
  ).toEqual([p.san]);
  const wins = winningMoves("chess", p.fen, 1);
  expect(wins, `${p.id}: one answer`).toHaveLength(1);
  expect(
    sameSquare(wins[0]!.from!, p.solution[0]!.from!) &&
      sameSquare(wins[0]!.to, p.solution[0]!.to),
    `${p.id}: the answer is the solution`
  ).toBe(true);
  // The position itself is still going (not already over).
  expect(createGame("chess", p.fen).over, `${p.id}: not over`).toBe(false);
}

/** Every legal move of the side to move (promotions as one move). */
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

/** How many moves of the side to move end the game in stalemate. */
const stalemates = (fen: string) =>
  legalMoves(fen).filter(
    (m) => gameFromMoves("chess", [m], fen).reason === "stalemate"
  ).length;

describe("/checkmates/chess", () => {
  it("has ten patterns with unique ids", () => {
    expect(CHESS_MATES).toHaveLength(10);
    expect(new Set(CHESS_MATES.map((m) => m.id)).size).toBe(10);
  });

  it.each(CHESS_MATES.map((m) => [m.id, m] as const))(
    "%s: one mate in one",
    (_, m) => {
      checkMateInOne({ ...chessMatePuzzle(m), san: m.san });
      const after = gameFromMoves("chess", [m.solution], m.fen);
      expect((after as ChessGame).fen, "the written mated position").toBe(
        m.mated
      );
    }
  );

  it.each(CHESS_MATES.map((m) => [m.id, m] as const))(
    "%s: the picture (mirrored) is a checkmate",
    (_, m) => {
      const fig = chessPatternFigure(m);
      expect(createGame("chess", fig.fen).reason).toBe("checkmate");
      expect(mirrorChessFen(mirrorChessFen(m.mated)).split(" ")[0]).toBe(
        m.mated.split(" ")[0]
      );
    }
  );

  it("checkmate vs stalemate: the two pictures and the puzzle", () => {
    const [mate, stale] = STALEMATE_FIGURES;
    expect(createGame("chess", mate!.fen).reason).toBe("checkmate");
    expect(createGame("chess", stale!.fen).reason).toBe("stalemate");
    checkMateInOne(STALEMATE_PUZZLE);
    // «很多步都会逼和»: several quiet moves stalemate.
    expect(stalemates(STALEMATE_PUZZLE.fen)).toBeGreaterThanOrEqual(5);
  });
});

describe("/checkmates/chess/scholars-mate", () => {
  it.each(Object.entries(QUICK_MATES))(
    "%s: the replay reaches its mate",
    (_, q) => {
      const parsed = parsePgn(q.pgn);
      expect(parsed.san).toEqual(q.san);
      const g = gameFromMoves("chess", parsed.moves, CHESS_START_FEN);
      expect(g.reason).toBe("checkmate");
      expect((g as ChessGame).fen).toBe(q.figure.fen);
    }
  );

  it("White can't mate within two moves (the page says three is fastest)", () => {
    // Fool's mate is Black's second move; White's quickest is the third.
    expect(winningMoves("chess", CHESS_START_FEN, 2)).toEqual([]);
  });

  it.each(DEFEND_PUZZLES.map((p) => [p.id, p] as const))(
    "%s: the line reaches the puzzle",
    (_, p) => {
      const g = gameFromMoves("chess", p.line.map(uciMove), CHESS_START_FEN);
      expect((g as ChessGame).fen).toBe(p.fen);
    }
  );

  it.each(DEFEND_PUZZLES.map((p) => [p.id, p] as const))(
    "%s: every legal move is in exactly one group",
    (_, p) => {
      const files = "abcdefgh";
      const name = ([x, y]: readonly number[]) => `${files[x]}${y! + 1}`;
      const legal = legalMoves(p.fen).map(
        (m) => `${name(m.from!)}${name(m.to)}`
      );
      const grouped = p.groups.flatMap((gr) => gr.moves);
      expect([...grouped].sort()).toEqual([...legal].sort());
      expect(new Set(grouped).size).toBe(grouped.length);
      expect(p.groups.find((gr) => gr.moves.includes(p.best))?.good).toBe(true);
    }
  );

  it.each(DEFEND_PUZZLES.map((p) => [p.id, p] as const))(
    "%s: the bad groups' replies are legal, and the mates are mates",
    (_, p) => {
      for (const gr of p.groups) {
        if (gr.good) expect(gr.reply).toBeUndefined();
        for (const m of gr.moves) {
          const g = createGame("chess", p.fen);
          expect(g.play(uciMove(m), g.turn).ok, m).toBe(true);
          if (!gr.reply) continue;
          expect(g.play(uciMove(gr.reply), g.turn).ok, `${m} ${gr.reply}`).toBe(
            true
          );
          if (gr.replyMates)
            expect(g.reason, `${m} ${gr.reply}`).toBe("checkmate");
        }
      }
    }
  );
});

describe("/endgames/chess/king-and-rook", () => {
  it.each(Object.values(KRK_PUZZLES).map((p) => [p.id, p] as const))(
    "%s: one mate in one",
    (_, p) => checkMateInOne(p)
  );

  it("the stalemate traps are real", () => {
    expect(stalemates(KRK_PUZZLES.rookStalemate.fen)).toBeGreaterThanOrEqual(1);
    expect(stalemates(KRK_PUZZLES.queenStalemate.fen)).toBeGreaterThanOrEqual(
      5
    );
    expect(createGame("chess", KRK_FIGURES.stalemate.fen).reason).toBe(
      "stalemate"
    );
    expect(createGame("chess", KRK_FIGURES.queenStalemate.fen).reason).toBe(
      "stalemate"
    );
    expect(createGame("chess", KRK_FIGURES.mateEdge.fen).reason).toBe(
      "checkmate"
    );
    expect(createGame("chess", KRK_FIGURES.mateCorner.fen).reason).toBe(
      "checkmate"
    );
  });

  it("the practice positions are White to move and not over", () => {
    for (const { figure } of [...KRK_PRACTICE, KQK_PRACTICE]) {
      const g = createGame("chess", figure.fen);
      expect(g.turn, figure.id).toBe("r");
      expect(g.over, figure.id).toBe(false);
      // (a practice picture gives no hint: no arrow, no box)
      expect(figure.marks, figure.id).toBeUndefined();
    }
  });

  it("the box: the black king's moves stay inside the green box", () => {
    for (const fig of [KRK_FIGURES.box, KRK_FIGURES.shrink]) {
      const zone = fig.marks!.find((m) => m.kind === "zone")!;
      if (zone.kind !== "zone") throw new Error("no zone");
      expect(createGame("chess", fig.fen).turn).toBe("b");
      for (const { to } of legalMoves(fig.fen)) {
        expect(to[0]).toBeGreaterThanOrEqual(zone.from[0]);
        expect(to[0]).toBeLessThanOrEqual(zone.to[0]);
        expect(to[1]).toBeGreaterThanOrEqual(zone.from[1]);
        expect(to[1]).toBeLessThanOrEqual(zone.to[1]);
      }
    }
  });
});
