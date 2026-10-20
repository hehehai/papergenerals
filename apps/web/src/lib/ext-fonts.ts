/**
 * The full Chinese fonts as fallbacks ("Ma Shan Zheng Ext", "Long Cang Ext",
 * "ZCOOL KuaiLe Ext": every fontsource slice, unicode-range split). The page
 * itself uses subsets of the characters the site writes
 * (src/assets/fonts/cjk-fonts.css, scripts/fonts.mjs); these only matter for
 * other text — player names, chat — and are declared after start-up so
 * their ~300 KB of @font-face rules don't block the first paint.
 */
let loading: Promise<unknown> | null = null;

/** Declare the fallback faces now (resolves when the stylesheet is in). */
export function loadExtFonts(): Promise<unknown> {
  loading ??= import("@/assets/fonts/cjk-fonts-ext.css");
  return loading;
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
