import {
  mergePrefItems,
  type PrefItems,
  SYNCED_PREF_KEYS,
} from "@papergenerals/common/prefs";
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vite-plus/test";
import { useMemoryStorage } from "../../test/memory-storage";
import { localPrefItems, type PrefsApi, startPrefsSync } from "../prefs-sync";
import { readPrefsMeta, STORAGE_KEYS, writeString } from "../storage";

/** An account on a fake server. */
function server(initial: PrefItems = {}) {
  let items = initial;
  const puts: PrefItems[] = [];
  const api: PrefsApi = {
    get: async () => ({ items }),
    put: async ({ items: incoming }) => {
      puts.push(incoming);
      items = mergePrefItems(items, incoming);
      return { items };
    },
  };
  return { api, puts, items: () => items };
}

const flush = async () => {
  for (let i = 0; i < 5; i++) await Promise.resolve();
};

beforeEach(() => {
  useMemoryStorage();
  vi.useFakeTimers();
  vi.setSystemTime(10_000);
  // (events for the pages: not needed in Node)
  (globalThis as { window?: unknown }).window = undefined;
});
afterEach(() => vi.useRealTimers());

describe("synced settings", () => {
  it("every synced key is a STORAGE_KEYS key", () => {
    const keys = new Set<string>(Object.values(STORAGE_KEYS));
    for (const k of SYNCED_PREF_KEYS) expect(keys.has(k)).toBe(true);
  });

  it("writes record a change time (synced keys only)", () => {
    writeString(STORAGE_KEYS.roomFocus, '{"bench":false}');
    writeString(STORAGE_KEYS.guestId, "abc");
    const { at } = readPrefsMeta();
    expect(at[STORAGE_KEYS.roomFocus]).toBe(10_000);
    expect(at[STORAGE_KEYS.guestId]).toBeUndefined();
  });

  it("a guest signs in: settings the account lacks go up, the account's newer ones come down", async () => {
    vi.setSystemTime(5_000);
    writeString(STORAGE_KEYS.audio, '{"enabled":false}'); // older than the account's
    vi.setSystemTime(9_000);
    writeString(STORAGE_KEYS.roomFocus, '{"bench":false}'); // the account has none
    const s = server({
      "pg-audio-v1": { value: '{"enabled":true}', at: 8_000 },
      "pg-game-prefs": { value: '{"classicOnly":true}', at: 1_000 },
    });
    const stop = startPrefsSync("u1", s.api);
    await flush();
    const local = localPrefItems();
    expect(local["pg-audio-v1"]?.value).toBe('{"enabled":true}');
    expect(local["pg-game-prefs"]?.value).toBe('{"classicOnly":true}');
    expect(s.items()["pg-room-focus"]?.value).toBe('{"bench":false}');
    expect(s.puts).toHaveLength(1);
    expect(Object.keys(s.puts[0]!)).toEqual(["pg-room-focus"]);
    stop();
  });

  it("values from before syncing count as oldest: a new device takes the account's", async () => {
    // written before change times existed: no meta
    localStorage.setItem(STORAGE_KEYS.audio, '{"enabled":false}');
    const s = server({ "pg-audio-v1": { value: '{"enabled":true}', at: 1 } });
    const stop = startPrefsSync("u1", s.api);
    await flush();
    expect(localStorage.getItem(STORAGE_KEYS.audio)).toBe('{"enabled":true}');
    expect(s.puts).toHaveLength(0);
    stop();
  });

  it("changes go up a little later, batched", async () => {
    const s = server();
    const stop = startPrefsSync("u1", s.api);
    await flush();
    writeString(STORAGE_KEYS.audio, '{"enabled":false}');
    writeString(STORAGE_KEYS.audio, '{"enabled":true}');
    writeString(STORAGE_KEYS.gamePrefs, '{"classicOnly":true}');
    expect(s.puts).toHaveLength(0);
    await vi.advanceTimersByTimeAsync(3000);
    expect(s.puts).toHaveLength(1);
    expect(s.items()["pg-audio-v1"]?.value).toBe('{"enabled":true}');
    expect(s.items()["pg-game-prefs"]?.value).toBe('{"classicOnly":true}');
    stop();
    writeString(STORAGE_KEYS.audio, '{"enabled":false}');
    await vi.advanceTimersByTimeAsync(3000);
    expect(s.puts).toHaveLength(1); // stopped (signed out)
  });

  it("a failed send is retried with the next change", async () => {
    const s = server();
    let fail = true;
    const api: PrefsApi = {
      get: s.api.get,
      put: async (input) => {
        if (fail) throw new Error("offline");
        return s.api.put(input);
      },
    };
    const stop = startPrefsSync("u1", api);
    await flush();
    writeString(STORAGE_KEYS.audio, '{"enabled":false}');
    await vi.advanceTimersByTimeAsync(3000);
    fail = false;
    writeString(STORAGE_KEYS.roomFocus, "{}");
    await vi.advanceTimersByTimeAsync(3000);
    expect(Object.keys(s.items()).sort()).toEqual([
      "pg-audio-v1",
      "pg-room-focus",
    ]);
    stop();
  });
});
