/** A guest's identity on this device: a random id and a funny name. */
import {
  GUEST_NAME_MAX,
  sanitizeNickname,
} from "@papergenerals/common/nickname";
import { getIntlayer } from "intlayer";
import { readString, STORAGE_KEYS, writeString } from "@/lib/storage";

export function getGuestIdentity(): { id: string; name: string } {
  let id = readString(STORAGE_KEYS.guestId);
  if (!id) {
    id = crypto.randomUUID().replaceAll("-", "").slice(0, 16);
    writeString(STORAGE_KEYS.guestId, id);
  }
  let name = readString(STORAGE_KEYS.guestName);
  if (!name) {
    // Picked once, in the language of the page the guest first plays on.
    const lang = document.documentElement.lang.slice(0, 2);
    const locale = lang === "ja" || lang === "en" ? lang : "zh";
    const { names } = getIntlayer("guest-names", locale);
    name = `${names[Math.floor(Math.random() * names.length)]}${Math.floor(Math.random() * 90 + 10)}`;
    writeString(STORAGE_KEYS.guestName, name);
  }
  return { id, name };
}

export function setGuestName(name: string) {
  writeString(STORAGE_KEYS.guestName, sanitizeNickname(name, GUEST_NAME_MAX));
}
