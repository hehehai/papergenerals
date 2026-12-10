/** The faces canvases write with, and loading them before drawing. */
import { CANVAS_FONTS, type CanvasLocale, withoutExt } from "../canvas-fonts";

/** Chinese faces: piece characters and Chinese pages (see canvas-fonts.ts). */
export const FONTS = CANVAS_FONTS.zh;

export const CN_FILES = "九八七六五四三二一"; // i18n-keep: Red's file numbers on Chinese pages
const PRELOAD_GLYPHS = "帅仕相马车炮兵将士象卒楚河漢界纸上谈兵"; // i18n-keep: glyphs to preload

/**
 * Load the faces the board draws with before drawing it (canvas text drawn
 * before a web font arrives keeps the fallback). `words`: the words written
 * on the paper (their glyphs, for the unicode-range subsets).
 */
export async function loadGameFonts(locale: CanvasLocale = "zh", words = "") {
  if (typeof document === "undefined" || !document.fonts) return;
  const zh = locale === "zh";
  // Never the "<Face> Ext" fallbacks (see withoutExt); on non-Chinese pages the
  // Chinese faces only for the 汉字 / digits they draw (piece names, the
  // river, file numbers, zzz), so only their small glyph files load.
  const load = (stack: string, text: string) =>
    document.fonts.load(`40px ${withoutExt(stack)}`, text);
  const loads = [
    load(FONTS.brush, PRELOAD_GLYPHS + (zh ? words : "")),
    load(FONTS.hand, CN_FILES + (zh ? words : "")),
    load(FONTS.cute, zh ? "123456789abcdefghz" : "123456789z"),
  ];
  if (locale === "en") {
    const en = CANVAS_FONTS.en;
    loads.push(
      load(en.brush, "Paper Generals"),
      load(en.hand, "river Horses Red White moves first " + words),
      load(en.cute, "123456789abcdefghz")
    );
  } else if (locale === "ja") {
    const ja = CANVAS_FONTS.ja;
    loads.push(
      load(ja.brush, "Paper Generals " + words),
      load(ja.hand, words || "先手"), // i18n-keep: fallback sample char for JA canvas font preload
      load(ja.cute, "123456789abcdefghz" + words)
    );
  }
  await Promise.all(loads).catch(() => undefined);
}
