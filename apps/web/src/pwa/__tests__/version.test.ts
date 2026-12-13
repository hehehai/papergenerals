import { resolveConfig } from "vite";
import { expect, it, vi } from "vite-plus/test";
import { appVersion } from "../../../plugins/pwa";

it("only defines the build label for SSR, keeping client hashes stable", async () => {
  vi.stubEnv("PG_VERSION", "version-probe");
  try {
    const { environments } = await resolveConfig(
      { configFile: false, envFile: false, plugins: [appVersion()] },
      "build"
    );
    expect(environments.ssr.define?.__APP_VERSION__).toBe('"version-probe"');
    expect(environments.client.define?.__APP_VERSION__).toBeUndefined();
  } finally {
    vi.unstubAllEnvs();
  }
});

it("still works without the Vite plugin in SSR tests", async () => {
  expect((await import("../version")).APP_VERSION).toBe("dev");
});
