import { describe, expect, it, vi } from "vite-plus/test";
import { installBrowserFallbacks } from "../browser-fallbacks";

const el = () =>
  ({ getBoundingClientRect: () => ({ width: 10, height: 10 }) }) as Element;

describe("browser fallbacks (no IntersectionObserver / ResizeObserver)", () => {
  it("leaves real APIs alone", () => {
    const real = class {};
    const w = { IntersectionObserver: real, ResizeObserver: real };
    expect(installBrowserFallbacks(w)).toEqual([]);
    expect(w.IntersectionObserver).toBe(real);
  });

  it("never throws, even where the property is read-only", () => {
    const w = {};
    Object.defineProperty(w, "IntersectionObserver", {
      value: undefined,
      writable: false,
      configurable: false,
    });
    expect(installBrowserFallbacks(w)).toEqual(["ResizeObserver"]);
  });

  it("adds stand-ins that report the target visible / sized once", async () => {
    const w: Record<string, unknown> = {};
    expect(installBrowserFallbacks(w)).toEqual([
      "IntersectionObserver",
      "ResizeObserver",
    ]);
    vi.stubGlobal("window", {
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    });
    const seen = vi.fn();
    const IO = w.IntersectionObserver as new (
      cb: (e: { isIntersecting: boolean }[]) => void
    ) => { observe(t: Element): void; disconnect(): void };
    new IO((entries) => seen(entries[0]?.isIntersecting)).observe(el());
    const RO = w.ResizeObserver as new (cb: (e: unknown[]) => void) => {
      observe(t: Element): void;
      disconnect(): void;
    };
    const sized = vi.fn();
    const ro = new RO(sized);
    ro.observe(el());
    // disconnected before the report: no call
    const quiet = vi.fn();
    const io2 = new IO(quiet);
    io2.observe(el());
    io2.disconnect();
    await new Promise((r) => setTimeout(r, 5));
    expect(seen).toHaveBeenCalledWith(true);
    expect(sized).toHaveBeenCalledTimes(1);
    expect(quiet).not.toHaveBeenCalled();
    ro.disconnect();
    vi.unstubAllGlobals();
  });
});
