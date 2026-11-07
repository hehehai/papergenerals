import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import { isChunkLoadError, reloadForStaleBuild } from "../stale-build";

describe("stale build (chunks of an earlier deploy are gone)", () => {
  it("recognises failed lazy loads in each browser", () => {
    for (const message of [
      "Failed to fetch dynamically imported module: https://papergenerals.com/assets/route-BBWgX3Av.js", // Chrome
      "error loading dynamically imported module: https://papergenerals.com/assets/x.js", // Firefox
      "Importing a module script failed.", // Safari
      "Unable to preload CSS for /assets/index-D-63sF4V.css", // Vite
    ])
      expect(isChunkLoadError(new TypeError(message))).toBe(true);
    expect(isChunkLoadError(new Error("D1_ERROR: timeout"))).toBe(false);
    expect(isChunkLoadError(undefined)).toBe(false);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  function stubWindow(storage: Storage | (() => never)) {
    const reload = vi.fn();
    const win = {
      location: { pathname: "/", search: "", reload },
      get sessionStorage() {
        if (typeof storage === "function") return storage();
        return storage;
      },
    };
    vi.stubGlobal("window", win);
    return reload;
  }

  function memoryStorage(): Storage {
    const m = new Map<string, string>();
    return {
      getItem: (k) => m.get(k) ?? null,
      setItem: (k, v) => void m.set(k, v),
      removeItem: (k) => void m.delete(k),
      clear: () => m.clear(),
      key: () => null,
      get length() {
        return m.size;
      },
    };
  }

  it("reloads once per page, then lets the error page show", () => {
    const reload = stubWindow(memoryStorage());
    expect(reloadForStaleBuild()).toBe(true);
    expect(reloadForStaleBuild()).toBe(false);
    expect(reload).toHaveBeenCalledTimes(1);
  });

  it("never reloads without session storage (no loop)", () => {
    const reload = stubWindow(() => {
      throw new DOMException("denied", "SecurityError");
    });
    expect(reloadForStaleBuild()).toBe(false);
    expect(reload).not.toHaveBeenCalled();
  });
});
