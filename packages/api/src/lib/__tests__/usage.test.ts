import {
  consumeUsage,
  hashSubject,
  ipSubject,
  periodOf,
  readUsage,
  refundUsage,
  type UsageRule,
} from "@papergenerals/db/usage";
import { describe, expect, it } from "vite-plus/test";
import { createTestD1 } from "./d1-shim";

/** 2026-10-20 12:00 in China (04:00 UTC). */
const NOON = Date.UTC(2026, 9, 20, 4, 0, 0);
const HOUR = 3600_000;

describe("periodOf", () => {
  it("uses China days", () => {
    expect(periodOf("day", NOON).id).toBe("d:2026-10-20");
    // 23:59 China time is still the 20th; 00:00 is the 21st.
    expect(periodOf("day", Date.UTC(2026, 9, 20, 15, 59)).id).toBe(
      "d:2026-10-20"
    );
    expect(periodOf("day", Date.UTC(2026, 9, 20, 16, 0)).id).toBe(
      "d:2026-10-21"
    );
    expect(periodOf("day", NOON).expiresAt).toBe(Date.UTC(2026, 9, 20, 16));
  });
  it("hours and rolling windows", () => {
    expect(periodOf("hour", NOON + 59 * 60_000)).toEqual({
      id: "h:2026-10-20T04",
      expiresAt: NOON + HOUR,
    });
    expect(periodOf({ seconds: 60 }, NOON)).toEqual({
      id: "r:60",
      expiresAt: NOON + 60_000,
    });
  });
});

describe("consumeUsage", () => {
  const rule = (key: string, maxCount: number, maxBytes?: number) =>
    ({ key, period: "day", maxCount, maxBytes, tag: key }) as const;

  it("counts up to the cap and then refuses with the full rule", async () => {
    const { db } = createTestD1();
    const rules = [rule("user", 3)];
    for (let i = 0; i < 3; i++)
      expect(await consumeUsage(db, rules, {}, NOON)).toEqual({ ok: true });
    const blocked = await consumeUsage(db, rules, {}, NOON);
    expect(blocked).toEqual({
      ok: false,
      tag: "user",
      retryAfter: 12 * 3600,
    });
    expect(await readUsage(db, rules, NOON)).toEqual([{ count: 3, bytes: 0 }]);
  });

  it("caps bytes too", async () => {
    const { db } = createTestD1();
    const rules = [rule("user", 100, 1000)];
    expect((await consumeUsage(db, rules, { bytes: 600 }, NOON)).ok).toBe(true);
    const r = await consumeUsage(db, rules, { bytes: 600 }, NOON);
    expect(r.ok).toBe(false);
    // A smaller file still fits.
    expect((await consumeUsage(db, rules, { bytes: 400 }, NOON)).ok).toBe(true);
    // One file bigger than the whole allowance never fits.
    const fresh = [rule("other", 100, 1000)];
    expect((await consumeUsage(db, fresh, { bytes: 1001 }, NOON)).ok).toBe(
      false
    );
  });

  it("all or nothing across rules (guest id + IP + site)", async () => {
    const { db } = createTestD1();
    const guestA = [rule("guest:a", 5), rule("ip:1", 3), rule("site", 100)];
    const guestB = [rule("guest:b", 5), rule("ip:1", 3), rule("site", 100)];
    expect((await consumeUsage(db, guestA, {}, NOON)).ok).toBe(true);
    expect((await consumeUsage(db, guestA, {}, NOON)).ok).toBe(true);
    expect((await consumeUsage(db, guestB, {}, NOON)).ok).toBe(true);
    // A new guest id on the same IP: the IP is full.
    const r = await consumeUsage(db, guestB, {}, NOON);
    expect(r).toMatchObject({ ok: false, tag: "ip:1" });
    // Nothing was added to guest:b or site by the refused use.
    expect(await readUsage(db, guestB, NOON)).toEqual([
      { count: 1, bytes: 0 },
      { count: 3, bytes: 0 },
      { count: 3, bytes: 0 },
    ]);
  });

  it("site-wide cap stops everyone", async () => {
    const { db } = createTestD1();
    for (let i = 0; i < 4; i++)
      expect(
        (await consumeUsage(db, [rule(`u${i}`, 10), rule("site", 4)], {}, NOON))
          .ok
      ).toBe(true);
    expect(
      await consumeUsage(db, [rule("u9", 10), rule("site", 4)], {}, NOON)
    ).toMatchObject({ ok: false, tag: "site" });
  });

  it("starts again the next day", async () => {
    const { db } = createTestD1();
    const rules = [rule("user", 1)];
    expect((await consumeUsage(db, rules, {}, NOON)).ok).toBe(true);
    expect((await consumeUsage(db, rules, {}, NOON + HOUR)).ok).toBe(false);
    expect((await consumeUsage(db, rules, {}, NOON + 12 * HOUR)).ok).toBe(true);
  });

  it("rolling cooldown: one per 60 s", async () => {
    const { db } = createTestD1();
    const cool: UsageRule[] = [
      { key: "to:x", period: { seconds: 60 }, maxCount: 1, tag: "cool" },
    ];
    expect((await consumeUsage(db, cool, {}, NOON)).ok).toBe(true);
    expect(await consumeUsage(db, cool, {}, NOON + 20_000)).toEqual({
      ok: false,
      tag: "cool",
      retryAfter: 40,
    });
    expect((await consumeUsage(db, cool, {}, NOON + 60_000)).ok).toBe(true);
    expect((await consumeUsage(db, cool, {}, NOON + 61_000)).ok).toBe(false);
  });

  it("concurrent uses never pass the cap", async () => {
    const { db } = createTestD1();
    const rules = [rule("user", 7), rule("site", 1000)];
    const results = await Promise.all(
      Array.from({ length: 30 }, () => consumeUsage(db, rules, {}, NOON))
    );
    expect(results.filter((r) => r.ok)).toHaveLength(7);
    expect((await readUsage(db, rules, NOON))[0]).toEqual({
      count: 7,
      bytes: 0,
    });
  });

  it("raised caps apply at once; refunds give back", async () => {
    const { db } = createTestD1();
    expect((await consumeUsage(db, [rule("u", 1)], {}, NOON)).ok).toBe(true);
    expect((await consumeUsage(db, [rule("u", 1)], {}, NOON)).ok).toBe(false);
    expect((await consumeUsage(db, [rule("u", 2)], {}, NOON)).ok).toBe(true);
    await refundUsage(db, [rule("u", 2)], { bytes: 10 }, NOON);
    expect(await readUsage(db, [rule("u", 2)], NOON)).toEqual([
      { count: 1, bytes: 0 },
    ]);
  });
});

describe("subjects", () => {
  it("IPv6 counts by /64", () => {
    expect(ipSubject("203.0.113.9")).toBe("203.0.113.9");
    expect(ipSubject("2001:db8:0:12::1")).toBe("2001:db8:0:12::/64");
    expect(ipSubject("2001:0db8:0000:0012:ffff:1:2:3")).toBe(
      "2001:db8:0:12::/64"
    );
    expect(ipSubject("::1")).toBe("0:0:0:0::/64");
  });
  it("hashes are stable and hide the value", async () => {
    const a = await hashSubject("kid@example.com");
    expect(a).toMatch(/^[0-9a-f]{24}$/);
    expect(await hashSubject("kid@example.com")).toBe(a);
    expect(await hashSubject("kid2@example.com")).not.toBe(a);
  });
});
