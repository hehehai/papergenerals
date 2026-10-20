/**
 * Device storage (localStorage) for small per-device state: preferences,
 * the guest identity, saved 人机 games, lesson progress. Every read and
 * write is safe where storage is missing (SSR), disabled (some private
 * modes) or full: reads fall back, writes report `false`.
 *
 * Every key the site writes is listed in `STORAGE_KEYS` (one place to see
 * what a device keeps, e.g. for an offline / reset feature).
 */

export const STORAGE_KEYS = {
  /** Guest id (16 hex) and name, picked once per device (game/guest.ts). */
  guestId: "pg-guest-id",
  guestName: "pg-guest-name",
  /** The piece set saved on this device (guests, or before saving to the account). */
  designs: "pg-designs",
  /** 人机: settings of the setup page, one saved game per 棋种, the old single save. */
  aiSettings: "pg-ai-settings",
  aiGamePrefix: "pg-ai-game:",
  aiGameLegacy: "pg-ai-game",
  /** 新手教程: progress per 棋种 and the voice / board preferences. */
  learnPrefix: "pg-learn:",
  learnPrefs: "pg-learn-prefs",
  /** Sound settings (volumes per bus, mute, classic voices). */
  audio: "pg-audio-v1",
  /** The player's nudge (pan) of the 3D board on game screens. */
  boardNudge: "pg-board-nudge",
  /** One-time hints already shown: 「右键拖动可以挪棋盘」, 「只有能解将的走法会亮起」. */
  nudgeHintSeen: "pg-board-nudge-hint",
  checkHintSeen: "pg-check-hint-seen",
  /** Remembered choices: 棋种 for a new room, the workshop's 棋种, the room list filter. */
  lastVariant: "pg-last-variant",
  workshopVariant: "pg-workshop-variant",
  roomFilter: "pg-room-filter",
} as const;

/** The stored string, or null (missing, or no storage). */
export function readString(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

/** The stored JSON value (`null` when missing, unreadable or not JSON). */
export function readJson(key: string): unknown {
  const raw = readString(key);
  if (raw === null) return null;
  try {
    return JSON.parse(raw) as unknown;
  } catch {
    return null;
  }
}

/** Store a string; false when storage is disabled or full. */
export function writeString(key: string, value: string): boolean {
  try {
    localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

/** Store a value as JSON; false when storage is disabled or full. */
export function writeJson(key: string, value: unknown): boolean {
  return writeString(key, JSON.stringify(value));
}

export function removeKey(key: string): void {
  try {
    localStorage.removeItem(key);
  } catch {
    // storage disabled
  }
}
