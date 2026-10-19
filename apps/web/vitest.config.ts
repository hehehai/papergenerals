// Unit tests of the web app's plain modules (`pnpm --filter web test`).
// Kept apart from vite.config.ts: its plugins (Cloudflare, TanStack Start,
// Intlayer) are for the app build and don't belong in a Node test run.
import { defineConfig } from "vite-plus";

export default defineConfig({
  test: {
    include: ["src/**/__tests__/**/*.test.ts"],
    environment: "node",
  },
});
