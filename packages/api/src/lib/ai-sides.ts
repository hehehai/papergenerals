/**
 * One AI polish draws a picture per side (red and black) at once; it only
 * succeeds when every picture does.
 */

/**
 * Run `job` for every key at once and wait for all of them to settle (so no
 * upload is still running when the caller marks the polish failed). Resolves
 * with every result by key, or rejects with the first failure in key order.
 */
export async function allOrNothing<K extends string, T>(
  keys: readonly K[],
  job: (key: K) => Promise<T>
): Promise<Record<K, T>> {
  const settled = await Promise.allSettled(keys.map((k) => job(k)));
  const out = {} as Record<K, T>;
  for (const [i, r] of settled.entries()) {
    if (r.status === "rejected") throw r.reason;
    out[keys[i]!] = r.value;
  }
  return out;
}

/**
 * `AI_MOCK_FAIL` (local testing only, with `AI_MOCK=1`): which mock pictures
 * fail — "r", "b", "r,b" or "all". Empty = none.
 */
export function mockFailingSides(raw: string | null | undefined) {
  const parts = (raw ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  if (parts.includes("all")) return new Set(["r", "b"]);
  return new Set(parts.filter((s) => s === "r" || s === "b"));
}
