/**
 * Font stacks for text drawn on canvases (board, QR caption, workshop
 * previews…), per page language — the same faces as the CSS
 * (`--pg-font-*` in game.css): Chinese pages use 马善政 / 龙藏体 / 站酷快乐体,
 * English pages Caveat Brush / Caveat / Patrick Hand with the Chinese faces
 * behind them for the 汉字 that stay (piece names, 楚河 漢界).
 */
import { loadExtFonts } from "@/lib/ext-fonts";

export type FontRole = "brush" | "hand" | "cute";
export type CanvasLocale = "zh" | "en" | "ja";

export const CANVAS_FONTS: Record<CanvasLocale, Record<FontRole, string>> = {
  zh: {
    brush: '"Ma Shan Zheng", "Ma Shan Zheng Ext"',
    hand: '"Long Cang", "Long Cang Ext"',
    cute: '"ZCOOL KuaiLe", "ZCOOL KuaiLe Ext"',
  },
  en: {
    brush: '"Caveat Brush", "Ma Shan Zheng Glyphs", "Ma Shan Zheng Ext"',
    hand: '"Caveat", "Long Cang Glyphs", "Long Cang Ext"',
    cute: '"Patrick Hand", "ZCOOL KuaiLe Glyphs", "ZCOOL KuaiLe Ext"',
  },
  ja: {
    brush: '"Mochiy Pop One", "Mochiy Pop One Ext", "Ma Shan Zheng Glyphs"',
    hand: '"Klee One", "Klee One Ext", "Long Cang Glyphs"',
    cute: '"Zen Maru Gothic", "Zen Maru Gothic Ext", "ZCOOL KuaiLe Glyphs"',
  },
};

export const toCanvasLocale = (locale: string | undefined): CanvasLocale =>
  locale === "en" ? "en" : locale === "ja" ? "ja" : "zh";

/** Font family stack of a role in a language. */
function fontFamily(role: FontRole, locale: string | undefined) {
  return CANVAS_FONTS[toCanvasLocale(locale)][role];
}

/**
 * A stack without its "<Face> Ext" fallbacks, for `document.fonts.load()`:
 * load() fetches the faces of *every* family in the list that cover the
 * text, and the full fonts cover all of it.
 */
export const withoutExt = (stack: string) =>
  stack
    .split(",")
    .map((f) => f.trim())
    .filter((f) => !/ Ext"$/.test(f))
    .join(", ");

const unquote = (f: string) => f.trim().replace(/^"|"$/g, "");

/** Characters of `text` no declared face of these families covers. */
function uncovered(families: string[], text: string) {
  const ranges: [number, number][] = [];
  document.fonts.forEach((face) => {
    if (!families.includes(unquote(face.family))) return;
    for (const r of face.unicodeRange.split(",")) {
      const [a, b = a] = r.trim().replace(/^U\+/i, "").split("-");
      ranges.push([parseInt(a!, 16), parseInt(b!, 16)]);
    }
  });
  return [...new Set(text)]
    .filter((ch) => {
      const cp = ch.codePointAt(0)!;
      return !ranges.some(([a, b]) => cp >= a && cp <= b);
    })
    .join("");
}

/**
 * `ctx.font` value for a role, after making sure the face is loaded (canvas
 * text drawn before the web font arrives would use a fallback for good).
 * Characters of `sample` outside the site's font subsets (e.g. in a
 * player's name) load from the full "<Face> Ext" fonts.
 */
export async function canvasFont(
  role: FontRole,
  px: number,
  locale: string | undefined,
  sample?: string
) {
  const stack = fontFamily(role, locale);
  const font = `${px}px ${stack}`;
  if (typeof document === "undefined" || !document.fonts) return font;
  const primary = withoutExt(stack);
  await document.fonts
    .load(`${px}px ${primary}`, sample)
    .catch(() => undefined);
  if (sample && /[\u3400-\u9fff]/.test(sample)) {
    const missing = uncovered(primary.split(",").map(unquote), sample).replace(
      /[^\u3400-\u9fff]/g,
      ""
    );
    if (missing) {
      await loadExtFonts().catch(() => undefined);
      const ext = stack
        .split(",")
        .filter((f) => / Ext"$/.test(f.trim()))
        .join(",");
      if (ext)
        await document.fonts
          .load(`${px}px ${ext}`, missing)
          .catch(() => undefined);
    }
  }
  return font;
}
