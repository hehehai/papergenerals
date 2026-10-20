import {
  changedPrefKeys,
  mergePrefItems,
  PREF_LIMITS,
  parsePrefItems,
} from "@papergenerals/common/prefs";
import { describe, expect, it } from "vite-plus/test";
import {
  getPrefsService,
  putPrefsService,
} from "../../services/app/prefs-service";
import type { ProtectedAppContext } from "../context-types";
import { createTestD1 } from "./d1-shim";

function setup() {
  const { db, sqlite } = createTestD1();
  sqlite.exec(
    `insert into user (id, name, email, email_verified, created_at, updated_at) values ('u1', 'U', 'u@x.test', 0, 0, 0)`
  );
  const context = {
    db,
    session: { user: { id: "u1" } },
  } as unknown as ProtectedAppContext;
  return { context, sqlite };
}

describe("merging settings", () => {
  it("keeps every key; the newer copy wins; unknown keys are dropped", () => {
    const merged = mergePrefItems(
      {
        "pg-audio-v1": { value: "a-old", at: 1 },
        "pg-room-focus": { value: "f", at: 5 },
      },
      {
        "pg-audio-v1": { value: "a-new", at: 2 },
        "pg-game-prefs": { value: "g", at: 1 },
        // @ts-expect-error: not a synced key
        "pg-guest-id": { value: "secret", at: 9 },
      }
    );
    expect(merged).toEqual({
      "pg-audio-v1": { value: "a-new", at: 2 },
      "pg-room-focus": { value: "f", at: 5 },
      "pg-game-prefs": { value: "g", at: 1 },
    });
  });

  it("parses stored items defensively", () => {
    expect(
      parsePrefItems({
        "pg-audio-v1": { value: "x", at: 1 },
        "pg-room-focus": { value: 3, at: 1 },
        "pg-game-prefs": {
          value: "y".repeat(PREF_LIMITS.valueChars + 1),
          at: 1,
        },
        "pg-guest-id": { value: "z", at: 1 },
      })
    ).toEqual({ "pg-audio-v1": { value: "x", at: 1 } });
    expect(parsePrefItems(null)).toEqual({});
  });

  it("lists what changed", () => {
    expect(
      changedPrefKeys(
        {
          "pg-audio-v1": { value: "a", at: 2 },
          "pg-room-focus": { value: "f", at: 1 },
        },
        { "pg-audio-v1": { value: "a", at: 2 } }
      )
    ).toEqual(["pg-room-focus"]);
  });
});

describe("prefs service", () => {
  it("stores, merges per item, reads back", async () => {
    const { context } = setup();
    expect(await getPrefsService(context)).toEqual({ items: {} });
    await putPrefsService(
      context,
      {
        items: {
          "pg-audio-v1": { value: '{"mute":true}', at: 100 },
          "pg-room-focus": { value: '{"bench":false}', at: 100 },
        },
      },
      1000
    );
    // another device: an older audio, a newer focus
    const { items } = await putPrefsService(
      context,
      {
        items: {
          "pg-audio-v1": { value: '{"mute":false}', at: 50 },
          "pg-room-focus": { value: '{"bench":true}', at: 200 },
        },
      },
      1000
    );
    expect(items["pg-audio-v1"]?.value).toBe('{"mute":true}');
    expect(items["pg-room-focus"]?.value).toBe('{"bench":true}');
    expect((await getPrefsService(context)).items).toEqual(items);
  });

  it("clamps change times from the future", async () => {
    const { context } = setup();
    const { items } = await putPrefsService(
      context,
      { items: { "pg-game-prefs": { value: "{}", at: 10_000_000 } } },
      1000
    );
    expect(items["pg-game-prefs"]?.at).toBe(1000);
  });

  it(`refuses more than ${PREF_LIMITS.writesPerHour} writes an hour`, async () => {
    const { context } = setup();
    for (let i = 0; i < PREF_LIMITS.writesPerHour; i++)
      await putPrefsService(context, { items: {} }, 1000 + i);
    await expect(
      putPrefsService(context, { items: {} }, 2000)
    ).rejects.toMatchObject({ data: { code: "prefs_rate_limited" } });
  });

  it("refuses a copy that is too big in all", async () => {
    const { context } = setup();
    const big = "x".repeat(PREF_LIMITS.valueChars);
    const items = Object.fromEntries(
      [
        "pg-audio-v1",
        "pg-room-focus",
        "pg-game-prefs",
        "pg-learn-prefs",
        "pg-ai-settings",
        "pg-last-variant",
        "pg-room-filter",
      ].map((k) => [k, { value: big, at: 1 }])
    );
    await expect(
      putPrefsService(context, { items }, 1000)
    ).rejects.toMatchObject({ data: { code: "prefs_too_large" } });
  });
});
