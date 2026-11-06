import { describe, expect, it } from "vite-plus/test";
import {
  emptyRecord,
  parseRecord,
  streakOf,
  withSolve,
} from "../puzzle-record";

describe("daily puzzle record", () => {
  it("counts days in a row with a daily puzzle solved", () => {
    let r = emptyRecord();
    r = withSolve(r, "x-0001", "xiangqi", "2026-11-04");
    r = withSolve(r, "c-abcde", "chess", "2026-11-05");
    r = withSolve(r, "c-fghij", "chess", "2026-11-06");
    expect(streakOf(r, "2026-11-06")).toBe(3);
    // Not yet today: the streak still stands until the day is over.
    expect(streakOf(r, "2026-11-07")).toBe(3);
    // A missed day ends it.
    expect(streakOf(r, "2026-11-08")).toBe(0);
    expect(r.solved).toEqual(["x-0001", "c-abcde", "c-fghij"]);
  });

  it("counts practice puzzles in the total only", () => {
    let r = withSolve(emptyRecord(), "x-0002", "xiangqi", null);
    r = withSolve(r, "x-0002", "xiangqi", null);
    expect(r.solved).toEqual(["x-0002"]);
    expect(r.days).toEqual({});
    expect(streakOf(r, "2026-11-06")).toBe(0);
  });

  it("keeps both games of a day once", () => {
    let r = withSolve(emptyRecord(), "x-1", "xiangqi", "2026-11-06");
    r = withSolve(r, "c-1", "chess", "2026-11-06");
    r = withSolve(r, "c-1", "chess", "2026-11-06");
    expect(r.days["2026-11-06"]).toEqual(["xiangqi", "chess"]);
  });

  it("reads stored records defensively", () => {
    expect(parseRecord(null)).toEqual(emptyRecord());
    expect(parseRecord("junk")).toEqual(emptyRecord());
    expect(
      parseRecord({
        v: 1,
        solved: ["x-1", 3, "c-2"],
        days: {
          "2026-11-06": ["chess", "go"],
          nope: ["chess"],
          "2026-11-05": 1,
        },
      })
    ).toEqual({
      v: 1,
      solved: ["x-1", "c-2"],
      days: { "2026-11-06": ["chess"] },
    });
  });
});
