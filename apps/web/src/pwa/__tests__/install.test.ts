import { describe, expect, it } from "vite-plus/test";
import { isIos } from "../install";
import { isNetworkError } from "../online";

describe("isIos (the 「添加到主屏幕」 guide)", () => {
  it("iPhone / iPad Safari", () => {
    expect(
      isIos(
        "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1",
        "iPhone",
        5
      )
    ).toBe(true);
    // iPadOS asks for the desktop site: a Mac with a touch screen
    expect(
      isIos(
        "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15",
        "MacIntel",
        5
      )
    ).toBe(true);
  });

  it("not a Mac, not Android", () => {
    expect(
      isIos(
        "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15",
        "MacIntel",
        0
      )
    ).toBe(false);
    expect(
      isIos(
        "Mozilla/5.0 (Linux; Android 15) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Mobile Safari/537.36",
        "Linux armv8l",
        5
      )
    ).toBe(false);
  });
});

describe("isNetworkError", () => {
  it("fetch failures are; server errors are not", () => {
    expect(isNetworkError(new TypeError("Failed to fetch"))).toBe(true);
    expect(isNetworkError(new TypeError("Load failed"))).toBe(true);
    expect(
      isNetworkError(
        new TypeError("NetworkError when attempting to fetch resource.")
      )
    ).toBe(true);
    expect(isNetworkError(new Error("HTTP 500"))).toBe(false);
    expect(isNetworkError(new TypeError("x is not a function"))).toBe(false);
  });
});
