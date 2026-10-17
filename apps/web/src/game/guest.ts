import {
  type PieceSetDesigns,
  pieceSetDesignsSchema,
  SAMPLE_SET,
} from "@papergenerals/game";

const GUEST_ID_KEY = "pg-guest-id";
const GUEST_NAME_KEY = "pg-guest-name";
const DESIGNS_KEY = "pg-designs";

const NAMES = [
  "纸飞机",
  "小铅笔",
  "橡皮擦",
  "墨水瓶",
  "蜡笔头",
  "便利贴",
  "回形针",
  "卷笔刀",
];

export function getGuestIdentity(): { id: string; name: string } {
  let id = localStorage.getItem(GUEST_ID_KEY);
  if (!id) {
    id = crypto.randomUUID().replaceAll("-", "").slice(0, 16);
    localStorage.setItem(GUEST_ID_KEY, id);
  }
  let name = localStorage.getItem(GUEST_NAME_KEY);
  if (!name) {
    name = `${NAMES[Math.floor(Math.random() * NAMES.length)]}${Math.floor(Math.random() * 90 + 10)}`;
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
    if (!raw) return SAMPLE_SET;
    const parsed = pieceSetDesignsSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : SAMPLE_SET;
  } catch {
    return SAMPLE_SET;
  }
}

export function saveLocalDesigns(designs: PieceSetDesigns) {
  localStorage.setItem(DESIGNS_KEY, JSON.stringify(designs));
  window.dispatchEvent(new Event("pg-designs-changed"));
}
