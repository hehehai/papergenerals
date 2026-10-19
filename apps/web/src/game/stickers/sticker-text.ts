/**
 * Sticker library names in the page's language (dictionary:
 * stickers.content.ts): stickers, picker tabs, 一键装扮 themes, tints.
 */
import type { StickerId } from "@papergenerals/game";
import { useMemo } from "react";
import { useIntlayer } from "react-intlayer";
import type { StickerColorName } from "./index";

export interface StickerText {
  /** 「礼帽」 / Top hat */
  sticker: (id: StickerId) => string;
  /** Picker tab of a category id (「头饰」 / Hats). */
  category: (id: string) => string;
  /** 一键装扮 theme (「绅士」 / Gentleman). */
  theme: (id: string) => string;
  /** Tint swatch (「阵营色」 / Team color). */
  color: (name: StickerColorName) => string;
}

type Text = { value: string };

export function useStickerText(): StickerText {
  const c = useIntlayer("stickers");
  return useMemo(() => {
    // Catalogs keyed by id (data, not code): dynamic lookups.
    const pick = (table: unknown) => (id: string) =>
      (table as Record<string, Text | undefined>)[id]?.value ?? id;
    return {
      sticker: pick(c.stickers),
      category: pick(c.categories),
      theme: pick(c.themes),
      color: pick(c.colors),
    };
  }, [c]);
}
