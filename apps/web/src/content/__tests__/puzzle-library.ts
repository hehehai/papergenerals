/**
 * The checks of one 每日一题 library file (puzzles-chess.test.ts,
 * puzzles-xiangqi.test.ts: two files, so they run in parallel).
 */
import { forcedWins, sameSquare, winningMoves } from "@papergenerals/game";
import { expect, it } from "vite-plus/test";
import { puzzleProblems } from "../puzzles/check";
import { type PuzzleFile, readPuzzle } from "../puzzles/types";

const sameMoves = (
  a: { from: number[]; to: number[] }[],
  b: { from: number[]; to: number[] }[]
) =>
  a.length === b.length &&
  a.every((m) =>
    b.some(
      (n) =>
        sameSquare(m.from as [number, number], n.from as [number, number]) &&
        sameSquare(m.to as [number, number], n.to as [number, number])
    )
  );

export function libraryTests(v: "chess" | "xiangqi", file: PuzzleFile) {
  it("has enough puzzles of every level, unique ids, in level order", () => {
    expect(file.variant).toBe(v);
    expect(file.source).toBeTruthy();
    for (const level of [1, 2, 3])
      expect(
        file.puzzles.filter((p) => p.level === level).length,
        `level ${level}`
      ).toBeGreaterThanOrEqual(100);
    const ids = file.puzzles.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
    const levels = file.puzzles.map((p) => p.level);
    expect(levels).toEqual([...levels].sort());
    for (const p of file.puzzles)
      expect(p.id).toMatch(v === "chess" ? /^c-[0-9A-Za-z]+$/ : /^x-\d{4}$/);
    if (v === "chess")
      for (const p of file.puzzles) expect(p.id).toBe(`c-${p.ref}`);
  });

  it("every puzzle: legal, solved by its moves, one answer, nothing faster", () => {
    const bad: string[] = [];
    for (const s of file.puzzles) {
      const problems = puzzleProblems(readPuzzle(v, s));
      if (problems.length) bad.push(`${s.id}: ${problems.join(", ")}`);
    }
    expect(bad).toEqual([]);
  }, 240_000);

  it("the fast mate search agrees with winningMoves (sample)", () => {
    const sample = (level: number, k: number) =>
      file.puzzles.filter((p) => p.level === level).slice(0, k);
    for (const s of [...sample(1, 12), ...sample(2, 4)]) {
      const fast = forcedWins(v, s.fen, 1);
      const slow = winningMoves(v, s.fen, 1);
      expect(sameMoves(fast, slow), s.id).toBe(true);
    }
    for (const s of sample(3, v === "chess" ? 2 : 4)) {
      const fast = forcedWins(v, s.fen, 2);
      const slow = winningMoves(v, s.fen, 2);
      expect(sameMoves(fast, slow), s.id).toBe(true);
    }
  }, 120_000);
}
