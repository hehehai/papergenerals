import { UPLOAD_LIMITS } from "@papergenerals/common";
import { runWithRuntimeEnv } from "@papergenerals/common/runtime-env";
import { sql } from "@papergenerals/db";
import { readUsage } from "@papergenerals/db/usage";
import { describe, expect, it } from "vite-plus/test";
import { storeUpload, uploadRules, type Uploader } from "../uploads";
import { createTestD1 } from "./d1-shim";

function fakeR2(failPut = false) {
  const objects = new Map<string, Uint8Array>();
  return {
    objects,
    async head(key: string) {
      return objects.has(key) ? { key } : null;
    },
    async put(key: string, body: Uint8Array) {
      if (failPut) throw new Error("R2 down");
      objects.set(key, body);
      return { key };
    },
  };
}

function setup(failPut = false) {
  const { db } = createTestD1();
  const r2 = fakeR2(failPut);
  const run = <T>(fn: () => Promise<T>) =>
    runWithRuntimeEnv({ R2: r2, BETTER_AUTH_SECRET: "test" }, fn);
  let n = 0;
  const upload = (who: Uploader, bytes = 10, key = `custom/${n++}.png`) =>
    run(() =>
      storeUpload({
        db,
        who,
        kind: "workshop",
        key,
        body: new Uint8Array(bytes),
        contentType: "image/png",
      })
    );
  return { db, r2, run, upload };
}

const codeOf = (error: unknown) =>
  (error as { data?: { code?: string } }).data?.code;

describe("storeUpload", () => {
  it("guests: per device id, then per IP across device ids", async () => {
    const { upload } = setup();
    const ip = "198.51.100.7";
    for (let i = 0; i < UPLOAD_LIMITS.guest.files; i++)
      await upload({ guestId: "guestAAAA", ip });
    await expect(upload({ guestId: "guestAAAA", ip })).rejects.toSatisfy(
      (e) => codeOf(e) === "upload_quota_guest"
    );
    // A new device id on the same IP carries on until the IP's guest cap.
    const left = UPLOAD_LIMITS.guestIp.files - UPLOAD_LIMITS.guest.files;
    let stored = 0;
    for (let g = 0; stored < left; g++)
      for (let i = 0; i < UPLOAD_LIMITS.guest.files && stored < left; i++) {
        await upload({ guestId: `guestB${g}xx`, ip });
        stored++;
      }
    await expect(upload({ guestId: "guestZZZZ", ip })).rejects.toSatisfy(
      (e) => codeOf(e) === "upload_quota_guest"
    );
    // An account on that IP is not stopped by the guests' cap.
    await expect(upload({ userId: "u1", ip })).resolves.toEqual({
      stored: true,
    });
  });

  it("bytes count; a refused upload stores nothing and costs nothing", async () => {
    const { upload, r2, run, db } = setup();
    const who = { userId: "u1", ip: "203.0.113.1" };
    await upload(who, UPLOAD_LIMITS.user.bytes - 5);
    await expect(upload(who, 10, "custom/big.png")).rejects.toSatisfy(
      (e) => codeOf(e) === "upload_quota_user"
    );
    expect(r2.objects.has("custom/big.png")).toBe(false);
    const rules = await run(() => uploadRules(who, "workshop"));
    const used = await readUsage(db, rules);
    expect(used[0]).toEqual({ count: 1, bytes: UPLOAD_LIMITS.user.bytes - 5 });
    // Still room for a small one.
    await expect(upload(who, 5)).resolves.toEqual({ stored: true });
  });

  it("a file that's already stored is free and touches the log", async () => {
    const { upload, run, db } = setup();
    const who = { guestId: "guestAAAA", ip: "203.0.113.2" };
    await upload(who, 10, "custom/same.png");
    for (let i = 0; i < 5; i++)
      await expect(upload(who, 10, "custom/same.png")).resolves.toEqual({
        stored: false,
      });
    const rules = await run(() => uploadRules(who, "workshop"));
    expect((await readUsage(db, rules))[0]!.count).toBe(1);
    const rows = await db.all<{
      key: string;
      guest_id: string;
      ip_hash: string;
    }>(sql`select key, guest_id, ip_hash from uploads`);
    expect(rows).toEqual([
      {
        key: "custom/same.png",
        guest_id: "guestAAAA",
        ip_hash: expect.stringMatching(/^[0-9a-f]{24}$/),
      },
    ]);
  });

  it("site-wide cap", async () => {
    const { db, upload } = setup();
    // Pretend the site is one file short of its cap today.
    await db.run(sql`insert into usage_counters
      (key, period, count, bytes, cap_count, cap_bytes, expires_at, updated_at)
      values ('upload:site', ${
        "d:" + new Date(Date.now() + 8 * 3600_000).toISOString().slice(0, 10)
      }, ${UPLOAD_LIMITS.site.files - 1}, 0, ${UPLOAD_LIMITS.site.files},
      ${UPLOAD_LIMITS.site.bytes}, ${Date.now() + 3600_000}, ${Date.now()})`);
    await upload({ userId: "a", ip: "192.0.2.1" });
    await expect(upload({ userId: "b", ip: "192.0.2.2" })).rejects.toSatisfy(
      (e) => codeOf(e) === "upload_quota_site"
    );
  });

  it("gives the quota back when R2 fails", async () => {
    const { upload, run, db } = setup(true);
    const who = { userId: "u1", ip: "203.0.113.3" };
    await expect(upload(who)).rejects.toThrow("R2 down");
    const rules = await run(() => uploadRules(who, "workshop"));
    expect((await readUsage(db, rules)).every((u) => u.count === 0)).toBe(true);
  });
});
