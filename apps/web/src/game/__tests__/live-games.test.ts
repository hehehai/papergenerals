import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import { fetchLiveGames, moveNumber } from "../live-games";
import { THUMB_WIDTH, thumbScale, thumbSize } from "../live-thumb";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("「正在对局」 on the page", () => {
  it("asks for one filter, without cookies", async () => {
    const calls: [string, RequestInit | undefined][] = [];
    vi.stubGlobal("fetch", async (url: string, init?: RequestInit) => {
      calls.push([url, init]);
      return new Response(JSON.stringify({ games: [], at: 1 }));
    });
    await fetchLiveGames("all");
    await fetchLiveGames("xiangqi");
    expect(calls.map((c) => c[0])).toEqual([
      "/api/live-games",
      "/api/live-games?variant=xiangqi",
    ]);
    expect(calls[0]![1]?.credentials).toBe("omit");
  });

  it("a refused request is an error (the list keeps the last answer)", async () => {
    vi.stubGlobal("fetch", async () => new Response("", { status: 429 }));
    await expect(fetchLiveGames("all")).rejects.toThrow("429");
  });

  it("move numbers and thumbnail sizes", () => {
    expect(moveNumber(0)).toBe(1);
    expect(moveNumber(1)).toBe(1);
    expect(moveNumber(2)).toBe(2);
    expect(thumbSize("chess")).toEqual({ w: THUMB_WIDTH, h: THUMB_WIDTH });
    expect(thumbSize("xiangqi").h).toBeGreaterThan(THUMB_WIDTH);
    // drawn at the screen's density and shown size, quarter steps, ≤ 4
    expect(thumbScale(THUMB_WIDTH, 1)).toBe(1);
    expect(thumbScale(148, 2)).toBe(2.5);
    expect(thumbScale(112, 1)).toBe(1);
    expect(thumbScale(400, 3)).toBe(4);
  });
});
