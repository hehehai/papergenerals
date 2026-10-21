import { describe, expect, it } from "vite-plus/test";
import {
  type CountingInput,
  canAbort,
  countingFor,
  finalOutcome,
  isShortGame,
  isVoidReason,
  networkOf,
  sameNetwork,
} from "../fair-play";

const base: CountingInput = {
  result: "r",
  reason: "checkmate",
  ply: 41,
  guest: { r: false, b: false },
  sameNetwork: false,
  sameDevice: false,
  pairGamesBefore: 0,
};
const why = (over: Partial<CountingInput>) => countingFor({ ...base, ...over });

describe("作废 (B3 / B4)", () => {
  it("before both moved, any end is void", () => {
    expect(canAbort(0)).toBe(true);
    expect(canAbort(1)).toBe(true);
    expect(canAbort(2)).toBe(false);
    expect(finalOutcome("b", "resign", 0)).toEqual({
      result: "draw",
      reason: "aborted",
    });
    expect(finalOutcome("r", "abandon", 1)).toEqual({
      result: "draw",
      reason: "aborted",
    });
    expect(finalOutcome("r", "timeout", 1).reason).toBe("aborted");
    expect(finalOutcome("r", "abandon", 2)).toEqual({
      result: "r",
      reason: "abandon",
    });
    expect(finalOutcome("r", "both_left", 30)).toEqual({
      result: "draw",
      reason: "both_left",
    });
    expect(isVoidReason("aborted")).toBe(true);
    expect(isVoidReason("both_left")).toBe(true);
    expect(isVoidReason("abandon")).toBe(false);
    expect(isVoidReason(null)).toBe(false);
  });
});

describe("计不计入胜率 (E)", () => {
  it("a long, fair game counts for both", () => {
    expect(why({})).toEqual({ counted: { r: true, b: true }, reason: null });
    expect(why({ ply: 19 })).toEqual({
      counted: { r: true, b: true },
      reason: null,
    });
  });

  it("void: for neither", () => {
    expect(why({ reason: "aborted", result: "draw" })).toEqual({
      counted: { r: false, b: false },
      reason: "void",
    });
    expect(why({ reason: "both_left", result: "draw", ply: 60 }).reason).toBe(
      "void"
    );
  });

  it("against a guest: for neither (listed apart)", () => {
    expect(why({ guest: { r: false, b: true } })).toEqual({
      counted: { r: false, b: false },
      reason: "guest",
    });
    expect(why({ guest: { r: true, b: false }, result: "b" }).reason).toBe(
      "guest"
    );
  });

  it("the loser's loss always counts; the winner's win not when it came easily", () => {
    expect(why({ reason: "abandon" })).toEqual({
      counted: { r: false, b: true },
      reason: "left",
    });
    expect(why({ reason: "abandon", result: "b" })).toEqual({
      counted: { r: true, b: false },
      reason: "left",
    });
    expect(why({ reason: "stalled" }).reason).toBe("stalled");
    expect(why({ ply: 18, reason: "resign" })).toEqual({
      counted: { r: false, b: true },
      reason: "short",
    });
    expect(why({ ply: 18, reason: "checkmate" }).reason).toBe("short"); // even a mate
    expect(why({ ply: 18, reason: "timeout", result: "b" })).toEqual({
      counted: { r: true, b: false },
      reason: "short",
    });
    expect(why({ sameNetwork: true }).reason).toBe("same_network");
    expect(why({ sameDevice: true }).reason).toBe("same_device");
    expect(why({ pairGamesBefore: 2 }).reason).toBeNull(); // the 3rd game
    expect(why({ pairGamesBefore: 3 })).toEqual({
      counted: { r: false, b: true },
      reason: "pair_limit",
    }); // the 4th
  });

  it("several reasons: the first in order is kept", () => {
    expect(
      why({
        reason: "abandon",
        ply: 4,
        sameNetwork: true,
        sameDevice: true,
        pairGamesBefore: 9,
      }).reason
    ).toBe("left");
    expect(why({ ply: 4, sameNetwork: true, pairGamesBefore: 9 }).reason).toBe(
      "short"
    );
    expect(why({ sameNetwork: true, sameDevice: true }).reason).toBe(
      "same_network"
    );
  });

  it("draws count for both (unless void / a guest)", () => {
    expect(
      why({
        result: "draw",
        reason: "agreement",
        ply: 4,
        sameNetwork: true,
        pairGamesBefore: 9,
      })
    ).toEqual({ counted: { r: true, b: true }, reason: null });
  });

  it("short: fewer than 10 moves each (red moves first)", () => {
    expect(isShortGame(18)).toBe(true); // 9 + 9
    expect(isShortGame(19)).toBe(false); // red made 10
  });
});

describe("same network", () => {
  it("IPv4 as is, IPv6 by /64", () => {
    expect(networkOf("1.2.3.4")).toBe("1.2.3.4");
    expect(networkOf("2001:db8:0001:0002:aaaa::7")).toBe("2001:db8:1:2");
    expect(networkOf("2001:db8:1:2::10")).toBe("2001:db8:1:2");
    expect(networkOf("2001:db8::1")).toBe("2001:db8:0:0");
    expect(networkOf("")).toBe("");
    expect(sameNetwork("1.2.3.4", "1.2.3.4")).toBe(true);
    expect(sameNetwork("1.2.3.4", "1.2.3.5")).toBe(false);
    expect(sameNetwork("2001:db8:1:2::10", "2001:db8:1:2:aaaa::7")).toBe(true);
    expect(sameNetwork("2001:db8:1:2::10", "2001:db8:1:3::10")).toBe(false);
    expect(sameNetwork("", "")).toBe(false); // unknown is never "the same"
    expect(sameNetwork(undefined, "1.2.3.4")).toBe(false);
  });
});
