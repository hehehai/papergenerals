/**
 * Settings that follow a signed-in person across devices (偏好同步): which
 * device-storage keys are synced, their size limits, and how two copies
 * merge. Guests keep them in localStorage only; once signed in, the
 * device's values and the account's (D1 `user_preferences`) are merged per
 * item — an item the account lacks comes from the device, otherwise the one
 * changed last wins — and kept in step (apps/web/src/lib/prefs-sync.ts).
 *
 * Values are the stored strings themselves (JSON text): the server only
 * checks keys and sizes; each page parses its own setting defensively, as
 * it does with localStorage anyway.
 */

/**
 * The synced keys (apps/web/src/lib/storage.ts STORAGE_KEYS has the same
 * strings; a test checks). Not synced: the guest identity, saved games,
 * lesson progress, the board's pan (screen-specific), local piece sets.
 */
export const SYNCED_PREF_KEYS = [
  /** Sound: volumes per bus, mute, classic voices, sticker sounds. */
  "pg-audio-v1",
  /** 专注设置 of rooms. */
  "pg-room-focus",
  /** Game screens: 只看经典棋子… */
  "pg-game-prefs",
  /** 画质 of the board (auto / high / mid / low / 2d); 自动's measurement stays per device. */
  "pg-board-quality",
  /** 新手教程: voice / board preferences. */
  "pg-learn-prefs",
  /** 人机: the setup page's settings. */
  "pg-ai-settings",
  /** One-time hints already shown. */
  "pg-board-nudge-hint",
  "pg-check-hint-seen",
  /** The emote picker's 「常用」 (last 8 stickers). */
  "pg-emote-recent",
  /** Remembered choices: 棋种 of a new room, the workshop's, the room list filter. */
  "pg-last-variant",
  "pg-workshop-variant",
  "pg-room-filter",
] as const;

export type SyncedPrefKey = (typeof SYNCED_PREF_KEYS)[number];

const SYNCED: ReadonlySet<string> = new Set(SYNCED_PREF_KEYS);
export const isSyncedPrefKey = (k: string): k is SyncedPrefKey => SYNCED.has(k);

/** One setting: its stored string and when it was last changed (ms). */
export interface PrefItem {
  value: string;
  at: number;
}

export type PrefItems = Partial<Record<SyncedPrefKey, PrefItem>>;

export const PREF_LIMITS = {
  /** Longest stored string of one setting. */
  valueChars: 4096,
  /** All of a person's settings together (JSON). */
  totalChars: 24_000,
  /** Writes per account per hour (the client batches changes). */
  writesPerHour: 120,
  /** A change time further in the future than this is clamped (clock skew). */
  futureSkewMs: 60_000,
} as const;

/**
 * Merge two copies: every key of either, and for a key in both the one
 * changed last (ties: `b`, e.g. the incoming copy). Unknown keys dropped.
 */
export function mergePrefItems(a: PrefItems, b: PrefItems): PrefItems {
  const out: PrefItems = {};
  for (const key of SYNCED_PREF_KEYS) {
    const x = a[key];
    const y = b[key];
    const pick = x && y ? (x.at > y.at ? x : y) : (x ?? y);
    if (pick) out[key] = pick;
  }
  return out;
}

/** The keys whose value differs between two copies (or is missing in `to`). */
export function changedPrefKeys(from: PrefItems, to: PrefItems) {
  return SYNCED_PREF_KEYS.filter((k) => {
    const x = from[k];
    return x && (to[k]?.value !== x.value || (to[k]?.at ?? 0) < x.at);
  });
}

/** Parse stored items, keeping only known keys with well-formed entries. */
export function parsePrefItems(raw: unknown): PrefItems {
  const out: PrefItems = {};
  if (!raw || typeof raw !== "object") return out;
  for (const key of SYNCED_PREF_KEYS) {
    const item = (raw as Record<string, unknown>)[key] as
      | Record<string, unknown>
      | undefined;
    if (
      item &&
      typeof item.value === "string" &&
      item.value.length <= PREF_LIMITS.valueChars &&
      typeof item.at === "number" &&
      Number.isFinite(item.at)
    )
      out[key] = { value: item.value, at: item.at };
  }
  return out;
}
