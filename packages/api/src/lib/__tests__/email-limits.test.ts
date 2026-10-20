import { EMAIL_LIMITS } from "@papergenerals/common";
import {
  EMAIL_ENDPOINTS,
  emailLimitError,
  emailRules,
} from "@papergenerals/auth/plugins/send-limits";
import { CAPTCHA_ENDPOINTS } from "@papergenerals/auth/plugins/captcha";
import { consumeUsage } from "@papergenerals/db/usage";
import { describe, expect, it } from "vite-plus/test";
import { createTestD1 } from "./d1-shim";

const NOW = Date.UTC(2026, 9, 20, 4, 10, 0);
const MIN = 60_000;

function setup() {
  const { db } = createTestD1();
  const send = async (to: string | undefined, ip: string, at = NOW) =>
    consumeUsage(db, await emailRules(to, ip), {}, at);
  return { send };
}

describe("email send limits", () => {
  it("one email per address per 60 seconds", async () => {
    const { send } = setup();
    expect((await send("kid@example.com", "1.1.1.1")).ok).toBe(true);
    // Same address, other IP, other case: still cooling down.
    expect(await send("Kid@Example.com ", "2.2.2.2", NOW + 15_000)).toEqual({
      ok: false,
      tag: "EMAIL_COOLDOWN",
      retryAfter: 45,
    });
    expect((await send("kid@example.com", "1.1.1.1", NOW + MIN)).ok).toBe(true);
  });

  it(`at most ${EMAIL_LIMITS.addressDaily} per address per day`, async () => {
    const { send } = setup();
    for (let i = 0; i < EMAIL_LIMITS.addressDaily; i++)
      expect(
        (await send("kid@example.com", `10.0.0.${i}`, NOW + i * 2 * MIN)).ok
      ).toBe(true);
    const r = await send("kid@example.com", "10.0.1.1", NOW + 30 * MIN);
    expect(r).toMatchObject({ ok: false, tag: "EMAIL_DAILY_LIMIT" });
    // Tomorrow (China time) it works again.
    expect(
      (await send("kid@example.com", "10.0.1.1", NOW + 12 * 60 * MIN)).ok
    ).toBe(true);
  });

  it(`at most ${EMAIL_LIMITS.ipHourly} per IP per hour, any addresses`, async () => {
    const { send } = setup();
    for (let i = 0; i < EMAIL_LIMITS.ipHourly; i++)
      expect((await send(`k${i}@example.com`, "3.3.3.3")).ok).toBe(true);
    const r = await send("other@example.com", "3.3.3.3");
    expect(r).toMatchObject({ ok: false, tag: "EMAIL_IP_LIMIT" });
    // 50 minutes later the clock hour (04:xx UTC) is over; the refused one
    // hadn't started the address's cooldown, this one does.
    expect(
      (await send("other@example.com", "3.3.3.3", NOW + 50 * MIN)).ok
    ).toBe(true);
    expect(
      await send("other@example.com", "4.4.4.4", NOW + 50 * MIN + 30_000)
    ).toMatchObject({ ok: false, tag: "EMAIL_COOLDOWN", retryAfter: 30 });
  });

  it("site-wide daily cap", async () => {
    const { send } = setup();
    for (let i = 0; i < EMAIL_LIMITS.siteDaily; i++) {
      const r = await send(undefined, `172.16.${i >> 8}.${i & 255}`);
      if (!r.ok) throw new Error(`refused at ${i}`);
    }
    expect(await send("late@example.com", "9.9.9.9")).toMatchObject({
      ok: false,
      tag: "EMAIL_SITE_LIMIT",
    });
  });

  it("covers every email-sending endpoint Turnstile guards", () => {
    for (const path of CAPTCHA_ENDPOINTS)
      if (!["/sign-in/email", "/sign-in/email-otp"].includes(path))
        expect(Object.keys(EMAIL_ENDPOINTS)).toContain(path);
    expect(EMAIL_ENDPOINTS["/change-email"]!({ newEmail: "n@x.cn" })).toBe(
      "n@x.cn"
    );
  });

  it("answers 429 with a code and the wait", () => {
    const error = emailLimitError("EMAIL_COOLDOWN", 42);
    expect(error.statusCode).toBe(429);
    expect(error.body).toMatchObject({
      code: "EMAIL_COOLDOWN",
      retryAfter: 42,
    });
    expect(error.headers).toMatchObject({ "Retry-After": "42" });
  });
});
