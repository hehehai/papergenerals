import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import { armHomePerf, isHomePerf } from "../home-perf-entry";
import { boardTiming, clsWindow } from "../home-perf";

function visit(path: string) {
  const win = Object.assign(new EventTarget(), {
    location: new URL(path, "https://example.test"),
  });
  Object.assign(win, { top: win });
  vi.stubGlobal("window", win);
  vi.stubGlobal(
    "document",
    Object.assign(new EventTarget(), { visibilityState: "visible" })
  );
}

describe("local home measurement", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("only opts in on a foreground, top-level home document without query", () => {
    expect(isHomePerf()).toBe(false);
    for (const path of [
      "/",
      "/#pg-perf2",
      "/?x=1#pg-perf",
      "/zh/puzzles#pg-perf",
      "/privacy#pg-perf",
      "/panel#pg-perf",
      "/embed#pg-perf",
      "/ja/ai#pg-perf",
    ]) {
      visit(path);
      expect(isHomePerf()).toBe(false);
    }
    for (const path of ["/#pg-perf", "/zh#pg-perf", "/ja/#pg-perf"]) {
      visit(path);
      expect(isHomePerf()).toBe(true);
      Object.assign(window, { top: {} });
      expect(isHomePerf()).toBe(false);
      Object.assign(window, { top: window });
      Object.assign(document, { visibilityState: "hidden" });
      expect(isHomePerf()).toBe(false);
    }
  });

  it("disarms before loading if the tab is hidden", () => {
    visit("/#pg-perf");
    const off = vi.fn();
    const subscribe = vi.fn(() => off);
    const stop = armHomePerf({ subscribe } as unknown as Parameters<
      typeof armHomePerf
    >[0]);
    document.dispatchEvent(new Event("visibilitychange"));
    window.dispatchEvent(new Event("load"));
    stop?.();
    expect(off).toHaveBeenCalledTimes(1);
  });

  it("reports only recognized, consistent board detail and never raw marks", () => {
    const visible = { startTime: 100.8 } as PerformanceEntry;
    const detail = {
      variant: "chess",
      kind: "3d",
      quality: "low",
      extra: "unrelated",
    };
    const ready = { startTime: 215.1, detail } as PerformanceMark;
    expect(boardTiming(visible, ready)).toEqual({
      boardVisibleMs: 101,
      boardReadyMs: 215,
      variant: "chess",
      kind: "3d",
      quality: "low",
    });
    for (const changed of [
      { quality: "2d" },
      { variant: "other" },
      { kind: "unknown" },
    ]) {
      expect(
        boardTiming(visible, {
          ...ready,
          detail: { ...detail, ...changed },
        } as PerformanceMark)
      ).toEqual({
        boardVisibleMs: 101,
        boardReadyMs: null,
        variant: null,
        kind: null,
        quality: null,
      });
    }
    expect(boardTiming(visible).boardReadyMs).toBeNull();
    expect(boardTiming(undefined, ready).boardReadyMs).toBeNull();
    expect(
      boardTiming(visible, { ...ready, startTime: 30 } as PerformanceMark)
        .boardReadyMs
    ).toBeNull();
  });

  it("keeps the largest shift window, excluding recent input and respecting both boundaries", () => {
    const add = clsWindow();
    const shift = (startTime: number, value: number, hadRecentInput = false) =>
      add({ startTime, value, hadRecentInput } as Parameters<typeof add>[0]);
    expect(shift(10, 0.1)).toBe(0.1);
    expect(shift(900, 0.9, true)).toBe(0.1);
    expect(shift(1010, 0.2)).toBe(0.2);
    for (let i = 1; i <= 6; i++) shift(1010 + 800 * i, 0.01);
    expect(shift(6010, 0.05)).toBeCloseTo(0.26);
    expect(shift(6100, 0.3)).toBeCloseTo(0.35);
  });
});
