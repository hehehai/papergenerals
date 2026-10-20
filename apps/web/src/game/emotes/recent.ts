/**
 * The emote picker's 「常用」: the last RECENT_EMOTES stickers I sent, newest
 * first (kept on this device and with the account, lib/prefs-sync.ts).
 */
import { type EmoteId, isEmoteId } from "@papergenerals/game";
import { readJson, STORAGE_KEYS, writeJson } from "@/lib/storage";

export const RECENT_EMOTES = 8;

export function readRecentEmotes(): EmoteId[] {
  const raw = readJson(STORAGE_KEYS.emoteRecent);
  if (!Array.isArray(raw)) return [];
  return [...new Set(raw.filter(isEmoteId))].slice(0, RECENT_EMOTES);
}

/** Remember a sent sticker; returns the new list. */
export function rememberEmote(id: EmoteId): EmoteId[] {
  const next = [id, ...readRecentEmotes().filter((x) => x !== id)].slice(
    0,
    RECENT_EMOTES
  );
  writeJson(STORAGE_KEYS.emoteRecent, next);
  return next;
}
