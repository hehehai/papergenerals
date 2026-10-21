/**
 * How a room connects (use-room.ts): WebSocket first, HTTP polling
 * (「兼容模式」) when sockets do not get through — some mainland China mobile
 * networks, corporate proxies (docs/低配与大陆网络.md §5). Pure rules and
 * the device's memory of a recent fallback; no React.
 */
import { readJson, removeKey, STORAGE_KEYS, writeJson } from "@/lib/storage";

/**
 * Wait this long for a socket to open before polling. With the network's
 * round trip known (navigator.connection.rtt, Chrome): a few round trips
 * (TCP + TLS + the upgrade, the room waking up) plus slack; otherwise 4 s.
 * A wrong guess costs little: polling keeps trying sockets in the
 * background and switches back (WS_PROBE_*).
 */
export function wsOpenTimeoutMs(rttMs?: number): number {
  if (!rttMs || !Number.isFinite(rttMs) || rttMs <= 0) return 4_000;
  return Math.round(Math.min(8_000, Math.max(3_500, 2_500 + 3 * rttMs)));
}

/** The current round-trip estimate of the browser (Chrome / Android), if any. */
export function networkRtt(): number | undefined {
  const c = (
    globalThis.navigator as
      | (Navigator & { connection?: { rtt?: number } })
      | undefined
  )?.connection;
  return typeof c?.rtt === "number" ? c.rtt : undefined;
}

/** While polling: try a socket again after this, then twice as long each time… */
export const WS_PROBE_FIRST_MS = 15_000;
/** …up to this. */
export const WS_PROBE_MAX_MS = 5 * 60_000;

export const nextProbeDelay = (delay: number) =>
  Math.min(WS_PROBE_MAX_MS, delay * 2);

/** A fallback on this device is remembered this long (the next room polls at once). */
export const POLLING_MEMORY_MS = 30 * 60_000;

export function rememberedPolling(
  raw: unknown = readJson(STORAGE_KEYS.roomTransport),
  now = Date.now()
): boolean {
  const at = (raw as { at?: unknown } | null)?.at;
  return (
    typeof at === "number" && now - at < POLLING_MEMORY_MS && at <= now + 60_000
  );
}

/** Sockets failed here: start the next rooms on polling for a while. */
export const rememberPolling = () =>
  writeJson(STORAGE_KEYS.roomTransport, { at: Date.now() });

/** A socket worked again. */
export const forgetPolling = () => removeKey(STORAGE_KEYS.roomTransport);
