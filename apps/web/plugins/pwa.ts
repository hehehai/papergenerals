/**
 * Vite plugins of the installable app (docs/部署指南.md §PWA).
 *
 * `appVersion()` (dev and build): `__APP_VERSION__` for the HTML shell.
 *
 * `serviceWorker()` (production build, client environment only): after the
 * client bundle is known it writes
 *   - /offline.html  the offline fallback page (plugins/offline-page.ts)
 *   - /sw.js         src/sw/sw.ts bundled on its own (IIFE, no imports) with
 *                    the build's file lists (`__PG_BUILD__`, src/sw/build-info.ts)
 *
 * What gets precached: every JS / CSS file user pages can load (the module
 * graph from the entry, without /panel and the dev pages), the web workers,
 * the font files pages ask for (the CJK subsets go to Chinese visitors only,
 * see `locale`), and the public/ files with fixed names (sounds, icons,
 * cursors, manifests). Article images are revisioned too, but cached on read. The rest of /assets is cached the first time it is
 * used (e.g. the sticker sheets, emotes-0/1/2.webp). A hand-written worker instead of vite-plugin-pwa / Workbox: pages are
 * rendered by the Worker per language (no index.html to fall back to), the
 * build runs in Vite's environments (client + ssr) with the Cloudflare plugin,
 * and the update must wait for games to end — see the handoff of P3.
 */
import { createHash } from "node:crypto";
import {
  mkdirSync,
  readdirSync,
  readFileSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { join, relative } from "node:path";
import { build, type Plugin } from "vite";
import pwaContent from "../src/components/features/pwa/pwa.content";
import { pageLocales, SEO_PAGES } from "../src/lib/seo-pages";
import type { SwBuild } from "../src/sw/build-info";
import { isArticleImage } from "../src/sw/routes";
import { type OfflineWords, offlineHtml } from "./offline-page";
import { buildVersion } from "./version";

/** Pages kept for offline use after the first visit (en paths; /zh added). */
const OFFLINE_PAGES = ["/", "/ai", "/learn", "/learn/xiangqi", "/learn/chess"];

/**
 * public/ files not worth precaching: the share images, crawler files, CF
 * config, the pictures of account emails (read by mail clients only), and
 * the printables (PDFs of a few hundred KB each, their previews, the
 * guides' screenshots: downloaded when someone opens /printables, never
 * at install).
 */
const SKIP_STATIC = [
  /^\/printables\//,
  /^\/images\/printables\//,
  /^\/images\/guides\//,
  /^\/_headers$/,
  /^\/\.assetsignore$/,
  /^\/robots\.txt$/,
  /^\/images\/og[./]/,
  /^\/images\/email\//,
  // the press kit (/press): screenshots and a zip, only for who asks
  /^\/press\//,
  // the open Forest piece set (/pieces): SVG files, previews and a zip
  /^\/pieces\//,
];

/** Exclude admin/dev routes and the opt-in local performance reader. */
const SKIP_PRECACHE =
  /\/lib\/home-perf\.ts$|\/routes\/\(admin\)\/|\/routes\/\{-\$locale\}\/\(app\)\/dev\./;

const hash = (data: string | Uint8Array) =>
  createHash("sha256").update(data).digest("hex").slice(0, 12);

export function appVersion(): Plugin {
  const version = buildVersion();
  return {
    name: "pg-app-version",
    config: () => ({
      environments: {
        ssr: { define: { __APP_VERSION__: JSON.stringify(version) } },
      },
      define: {
        // false with the emergency switch: pages remove the worker instead
        __PG_SW__: JSON.stringify(process.env.PG_SW_KILL !== "1"),
      },
    }),
  };
}

type Words = Record<"zh" | "en" | "ja", OfflineWords>;

/** The offline page's words in all languages (from the dictionary). */
function offlineWords(): Words {
  const page = pwaContent.content.offlinePage;
  const pick = (locale: "zh" | "en" | "ja") =>
    Object.fromEntries(
      Object.entries(page).map(([k, v]) => {
        const t = v.translation as Record<string, string | undefined>;
        return [k, t[locale] ?? t.en ?? ""];
      })
    ) as unknown as OfflineWords;
  return { zh: pick("zh"), en: pick("en"), ja: pick("ja") };
}

function walk(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
}

interface ChunkLike {
  type: "chunk";
  fileName: string;
  imports: string[];
  dynamicImports: string[];
  isEntry: boolean;
  facadeModuleId: string | null;
  viteMetadata?: { importedCss: Set<string>; importedAssets: Set<string> };
}
interface AssetLike {
  type: "asset";
  fileName: string;
  source: string | Uint8Array;
}

export function serviceWorker(): Plugin {
  let root = "";
  let publicDir = "";
  const version = buildVersion();
  return {
    name: "pg-service-worker",
    apply: "build",
    configResolved(config) {
      root = config.root;
      publicDir = config.publicDir;
    },
    generateBundle: {
      // After Vite's own (it drops the CSS-only chunks there).
      order: "post",
      async handler(_options, bundle) {
        if (this.environment?.name !== "client") return;
        const files = Object.values(bundle) as unknown as (
          | ChunkLike
          | AssetLike
        )[];
        const chunks = new Map(
          files
            .filter((f): f is ChunkLike => f.type === "chunk")
            .map((c) => [c.fileName, c])
        );

        // JS user pages can reach: imports + lazy imports from the entries,
        // without crossing into the admin panel or the dev pages.
        const reach = new Set<string>();
        const visit = (name: string) => {
          const c = chunks.get(name);
          if (!c || reach.has(name)) return;
          if (c.facadeModuleId && SKIP_PRECACHE.test(c.facadeModuleId)) return;
          reach.add(name);
          for (const n of [...c.imports, ...c.dynamicImports]) visit(n);
        };
        for (const c of chunks.values()) if (c.isEntry) visit(c.fileName);

        const precache: string[] = [];
        const locale: SwBuild["locale"] = { zh: [], en: [], ja: [] };
        const url = (f: string) => `/${f}`;
        for (const name of reach) {
          const c = chunks.get(name)!;
          const lang = /[/\\]\.intlayer[/\\].*[/\\](zh|en|ja)\.[cm]?js/.exec(
            c.facadeModuleId ?? ""
          )?.[1] as "zh" | "en" | "ja" | undefined;
          (lang ? locale[lang] : precache).push(url(name));
        }
        for (const f of files) {
          if (f.type !== "asset") continue;
          const n = f.fileName;
          if (!n.startsWith("assets/")) continue;
          // web workers (the engine), stylesheets
          if (/\.(js|css)$/.test(n)) precache.push(url(n));
          // fonts: JA subsets for Japanese pages, CJK subsets for Chinese pages,
          // the small glyph subsets and Latin files every page uses; the rest
          // (Ext fallbacks, other scripts) are cached when a page needs them
          else if (/-ja-(core|site)-[\w-]+\.woff2$/.test(n))
            locale.ja.push(url(n));
          else if (/-(core|site)-[\w-]+\.woff2$/.test(n))
            locale.zh.push(url(n));
          else if (
            /-glyphs-[\w-]+\.woff2$|-latin-\d+-normal-[\w-]+\.woff2$/.test(n)
          )
            precache.push(url(n));
          // the sticker sheets (贴图) are cached the first time a room
          // shows one, like the other /assets files: not every visitor needs
          // their ~400 KB
          else if (/\/emotes-\d-[\w-]+\.webp$/.test(n)) continue;
          else if (
            /\.(svg|png|webp|avif|jpe?g|mp3)$/.test(n) &&
            (typeof f.source === "string"
              ? f.source.length
              : f.source.byteLength) < 150_000
          )
            precache.push(url(n));
        }

        // The offline page (the main stylesheet: paper, fonts).
        const css = files
          .filter(
            (f) =>
              f.type === "asset" &&
              /^assets\/index-[\w-]+\.css$/.test(f.fileName)
          )
          .map((f) => url(f.fileName));
        const offline = offlineHtml({ css, words: offlineWords() });
        this.emitFile({
          type: "asset",
          fileName: "offline.html",
          source: offline,
        });

        // (served as /offline: Cloudflare drops the .html)
        const statics: Record<string, string> = { "/offline": hash(offline) };
        for (const p of walk(publicDir)) {
          const path = `/${relative(publicDir, p).split("\\").join("/")}`;
          if (SKIP_STATIC.some((r) => r.test(path))) continue;
          statics[path] = hash(readFileSync(p));
        }

        precache.sort();
        locale.zh.sort();
        locale.en.sort();
        locale.ja.sort();
        // Only these public HTML pages can be requested by an article message.
        const articles = SEO_PAGES.filter((p) => p.article).flatMap((p) =>
          pageLocales(p).map((l) => (l === "en" ? p.path : `/${l}${p.path}`))
        );
        const lists = {
          precache,
          locale,
          statics,
          pages: OFFLINE_PAGES,
          articles,
        };
        // The worker's own code counts too (a changed strategy = a new worker).
        const swCode = walk(join(root, "src/sw"))
          .filter((f) => !f.includes("__tests__"))
          .sort()
          .map((f) => readFileSync(f, "utf8"))
          .join("\n");
        const info: SwBuild = {
          id: hash(JSON.stringify({ version, ...lists }) + swCode),
          version,
          ...lists,
        };
        // Emergency switch (docs/部署指南.md §4.11): a worker that removes
        // itself and every cache, then reloads the open tabs.
        const code =
          process.env.PG_SW_KILL === "1"
            ? KILL_SWITCH
            : await bundleWorker(root, info);
        // For a look at what is precached (not deployed: outside dist/client).
        mkdirSync(join(root, "dist"), { recursive: true });
        writeFileSync(
          join(root, "dist/sw-precache.json"),
          JSON.stringify(info, null, 2)
        );
        this.emitFile({ type: "asset", fileName: "sw.js", source: code });

        const size = (list: string[]) =>
          list.reduce((n, u) => {
            const f = bundle[u.slice(1)] as unknown as AssetLike | undefined;
            const src =
              f && "source" in f
                ? f.source
                : (bundle[u.slice(1)] as unknown as { code?: string })?.code;
            return (
              n +
              (src
                ? typeof src === "string"
                  ? src.length
                  : src.byteLength
                : 0)
            );
          }, 0);
        const paths = Object.keys(statics);
        const deferred = paths.filter(isArticleImage).length;
        this.info?.(
          `sw.js ${info.id}: precache ${precache.length} files (${Math.round(size(precache) / 1024)} KB raw), zh +${locale.zh.length} (${Math.round(size(locale.zh) / 1024)} KB), en +${locale.en.length} (${Math.round(size(locale.en) / 1024)} KB), ja +${locale.ja.length} (${Math.round(size(locale.ja) / 1024)} KB), ${paths.length - deferred} public files (+${deferred} article images on demand)`
        );
      },
    },
  };
}

const KILL_SWITCH = `/* Paper Generals service worker: switched off (PG_SW_KILL=1) */
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    for (const name of await caches.keys())
      if (name.startsWith("pg-")) await caches.delete(name);
    await self.registration.unregister();
    for (const client of await self.clients.matchAll({ type: "window" }))
      client.navigate(client.url);
  })());
});
`;

/** src/sw/sw.ts as one classic script (service workers can't count on modules). */
async function bundleWorker(root: string, info: SwBuild): Promise<string> {
  const out = await build({
    configFile: false,
    root,
    logLevel: "warn",
    publicDir: false,
    envFile: false,
    define: { __PG_BUILD__: JSON.stringify(info) },
    build: {
      write: false,
      emptyOutDir: false,
      minify: true,
      target: "es2020",
      lib: {
        entry: join(root, "src/sw/sw.ts"),
        formats: ["iife"],
        name: "pgServiceWorker",
        fileName: () => "sw.js",
      },
    },
  });
  const outputs = Array.isArray(out) ? out : [out];
  for (const o of outputs)
    if ("output" in o)
      for (const f of o.output)
        if (f.type === "chunk" && f.isEntry)
          return `/* Paper Generals service worker · ${info.version} · ${info.id} */\n${f.code}`;
  throw new Error("service worker bundle missing");
}
