import { beforeEach, describe, expect, it } from "vite-plus/test";
import {
  forgetPolling,
  nextProbeDelay,
  POLLING_MEMORY_MS,
  rememberedPolling,
  rememberPolling,
  WS_PROBE_FIRST_MS,
  WS_PROBE_MAX_MS,
  wsOpenTimeoutMs,
} from "../room-transport";
import {
  type MemoryStorage,
  useMemoryStorage,
} from "../../test/memory-storage";

let storage: MemoryStorage;
beforeEach(() => {
  storage = useMemoryStorage();
});

describe("room transport", () => {
  it("socket open timeout: 4 s by default, a few round trips when the RTT is known", () => {
    expect(wsOpenTimeoutMs()).toBe(4000);
    expect(wsOpenTimeoutMs(0)).toBe(4000);
    expect(wsOpenTimeoutMs(50)).toBe(3500);
    expect(wsOpenTimeoutMs(300)).toBe(3500);
    expect(wsOpenTimeoutMs(600)).toBe(4300);
    expect(wsOpenTimeoutMs(3000)).toBe(8000);
  });

  it("probes back off to five minutes", () => {
    let d = WS_PROBE_FIRST_MS;
    const seen = [d];
    for (let i = 0; i < 8; i++) seen.push((d = nextProbeDelay(d)));
    expect(seen.slice(0, 4)).toEqual([15_000, 30_000, 60_000, 120_000]);
    expect(seen.at(-1)).toBe(WS_PROBE_MAX_MS);
  });

  it("a fallback is remembered for half an hour", () => {
    expect(rememberedPolling()).toBe(false);
    rememberPolling();
    expect(rememberedPolling()).toBe(true);
    const at = JSON.parse(storage.getItem("pg-room-transport")!).at as number;
    expect(rememberedPolling({ at }, at + POLLING_MEMORY_MS - 1)).toBe(true);
    expect(rememberedPolling({ at }, at + POLLING_MEMORY_MS)).toBe(false);
    expect(rememberedPolling({ at: "x" })).toBe(false);
    forgetPolling();
    expect(rememberedPolling()).toBe(false);
  });
});
