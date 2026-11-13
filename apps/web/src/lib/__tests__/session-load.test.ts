import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import { loadSession } from "../session-load";

describe("the (app) layout's session (never fails a page in the browser)", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("returns the session when it can be read", async () => {
    expect(
      await loadSession(async () => ({ id: "u" }), undefined, true)
    ).toEqual({ id: "u" });
    expect(await loadSession(async () => null, undefined, true)).toBeNull();
  });

  it("in the browser: any failure is «signed out» (or the tab's last account)", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => undefined);
    for (const error of [
      new TypeError("Failed to fetch"), // blocked by robots.txt / offline
      new Error("Request failed with status 500"),
      new DOMException("The operation timed out.", "TimeoutError"),
      "not even an Error",
    ]) {
      const fail = () => Promise.reject(error);
      expect(await loadSession(fail, undefined, true)).toBeNull();
      expect(await loadSession(fail, { id: "u" }, true)).toEqual({ id: "u" });
    }
  });

  it("in the browser: no answer in time is «signed out»", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => undefined);
    const never = () => new Promise<never>(() => undefined);
    expect(await loadSession(never, undefined, true, 20)).toBeNull();
  });

  it("on the server: still throws (5xx + noindex, src/server.ts)", async () => {
    await expect(
      loadSession(() => Promise.reject(new Error("D1 down")), undefined, false)
    ).rejects.toThrow("D1 down");
  });
});

describe("the router's error page never makes a page noindex", () => {
  it("has no robots meta (a client error must not change indexing)", async () => {
    const { readFileSync } = await import("node:fs");
    const src = readFileSync(
      new URL(
        "../../components/features/app/layout/error-page.tsx",
        import.meta.url
      ),
      "utf8"
    );
    expect(src).not.toMatch(/name=["']robots["']|noindex["']/);
  });
});
