/**
 * The content pages' chess and xiangqi data (docs/内容页开发.md): every
 * position legal, every move replayed by our rules, every written SAN and
 * FEN what the engine derives, every puzzle with exactly one answer.
 */
import {
  applyMove,
  boardFromFen,
  createGame,
  gameFromMoves,
  hasAnyLegalMove,
  initialBoard,
  inCheck,
  parsePgn,
  positionKey,
  sameSquare,
  winningMoves,
  xiangqiMovesFromNotation,
  xiangqiPositionProblems,
} from "@papergenerals/game";
import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vite-plus/test";
import {
  matePuzzle,
  mirrorXiangqiFen,
  patternFigure,
  XIANGQI_MATES,
} from "../checkmates/xiangqi";
import { ALL_FIGURES, FAMOUS_GAMES } from "../figures";
import {
  gameLabels,
  gamePlies,
  puzzleAnswer,
  xiangqiGameMoves,
} from "../games/labels";
import { sanTokens } from "../games/san";
import type { FamousGame } from "../games/types";
import diagrams from "../diagrams.json";
import { figureKey, figureSrc, type Puzzle } from "../types";

function legal(variant: "chess" | "xiangqi", fen: string) {
  if (variant === "xiangqi") {
    const { board, turn } = boardFromFen(fen);
    return xiangqiPositionProblems(board, turn);
  }
  try {
    createGame("chess", fen);
    return [];
  } catch (error) {
    return [String(error)];
  }
}

/** The puzzle is solved by its moves, and its first move is the only win that fast. */
function checkPuzzle(p: Puzzle) {
  const after = gameFromMoves(p.variant, p.solution, p.fen);
  expect(after.over, `${p.id}: ends the game`).toBe(true);
  expect(after.result, `${p.id}: the solver wins`).toBe(
    createGame(p.variant, p.fen).turn
  );
  const n = p.mateIn ?? Math.ceil(p.solution.length / 2);
  const wins = winningMoves(p.variant, p.fen, n);
  const answers = [p.solution[0]!, ...(p.alsoWins ?? [])];
  if (p.alsoWins)
    expect(p.solution.length, `${p.id}: alsoWins in one move`).toBe(1);
  expect(wins.length, `${p.id}: one answer (or the listed ones)`).toBe(
    answers.length
  );
  for (const a of answers)
    expect(
      wins.some((w) => sameSquare(w.from!, a.from!) && sameSquare(w.to, a.to)),
      `${p.id}: ${JSON.stringify(a)} wins`
    ).toBe(true);
  if (n > 1)
    expect(
      winningMoves(p.variant, p.fen, n - 1),
      `${p.id}: not faster`
    ).toEqual([]);
}

describe("diagrams", () => {
  it("have unique ids", () => {
    const ids = ALL_FIGURES.map((f) => f.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  });

  it.each(ALL_FIGURES.map((f) => [f.id, f] as const))(
    "%s is a legal position",
    (_, f) => {
      expect(legal(f.variant as "chess" | "xiangqi", f.fen)).toEqual([]);
    }
  );
});

describe("xiangqi checkmates", () => {
  it("has ten patterns", () => {
    expect(XIANGQI_MATES).toHaveLength(10);
  });

  it.each(XIANGQI_MATES.map((m) => [m.id, m] as const))(
    "%s: one mate in one",
    (_, m) => {
      checkPuzzle(matePuzzle(m));
      // The mate is a check (将死), not only 困毙.
      const g = gameFromMoves("xiangqi", [m.solution], m.fen);
      expect(g.reason).toBe("checkmate");
    }
  );

  it.each(XIANGQI_MATES.map((m) => [m.id, m] as const))(
    "%s: the picture (mirrored) is the same mate",
    (_, m) => {
      const fig = patternFigure(m);
      const { board, turn } = boardFromFen(fig.fen);
      expect(inCheck(board, turn)).toBe(true);
      expect(hasAnyLegalMove(board, turn)).toBe(false);
      // Mirroring twice is the identity.
      expect(mirrorXiangqiFen(mirrorXiangqiFen(m.fen))).toBe(m.fen);
    }
  );
});

/** A game's moves, the position after every ply, its tags (chess: from the PGN). */
function replayGame(game: FamousGame) {
  if (game.variant === "chess") {
    const parsed = parsePgn(game.pgn);
    return {
      moves: parsed.moves,
      fens: parsed.fens,
      tags: parsed.headers,
      start: game.start?.fen,
    };
  }
  const moves = xiangqiGameMoves(game);
  let board = initialBoard();
  const fens = [positionKey(board, "r")];
  moves.forEach((m, i) => {
    board = applyMove(board, m).board;
    fens.push(positionKey(board, i % 2 === 0 ? "b" : "r"));
  });
  return { moves, fens, tags: game.tags, start: undefined };
}

describe.each(FAMOUS_GAMES.map((g) => [g.slug, g] as const))(
  "famous game %s",
  (_, game) => {
    const { moves, fens, tags, start } = replayGame(game);

    it("replays, and the notation shown is the engine's", () => {
      const g = gameFromMoves(game.variant, moves, start);
      if (game.variant === "chess") {
        const parsed = parsePgn(game.pgn);
        expect(parsed.san).toEqual(game.san);
        expect(sanTokens(game.pgn)).toEqual(game.san);
        expect(g.moves.map((m) => m.notation)).toEqual(game.san);
      } else {
        // 炮二平五 / C2.5 are written by our rules, and read back to the same moves.
        expect(g.moves.map((m) => m.notation)).toEqual(gameLabels(game, "zh"));
        expect(xiangqiMovesFromNotation(gameLabels(game, "zh"))).toEqual(moves);
        expect(xiangqiMovesFromNotation(gameLabels(game, "en"))).toEqual(moves);
      }
      expect(gamePlies(game)).toBe(moves.length);
      if (game.variant === "chess") {
        // An odds game starts from its [FEN] tag, and shows that position first.
        expect(start ?? fens[0], "start = the PGN's first position").toBe(
          fens[0]
        );
        if (game.start)
          expect(
            game.figures.find((f) => f.id === game.start!.figure)?.ply
          ).toBe(0);
      }
    });

    it("ends as recorded", () => {
      expect(tags.Result).toBe(game.result);
      const g = gameFromMoves(game.variant, moves, start);
      if (game.end === "resign") {
        expect(g.over).toBe(false);
        return;
      }
      expect(g.reason).toBe(game.end);
      expect(g.result).toBe(game.result === "1-0" ? "r" : "b");
    });

    it("has its sources and tags", () => {
      expect(game.sources.length).toBeGreaterThanOrEqual(2);
      const players =
        game.variant === "chess" ? ["White", "Black"] : ["Red", "Black"];
      for (const tag of ["Event", "Site", "Date", ...players, "Result"])
        expect(tags[tag], tag).toBeTruthy();
      expect(new Set(game.sources.map((x) => x.url)).size).toBe(
        game.sources.length
      );
    });

    it("draws the positions of its plies", () => {
      for (const f of game.figures) expect(f.fen, f.id).toBe(fens[f.ply]);
      expect(
        [...game.figures, ...game.puzzles].some((f) => f.id === game.cover),
        "cover is one of its diagrams"
      ).toBe(true);
    });

    // (a mate in three takes chess.js some seconds to prove unique)
    it(
      "asks puzzles the game answers, with one answer each",
      { timeout: 90_000 },
      () => {
        for (const p of game.puzzles) {
          expect(p.fen, p.id).toBe(fens[p.ply]);
          p.solution.forEach((m, i) => {
            // (past a resignation the solution goes on with a natural answer)
            if (p.ply + i >= moves.length) {
              expect(game.end, `${p.id} past the end`).toBe("resign");
              return;
            }
            const played = moves[p.ply + i]!;
            expect(
              sameSquare(m.from!, played.from!) && sameSquare(m.to, played.to),
              `${p.id} move ${i + 1}`
            ).toBe(true);
          });
          checkPuzzle({
            id: p.id,
            variant: game.variant,
            fen: p.fen,
            solution: p.solution,
            ...(p.alsoWins && { alsoWins: p.alsoWins }),
            ...(p.mateIn && { mateIn: p.mateIn }),
          });
        }
      }
    );

    it("writes every puzzle's whole answer (also past a resignation)", () => {
      for (const p of game.puzzles)
        for (const locale of ["zh", "en"] as const) {
          const { played, past } = puzzleAnswer(game, p, locale);
          expect([...played, ...past], `${p.id} ${locale}`).toHaveLength(
            p.solution.length
          );
          if (game.variant === "xiangqi")
            expect(
              xiangqiMovesFromNotation([...played, ...past], p.fen),
              `${p.id} ${locale} reads back`
            ).toEqual(p.solution);
        }
    });

    it("places every diagram and puzzle once", () => {
      const placed = Object.values(game.places).flatMap((pl) => [
        ...(pl.figures ?? []),
        ...(pl.puzzles ?? []),
      ]);
      expect(placed.sort()).toEqual(
        [...game.figures, ...game.puzzles].map((f) => f.id).sort()
      );
    });
  }
);

describe("diagram pictures", () => {
  const manifest = diagrams as Record<
    string,
    { variant: string; width: number; height: number; hash: string }
  >;
  const publicDir = fileURLToPath(new URL("../../../public", import.meta.url));

  it.each(ALL_FIGURES.map((f) => [f.id, f] as const))(
    "%s: exported and up to date (scripts/content-diagrams.mjs)",
    (_, f) => {
      const entry = manifest[f.id];
      expect(entry, "in src/content/diagrams.json").toBeDefined();
      expect(entry!.hash, "drawn from this position and marks").toBe(
        createHash("sha256").update(figureKey(f)).digest("hex").slice(0, 16)
      );
      expect(entry!.variant).toBe(f.variant);
      for (const locale of ["en", "zh"] as const)
        expect(
          existsSync(`${publicDir}${figureSrc(f.id, f.variant, locale)}`),
          figureSrc(f.id, f.variant, locale)
        ).toBe(true);
    }
  );
});
