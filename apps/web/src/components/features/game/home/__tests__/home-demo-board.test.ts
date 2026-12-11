import { describe, expect, it } from "vite-plus/test";
import { defaultDemoVariant } from "../home-demo-board";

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
