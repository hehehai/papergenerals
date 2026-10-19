import { APP_ERROR_CODES } from "@papergenerals/common";
import { describe, expect, it } from "vite-plus/test";
import { appError } from "../errors";

describe("appError", () => {
  it("carries the code (and extra fields) in data, the Chinese text as message", () => {
    const e = appError("TOO_MANY_REQUESTS", "ai_quota", "今天的次数用完啦", {
      limit: 7,
    });
    expect(e.code).toBe("TOO_MANY_REQUESTS");
    expect(e.status).toBe(429);
    expect(e.message).toBe("今天的次数用完啦");
    expect(e.data).toEqual({ code: "ai_quota", limit: 7 });
  });

  it("serializes the data for the client", () => {
    const json = appError("CONFLICT", "ai_busy", "忙").toJSON();
    expect(json.data).toEqual({ code: "ai_busy" });
  });

  it("has unique codes", () => {
    expect(new Set(APP_ERROR_CODES).size).toBe(APP_ERROR_CODES.length);
  });
});
