/**
 * Font stacks for text drawn on canvases (board, QR caption, workshop
 * previews…), per page language — the same faces as the CSS
 * (`--pg-font-*` in game.css): Chinese pages use 马善政 / 龙藏体 / 站酷快乐体,
 * English pages Caveat Brush / Caveat / Patrick Hand with the Chinese faces
 * behind them for the 汉字 that stay (piece names, 楚河 漢界).
 */
export type FontRole = "brush" | "hand" | "cute";
export type CanvasLocale = "zh" | "en";

export const CANVAS_FONTS: Record<CanvasLocale, Record<FontRole, string>> = {
  zh: {
    brush: '"Ma Shan Zheng"',
    hand: '"Long Cang"',
    cute: '"ZCOOL KuaiLe"',
  },
  en: {
    brush: '"Caveat Brush", "Ma Shan Zheng"',
    hand: '"Caveat", "Long Cang"',
    cute: '"Patrick Hand", "ZCOOL KuaiLe"',
  },
};

export const toCanvasLocale = (locale: string | undefined): CanvasLocale =>
  locale === "en" ? "en" : "zh";

/** Font family stack of a role in a language. */
export function fontFamily(role: FontRole, locale: string | undefined) {
  return CANVAS_FONTS[toCanvasLocale(locale)][role];
}

/**
 * `ctx.font` value for a role, after making sure the face is loaded (canvas
 * text drawn before the web font arrives would use a fallback for good).
 */
export async function canvasFont(
  role: FontRole,
  px: number,
  locale: string | undefined,
  sample?: string
) {
  const font = `${px}px ${fontFamily(role, locale)}`;
  if (typeof document !== "undefined" && document.fonts)
    await document.fonts.load(font, sample).catch(() => undefined);
  return font;
}
