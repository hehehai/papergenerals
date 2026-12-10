import { type IntlayerConfig, Locales } from "intlayer";

/**
 * 中英双语（Intlayer）。约定见 docs/多语言开发.md。
 *
 * - 英文是默认语言，网址不带前缀（/、/workshop）；中文走 /zh/...
 *   （旧的 /en/... 网址 301 到不带前缀的地址）
 * - 语言判断与重定向在 Worker 入口 src/server.ts → src/locale-routing.ts
 *   里做（Cloudflare Workers
 *   上没有 Nitro，vite-intlayer 自带的 dev/preview 中间件因此关闭，
 *   开发和生产走同一段代码）。
 */
const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.CHINESE, Locales.JAPANESE],
    requiredLocales: [Locales.ENGLISH, Locales.CHINESE],
    defaultLocale: Locales.ENGLISH,
    // Phase 1 ships Japanese for core app UI + selected pages while keeping
    // untranslated long-form articles EN/ZH only. `requiredLocales` keeps
    // EN/ZH mandatory in TypeScript, and `scripts/check-i18n.mjs` enforces
    // 100% JA coverage across all 68 Phase 1 dictionaries.
    strictMode: "inclusive",
  },
  routing: {
    mode: "prefix-no-default",
    // Locale routing runs in src/server.ts (Workers), not in the Vite server.
    enableProxy: false,
    storage: [
      {
        type: "cookie",
        name: "INTLAYER_LOCALE",
        path: "/",
        sameSite: "lax",
        // Days: remember the chosen language for a year.
        expires: 365,
      },
    ],
  },
  content: {
    contentDir: ["src"],
    codeDir: ["src"],
  },
  dictionary: {
    // Each page downloads only the language it renders.
    importMode: "dynamic",
  },
  build: {
    // One small chunk per dictionary and language, loaded by the page that
    // uses it. (Grouping put every dictionary used on several pages into one
    // shared chunk, so the home page also downloaded e.g. the sign-in texts.)
    chunkGrouping: false,
  },
  // build.purge / build.minify stay off (Intlayer's default): they rename or
  // drop dictionary fields based on static analysis of property reads, which
  // silently breaks content passed to helpers / child components. Our
  // dictionaries only hold text that is used, so there is little to gain.
  // Content is declared by hand in *.content.ts files (no auto-extraction).
  compiler: {
    enabled: false,
  },
  // No visual editor / CMS / analytics: everything stays in this repo.
  editor: {
    enabled: false,
  },
  analytics: {
    enabled: false,
  },
};

export default config;
