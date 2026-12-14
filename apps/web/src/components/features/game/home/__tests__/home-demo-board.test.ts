import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import { defaultDemoVariant, HomeBoardMarks } from "../home-demo-board";

describe("defaultDemoVariant", () => {
  it("maps each site language to its representative board game", () => {
    expect(defaultDemoVariant("en")).toBe("chess");
    expect(defaultDemoVariant("zh")).toBe("xiangqi");
    expect(defaultDemoVariant("ja")).toBe("shogi");
  });

  it("falls back to chess for undefined or unknown locales", () => {
    expect(defaultDemoVariant(undefined)).toBe("chess");
    expect(defaultDemoVariant("fr")).toBe("chess");
  });
});

function probe() {
  let frame: (() => void) | undefined;
  const mark = vi.fn();
  const raf = vi.fn((fn: () => void) => {
    frame = fn;
    return 1;
  });
  vi.stubGlobal("performance", { mark });
  vi.stubGlobal("requestAnimationFrame", raf);
  vi.stubGlobal("cancelAnimationFrame", () => {
    frame = undefined;
  });
  vi.stubGlobal("innerWidth", 600);
  vi.stubGlobal("innerHeight", 800);
  vi.stubGlobal("document", { hidden: false });
  const canvas = {
    isConnected: true,
    width: 400,
    height: 400,
    getBoundingClientRect: () => ({
      width: 400,
      height: 400,
      left: 10,
      right: 410,
      top: 5,
      bottom: 405,
    }),
  } as HTMLCanvasElement;
  const marks = new HomeBoardMarks("shogi");
  marks.attach({ variant: "shogi", kind: "3d" }, canvas);
  return {
    marks,
    canvas,
    mark,
    raf,
    tick: () => {
      const draw = frame;
      frame = undefined;
      draw?.();
    },
  };
}

describe("home demo opening marks", () => {
  afterEach(() => vi.unstubAllGlobals());

  it.each([true, false])(
    "waits for both signals and one visible frame (loader first: %s)",
    (loaderFirst) => {
      const { marks, mark, tick, raf } = probe();
      marks.visibility(true);
      if (loaderFirst) marks.uncovered();
      else marks.submitted("mid");
      expect(raf).not.toHaveBeenCalled();
      if (!loaderFirst) marks.uncovered();
      else marks.submitted("mid");
      expect(mark.mock.calls).toEqual([["pg:home-board-visible"]]);
      marks.visibility(true);
      tick();
      marks.visibility(true);
      expect(raf).toHaveBeenCalledTimes(1);
      expect(mark.mock.calls[1]).toEqual([
        "pg:home-board-ready",
        { detail: { variant: "shogi", kind: "3d", quality: "mid" } },
      ]);
    }
  );

  it("does not poll offscreen or accept an obsolete scene after 2D fallback", () => {
    const { marks, mark, tick, canvas, raf } = probe();
    marks.uncovered();
    marks.submitted("high");
    expect(raf).not.toHaveBeenCalled();
    marks.visibility(true);
    marks.detach();
    marks.attach({ variant: "shogi", kind: "2d" }, canvas);
    marks.submitted("2d");
    tick();
    expect(mark).toHaveBeenCalledTimes(1);
    marks.uncovered();
    marks.visibility(false);
    tick();
    expect(mark).toHaveBeenCalledTimes(1);
    marks.visibility(true);
    tick();
    expect(mark.mock.calls[1]?.[1].detail).toEqual({
      variant: "shogi",
      kind: "2d",
      quality: "2d",
    });
  });

  it("cancels a scheduled mark on the first move or manual switch", () => {
    const { marks, mark, tick } = probe();
    marks.visibility(true);
    marks.uncovered();
    marks.submitted("low");
    marks.stop();
    tick();
    expect(mark.mock.calls).toEqual([["pg:home-board-visible"]]);
  });
});
