import { defineConfig } from "vite-plus";

export default defineConfig({
  // Layer rules (docs/架构.md): what each part of the code may import.
  // scripts/arch.mjs checks the same and more (cycles) in `pnpm run check`;
  // these give the error in the editor.
  lint: {
    overrides: [
      {
        // User pages ask with the hand-drawn confirm box (askConfirm from
        // @/components/doodle), never the browser's confirm / alert / prompt.
        // /panel keeps its shadcn dialogs.
        files: ["apps/web/src/**"],
        excludeFiles: [
          "apps/web/src/components/features/panel/**",
          "apps/web/src/routes/(admin)/**",
        ],
        rules: {
          "no-alert": "error",
        },
      },
      {
        files: ["packages/game/src/**"],
        rules: {
          "no-restricted-imports": [
            "error",
            {
              patterns: [
                {
                  group: [
                    "react",
                    "react-*",
                    "react/*",
                    "three",
                    "three/*",
                    "roughjs",
                    "roughjs/*",
                    "@/**",
                    "@papergenerals/**",
                    "cloudflare:*",
                  ],
                  message:
                    "packages/game is pure logic (rules, engines, protocol, design data): no UI, no 3D, no app code.",
                },
              ],
            },
          ],
        },
      },
      {
        files: [
          "apps/web/src/components/**",
          "apps/web/src/routes/**",
          "apps/web/src/hooks/**",
          "apps/web/src/lib/**",
        ],
        rules: {
          "no-restricted-imports": [
            "error",
            {
              patterns: [
                {
                  group: ["three", "three/*"],
                  message:
                    "three.js stays in src/game (BoardScene, PiecePreview); pages use their methods.",
                },
                {
                  group: ["@/game/board/*"],
                  message:
                    "The board's parts are BoardScene's: use @/game/board-scene.",
                },
              ],
            },
          ],
        },
      },
      {
        files: ["apps/web/src/game/**"],
        excludeFiles: ["apps/web/src/game/**/__tests__/**"],
        rules: {
          "no-restricted-imports": [
            "error",
            {
              patterns: [
                {
                  group: ["@/components/features/**", "@/routes/**"],
                  message:
                    "src/game is the runtime (board, audio, engine, rooms): components use it, not the reverse.",
                },
              ],
            },
          ],
        },
      },
      {
        files: ["apps/web/src/sw/**"],
        excludeFiles: ["apps/web/src/sw/__tests__/**"],
        rules: {
          "no-restricted-imports": [
            "error",
            {
              patterns: [
                {
                  group: [
                    "react",
                    "react-*",
                    "react/*",
                    "three",
                    "three/*",
                    "@/**",
                    "@papergenerals/**",
                    "intlayer",
                    "*-intlayer",
                  ],
                  message:
                    "src/sw is bundled alone into /sw.js: only its own modules (./…).",
                },
              ],
            },
          ],
        },
      },
      {
        files: ["apps/web/src/pwa/**"],
        rules: {
          "no-restricted-imports": [
            "error",
            {
              patterns: [
                {
                  group: [
                    "react",
                    "react-dom",
                    "react/*",
                    "three",
                    "three/*",
                    "@/components/**",
                    "@/routes/**",
                    "@/game/**",
                  ],
                  message:
                    "src/pwa is plain TypeScript (no UI); components/features/pwa draws it.",
                },
              ],
            },
          ],
        },
      },
      {
        files: ["apps/web/src/game-server/**"],
        rules: {
          "no-restricted-imports": [
            "error",
            {
              patterns: [
                {
                  group: ["react", "react-*", "@/components/**", "@/routes/**"],
                  message:
                    "src/game-server runs in the Worker (Durable Object): no UI.",
                },
              ],
            },
          ],
        },
      },
    ],
  },
  fmt: {
    ignorePatterns: [
      "**/convex/**/_*",
      "**/.next",
      "**/dist",
      "**/.turbo",
      "**/dev-dist",
      "**/.zed",
      "**/.vscode",
      "**/routeTree.gen.ts",
      "**/worker-configuration.d.ts",
      "bts.jsonc",
      "**/.wrangler",
      "**/.intlayer",
      // generated by apps/web/scripts/fonts.mjs
      "apps/web/src/assets/fonts/**",
      // generated by apps/web/scripts/puzzles.ts (one puzzle per line)
      "apps/web/src/content/puzzles/*.json",
      "**/wrangler.toml",
      "**/.source",
      // design reference sources (incl. vendored rough.js), kept as authored
      "docs/design/mockups/**",
    ],
    printWidth: 80,
    sortPackageJson: false,
    trailingComma: "es5",
  },
});
