/** Where stickers go on an avatar: preset spots and a new sticker's place by its category. */
import {
  AVATAR_ANCHORS,
  type Sticker,
  type StickerId,
} from "@papergenerals/game";
import { STICKER_COLORS, stickerCategoryOf } from "@/game/stickers";

/**
 * Sticker tints on avatars (undefined = the sticker's own colour): the
 * workshop's swatches without 阵营色 (avatars have no side).
 */
export const AVATAR_STICKER_COLORS = STICKER_COLORS.filter(
  ([c]) => c !== "auto"
);

/** Preset spots (0..1, y up) — handier than dragging on a phone. */
export const SPOTS = [
  { id: "top", x: 0.5, y: AVATAR_ANCHORS.top[1] + 0.04 },
  { id: "tl", x: 0.24, y: 0.78 },
  { id: "tr", x: 0.76, y: 0.78 },
  { id: "face", x: 0.5, y: AVATAR_ANCHORS.eyes[1] },
  { id: "chest", x: 0.5, y: 0.2 },
  { id: "bl", x: 0.2, y: 0.2 },
  { id: "br", x: 0.8, y: 0.2 },
] as const;

/** Where a new sticker goes, by its category. */
export function placeNew(id: StickerId, taken: Sticker[]): Sticker {
  const cat = stickerCategoryOf(id).id;
  const spot =
    cat === "headwear"
      ? SPOTS[0]!
      : cat === "face"
        ? SPOTS[3]!
        : cat === "accessory"
          ? SPOTS[4]!
          : (SPOTS.slice(1).find(
              (s) =>
                !taken.some((t) => Math.hypot(t.x - s.x, t.y - s.y) < 0.12) &&
                s.id !== "face" &&
                s.id !== "chest"
            ) ?? SPOTS[6]!);
  return {
    id,
    x: spot.x,
    y: spot.y,
    scale: cat === "headwear" ? 1.6 : cat === "face" ? 1.2 : 0.9,
    rot: 0,
  };
}

export const r3 = (n: number) => Math.round(n * 1000) / 1000;
