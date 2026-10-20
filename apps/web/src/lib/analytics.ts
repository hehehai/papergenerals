/**
 * Google Analytics 4 (gtag.js). The measurement ID is public, so it lives in
 * the code.
 *
 * - Only on the real site (papergenerals.com and its subdomains): local dev,
 *   `vite preview`, workers.dev previews and automated tests send nothing.
 * - Not in the admin panel (/panel).
 * - Loaded after the page has loaded and gone idle, so it never competes
 *   with the first paint or the 3D board.
 * - Page views after client-side navigation come from GA4's enhanced
 *   measurement ("page changes based on browser history events", on by
 *   default for web streams), so nothing is sent by hand on route changes.
 */
export const GA_MEASUREMENT_ID = "G-HPJMC81DVH";

const SITE_HOST = "papergenerals.com";

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

/** True on the production hosts only. */
export function isAnalyticsHost(hostname: string) {
  return hostname === SITE_HOST || hostname.endsWith(`.${SITE_HOST}`);
}

/** True for paths that are never tracked (the admin panel). */
export function isUntrackedPath(pathname: string) {
  return pathname === "/panel" || pathname.startsWith("/panel/");
}

let started = false;

/** Adds gtag.js and sends the first page view (once per page load). */
export function loadAnalytics() {
  if (started || typeof window === "undefined") return;
  if (!isAnalyticsHost(window.location.hostname)) return;
  if (isUntrackedPath(window.location.pathname)) return;
  started = true;

  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() {
    // gtag.js reads the Arguments object itself, not an array.
    window.dataLayer!.push(arguments);
  };
  window.gtag("js", new Date());
  window.gtag("config", GA_MEASUREMENT_ID);

  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`;
  document.head.appendChild(script);
}

/** Loads analytics once the page has loaded and the main thread is idle. */
export function loadAnalyticsWhenIdle() {
  if (typeof window === "undefined") return;
  const idle = () => {
    if (typeof window.requestIdleCallback === "function")
      window.requestIdleCallback(loadAnalytics, { timeout: 8000 });
    else setTimeout(loadAnalytics, 3000);
  };
  if (document.readyState === "complete") idle();
  else window.addEventListener("load", idle, { once: true });
}
