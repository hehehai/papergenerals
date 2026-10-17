import { describe, expect, it } from "vite-plus/test";
import { findPairs, type QueueEntry, ratingWindow } from "../matchmaking";
import { matchRequestSchema } from "../protocol";

const entry = (
  id: string,
  joinedAt: number,
  over: Partial<QueueEntry> = {}
): QueueEntry => ({
  id,
  rating: null,
  mode: "friendly",
  tc: "10+5",
  joinedAt,
  ...over,
});

const ids = (pairs: [QueueEntry, QueueEntry][]) =>
  pairs.map(([a, b]) => [a.id, b.id]);

describe("ratingWindow", () => {
  it("starts at ±100, widens by 50 every 5 s, caps at ±500", () => {
    expect(ratingWindow(0)).toBe(100);
    expect(ratingWindow(4_999)).toBe(100);
    expect(ratingWindow(5_000)).toBe(150);
    expect(ratingWindow(20_000)).toBe(300);
    expect(ratingWindow(10 * 60_000)).toBe(500);
  });
});

describe("findPairs", () => {
  it("pairs friendly players first come first served", () => {
    const q = [entry("c", 3), entry("a", 1), entry("b", 2)];
    expect(ids(findPairs(q, 10))).toEqual([["a", "b"]]);
  });

  it("only pairs the same mode and time control", () => {
    const q = [
      entry("a", 1),
      entry("b", 2, { tc: "5+3" }),
      entry("c", 3, { mode: "ranked", rating: 1500 }),
      entry("d", 4),
    ];
    expect(ids(findPairs(q, 10))).toEqual([["a", "d"]]);
  });

  it("never pairs a user with themself", () => {
    const q = [entry("a", 1), entry("a", 2)];
    expect(findPairs(q, 10)).toEqual([]);
  });

  it("ranked: pairs within the window, preferring the closest rating", () => {
    const r = (id: string, rating: number, joinedAt = 0) =>
      entry(id, joinedAt, { mode: "ranked", rating });
    expect(findPairs([r("a", 1500), r("b", 1650)], 0)).toEqual([]);
    expect(
      ids(findPairs([r("a", 1500), r("b", 1590), r("c", 1530)], 0))
    ).toEqual([["a", "c"]]);
  });

  it("ranked: the window widens while waiting, up to ±500", () => {
    const a = entry("a", 0, { mode: "ranked", rating: 1500 });
    const b = entry("b", 0, { mode: "ranked", rating: 1800 });
    expect(findPairs([a, b], 15_000)).toEqual([]); // ±250
    expect(ids(findPairs([a, b], 20_000))).toEqual([["a", "b"]]); // ±300
    const far = entry("c", 0, { mode: "ranked", rating: 2100 });
    expect(findPairs([a, far], 10 * 60_000)).toEqual([]);
  });

  it("ranked: a newcomer can join a long waiter's wider window", () => {
    const old = entry("old", 0, { mode: "ranked", rating: 1500 });
    const fresh = entry("new", 30_000, { mode: "ranked", rating: 1780 });
    expect(ids(findPairs([old, fresh], 30_000))).toEqual([["old", "new"]]);
  });

  it("pairs each player at most once", () => {
    const q = [1, 2, 3, 4, 5].map((n) => entry(`p${n}`, n));
    const pairs = findPairs(q, 10);
    expect(ids(pairs)).toEqual([
      ["p1", "p2"],
      ["p3", "p4"],
    ]);
  });
});

describe("matchRequestSchema", () => {
  it("accepts the offered modes and time controls", () => {
    expect(
      matchRequestSchema.safeParse({ mode: "ranked", tc: "5+3" }).success
    ).toBe(true);
    expect(
      matchRequestSchema.safeParse({ mode: "friendly", tc: "none" }).success
    ).toBe(false);
  });
});
