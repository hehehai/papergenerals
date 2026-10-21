/**
 * 「你还有一局在下」 on the home page (G1): signed-in players always ask the
 * server (their game may be on another device); a guest — whose id lives on
 * this device only — asks only after sitting in a room game here lately, so
 * most home visits cost no request at all.
 */
import {
  readString,
  removeKey,
  STORAGE_KEYS,
  writeString,
} from "@/lib/storage";

/** As long as the server keeps an unseen result (PlayerRooms LAST_GAME_TTL_MS). */
const HINT_FOR_MS = 7 * 24 * 60 * 60_000;

/** Seated in a room game on this device now. */
export function markRoomGame(now = Date.now()) {
  writeString(STORAGE_KEYS.myGameHint, String(now));
}

/** A guest may have a game in progress or a result to hear about. */
export function mayHaveRoomGame(now = Date.now()) {
  const at = Number(readString(STORAGE_KEYS.myGameHint) ?? "");
  return Number.isFinite(at) && at > 0 && now - at < HINT_FOR_MS;
}

/** Nothing on the server any more. */
export function forgetRoomGame() {
  removeKey(STORAGE_KEYS.myGameHint);
}
