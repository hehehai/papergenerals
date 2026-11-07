/**
 * /build-assets.json (production build, client environment): the build's
 * JS / CSS file names under /assets/. The Worker copies them into R2 while
 * the build is live, so pages loaded before the next deploy can still load
 * their chunks afterwards (src/server/old-assets.ts, docs/SEO.md「错误页和
 * 状态码」).
 */
import { createHash } from "node:crypto";
import type { Plugin } from "vite";
import type { BuildAssets } from "../src/server/old-assets";

export function buildAssetsList(): Plugin {
  return {
    name: "pg-build-assets",
    apply: "build",
    generateBundle: {
      order: "post",
      handler(_options, bundle) {
        if (this.environment?.name !== "client") return;
        const files = Object.keys(bundle)
          .filter((n) => /^assets\/[^/]+\.(?:js|css)$/.test(n))
          .map((n) => n.slice("assets/".length))
          .sort();
        const list: BuildAssets = {
          id: createHash("sha256")
            .update(files.join("\n"))
            .digest("hex")
            .slice(0, 16),
          files,
        };
        this.emitFile({
          type: "asset",
          fileName: "build-assets.json",
          source: JSON.stringify(list),
        });
      },
    },
  };
}
