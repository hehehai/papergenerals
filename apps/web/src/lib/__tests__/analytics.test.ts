import { describe, expect, it } from "vite-plus/test";
import { isAnalyticsHost, isUntrackedPath } from "../analytics";

describe("analytics scope", () => {
  it("tracks only the production hosts", () => {
    expect(isAnalyticsHost("papergenerals.com")).toBe(true);
    expect(isAnalyticsHost("www.papergenerals.com")).toBe(true);
    for (const host of [
      "localhost",
      "127.0.0.1",
      "papergenerals.hehehai.workers.dev",
      "notpapergenerals.com",
    ])
      expect(isAnalyticsHost(host)).toBe(false);
  });

  it("skips the admin panel", () => {
    expect(isUntrackedPath("/panel")).toBe(true);
    expect(isUntrackedPath("/panel/users")).toBe(true);
    expect(isUntrackedPath("/")).toBe(false);
    expect(isUntrackedPath("/en/ai")).toBe(false);
    expect(isUntrackedPath("/panelists")).toBe(false);
  });
});
