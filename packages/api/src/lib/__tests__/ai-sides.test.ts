import { describe, expect, it } from "vite-plus/test";
import { allOrNothing, mockFailingSides } from "../ai-sides";

describe("allOrNothing (red + black pictures)", () => {
  it("resolves every side's result", async () => {
    const out = await allOrNothing(
      ["r", "b"] as const,
      async (side) => `${side}.jpeg`
    );
    expect(out).toEqual({ r: "r.jpeg", b: "b.jpeg" });
  });

  it("runs the sides at once", async () => {
    let running = 0;
    let most = 0;
    await allOrNothing(["r", "b"] as const, async () => {
      running++;
      most = Math.max(most, running);
      await new Promise((r) => setTimeout(r, 10));
      running--;
    });
    expect(most).toBe(2);
  });

  it("fails as a whole when one side fails, after both settled", async () => {
    const done: string[] = [];
    const run = allOrNothing(["r", "b"] as const, async (side) => {
      if (side === "b") throw new Error("black failed");
      await new Promise((r) => setTimeout(r, 20));
      done.push(side);
      return side;
    });
    await expect(run).rejects.toThrow("black failed");
    // the red upload was not left running
    expect(done).toEqual(["r"]);
  });

  it("reports the first failure in side order", async () => {
    await expect(
      allOrNothing(["r", "b"] as const, async (side) => {
        throw new Error(`fail ${side}`);
      })
    ).rejects.toThrow("fail r");
  });
});

describe("mockFailingSides (AI_MOCK_FAIL)", () => {
  it("parses the sides to fail", () => {
    expect([...mockFailingSides("")]).toEqual([]);
    expect([...mockFailingSides(undefined)]).toEqual([]);
    expect([...mockFailingSides("b")]).toEqual(["b"]);
    expect([...mockFailingSides(" r , b ")]).toEqual(["r", "b"]);
    expect([...mockFailingSides("all")]).toEqual(["r", "b"]);
    expect([...mockFailingSides("x")]).toEqual([]);
  });
});
