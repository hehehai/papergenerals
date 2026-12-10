/**
 * The service worker (served as /sw.js; built by plugins/pwa.ts from this
 * directory alone — no React, no three.js, no app code: scripts/arch.mjs).
 * docs/部署指南.md §PWA has the caching strategies and the update flow;
 * routes.ts decides which strategy a request gets.
 *
 * Install: precache this build's files (everything user pages load: JS,
 * CSS, fonts, sounds, icons, the offline page). It then *waits*: the page
 * shows 「有新版本啦」 and sends `skip-waiting` when the player says so
 * (never in the middle of a game). Activate: drop what the new build doesn't
 * list, keep pages per build, re-fetch the pages kept for offline use.
 */
import { type SwBuild, CACHE, OFFLINE_URL } from "./build-info";
import { rangeResponse } from "./range";
import {
  installKeys,
  keepPage,
  offlinePages,
  pageKey,
  routeRequest,
  staleKeys,
} from "./routes";

declare const __PG_BUILD__: SwBuild;
const BUILD = __PG_BUILD__;
const PAGES = `${CACHE.pagesPrefix}${BUILD.id}`;

// ------------------------------------------------------------ SW typing
// (the DOM lib has no service-worker globals; a few are enough here)
interface SwExtendableEvent extends Event {
  waitUntil(promise: Promise<unknown>): void;
}
interface SwFetchEvent extends SwExtendableEvent {
  request: Request;
  preloadResponse: Promise<Response | undefined>;
  respondWith(response: Response | Promise<Response>): void;
}
interface SwMessageEvent extends SwExtendableEvent {
  data: unknown;
  ports: readonly MessagePort[];
}
interface SwScope {
  location: Location;
  registration: ServiceWorkerRegistration;
  clients: { claim(): Promise<void> };
  skipWaiting(): Promise<void>;
  addEventListener(
    type: "install" | "activate",
    listener: (event: SwExtendableEvent) => void
  ): void;
  addEventListener(
    type: "fetch",
    listener: (event: SwFetchEvent) => void
  ): void;
  addEventListener(
    type: "message",
    listener: (event: SwMessageEvent) => void
  ): void;
}
const sw = self as unknown as SwScope;
const ORIGIN = sw.location.origin;
const PRECACHED = new Set([
  ...BUILD.precache,
  ...BUILD.locale.zh,
  ...BUILD.locale.en,
]);

/** Most entries kept in the runtime caches (oldest dropped first). */
const LIMITS = { [CACHE.assets]: 600, [CACHE.media]: 400, pages: 40 };

// ------------------------------------------------------------ install

sw.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE.precache);
      const have = new Set((await cache.keys()).map((r) => r.url));
      const todo = installKeys(BUILD).filter(
        ({ key }) => !have.has(ORIGIN + key)
      );
      // Hashed files can come from the HTTP cache (the page just loaded
      // them); public/ files are revalidated (their names don't change).
      await inBatches(todo, 6, ({ url, key }) =>
        fetchOk(url, key.startsWith("/assets/") ? "default" : "no-cache").then(
          (res) => cache.put(key, res)
        )
      );
    })()
  );
});

// ------------------------------------------------------------ activate

sw.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      await sw.registration.navigationPreload?.enable().catch(() => {});
      // Pages of older builds: remember which, then drop them.
      const names = await caches.keys();
      const keep: string[] = [];
      for (const name of names) {
        if (!name.startsWith(CACHE.pagesPrefix) || name === PAGES) continue;
        const old = await caches.open(name);
        keep.push(...(await old.keys()).map((r) => r.url));
        await caches.delete(name);
      }
      // Precache entries this build doesn't list: hashed ones move to the
      // asset cache (a tab still on the old build may ask for them).
      const pre = await caches.open(CACHE.precache);
      const assets = await caches.open(CACHE.assets);
      const cached = (await pre.keys()).map((r) => r.url);
      for (const url of staleKeys(cached, BUILD, ORIGIN)) {
        if (new URL(url).pathname.startsWith("/assets/")) {
          const res = await pre.match(url);
          if (res) await assets.put(url, res);
        }
        await pre.delete(url);
      }
      await trim(CACHE.assets, LIMITS[CACHE.assets]);
      await sw.clients.claim();
      // The pages kept for offline use, now in this build's version — not
      // awaited: fetches wait until activation ends (the page reloading
      // after 「刷新一下」 must not wait for these).
      void warmPages([...new Set(keep)]);
    })()
  );
});

// ------------------------------------------------------------ fetch

sw.addEventListener("fetch", (event) => {
  const req = event.request;
  const route = routeRequest(req, ORIGIN, BUILD, PRECACHED);
  if (route.kind === "bypass") return;
  // Cache writes started while answering; the SW stays alive until they end.
  const tasks: Promise<unknown>[] = [];
  const answer =
    route.kind === "page"
      ? page(event, route.key, tasks)
      : route.kind === "precache"
        ? fromPrecache(req, route.key, tasks)
        : route.kind === "tutorial"
          ? tutorial(req, tasks)
          : cacheFirst(
              req,
              route.kind === "media" ? CACHE.media : CACHE.assets,
              tasks
            );
  event.respondWith(answer);
  const settle = async () => {
    for (let done = 0; done < tasks.length; done = tasks.length)
      await Promise.allSettled(tasks.slice(done));
  };
  event.waitUntil(answer.then(settle, settle));
});

/**
 * Network first; the network gets 5 s when there is a cached copy to fall
 * back to (a bad connection shouldn't hold the page hostage); offline and
 * never cached → the offline page.
 */
async function page(
  event: SwFetchEvent,
  key: string,
  tasks: Promise<unknown>[]
): Promise<Response> {
  const cache = await caches.open(PAGES);
  const cached = await cache.match(key);
  const network = (async () => {
    const preload = await event.preloadResponse.catch(() => undefined);
    const res = preload ?? (await fetch(event.request));
    // (before handing the body to the page: the copy must be taken first)
    if (storable(res, key))
      tasks.push(
        cache.put(key, res.clone()).then(() => trim(PAGES, LIMITS.pages))
      );
    return res;
  })();
  tasks.push(network);
  try {
    if (!cached) return await network;
    return await Promise.race([
      network,
      new Promise<Response>((resolve) =>
        setTimeout(() => resolve(cached), 5000)
      ),
    ]);
  } catch {
    if (cached) return cached;
    return (
      (await matchStatic(OFFLINE_URL)) ??
      new Response("Offline", {
        status: 503,
        headers: { "content-type": "text/plain; charset=utf-8" },
      })
    );
  }
}

/** A page answer worth keeping: a real HTML page of this site, not a room. */
function storable(res: Response, key: string): boolean {
  return (
    res.ok &&
    res.type === "basic" &&
    !res.redirected &&
    (res.headers.get("content-type") ?? "").includes("text/html") &&
    keepPage(new URL(key).pathname)
  );
}

async function matchStatic(path: string): Promise<Response | undefined> {
  const rev = BUILD.statics[path];
  if (!rev) return undefined;
  return caches.match(`${path}?__pg=${rev}`, { cacheName: CACHE.precache });
}

async function fromPrecache(
  req: Request,
  key: string,
  tasks: Promise<unknown>[]
): Promise<Response> {
  const hit = await caches.match(key, { cacheName: CACHE.precache });
  if (hit) return hit;
  try {
    const res = await fetch(req);
    if (res.ok && res.type === "basic" && res.status === 200) {
      const copy = res.clone();
      tasks.push(caches.open(CACHE.precache).then((c) => c.put(key, copy)));
    }
    return res;
  } catch (error) {
    // Older copies of a renamed public/ file are better than nothing.
    const any = await caches.match(req, { ignoreSearch: true });
    if (any) return any;
    throw error;
  }
}

async function cacheFirst(
  req: Request,
  name: typeof CACHE.assets | typeof CACHE.media,
  tasks: Promise<unknown>[]
): Promise<Response> {
  const hit =
    (await caches.match(req.url, { cacheName: CACHE.precache })) ??
    (await caches.match(req.url, { cacheName: name }));
  if (hit) return hit;
  const res = await fetch(req);
  if (res.ok && res.type === "basic" && res.status === 200) {
    const copy = res.clone();
    tasks.push(
      caches
        .open(name)
        .then((c) => c.put(req.url, copy))
        .then(() => trim(name, LIMITS[name]))
    );
  }
  return res;
}

/** Recordings: kept whole on first play, ranges cut from the cached file. */
async function tutorial(
  req: Request,
  tasks: Promise<unknown>[]
): Promise<Response> {
  const cache = await caches.open(CACHE.tutorial);
  const range = req.headers.get("range");
  let full = await cache.match(req.url);
  if (!full) {
    let res: Response;
    try {
      res = await fetch(req.url, { credentials: "same-origin" });
    } catch {
      return Response.error();
    }
    if (!res.ok || res.status !== 200) return res;
    const copy = res.clone();
    tasks.push(cache.put(req.url, copy));
    full = res;
  }
  return rangeResponse(full, range);
}

// ------------------------------------------------------------ messages

type Message =
  | { type: "skip-waiting" }
  | { type: "warm"; locale: "zh" | "en" | "ja" }
  | { type: "version" }
  | { type: "forget-pages" }
  | { type: "clear" };

sw.addEventListener("message", (event) => {
  const msg = event.data as Message | null;
  const reply = (data: unknown) => event.ports[0]?.postMessage(data);
  switch (msg?.type) {
    case "skip-waiting":
      void sw.skipWaiting();
      return;
    case "warm":
      event.waitUntil(
        warm(msg.locale === "en" ? "en" : msg.locale === "ja" ? "ja" : "zh")
      );
      return;
    case "version":
      reply({ id: BUILD.id, version: BUILD.version });
      return;
    case "forget-pages":
      event.waitUntil(
        forgetPages().then(
          () => reply(true),
          () => reply(false)
        )
      );
      return;
    case "clear":
      event.waitUntil(
        clearAll().then(
          () => reply(true),
          () => reply(false)
        )
      );
      return;
  }
});

/**
 * After the first visit (and in each new build): the files only this
 * language needs and the pages kept for offline use (人机, 学下棋…).
 */
async function warm(locale: "zh" | "en" | "ja") {
  const cache = await caches.open(CACHE.precache);
  const have = new Set((await cache.keys()).map((r) => r.url));
  await inBatches(
    (BUILD.locale[locale] ?? []).filter((p) => !have.has(ORIGIN + p)),
    4,
    (p) => fetchOk(p, "default").then((res) => cache.put(p, res))
  ).catch(() => {});
  const pages =
    locale === "ja"
      ? BUILD.pages.filter((p) => p === "/" || p === "/ai" || p === "/learn")
      : BUILD.pages;
  await warmPages(offlinePages(pages, locale).map((p) => ORIGIN + p));
}

/** Fetch pages that aren't in this build's page cache yet (best effort). */
async function warmPages(urls: string[]) {
  const cache = await caches.open(PAGES);
  const have = new Set((await cache.keys()).map((r) => r.url));
  await inBatches(
    urls.filter((u) => !have.has(pageKey(new URL(u)))),
    2,
    async (u) => {
      // The page's language: /zh pages are Chinese anyway; for the English
      // ones (no prefix) the server would otherwise pick one from the
      // browser's and redirect a Chinese browser (a redirect isn't stored).
      const pathname = new URL(u).pathname;
      const zh = /^\/zh(\/|$)/.test(pathname);
      const ja = /^\/ja(\/|$)/.test(pathname);
      const res = await fetch(u, {
        credentials: "same-origin",
        headers: {
          "accept-language": zh
            ? "zh-CN,zh;q=0.9"
            : ja
              ? "ja-JP,ja;q=0.9"
              : "en",
        },
      });
      if (storable(res, pageKey(new URL(u))))
        await cache.put(pageKey(new URL(u)), res);
    }
  ).catch(() => {});
}

async function forgetPages() {
  for (const name of await caches.keys())
    if (name.startsWith(CACHE.pagesPrefix)) await caches.delete(name);
}

async function clearAll() {
  for (const name of await caches.keys())
    if (name.startsWith("pg-")) await caches.delete(name);
}

// ------------------------------------------------------------ helpers

async function fetchOk(url: string, mode: RequestCache): Promise<Response> {
  let last: unknown;
  for (let i = 0; i < 3; i++) {
    try {
      const res = await fetch(url, { cache: mode, credentials: "same-origin" });
      if (res.ok && !res.redirected) return res;
      last = new Error(`${url}: ${res.status}`);
    } catch (error) {
      last = error;
    }
    await new Promise((r) => setTimeout(r, 400 * (i + 1)));
  }
  throw last;
}

/** Run `work` over `items`, `size` at a time; rejects if any fails. */
async function inBatches<T>(
  items: T[],
  size: number,
  work: (item: T) => Promise<unknown>
) {
  let next = 0;
  let failed: unknown = null;
  const lane = async () => {
    while (next < items.length) {
      const item = items[next++]!;
      try {
        await work(item);
      } catch (error) {
        failed ??= error;
      }
    }
  };
  await Promise.all(Array.from({ length: Math.min(size, items.length) }, lane));
  if (failed) throw failed;
}

/** Drop the oldest entries (keys come in insertion order) above `max`. */
async function trim(name: string, max: number) {
  const cache = await caches.open(name);
  const keys = await cache.keys();
  for (const req of keys.slice(0, Math.max(0, keys.length - max)))
    await cache.delete(req);
}
