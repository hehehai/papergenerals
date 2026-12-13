/**
 * The page's side of the service worker (src/sw/sw.ts): register it once
 * the page has loaded and the browser is idle (it must not compete with the
 * first load), notice new versions (update.ts shows the prompt), apply one
 * when the player asks, and a few maintenance messages (about page, sign-out).
 *
 * Only production builds have /sw.js; development registers nothing (and
 * removes a worker a previous production preview left on localhost), as do
 * builds with the emergency switch.
 */
import { markPageStale, markUpdateWaiting } from "./update";

/** False in builds made with the emergency switch (PG_SW_KILL=1, plugins/pwa.ts). */
declare const __PG_SW__: boolean;

type Locale = "zh" | "en" | "ja";

let registration: ServiceWorkerRegistration | null = null;
let started = false;
let reloading = false;
let currentLocale: Locale = "en";

// `navigator.serviceWorker` can be there but undefined, or a stub whose
// register() resolves to nothing (crawlers' renderers, automation with
// service workers blocked): every step below checks what it got.
const supported = () =>
  typeof navigator !== "undefined" &&
  !!navigator.serviceWorker &&
  typeof navigator.serviceWorker.register === "function" &&
  typeof window !== "undefined" &&
  window.isSecureContext;

/** Start (once per page): registers after load + idle. */
export function startServiceWorker(locale: Locale): void {
  currentLocale = locale;
  if (started || !supported()) return;
  started = true;
  if (import.meta.env.DEV || (typeof __PG_SW__ === "boolean" && !__PG_SW__)) {
    // Development: a worker left by `vite preview` on the same port would
    // serve stale builds. Switched off: remove the one this browser has.
    void navigator.serviceWorker
      .getRegistrations()
      .then((rs) => rs.forEach((r) => void r.unregister()));
    if (typeof caches !== "undefined")
      void caches
        .keys()
        .then((names) =>
          names.forEach((n) => n.startsWith("pg-") && void caches.delete(n))
        );
    return;
  }
  const go = () => {
    const run = () =>
      void register().catch((error) =>
        console.warn("service worker setup failed", error)
      );
    if (typeof window.requestIdleCallback === "function")
      window.requestIdleCallback(run, { timeout: 8000 });
    else setTimeout(run, 1500);
  };
  if (document.readyState === "complete") go();
  else window.addEventListener("load", go, { once: true });
}

async function register() {
  let reg: ServiceWorkerRegistration;
  try {
    reg = await navigator.serviceWorker.register("/sw.js", {
      scope: "/",
      updateViaCache: "none",
    });
  } catch (error) {
    console.warn("service worker not registered", error);
    return;
  }
  // (a stub register() may resolve to nothing)
  if (!reg || typeof reg.addEventListener !== "function") return;
  registration = reg;
  const sw = navigator.serviceWorker;
  // A version installed earlier, still waiting (e.g. the prompt was ignored).
  if (reg.waiting && sw.controller) markUpdateWaiting();
  reg.addEventListener("updatefound", () => {
    const next = reg.installing;
    next?.addEventListener("statechange", () => {
      // Installed while an older worker controls the page → a new version.
      // (The very first install has no controller: nothing to announce.)
      if (next.state === "installed" && sw.controller) markUpdateWaiting();
    });
  });
  let hadController = !!sw.controller;
  sw.addEventListener("controllerchange", () => {
    if (reloading) {
      window.location.reload();
      return;
    }
    // First install claiming this page: nothing changed for the player.
    if (hadController) markPageStale();
    hadController = true;
  });
  // Files only this language needs + the pages kept for offline use.
  void sw.ready?.then((r) => warm(r, currentLocale)).catch(() => {});
  watchForUpdates(reg);
}

function warm(reg: ServiceWorkerRegistration | undefined, locale: Locale) {
  reg?.active?.postMessage({ type: "warm", locale });
}

/** On mount (including SPA visits), before live boards replace the diagrams.
 * First install only happens after load: include already loaded and lazy images. */
export function warmArticle() {
  if (!supported() || import.meta.env.DEV || !__PG_SW__) return;
  const path = window.location.pathname;
  const images = Array.from(
    document.querySelectorAll('article img[src^="/images/content/"]'),
    (img) => img.getAttribute("src")
  );
  if (!images.length) return;
  void navigator.serviceWorker.ready
    ?.then((r) => r.active?.postMessage({ type: "article", path, images }))
    .catch(() => {});
}

/** The page's language changed (中文 ↔ English): keep that one offline too. */
export function setServiceWorkerLocale(locale: Locale): void {
  if (locale === currentLocale) return;
  currentLocale = locale;
  if (registration) warm(registration, locale);
}

/** Look for a new version every 30 min and when the tab comes back (≥ 5 min apart). */
function watchForUpdates(reg: ServiceWorkerRegistration) {
  let last = Date.now();
  const check = () => {
    if (Date.now() - last < 5 * 60_000 || !navigator.onLine) return;
    last = Date.now();
    void reg.update().catch(() => {});
  };
  setInterval(check, 30 * 60_000);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") check();
  });
}

/** Ask the waiting version to take over, then reload (the player tapped 「刷新」). */
export function applyUpdate(): void {
  const waiting = registration?.waiting;
  reloading = true;
  if (!waiting) {
    // Nothing waiting (stale page, or already activated elsewhere): just reload.
    window.location.reload();
    return;
  }
  waiting.postMessage({ type: "skip-waiting" });
  // controllerchange reloads; in case it never comes:
  setTimeout(() => window.location.reload(), 4000);
}

/** One request / answer with the active worker (null without one). */
async function ask<T>(message: unknown, timeout = 3000): Promise<T | null> {
  if (!supported()) return null;
  const reg =
    registration ??
    (await navigator.serviceWorker.getRegistration?.().catch(() => undefined));
  const target = reg?.active;
  if (!target) return null;
  return new Promise<T | null>((resolve) => {
    const channel = new MessageChannel();
    const timer = setTimeout(() => resolve(null), timeout);
    channel.port1.onmessage = (e) => {
      clearTimeout(timer);
      resolve(e.data as T);
    };
    target.postMessage(message, [channel.port2]);
  });
}

/** The service worker's build (about page): null without one. */
export function serviceWorkerVersion(): Promise<{
  id: string;
  version: string;
} | null> {
  return ask({ type: "version" });
}

/** Sign-out: drop the pages kept for offline use (they show the account). */
export async function forgetCachedPages(): Promise<void> {
  await ask({ type: "forget-pages" });
}

/**
 * 「清除缓存并重新载入」(about page): remove the worker and every cache of
 * this site, then load the page fresh from the network. Saved games and
 * settings (localStorage) stay.
 */
export async function clearCachesAndReload(): Promise<void> {
  try {
    await ask({ type: "clear" });
    if (supported())
      for (const r of await navigator.serviceWorker.getRegistrations())
        await r.unregister();
    if (typeof caches !== "undefined")
      for (const name of await caches.keys())
        if (name.startsWith("pg-")) await caches.delete(name);
  } finally {
    window.location.reload();
  }
}
