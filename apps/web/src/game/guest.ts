import {
  normalizePieceSet,
  type PieceSetDesigns,
  DEFAULT_SET,
} from "@papergenerals/game";
import { getIntlayer } from "intlayer";

const GUEST_ID_KEY = "pg-guest-id";
const GUEST_NAME_KEY = "pg-guest-name";
const DESIGNS_KEY = "pg-designs";

export function getGuestIdentity(): { id: string; name: string } {
  let id = localStorage.getItem(GUEST_ID_KEY);
  if (!id) {
    id = crypto.randomUUID().replaceAll("-", "").slice(0, 16);
    localStorage.setItem(GUEST_ID_KEY, id);
  }
  let name = localStorage.getItem(GUEST_NAME_KEY);
  if (!name) {
    // Picked once, in the language of the page the guest first plays on.
    const { names } = getIntlayer(
      "guest-names",
      document.documentElement.lang.startsWith("en") ? "en" : "zh"
    );
    name = `${names[Math.floor(Math.random() * names.length)]}${Math.floor(Math.random() * 90 + 10)}`;
    localStorage.setItem(GUEST_NAME_KEY, name);
  }
  return { id, name };
}

export function setGuestName(name: string) {
  localStorage.setItem(GUEST_NAME_KEY, name.trim().slice(0, 16));
}

/** Locally saved piece set (guests, or before saving to the account). */
export function loadLocalDesigns(): PieceSetDesigns {
  try {
    const raw = localStorage.getItem(DESIGNS_KEY);
    if (!raw) return DEFAULT_SET;
    // Also migrates sets saved before decorations existed.
    return normalizePieceSet(JSON.parse(raw)) ?? DEFAULT_SET;
  } catch {
    return DEFAULT_SET;
  }
}

export function saveLocalDesigns(designs: PieceSetDesigns) {
  localStorage.setItem(DESIGNS_KEY, JSON.stringify(designs));
  window.dispatchEvent(new Event("pg-designs-changed"));
}
