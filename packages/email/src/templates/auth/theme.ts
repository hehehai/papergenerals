/**
 * The look of the account emails: the site's notebook paper and crayon
 * palette (apps/web/src/components/doodle/doodle.css), in what mail clients
 * can show — inline styles, tables, PNGs instead of CSS drawing.
 *
 * Pictures live in apps/web/public/images/email/ (made by
 * docs/design/email/make-assets.mjs). Handwriting fonts load from Google
 * Fonts where the client allows it (Apple Mail, iOS); elsewhere the stacks
 * fall back to Kaiti / Comic-style system fonts, then plain sans-serif.
 */
import type { EmailLocale } from "./strings";

export const COLORS = {
  paper: "#f4efe3",
  card: "#fffdf6",
  ink: "#2f2b3a",
  inkSoft: "#4a4558",
  muted: "#7a7486",
  red: "#e0572e",
  redFill: "#f39a6a",
  redLight: "#fde6d4",
  redLine: "#8f3a20",
  blue: "#3c4fae",
  blueLight: "#e6eafb",
  yellowLight: "#fff4d4",
  yellowLine: "#8a6a10",
} as const;

/** Uneven corners, like the cards and buttons on the site. */
export const WOBBLE = "14px 6px 12px 5px / 6px 12px 5px 14px";
export const WOBBLE_SMALL = "8px 4px 7px 3px / 4px 7px 3px 8px";

export const GOOGLE_FONTS_URL =
  "https://fonts.googleapis.com/css2?family=Ma+Shan+Zheng&family=ZCOOL+KuaiLe&family=Caveat+Brush&family=Patrick+Hand&display=swap";

const READ =
  '"Google Sans Flex", -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", Helvetica, Arial, sans-serif';

export const FONTS: Record<
  EmailLocale,
  { title: string; hand: string; read: string }
> = {
  zh: {
    title: `"Ma Shan Zheng", "Kaiti SC", STKaiti, KaiTi, ${READ}`,
    hand: `"ZCOOL KuaiLe", "Kaiti SC", STKaiti, KaiTi, ${READ}`,
    read: READ,
  },
  en: {
    title: `"Caveat Brush", "Patrick Hand", "Comic Sans MS", "Chalkboard SE", cursive, ${READ}`,
    hand: `"Patrick Hand", "Comic Sans MS", "Chalkboard SE", ${READ}`,
    read: READ,
  },
  ja: {
    title: `"Yuji Syuku", "Hiragino Mincho ProN", "Yu Mincho", ${READ}`,
    hand: `"Yomogi", "Hiragino Maru Gothic ProN", "Yu Gothic", ${READ}`,
    read: `"Hiragino Sans", "Yu Gothic", "Noto Sans JP", ${READ}`,
  },
};

export type Sticker = "owl" | "horse" | "queen";

/** Display sizes (CSS px) of the 2× pictures. */
const STICKER_SIZE: Record<Sticker, [number, number]> = {
  owl: [58, 84],
  horse: [75, 84],
  queen: [80, 84],
};

export function emailAssets(baseUrl: string) {
  const at = (name: string) => `${baseUrl}/images/email/${name}.png`;
  return {
    grid: at("grid"),
    hatchRed: at("hatch-red"),
    wordmark: { src: at("wordmark"), width: 272, height: 78 },
    tape: { src: at("tape"), width: 120, height: 34 },
    squiggle: { src: at("squiggle"), width: 180, height: 14 },
    divider: { src: at("divider"), width: 520, height: 10 },
    star: { src: at("star"), width: 22, height: 22 },
    heart: { src: at("heart"), width: 22, height: 20 },
    sticker: (name: Sticker) => {
      const [width, height] = STICKER_SIZE[name];
      return { src: at(`sticker-${name}`), width, height };
    },
  };
}
