import { DEFAULT_RATING } from "./glicko2";
import type { MatchRequest } from "./protocol";

/** One player waiting in the quick-match queue. */
export interface QueueEntry extends MatchRequest {
  /** User id (or `guest:<id>`). A user is never paired with themself. */
  id: string;
  /** Glicko-2 rating (registered users); null for guests. */
  rating: number | null;
  /** Server time (ms) the player joined the queue. */
  joinedAt: number;
}

/** Ranked pairing: ±start, widened by `step` every `everyMs`, up to ±max. */
export const RATING_WINDOW = {
  start: 100,
  step: 50,
  everyMs: 5_000,
  max: 500,
} as const;

/** Rating range (±) a ranked player accepts after waiting `waitedMs`. */
export function ratingWindow(waitedMs: number): number {
  const steps = Math.floor(Math.max(0, waitedMs) / RATING_WINDOW.everyMs);
  return Math.min(
    RATING_WINDOW.max,
    RATING_WINDOW.start + steps * RATING_WINDOW.step
  );
}

const ratingOf = (e: QueueEntry) => e.rating ?? DEFAULT_RATING.rating;

/**
 * Picks pairs from the queue. Players are only paired within the same mode and
 * time control. Friendly: first come, first served. Ranked: in join order, each
 * player takes the closest-rated opponent within the wider of the two players'
 * rating windows (the one who waited longer is the one who gives way).
 */
export function findPairs<T extends QueueEntry>(
  entries: readonly T[],
  now: number
): [T, T][] {
  const buckets = new Map<string, T[]>();
  for (const e of entries) {
    const key = `${e.mode}|${e.tc}`;
    const list = buckets.get(key);
    if (list) list.push(e);
    else buckets.set(key, [e]);
  }

  const pairs: [T, T][] = [];
  for (const list of buckets.values()) {
    list.sort((a, b) => a.joinedAt - b.joinedAt);
    const taken = new Set<T>();
    for (const a of list) {
      if (taken.has(a)) continue;
      let best: T | null = null;
      let bestDiff = Infinity;
      for (const b of list) {
        if (b === a || taken.has(b) || b.id === a.id) continue;
        if (a.mode === "friendly") {
          best = b;
          break;
        }
        const diff = Math.abs(ratingOf(a) - ratingOf(b));
        const allowed = Math.max(
          ratingWindow(now - a.joinedAt),
          ratingWindow(now - b.joinedAt)
        );
        if (diff <= allowed && diff < bestDiff) {
          best = b;
          bestDiff = diff;
        }
      }
      if (best) {
        taken.add(a);
        taken.add(best);
        pairs.push([a, best]);
      }
    }
  }
  return pairs;
}
