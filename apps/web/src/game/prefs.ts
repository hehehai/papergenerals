/**
 * Small choices remembered on this device (lib/storage.ts): the 棋种 last
 * picked for a room and in the workshop, the room list filter, and one-time
 * hints already shown. Saved games, lesson progress, sound settings and the
 * board nudge live with their own code (ai-game.ts, learn/progress.ts,
 * audio/settings.ts, view-framing.ts).
 */
import {
  DEFAULT_VARIANT,
  isVariant,
  type Variant,
  variantInfo,
} from "@papergenerals/game";
import { readString, STORAGE_KEYS, writeString } from "@/lib/storage";

const playable = (v: string | null): v is Variant =>
  isVariant(v) && variantInfo(v).playable;

/** The variant last picked when opening a room (default: chess). */
export function loadLastVariant(): Variant {
  const v = readString(STORAGE_KEYS.lastVariant);
  return playable(v) ? v : DEFAULT_VARIANT;
}

export function saveLastVariant(variant: Variant) {
  writeString(STORAGE_KEYS.lastVariant, variant);
}

/**
 * The game the workshop shows pieces for: the last one picked there, else
 * the one last picked for a room (default chess).
 */
export function loadWorkshopVariant(): Variant {
  const v = readString(STORAGE_KEYS.workshopVariant);
  return playable(v) ? v : loadLastVariant();
}

export function saveWorkshopVariant(variant: Variant) {
  writeString(STORAGE_KEYS.workshopVariant, variant);
}

export type RoomFilter = "all" | Variant;

/** 房间列表 · 按棋种筛选. */
export function loadRoomFilter(): RoomFilter {
  if (typeof window === "undefined") return "all";
  const v = readString(STORAGE_KEYS.roomFilter);
  return isVariant(v) ? v : "all";
}

export function saveRoomFilter(filter: RoomFilter) {
  writeString(STORAGE_KEYS.roomFilter, filter);
}

/** Shogi piece face style: classic hand-drawn kanji or international direction icons. */
export type ShogiFaceStyle = "kanji" | "intl";

const shogiFaceListeners = new Set<(style: ShogiFaceStyle) => void>();

export function loadShogiFace(): ShogiFaceStyle {
  if (typeof window === "undefined") return "kanji";
  return readString(STORAGE_KEYS.shogiFace) === "intl" ? "intl" : "kanji";
}

export function saveShogiFace(style: ShogiFaceStyle) {
  writeString(STORAGE_KEYS.shogiFace, style);
  for (const fn of shogiFaceListeners) fn(style);
}

export function onShogiFaceChange(fn: (style: ShogiFaceStyle) => void) {
  shogiFaceListeners.add(fn);
  return () => void shogiFaceListeners.delete(fn);
}

/** One-time hints: shown once per device (else once per page). */
export type OnceHint = "nudgeHintSeen" | "checkHintSeen";

export function hintSeen(hint: OnceHint): boolean {
  return readString(STORAGE_KEYS[hint]) === "1";
}

export function markHintSeen(hint: OnceHint) {
  writeString(STORAGE_KEYS[hint], "1");
}
