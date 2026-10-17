import { resolve } from "node:path";

const APPS_WEB_DIR = resolve(import.meta.dirname, "../../../apps/web");
const WRANGLER_CONFIG_PATH = resolve(APPS_WEB_DIR, "wrangler.toml");
// Same location `wrangler d1 migrations apply --local --persist-to .wrangler/state`
// and `vite dev` use, so seeds land in the dev database.
const WRANGLER_STATE_DIR = resolve(APPS_WEB_DIR, ".wrangler/state/v3");
const DB_BINDING = "DB";

type D1Client = Parameters<typeof import("./index").createDb>[0];

export async function createLocalD1Database() {
  const { getPlatformProxy } = await import("wrangler");
  const proxy = await getPlatformProxy<Record<string, unknown>>({
    configPath: WRANGLER_CONFIG_PATH,
    environment: process.env.CLOUDFLARE_ENV ?? "development",
    persist: { path: WRANGLER_STATE_DIR },
    remoteBindings: false,
  });

  const database = proxy.env[DB_BINDING] as D1Client | undefined;
  if (!database) {
    await proxy.dispose();
    throw new Error(
      `${DB_BINDING} binding is not configured in ${WRANGLER_CONFIG_PATH}`
    );
  }

  return {
    binding: DB_BINDING,
    database,
    dispose: () => proxy.dispose(),
  };
}
