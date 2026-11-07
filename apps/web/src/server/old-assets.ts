/**
 * Built JS / CSS of earlier deploys stay downloadable (docs/SEO.md「错误页和
 * 状态码」).
 *
 * Each deploy replaces /assets/ with the new build's files. A page loaded
 * before the deploy — an open tab, or Googlebot, which fetches the HTML and
 * renders it minutes to hours later with the files it then requests — asks
 * for its own lazy chunks (route-<hash>.js, (app)-<hash>.js…): they 404, the
 * router falls into its error component, and Google indexed the home page as
 * «Something went wrong!» (11-04 and 11-06: the renderer's requests for the
 * previous build's chunks all got 404, minutes after a deploy).
 *
 * So the Worker copies every built JS / CSS file into R2 (`build-assets/`)
 * while its build is live — the first request of a fresh isolate starts it,
 * the cron trigger (wrangler.toml) makes sure — and a request for a file
 * that no longer exists in /assets/ is answered from there. Files no build
 * of the last {@link KEEP_DAYS} days uses are removed.
 *
 * The list of the build's files is /build-assets.json (plugins/build-assets.ts).
 */

export const ARCHIVE_PREFIX = "build-assets/";
const BUILDS_PREFIX = `${ARCHIVE_PREFIX}_builds/`;
const LOCK_PREFIX = `${ARCHIVE_PREFIX}_lock/`;
/** Builds (and their files) are kept this long after they were last live. */
export const KEEP_DAYS = 30;
const DAY = 86_400_000;
/** Another isolate copying the same build: wait this long before taking over. */
const LOCK_MS = 5 * 60_000;
/** Parallel copies (each = one asset read + one R2 write). */
const PARALLEL = 12;

/** A built file name: /assets/<name>-<hash>.js|css, nothing else. */
const ASSET_PATH = /^\/assets\/([\w().$@~-]+\.(?:js|css))$/;

export interface BuildAssets {
  /** Hash of the file list. */
  id: string;
  /** Names under /assets/ (no directory). */
  files: string[];
}

/** The parts of R2Bucket used here (tests pass a fake). */
export interface ArchiveBucket {
  head(key: string): Promise<{ uploaded: Date } | null>;
  get(key: string): Promise<{
    body: ReadableStream;
    httpEtag: string;
    httpMetadata?: { contentType?: string };
    text(): Promise<string>;
  } | null>;
  put(
    key: string,
    value: ReadableStream | ArrayBuffer | string,
    options?: { httpMetadata?: { contentType?: string; cacheControl?: string } }
  ): Promise<unknown>;
  delete(keys: string | string[]): Promise<void>;
  list(options: { prefix: string; cursor?: string; limit?: number }): Promise<{
    objects: { key: string; uploaded: Date }[];
    truncated: boolean;
    cursor?: string;
  }>;
}

export interface ArchiveEnv {
  R2?: ArchiveBucket;
  ASSETS?: { fetch(input: Request | string): Promise<Response> };
}

const contentTypeOf = (name: string) =>
  name.endsWith(".css")
    ? "text/css; charset=utf-8"
    : "text/javascript; charset=utf-8";

/**
 * A request for a built file that isn't in this build: the copy kept from an
 * earlier one, or null (→ the plain 404).
 */
export async function serveArchivedAsset(
  request: Request,
  env: ArchiveEnv
): Promise<Response | null> {
  if (!env.R2 || (request.method !== "GET" && request.method !== "HEAD"))
    return null;
  const name = ASSET_PATH.exec(new URL(request.url).pathname)?.[1];
  if (!name) return null;
  let object: Awaited<ReturnType<ArchiveBucket["get"]>>;
  try {
    object = await env.R2.get(ARCHIVE_PREFIX + name);
  } catch (error) {
    console.warn("old asset lookup failed", error);
    return null;
  }
  if (!object) return null;
  const head = request.method === "HEAD";
  if (head) await object.body.cancel().catch(() => {});
  return new Response(head ? null : object.body, {
    status: 200,
    headers: {
      "content-type": object.httpMetadata?.contentType ?? contentTypeOf(name),
      // Same as the live files (public/_headers): the name carries the hash.
      "cache-control": "public, max-age=31536000, immutable",
      etag: object.httpEtag,
      "x-pg-archived": "1",
    },
  });
}

async function listAll(bucket: ArchiveBucket, prefix: string) {
  const all: { key: string; uploaded: Date }[] = [];
  let cursor: string | undefined;
  do {
    const page = await bucket.list({ prefix, cursor, limit: 1000 });
    all.push(...page.objects);
    cursor = page.truncated ? page.cursor : undefined;
  } while (cursor);
  return all;
}

async function readBuild(env: Required<ArchiveEnv>): Promise<BuildAssets> {
  const res = await env.ASSETS.fetch(
    new Request("https://assets.local/build-assets.json")
  );
  if (!res.ok) throw new Error(`build-assets.json: ${res.status}`);
  const build = (await res.json()) as BuildAssets;
  if (typeof build?.id !== "string" || !Array.isArray(build.files))
    throw new Error("build-assets.json: unexpected shape");
  return build;
}

export interface ArchiveResult {
  build: string;
  copied: number;
  skipped: boolean;
  removed: number;
}

/**
 * Copy this build's JS / CSS into R2 (only what isn't there yet), then
 * forget builds older than {@link KEEP_DAYS} days and the files only they
 * used. Idempotent: run as often as you like.
 */
export async function archiveBuildAssets(
  env: ArchiveEnv,
  now = Date.now()
): Promise<ArchiveResult | null> {
  if (!env.R2 || !env.ASSETS) return null;
  const e = env as Required<ArchiveEnv>;
  const build = await readBuild(e);
  const marker = `${BUILDS_PREFIX}${build.id}.json`;
  const done = await e.R2.head(marker);
  // Done already: refresh the marker once a day (= "still live"), so a
  // build that stays up for weeks keeps its files.
  if (done && now - done.uploaded.getTime() < DAY)
    return { build: build.id, copied: 0, skipped: true, removed: 0 };
  if (!done) {
    const lock = await e.R2.head(`${LOCK_PREFIX}${build.id}`);
    if (lock && now - lock.uploaded.getTime() < LOCK_MS)
      return { build: build.id, copied: 0, skipped: true, removed: 0 };
    await e.R2.put(`${LOCK_PREFIX}${build.id}`, String(now));
  }

  const have = new Set(
    (await listAll(e.R2, ARCHIVE_PREFIX)).map((o) =>
      o.key.slice(ARCHIVE_PREFIX.length)
    )
  );
  const missing = build.files.filter(
    (f) => ASSET_PATH.test(`/assets/${f}`) && !have.has(f)
  );
  let copied = 0;
  for (let i = 0; i < missing.length; i += PARALLEL)
    await Promise.all(
      missing.slice(i, i + PARALLEL).map(async (name) => {
        const res = await e.ASSETS.fetch(
          new Request(`https://assets.local/assets/${name}`)
        );
        if (!res.ok || !res.body) {
          await res.body?.cancel();
          return;
        }
        await e.R2.put(ARCHIVE_PREFIX + name, await res.arrayBuffer(), {
          httpMetadata: { contentType: contentTypeOf(name) },
        });
        copied++;
      })
    );
  await e.R2.put(marker, JSON.stringify(build), {
    httpMetadata: { contentType: "application/json" },
  });
  await e.R2.delete(`${LOCK_PREFIX}${build.id}`);
  const removed = await pruneOldBuilds(e.R2, build, now);
  return { build: build.id, copied, skipped: false, removed };
}

/** Builds not live for {@link KEEP_DAYS} days go, with the files only they used. */
async function pruneOldBuilds(
  bucket: ArchiveBucket,
  current: BuildAssets,
  now: number
): Promise<number> {
  const cutoff = now - KEEP_DAYS * DAY;
  const keep = new Set(current.files);
  const stale: string[] = [];
  for (const m of await listAll(bucket, BUILDS_PREFIX)) {
    if (m.uploaded.getTime() < cutoff) {
      stale.push(m.key);
      continue;
    }
    if (m.key.endsWith(`/${current.id}.json`)) continue;
    const obj = await bucket.get(m.key);
    if (!obj) continue;
    try {
      for (const f of (JSON.parse(await obj.text()) as BuildAssets).files)
        keep.add(f);
    } catch {
      // unreadable marker: keep everything this time
      return 0;
    }
  }
  if (stale.length === 0) return 0;
  const files = (await listAll(bucket, ARCHIVE_PREFIX)).filter(
    (o) =>
      !o.key.startsWith(BUILDS_PREFIX) &&
      !o.key.startsWith(LOCK_PREFIX) &&
      !keep.has(o.key.slice(ARCHIVE_PREFIX.length)) &&
      // a file copied recently may belong to a build being archived right now
      o.uploaded.getTime() < cutoff
  );
  const keys = [...stale, ...files.map((o) => o.key)];
  for (let i = 0; i < keys.length; i += 1000)
    await bucket.delete(keys.slice(i, i + 1000));
  return files.length;
}

let startedHere = false;

/**
 * Once per isolate: archive this build in the background (the first
 * requests after a deploy, before the cron trigger comes round).
 */
export function archiveOnce(
  env: ArchiveEnv,
  ctx: { waitUntil(p: Promise<unknown>): void } | undefined
): void {
  if (startedHere || !ctx || !env.R2 || !env.ASSETS) return;
  startedHere = true;
  ctx.waitUntil(
    archiveBuildAssets(env).catch((error) =>
      console.warn("archiving build assets failed", error)
    )
  );
}
