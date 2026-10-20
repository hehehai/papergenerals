// Unit tests of the web app's plain modules (`pnpm --filter web test`).
// Kept apart from vite.config.ts: its plugins (Cloudflare, TanStack Start,
// Intlayer) are for the app build and don't belong in a Node test run.
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite-plus";

export default defineConfig({
  resolve: {
    // The app's `@/…` imports (tsconfig paths).
    alias: {
      "@/": fileURLToPath(new URL("./src/", import.meta.url)),
      // Durable Object base class for the game-server tests.
      "cloudflare:workers": fileURLToPath(
        new URL("./src/game-server/__tests__/cf-stub.ts", import.meta.url)
      ),
    },
  },
  test: {
    include: ["src/**/__tests__/**/*.test.ts"],
    environment: "node",
  },
});
