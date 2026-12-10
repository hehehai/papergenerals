/**
 * The full CJK / Japanese handwriting fonts as fallbacks ("<Face> Ext": every
 * fontsource slice, unicode-range split). Each page uses subsets of the
 * characters the site writes (cjk-fonts.css / ja-fonts.css, scripts/fonts.mjs);
 * these only matter for other text — player names, chat — and are declared
 * after start-up so their @font-face rules don't block the first paint.
 *
 * Loaded per active `<html lang>`: Japanese pages only load `ja-fonts-ext.css`,
 * English/Chinese pages only load `cjk-fonts-ext.css`.
 */
let cjkLoading: Promise<unknown> | null = null;
let jaLoading: Promise<unknown> | null = null;

/** Declare the fallback faces for the active language (resolves when loaded). */
export function loadExtFonts(): Promise<unknown> {
  if (
    typeof document !== "undefined" &&
    document.documentElement.lang.startsWith("ja")
  ) {
    jaLoading ??= import("@/assets/fonts/ja-fonts-ext.css");
    return jaLoading;
  }
  cjkLoading ??= import("@/assets/fonts/cjk-fonts-ext.css");
  return cjkLoading;
}

/** Declare the fallback faces once the page has loaded and is idle. */
export function loadExtFontsWhenIdle() {
  if (typeof window === "undefined") return;
  const idle = () => {
    if (typeof window.requestIdleCallback === "function")
      window.requestIdleCallback(() => void loadExtFonts(), { timeout: 5000 });
    else setTimeout(() => void loadExtFonts(), 2000);
  };
  if (document.readyState === "complete") idle();
  else window.addEventListener("load", idle, { once: true });
}
