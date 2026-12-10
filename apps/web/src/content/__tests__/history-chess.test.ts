/**
 * /history-of-chess (project threads/57.md): the 1475 game of Scachs
 * d'amor is legal, its SAN is our rules' and it ends in mate; the puzzle
 * (its last move) has exactly one answer and is that game's position; the
 * modern queen's and bishop's dots are exactly their legal moves; the old
 * pieces' dots are the medieval moves; the timeline is in order. (Every
 * diagram's position and picture is checked in content.test.ts.)
 */
import {
  type ChessGame,
  createGame,
  gameFromMoves,
  legalMovesOf,
  sameSquare,
  winningMoves,
} from "@papergenerals/game";
import { describe, expect, it } from "vite-plus/test";
import historyChess from "@/components/features/content/history-chess.content";
import { CHESS_START_FEN } from "../checkmates/scholars-mate";
import { sq } from "../coords";
import {
  LOVE_GAME,
  LOVE_PUZZLE,
  LOVE_PUZZLE_FIGURE,
  loveGameMoves,
  NEW_BISHOP,
  NEW_QUEEN,
  OLD_COUNSELLOR,
  OLD_ELEPHANT,
  THEN_AND_NOW,
  TIMELINE,
} from "../history-chess";
import type { Figure } from "../types";

const key = ([x, y]: readonly [number, number] | readonly number[]) =>
  `${x},${y}`;
const dotsOf = (f: Figure) =>
  (f.marks ?? [])
    .filter((m) => m.kind === "dots")
    .flatMap((m) => ("at" in m ? m.at : []))
    .map(key)
    .sort();
const names = (list: string) =>
  list
    .split(" ")
    .map((n) => key(sq(n)))
    .sort();

describe("history of chess: the 1475 game", () => {
  it("is legal, written as our rules write it, and ends in checkmate", () => {
    const g = gameFromMoves("chess", loveGameMoves(), CHESS_START_FEN);
    expect(g.moves.map((m) => m.notation)).toEqual(LOVE_GAME.san);
    expect(g.reason).toBe("checkmate");
    expect(g.result).toBe("r");
    expect(LOVE_GAME.san).toHaveLength(41);
  });

  it("the puzzle is the position before move 21, with one mating move", () => {
    const before = gameFromMoves(
      "chess",
      loveGameMoves().slice(0, 40),
      CHESS_START_FEN
    );
    expect((before as ChessGame).fen.split(" ").slice(0, 4)).toEqual(
      LOVE_PUZZLE.fen.split(" ").slice(0, 4)
    );
    expect(LOVE_PUZZLE_FIGURE.fen).toBe(LOVE_PUZZLE.fen);
    const wins = winningMoves("chess", LOVE_PUZZLE.fen, 1);
    expect(wins).toHaveLength(1);
    const answer = LOVE_PUZZLE.solution[0]!;
    expect(
      sameSquare(wins[0]!.from!, answer.from!) &&
        sameSquare(wins[0]!.to, answer.to)
    ).toBe(true);
    const g = gameFromMoves("chess", LOVE_PUZZLE.solution, LOVE_PUZZLE.fen);
    expect(g.moves.map((m) => m.notation)).toEqual([LOVE_PUZZLE.san]);
    expect(g.reason).toBe("checkmate");
    expect(createGame("chess", LOVE_PUZZLE.fen).over).toBe(false);
  });
});

describe("history of chess: then and now", () => {
  /** Where the piece on d4 may go, by our rules. */
  const fromD4 = (fen: string) => {
    const d4 = sq("d4");
    return legalMovesOf(createGame("chess", fen))
      .filter((m) => sameSquare(m.from!, d4))
      .map((m) => key(m.to))
      .sort();
  };

  it("today's queen and bishop: the dots are exactly their moves", () => {
    expect(dotsOf(NEW_QUEEN)).toEqual(fromD4(NEW_QUEEN.fen));
    expect(dotsOf(NEW_QUEEN)).toHaveLength(27);
    expect(dotsOf(NEW_BISHOP)).toEqual(fromD4(NEW_BISHOP.fen));
    expect(dotsOf(NEW_BISHOP)).toHaveLength(13);
  });

  it("the old counsellor steps one square diagonally, the old elephant jumps two", () => {
    expect(dotsOf(OLD_COUNSELLOR)).toEqual(names("c3 c5 e3 e5"));
    expect(dotsOf(OLD_ELEPHANT)).toEqual(names("b2 b6 f2 f6"));
    // The elephant jumps over its own pawn on e5 (the blue ring).
    expect(OLD_ELEPHANT.fen.split(" ")[0]).toContain("4P3");
  });

  it("the old queen needs 4 steps from d4 to d8 (the page's question)", () => {
    // Breadth-first over diagonal single steps on an empty board.
    const start = sq("d4");
    const goal = key(sq("d8"));
    let frontier = [start as readonly number[]];
    const seen = new Set([key(start)]);
    let steps = 0;
    while (!seen.has(goal)) {
      steps++;
      const next: (readonly number[])[] = [];
      for (const [x, y] of frontier)
        for (const [dx, dy] of [
          [1, 1],
          [1, -1],
          [-1, 1],
          [-1, -1],
        ]) {
          const nx = x! + dx!;
          const ny = y! + dy!;
          if (nx < 0 || nx > 7 || ny < 0 || ny > 7) continue;
          if (seen.has(key([nx, ny]))) continue;
          seen.add(key([nx, ny]));
          next.push([nx, ny]);
        }
      frontier = next;
    }
    expect(steps).toBe(4);
  });
});

describe("history of chess: timeline", () => {
  it("is oldest first, with unique ids", () => {
    const years = TIMELINE.map((e) => e.year);
    expect([...years].sort((a, b) => a - b)).toEqual(years);
    expect(new Set(TIMELINE.map((e) => e.id)).size).toBe(TIMELINE.length);
  });

  it("the dictionary has words for every entry and every diagram, and no others", () => {
    const words = historyChess.content;
    expect(Object.keys(words.timeline.items).sort()).toEqual(
      TIMELINE.map((e) => e.id).sort()
    );
    expect(Object.keys(words.oldPieces.figures).sort()).toEqual(
      THEN_AND_NOW.map((f) => f.id).sort()
    );
  });
});
