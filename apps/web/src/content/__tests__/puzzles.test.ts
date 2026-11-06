/**
 * 每日一题 (src/content/puzzles, docs/内容页开发.md §10): the daily pick
 * is the same for everyone on a day, follows the week's levels and never
 * repeats a puzzle early. The libraries themselves: puzzles-<variant>.test.ts.
 */
import { describe, expect, it } from "vite-plus/test";
import chessFile from "../puzzles/chess.json";
import {
  DAILY_EPOCH,
  dailyPuzzle,
  dayLevel,
  dayNumber,
  isDay,
  levelTurn,
  utcDay,
  WEEK_LEVELS,
} from "../puzzles/daily";
import type { PuzzleFile, StoredPuzzle } from "../puzzles/types";
import xiangqiFile from "../puzzles/xiangqi.json";

const FILES = {
  chess: chessFile as PuzzleFile,
  xiangqi: xiangqiFile as PuzzleFile,
};

describe("daily pick", () => {
  it("counts days in UTC from the epoch (a Sunday)", () => {
    expect(dayNumber(DAILY_EPOCH)).toBe(0);
    expect(new Date(`${DAILY_EPOCH}T00:00:00Z`).getUTCDay()).toBe(0);
    expect(dayNumber("2026-11-08")).toBe(7);
    expect(utcDay(Date.parse("2026-11-06T23:59:59Z"))).toBe("2026-11-06");
    // 08:00 in Beijing is midnight UTC: a new day.
    expect(utcDay(Date.parse("2026-11-07T07:59:59+08:00"))).toBe("2026-11-06");
    expect(utcDay(Date.parse("2026-11-07T08:00:00+08:00"))).toBe("2026-11-07");
    expect(isDay("2026-11-06")).toBe(true);
    expect(isDay("2026-02-30")).toBe(false);
    expect(isDay("tomorrow")).toBe(false);
  });

  it("follows the week: ★ Mon Wed Fri, ★★ Tue Thu, ★★★ weekend", () => {
    // 2026-11-02 is a Monday.
    const week = Array.from({ length: 7 }, (_, i) =>
      dayLevel(`2026-11-0${2 + i}`)
    );
    expect(week).toEqual([1, 2, 1, 2, 1, 3, 3]);
    expect(WEEK_LEVELS).toHaveLength(7);
  });

  it("walks each level's puzzles in order without repeats", () => {
    for (const file of Object.values(FILES)) {
      const seen = new Map<number, Set<string>>();
      const start = Date.parse(`${DAILY_EPOCH}T00:00:00Z`);
      for (let d = 0; d < 7 * 30; d++) {
        const day = utcDay(start + d * 86_400_000);
        const p: StoredPuzzle = dailyPuzzle(file.puzzles, day);
        expect(p.level).toBe(dayLevel(day));
        const set = seen.get(p.level) ?? new Set();
        expect(set.has(p.id), `${day} repeats ${p.id}`).toBe(false);
        set.add(p.id);
        seen.set(p.level, set);
        // The turn counts the earlier days of the same level.
        let before = 0;
        for (let e = 0; e < d; e++)
          if (dayLevel(utcDay(start + e * 86_400_000)) === p.level) before++;
        expect(levelTurn(day)).toBe(before);
      }
    }
  });

  it("is the same puzzle for the same day", () => {
    const a = dailyPuzzle(FILES.chess.puzzles, "2026-12-25");
    const b = dailyPuzzle(FILES.chess.puzzles, "2026-12-25");
    expect(a).toBe(b);
    // Days before the epoch still get a puzzle.
    expect(dailyPuzzle(FILES.xiangqi.puzzles, "2026-01-01")).toBeTruthy();
  });
});
