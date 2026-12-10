/**
 * Device storage (localStorage) for small per-device state: preferences,
 * the guest identity, saved 人机 games, lesson progress. Every read and
 * write is safe where storage is missing (SSR), disabled (some private
 * modes) or full: reads fall back, writes report `false`.
 *
 * Every key the site writes is listed in `STORAGE_KEYS` (one place to see
 * what a device keeps, e.g. for an offline / reset feature).
 *
 * Settings that follow a signed-in person (SYNCED_PREF_KEYS of
 * @papergenerals/common prefs.ts) get their change time recorded here on
 * every write (`prefsMeta`), so a device's copy and the account's can be
 * merged item by item (lib/prefs-sync.ts).
 */
import { isSyncedPrefKey } from "@papergenerals/common/prefs";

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
  /** Shogi piece face style: "kanji" (classic hand-drawn kanji) or "intl" (international movement icons). */
  shogiFace: "pg-shogi-face",
  /** 专注设置 of rooms (chat panel, new-message notes, bench, sounds): game/focus-prefs.ts. */
  roomFocus: "pg-room-focus",
  /** 贴图表情 used last (the picker's 「常用」, game/emotes/recent.ts). */
  emoteRecent: "pg-emote-recent",
  /** Game screens: 只看经典棋子 (game/game-prefs.ts). */
  gamePrefs: "pg-game-prefs",
  /** 画质 of the board: auto / high / mid / low / 2d (game/quality.ts). Per device, not synced: a phone's 「低」 must not follow the person to their computer. */
  boardQuality: "pg-board-quality",
  /** What 「自动」 measured on this device (tier, when, why; not synced: game/quality.ts). */
  boardQualityAuto: "pg-board-quality-auto",
  /** Rooms fell back to polling on this device lately: start there (game/room-transport.ts). */
  roomTransport: "pg-room-transport",
  /** When each synced setting last changed here, and whose account it last synced with (lib/prefs-sync.ts). */
  prefsMeta: "pg-prefs-meta",
  /**
   * When this device last sat in a room game (G1): guests ask the server
   * about 「你还有一局在下」 only then (game/my-game-hint.ts).
   */
  myGameHint: "pg-my-game",
  /**
   * Content pages (rules, checkmates, famous games): the reader's board, 3D
   * or 2D (game/content-board.ts). Per device, like 画质.
   */
  contentBoard: "pg-content-board",
  /**
   * 每日一题: puzzles solved and the days with a daily puzzle solved, for
   * the streak (components/features/puzzles/puzzle-record.ts). This device
   * only, not synced.
   */
  puzzles: "pg-puzzles",
} as const;

/** `prefsMeta`: change times of synced settings on this device. */
export interface PrefsMeta {
  at: Record<string, number>;
  /** The account these settings were last merged with. */
  user?: string;
}

export function readPrefsMeta(): PrefsMeta {
  const raw = readJson(STORAGE_KEYS.prefsMeta) as Partial<PrefsMeta> | null;
  const at: Record<string, number> = {};
  if (raw?.at && typeof raw.at === "object")
    for (const [k, v] of Object.entries(raw.at))
      if (typeof v === "number" && Number.isFinite(v)) at[k] = v;
  return { at, user: typeof raw?.user === "string" ? raw.user : undefined };
}

export function writePrefsMeta(meta: PrefsMeta) {
  write(STORAGE_KEYS.prefsMeta, JSON.stringify(meta));
}

type WriteListener = (key: string) => void;
const writeListeners = new Set<WriteListener>();
/** Called after a synced setting is written on this page (lib/prefs-sync.ts). */
export function onPrefWrite(fn: WriteListener) {
  writeListeners.add(fn);
  return () => void writeListeners.delete(fn);
}

/** A synced setting changed here: record when, tell the sync. */
function touched(key: string) {
  if (!isSyncedPrefKey(key)) return;
  const meta = readPrefsMeta();
  meta.at[key] = Date.now();
  writePrefsMeta(meta);
  for (const fn of writeListeners) fn(key);
}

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

function write(key: string, value: string): boolean {
  try {
    localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

/** Store a string; false when storage is disabled or full. */
export function writeString(key: string, value: string): boolean {
  if (readString(key) === value) return true;
  const ok = write(key, value);
  if (ok) touched(key);
  return ok;
}

/**
 * Store a synced setting that came from the account (lib/prefs-sync.ts):
 * its change time is the account's, and the sync is not told again.
 */
export function writeSyncedString(key: string, value: string, at: number) {
  if (!write(key, value)) return false;
  const meta = readPrefsMeta();
  meta.at[key] = at;
  writePrefsMeta(meta);
  return true;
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

/** Synced settings were replaced by the account's: pages reload them. */
export const PREFS_APPLIED_EVENT = "pg-prefs-applied";
