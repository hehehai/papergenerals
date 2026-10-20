import { describe, expect, it } from "vite-plus/test";
import {
  formatClock,
  msToNextSecond,
  runningClock,
  settleClocks,
  sideToMove,
  thinkingTime,
} from "../clock";

describe("clock", () => {
  it("side to move", () => {
    expect(sideToMove(0)).toBe("r");
    expect(sideToMove(1)).toBe("b");
    expect(sideToMove(10)).toBe("r");
  });

  it("a running clock counts down from its turn's start, never below 0", () => {
    expect(runningClock(60_000, 1000, 1000)).toBe(60_000);
    expect(runningClock(60_000, 1000, 11_000)).toBe(50_000);
    // the server is 2 s ahead of this device
    expect(runningClock(60_000, 1000, 11_000, 2000)).toBe(48_000);
    expect(runningClock(5000, 0, 9000)).toBe(0);
  });

  it("ticks when the shown second changes", () => {
    expect(msToNextSecond(59_400)).toBe(400);
    expect(msToNextSecond(59_000)).toBe(1000);
    expect(msToNextSecond(0.2)).toBe(1);
  });

  it("settles the running turn", () => {
    expect(settleClocks({ r: 60_000, b: 60_000 }, "b", 1000, 4000)).toEqual({
      r: 60_000,
      b: 57_000,
    });
  });

  it("thinking time from settled clocks", () => {
    const tc = { initialMs: 300_000, incrementMs: 3000 };
    // 3 plies: red moved twice (+6 s), black once (+3 s)
    expect(thinkingTime(tc, { r: 290_000, b: 295_000 }, 3)).toBe(
      300_000 + 6000 - 290_000 + (300_000 + 3000 - 295_000)
    );
    expect(thinkingTime(null, { r: 1, b: 1 }, 3)).toBeNull();
    expect(thinkingTime(tc, null, 3)).toBeNull();
    expect(thinkingTime(tc, { r: 300_000, b: 300_000 }, 0)).toBeNull();
  });

  it("formats m:ss rounding up, ∞ untimed", () => {
    expect(formatClock(null)).toBe("∞");
    expect(formatClock(0)).toBe("0:00");
    expect(formatClock(1)).toBe("0:01");
    expect(formatClock(59_001)).toBe("1:00");
    expect(formatClock(600_000)).toBe("10:00");
  });
});
