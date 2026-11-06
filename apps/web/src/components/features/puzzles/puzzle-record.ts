/**
 * 每日一题: what this device has solved (STORAGE_KEYS.puzzles, never sent
 * anywhere). The streak counts UTC days on which one of that day's puzzles
 * was solved (practice puzzles add to the total only); it is still alive
 * when the last such day is today or yesterday.
 */
import { useSyncExternalStore } from "react";
import { readJson, STORAGE_KEYS, writeJson } from "@/lib/storage";

export interface PuzzleRecord {
  v: 1;
  /** Ids of solved puzzles, oldest first. */
  solved: string[];
  /** UTC day → the variants whose daily puzzle was solved that day. */
  days: Record<string, ("xiangqi" | "chess")[]>;
}

/** Kept at most (oldest dropped). */
const MAX_SOLVED = 2000;
const MAX_DAYS = 400;

export const emptyRecord = (): PuzzleRecord => ({ v: 1, solved: [], days: {} });

/** A stored record, cleaned (anything odd is dropped). */
export function parseRecord(raw: unknown): PuzzleRecord {
  const rec = emptyRecord();
  if (!raw || typeof raw !== "object") return rec;
  const r = raw as Partial<PuzzleRecord>;
  if (Array.isArray(r.solved))
    rec.solved = r.solved
      .filter((id): id is string => typeof id === "string" && id.length < 32)
      .slice(-MAX_SOLVED);
  if (r.days && typeof r.days === "object")
    for (const [day, list] of Object.entries(r.days))
      if (/^\d{4}-\d{2}-\d{2}$/.test(day) && Array.isArray(list)) {
        const variants = list.filter(
          (v): v is "xiangqi" | "chess" => v === "xiangqi" || v === "chess"
        );
        if (variants.length) rec.days[day] = [...new Set(variants)];
      }
  return rec;
}

/** The record after solving a puzzle (`day`: it was that day's daily puzzle). */
export function withSolve(
  rec: PuzzleRecord,
  id: string,
  variant: "xiangqi" | "chess",
  day: string | null
): PuzzleRecord {
  const solved = rec.solved.includes(id)
    ? rec.solved
    : [...rec.solved, id].slice(-MAX_SOLVED);
  let days = rec.days;
  if (day && !days[day]?.includes(variant)) {
    days = { ...days, [day]: [...(days[day] ?? []), variant] };
    const keys = Object.keys(days).sort();
    for (const old of keys.slice(0, Math.max(0, keys.length - MAX_DAYS)))
      delete days[old];
  }
  return { v: 1, solved, days };
}

const previousDay = (day: string) =>
  new Date(Date.parse(`${day}T00:00:00Z`) - 86_400_000)
    .toISOString()
    .slice(0, 10);

/** Days in a row with a daily puzzle solved, ending today (or yesterday). */
export function streakOf(rec: PuzzleRecord, today: string): number {
  let day = rec.days[today]?.length ? today : previousDay(today);
  let n = 0;
  while (rec.days[day]?.length) {
    n++;
    day = previousDay(day);
  }
  return n;
}

// ------------------------------------------------------------ the store
const listeners = new Set<() => void>();
let cached: { raw: string | null; rec: PuzzleRecord } | null = null;

function read(): PuzzleRecord {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(STORAGE_KEYS.puzzles);
  } catch {
    raw = null;
  }
  if (cached?.raw === raw) return cached.rec;
  cached = {
    raw,
    rec: parseRecord(raw ? readJson(STORAGE_KEYS.puzzles) : null),
  };
  return cached.rec;
}

export function saveSolve(
  id: string,
  variant: "xiangqi" | "chess",
  day: string | null
) {
  writeJson(STORAGE_KEYS.puzzles, withSolve(read(), id, variant, day));
  for (const fn of listeners) fn();
}

function subscribe(fn: () => void) {
  listeners.add(fn);
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEYS.puzzles) fn();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(fn);
    window.removeEventListener("storage", onStorage);
  };
}

/** The record (null on the server and before hydration). */
export function usePuzzleRecord(): PuzzleRecord | null {
  return useSyncExternalStore(subscribe, read, () => null);
}
