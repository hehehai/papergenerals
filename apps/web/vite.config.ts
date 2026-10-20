import { cloudflare } from "@cloudflare/vite-plugin";
import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact, { reactCompilerPreset } from "@vitejs/plugin-react";
import babel from "@rolldown/plugin-babel";
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";
import tsconfigPaths from "vite-tsconfig-paths";
import { appVersion, serviceWorker } from "./plugins/pwa";

export default defineConfig({
  optimizeDeps: {
    holdUntilCrawlEnd: false,
  },
  plugins: [
    tsconfigPaths(),
    cloudflare({ viteEnvironment: { name: "ssr" } }),
    tailwindcss(),
    // Builds the *.content.ts dictionaries, aliases them per environment and
    // rewrites useIntlayer() so a page only loads its own language.
    // Locale routing (the "proxy") is not registered here: on Workers it runs
    // in src/server.ts (routing.enableProxy = false in intlayer.config.ts).
    intlayer(),
    tanstackStart({
      router: {
        // Content declarations live next to routes; they are not routes.
        routeFileIgnorePattern:
          ".content.(ts|tsx|js|mjs|cjs|jsx|json|jsonc|json5|md|mdx|yaml|yml)$",
        // Page loaders only read the page's title (getIntlayerAsync): keep
        // them in the page's chunk, so the main bundle doesn't pull in every
        // page's dictionary.
        codeSplittingOptions: {
          defaultBehavior: [
            ["loader", "component"],
            ["errorComponent"],
            ["notFoundComponent"],
          ],
        },
      },
      // The sitemap is served by src/routes/sitemap[.]xml.ts (both languages).
      sitemap: {
        enabled: false,
      },
    }),
    viteReact(),
    babel({ presets: [reactCompilerPreset()] }),
    // The installable app: the version label, /sw.js and /offline.html
    // (production builds; docs/部署指南.md §PWA).
    appVersion(),
    serviceWorker(),
  ],
});
