import { describe, expect, it } from "vite-plus/test";
import {
  ARCHIVE_PREFIX,
  type ArchiveBucket,
  archiveBuildAssets,
  type BuildAssets,
  KEEP_DAYS,
  serveArchivedAsset,
} from "../old-assets";

const DAY = 86_400_000;

/** An in-memory R2 with the calls old-assets.ts makes. */
function fakeBucket(now: () => number) {
  const objects = new Map<
    string,
    { data: string; uploaded: Date; contentType?: string }
  >();
  const bucket: ArchiveBucket = {
    async head(key) {
      const o = objects.get(key);
      return o ? { uploaded: o.uploaded } : null;
    },
    async get(key) {
      const o = objects.get(key);
      if (!o) return null;
      return {
        body: new Response(o.data).body as ReadableStream,
        httpEtag: `"${key}"`,
        httpMetadata: { contentType: o.contentType },
        text: async () => o.data,
      };
    },
    async put(key, value, options) {
      const data =
        typeof value === "string"
          ? value
          : value instanceof ArrayBuffer
            ? new TextDecoder().decode(value)
            : await new Response(value).text();
      objects.set(key, {
        data,
        uploaded: new Date(now()),
        contentType: options?.httpMetadata?.contentType,
      });
    },
    async delete(keys) {
      for (const k of Array.isArray(keys) ? keys : [keys]) objects.delete(k);
    },
    async list({ prefix }) {
      return {
        objects: [...objects]
          .filter(([k]) => k.startsWith(prefix))
          .map(([key, o]) => ({ key, uploaded: o.uploaded })),
        truncated: false,
      };
    },
  };
  return { bucket, objects };
}

/** The Worker's static files: /build-assets.json + /assets/<name>. */
function fakeAssets(build: BuildAssets) {
  let reads = 0;
  return {
    get reads() {
      return reads;
    },
    async fetch(input: Request | string) {
      const path = new URL(typeof input === "string" ? input : input.url)
        .pathname;
      if (path === "/build-assets.json") return Response.json(build);
      const name = path.replace(/^\/assets\//, "");
      if (!build.files.includes(name))
        return new Response("Not found", { status: 404 });
      reads++;
      return new Response(`/* ${name} */`);
    },
  };
}

describe("old build assets in R2", () => {
  it("copies the live build's files once, then serves a gone file from R2", async () => {
    let t = Date.UTC(2026, 10, 7);
    const { bucket, objects } = fakeBucket(() => t);
    const v1 = { id: "v1", files: ["route-AAAA1111.js", "index-BBBB2222.css"] };
    const assets1 = fakeAssets(v1);
    const r1 = await archiveBuildAssets({ R2: bucket, ASSETS: assets1 }, t);
    expect(r1).toMatchObject({ build: "v1", copied: 2, skipped: false });
    expect(
      objects.get(`${ARCHIVE_PREFIX}index-BBBB2222.css`)?.contentType
    ).toBe("text/css; charset=utf-8");
    // Again (another isolate, the cron): nothing to do.
    t += 60_000;
    const r2 = await archiveBuildAssets({ R2: bucket, ASSETS: assets1 }, t);
    expect(r2).toMatchObject({ skipped: true, copied: 0 });
    expect(assets1.reads).toBe(2);

    // Next deploy: only the new file is copied.
    const v2 = { id: "v2", files: ["route-CCCC3333.js", "index-BBBB2222.css"] };
    const r3 = await archiveBuildAssets(
      { R2: bucket, ASSETS: fakeAssets(v2) },
      t
    );
    expect(r3).toMatchObject({ build: "v2", copied: 1 });

    // A page of v1 asks for its chunk after the deploy.
    const res = await serveArchivedAsset(
      new Request("https://papergenerals.com/assets/route-AAAA1111.js"),
      { R2: bucket }
    );
    expect(res?.status).toBe(200);
    expect(res?.headers.get("content-type")).toContain("javascript");
    expect(res?.headers.get("cache-control")).toContain("immutable");
    expect(await res?.text()).toBe("/* route-AAAA1111.js */");
  });

  it("answers only built JS / CSS names, and nothing it doesn't have", async () => {
    const { bucket } = fakeBucket(() => 0);
    const env = { R2: bucket };
    for (const path of [
      "/assets/route-ZZZZ9999.js", // not archived
      "/.env",
      "/assets/../wrangler.toml",
      "/assets/font-x.woff2",
      "/assets/a/b.js",
    ])
      expect(
        await serveArchivedAsset(
          new Request(`https://papergenerals.com${path}`),
          env
        )
      ).toBeNull();
    expect(
      await serveArchivedAsset(
        new Request("https://papergenerals.com/assets/x-1.js", {
          method: "POST",
        }),
        env
      )
    ).toBeNull();
    // No R2 binding (tests, other platforms): the plain 404.
    expect(
      await serveArchivedAsset(
        new Request("https://papergenerals.com/assets/x-1.js"),
        {}
      )
    ).toBeNull();
  });

  it(`drops builds not live for ${KEEP_DAYS} days and the files only they used`, async () => {
    let t = Date.UTC(2026, 0, 1);
    const { bucket, objects } = fakeBucket(() => t);
    const old = { id: "old", files: ["old-AAAA1111.js", "shared-SSSS0000.js"] };
    await archiveBuildAssets({ R2: bucket, ASSETS: fakeAssets(old) }, t);
    t += (KEEP_DAYS + 1) * DAY;
    const cur = { id: "cur", files: ["new-NNNN2222.js", "shared-SSSS0000.js"] };
    const r = await archiveBuildAssets(
      { R2: bucket, ASSETS: fakeAssets(cur) },
      t
    );
    expect(r?.removed).toBe(1);
    const keys = [...objects.keys()].sort();
    expect(keys).toEqual([
      `${ARCHIVE_PREFIX}_builds/cur.json`,
      `${ARCHIVE_PREFIX}new-NNNN2222.js`,
      `${ARCHIVE_PREFIX}shared-SSSS0000.js`,
    ]);
  });

  it("a live build refreshes its marker daily, so its files are kept", async () => {
    let t = Date.UTC(2026, 0, 1);
    const { bucket, objects } = fakeBucket(() => t);
    const live = { id: "live", files: ["a-AAAA1111.js"] };
    const assets = fakeAssets(live);
    await archiveBuildAssets({ R2: bucket, ASSETS: assets }, t);
    for (let d = 0; d < KEEP_DAYS + 5; d++) {
      t += DAY;
      await archiveBuildAssets({ R2: bucket, ASSETS: assets }, t);
    }
    expect(objects.has(`${ARCHIVE_PREFIX}a-AAAA1111.js`)).toBe(true);
    expect(objects.get(`${ARCHIVE_PREFIX}_builds/live.json`)?.uploaded).toEqual(
      new Date(t)
    );
  });
});
