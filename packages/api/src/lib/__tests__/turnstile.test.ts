import {
  CAPTCHA_ENDPOINTS,
  TURNSTILE_ACTION,
  TURNSTILE_TEST_SECRET_KEY,
  verifyTurnstile,
} from "@papergenerals/auth/plugins/captcha";
import { runWithRuntimeEnv } from "@papergenerals/common/runtime-env";
import { describe, expect, it } from "vite-plus/test";

/** A fake siteverify that records what it was sent. */
function siteverify(answer: object, ok = true) {
  const calls: Array<Record<string, unknown>> = [];
  const fetcher = (async (_url: string, init?: RequestInit) => {
    calls.push(JSON.parse(String(init?.body)));
    return new Response(JSON.stringify(answer), { status: ok ? 200 : 502 });
  }) as typeof fetch;
  return { calls, fetcher };
}

const prod = { NODE_ENV: "production", TURNSTILE_SECRET_KEY: "0xreal" };

/** Password sign-in checks Turnstile itself (auth.api skips the plugin). */
describe("verifyTurnstile", () => {
  it("passes when Turnstile is off (production without a secret)", async () => {
    const { calls, fetcher } = siteverify({ success: false });
    const result = await runWithRuntimeEnv({ NODE_ENV: "production" }, () =>
      verifyTurnstile(undefined, null, fetcher)
    );
    expect(result).toEqual({ ok: true });
    expect(calls).toHaveLength(0);
  });

  it("refuses a missing token", async () => {
    const { fetcher } = siteverify({ success: true, action: TURNSTILE_ACTION });
    const result = await runWithRuntimeEnv(prod, () =>
      verifyTurnstile(null, null, fetcher)
    );
    expect(result).toMatchObject({ ok: false, code: "MISSING_RESPONSE" });
  });

  it("accepts a good token and sends secret, token and visitor IP", async () => {
    const { calls, fetcher } = siteverify({
      success: true,
      action: TURNSTILE_ACTION,
    });
    const result = await runWithRuntimeEnv(prod, () =>
      verifyTurnstile("tok", "1.2.3.4", fetcher)
    );
    expect(result).toEqual({ ok: true });
    expect(calls[0]).toEqual({
      secret: "0xreal",
      response: "tok",
      remoteip: "1.2.3.4",
    });
  });

  it("refuses a rejected token or one solved for another action", async () => {
    for (const answer of [
      { success: false, "error-codes": ["invalid-input-response"] },
      { success: true, action: "signup" },
    ]) {
      const { fetcher } = siteverify(answer);
      const result = await runWithRuntimeEnv(prod, () =>
        verifyTurnstile("tok", null, fetcher)
      );
      expect(result).toMatchObject({ ok: false, code: "VERIFICATION_FAILED" });
    }
  });

  it("fails closed when siteverify is down", async () => {
    const { fetcher } = siteverify({}, false);
    const result = await runWithRuntimeEnv(prod, () =>
      verifyTurnstile("tok", null, fetcher)
    );
    expect(result).toMatchObject({ ok: false, code: "UNKNOWN_ERROR" });
  });

  it("uses the always-pass test secret in development (no action check)", async () => {
    const { calls, fetcher } = siteverify({ success: true });
    const result = await runWithRuntimeEnv({ NODE_ENV: "development" }, () =>
      verifyTurnstile("XXXX.DUMMY.TOKEN.XXXX", null, fetcher)
    );
    expect(result).toEqual({ ok: true });
    expect(calls[0]?.secret).toBe(TURNSTILE_TEST_SECRET_KEY);
  });
});

describe("CAPTCHA_ENDPOINTS", () => {
  it("covers sign-up, every email sign-in and every email-sending endpoint", () => {
    for (const path of [
      "/sign-up/email",
      "/sign-in/email",
      "/sign-in/magic-link",
      "/sign-in/email-otp",
      "/email-otp/send-verification-otp",
      "/send-verification-email",
      "/request-password-reset",
    ]) {
      expect(CAPTCHA_ENDPOINTS).toContain(path);
    }
    // Social sign-in only hands out the provider's URL.
    expect(CAPTCHA_ENDPOINTS).not.toContain("/sign-in/social");
  });
});
