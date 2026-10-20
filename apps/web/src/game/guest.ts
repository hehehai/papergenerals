import {
  normalizePieceSet,
  type PieceSetDesigns,
  DEFAULT_SET,
} from "@papergenerals/game";
import { getIntlayer } from "intlayer";
import {
  readJson,
  readString,
  STORAGE_KEYS,
  writeJson,
  writeString,
} from "@/lib/storage";

/** Fired on this page when the local piece set changes (useMyDesigns). */
export const DESIGNS_CHANGED_EVENT = "pg-designs-changed";

export function getGuestIdentity(): { id: string; name: string } {
  let id = readString(STORAGE_KEYS.guestId);
  if (!id) {
    id = crypto.randomUUID().replaceAll("-", "").slice(0, 16);
    writeString(STORAGE_KEYS.guestId, id);
  }
  let name = readString(STORAGE_KEYS.guestName);
  if (!name) {
    // Picked once, in the language of the page the guest first plays on.
    const { names } = getIntlayer(
      "guest-names",
      document.documentElement.lang.startsWith("en") ? "en" : "zh"
    );
    name = `${names[Math.floor(Math.random() * names.length)]}${Math.floor(Math.random() * 90 + 10)}`;
    writeString(STORAGE_KEYS.guestName, name);
  }
  return { id, name };
}

export function setGuestName(name: string) {
  writeString(STORAGE_KEYS.guestName, name.trim().slice(0, 16));
}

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
