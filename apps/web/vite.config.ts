import { cloudflare } from "@cloudflare/vite-plugin";
import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact, { reactCompilerPreset } from "@vitejs/plugin-react";
import babel from "@rolldown/plugin-babel";
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";
import { buildAssetsList } from "./plugins/build-assets";
import { pressZip } from "./plugins/press-zip";
import { appVersion, serviceWorker } from "./plugins/pwa";

const PURE_BARRELS =
  /[\\/]src[\\/](components[\\/]doodle|components[\\/]features[\\/]game[\\/]hud|components[\\/]shared[\\/]data-table|game[\\/]art|game[\\/]audio)[\\/]index\.ts$/;

export default defineConfig({
  resolve: { tsconfigPaths: true },
  optimizeDeps: {
    holdUntilCrawlEnd: false,
  },
  build: {
    // Fonts are never inlined as base64 into the render-blocking stylesheet
    // (small subsets under 4 KB used to be: Google Sans Flex's rare scripts,
    // the ZCOOL glyphs subset twice): as files they are only downloaded when
    // a page uses their unicode-range, and are cached (docs/性能.md §10).
    assetsInlineLimit: (file) =>
      /\.(woff2?|ttf|otf)$/.test(file) ? false : undefined,
  },
  environments: {
    client: {
      build: {
        rolldownOptions: {
          output: {
            codeSplitting: {
              // What the entry imports statically loads on every page anyway:
              // two chunks (React; the router and the app) instead of ~30
              // small ones — fewer requests and modulepreload links, better
              // compression. One single chunk was faster still for the home
              // page but made the `ssr: false` pages (人机, 教程) render
              // ~0.5 s later on a slow phone; `maxSize` broke the module
              // order (docs/性能.md §10).
              groups: [
                {
                  name: "react",
                  test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/,
                  tags: ["$initial"],
                  priority: 2,
                },
                { name: "app", tags: ["$initial"], priority: 1 },
                // useQuery otherwise gets its own ~100 byte forwarding file.
                {
                  name: "query",
                  test: /[\\/]@tanstack[\\/]react-query[\\/].*[\\/]use(Base)?Query\.js$/,
                },
                // /ai uses the same small controls without the site header.
                // Keep the navigation and its dictionary loaders separate:
                // Intlayer starts fetching when a loader module is evaluated.
                {
                  name: "shared-controls",
                  test: /[\\/]doodle[\\/](pg-avatar|underline)\.tsx$|[\\/]use-media-query\.ts$/,
                },
                {
                  name: "site-nav",
                  test: /[\\/](locale-switcher|logo)\.tsx$|[\\/]site-layout\.mjs$/,
                },
                {
                  name: "base-controls",
                  test: /[\\/]@base-ui[\\/].*[\\/](composite|useCompositeItem|useCompositeListItem|useControlled|DirectionContext|isElementDisabled)\.mjs$/,
                },
                // Only merge these small shared modules. Following their
                // dependencies would also move the canvas, fonts and glyphs,
                // making e.g. a 2D board download 3D cutouts or a rules page
                // download the game controls. Leave both renderers, workers
                // and optional character sets to their own dynamic imports.
                {
                  name: "guest",
                  test: /[\\/]game[\\/](guest|my-game-hint)\.ts$|[\\/]common[\\/]src[\\/]nickname\.ts$/,
                  includeDependenciesRecursively: false,
                },
                {
                  name: "variant-icons",
                  test: /[\\/]common[\\/](chess-glyph-icon|shogi-piece-icon)\.tsx$/,
                  includeDependenciesRecursively: false,
                },
                {
                  name: "board-controls",
                  test: /[\\/]game[\\/](use-board-quality|quality|view-framing|webgl-support|tween-queue|scene-loop)\.ts$/,
                  includeDependenciesRecursively: false,
                },
                {
                  name: "board-art",
                  test: /[\\/]game[\\/]art[\\/](pieces|pencil|doodles)\.ts$/,
                  includeDependenciesRecursively: false,
                },
                {
                  name: "default-set",
                  test: /[\\/]game[\\/]sets[\\/](index|forest|cutout)\.ts$/,
                  includeDependenciesRecursively: false,
                },
                {
                  name: "custom-cutouts",
                  test: /[\\/]game[\\/](sketch-cutout|paper-cutout|draw-strokes|image-assets)\.ts$/,
                  includeDependenciesRecursively: false,
                },
              ],
            },
          },
          treeshake: {
            // Index files that only re-export (`@/components/doodle`, …) have
            // no side effects. Saying so keeps a page's chunks to the parts it
            // uses: otherwise importing one doodle component made every
            // component of the kit (and Base UI's tabs behind DoodleTabs) part
            // of the first screen (docs/性能.md §10). Keep these files
            // re-exports only.
            moduleSideEffects: (id: string) =>
              PURE_BARRELS.test(id) ? false : undefined,
          },
        },
      },
    },
  },
  plugins: [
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
    // /build-assets.json: the built JS / CSS the Worker keeps in R2 for
    // pages loaded before the next deploy (src/server/old-assets.ts).
    buildAssetsList(),
    // /press/paper-generals-press-kit.zip from public/press/ (docs/SEO.md §15).
    pressZip(),
  ],
});
