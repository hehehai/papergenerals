/**
 * The piece set saved on this device (guests, or before saving to the
 * account). Validated with the full design schema (zod): pages that show
 * or edit sets load it, the rest of the site does not.
 */
import {
  DEFAULT_SET,
  normalizePieceSet,
  type PieceSetDesigns,
} from "@papergenerals/game";
import { readJson, STORAGE_KEYS, writeJson } from "@/lib/storage";

/** Fired on this page when the local piece set changes (useMyDesigns). */
export const DESIGNS_CHANGED_EVENT = "pg-designs-changed";

/** Locally saved piece set (guests, or before saving to the account). */
export function loadLocalDesigns(): PieceSetDesigns {
  const raw = readJson(STORAGE_KEYS.designs);
  if (raw === null) return DEFAULT_SET;
  try {
    // Also migrates sets saved before decorations existed.
    return normalizePieceSet(raw) ?? DEFAULT_SET;
  } catch {
    return DEFAULT_SET;
  }
}

/** Save the set on this device; throws when storage is disabled or full. */
export function saveLocalDesigns(designs: PieceSetDesigns) {
  if (!writeJson(STORAGE_KEYS.designs, designs))
    throw new Error("The piece set could not be saved on this device");
  window.dispatchEvent(new Event(DESIGNS_CHANGED_EVENT));
}
