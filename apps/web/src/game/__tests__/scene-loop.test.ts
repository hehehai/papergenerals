import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vite-plus/test";

/** Minimal browser bits SceneLoop uses (the tests run in Node). */
let observe: ((entries: { isIntersecting: boolean }[]) => void) | null = null;
const doc = {
  hidden: false,
  listeners: new Set<() => void>(),
  addEventListener(_: string, fn: () => void) {
    this.listeners.add(fn);
  },
  removeEventListener(_: string, fn: () => void) {
    this.listeners.delete(fn);
  },
};

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "performance"] });
  // A 60 Hz display.
  vi.stubGlobal("requestAnimationFrame", (cb: (t: number) => void) =>
    setTimeout(() => cb(performance.now()), 16)
  );
  vi.stubGlobal("cancelAnimationFrame", (id: number) => clearTimeout(id));
  vi.stubGlobal("document", doc);
  vi.stubGlobal("window", globalThis);
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(cb: typeof observe) {
        observe = cb;
      }
      observe() {}
      disconnect() {}
    }
  );
  doc.hidden = false;
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

async function loop(
  update: (now: number) => number | void,
  onPause?: () => void
) {
  const { SceneLoop } = await import("../scene-loop");
  const l = new SceneLoop({} as HTMLElement, update, onPause);
  observe!([{ isIntersecting: true }]);
  return l;
}

describe("SceneLoop", () => {
  it("runs every display frame while update asks for no sleep", async () => {
    const update = vi.fn(() => 0);
    const l = await loop(update);
    vi.advanceTimersByTime(1000);
    expect(update.mock.calls.length).toBeGreaterThan(50);
    l.dispose();
  });

  it("sleeps as long as update says (an idle board)", async () => {
    const update = vi.fn(() => 125);
    const l = await loop(update);
    vi.advanceTimersByTime(1000);
    // ~8 frames a second instead of ~60
    expect(update.mock.calls.length).toBeGreaterThanOrEqual(6);
    expect(update.mock.calls.length).toBeLessThanOrEqual(10);
    l.dispose();
  });

  it("wake() cuts a sleep short", async () => {
    const update = vi.fn(() => 1000);
    const l = await loop(update);
    vi.advanceTimersByTime(20);
    const before = update.mock.calls.length;
    l.wake();
    vi.advanceTimersByTime(20);
    expect(update.mock.calls.length).toBe(before + 1);
    l.dispose();
  });

  it("stops offscreen and when the tab is hidden", async () => {
    const update = vi.fn(() => 0);
    const pause = vi.fn();
    const l = await loop(update, pause);
    observe!([{ isIntersecting: false }]);
    expect(pause).toHaveBeenCalledTimes(1);
    let n = update.mock.calls.length;
    vi.advanceTimersByTime(500);
    expect(update.mock.calls.length).toBe(n);
    observe!([{ isIntersecting: true }]);
    doc.hidden = true;
    for (const fn of doc.listeners) fn();
    expect(pause).toHaveBeenCalledTimes(2);
    n = update.mock.calls.length;
    vi.advanceTimersByTime(500);
    expect(update.mock.calls.length).toBe(n);
    l.wake();
    vi.advanceTimersByTime(500);
    expect(update.mock.calls.length).toBe(n);
    l.dispose();
  });
});
