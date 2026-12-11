import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vite-plus/test";
import { pageLocales, SEO_PAGES } from "@/lib/seo-pages";
import {
  ATTEMPT_KEY,
  INDEXNOW_ENDPOINT,
  INDEXNOW_ENDPOINTS,
  INDEXNOW_KEY,
  type IndexNowBucket,
  publicPageUrls,
  STATE_KEY,
  submitChangedPages,
} from "../indexnow";

const HOUR = 3_600_000;
const T0 = Date.parse("2026-11-11T00:00:00Z");

function fakeBucket() {
  const objects = new Map<string, string>();
  const bucket: IndexNowBucket = {
    async get(key) {
      const v = objects.get(key);
      return v === undefined ? null : { text: async () => v };
    },
    async put(key, value) {
      objects.set(key, value);
    },
  };
  return { bucket, objects };
}

/** The Worker's static files: only the key file. */
const assets = (served = INDEXNOW_KEY) => ({
  async fetch(input: Request | string) {
    const path = new URL(typeof input === "string" ? input : input.url)
      .pathname;
    return path === `/${INDEXNOW_KEY}.txt` && served
      ? new Response(served)
      : new Response("Not found", { status: 404 });
  },
});

/** A fake IndexNow endpoint answering `statuses` in turn (last one repeats). */
function fakeFetch(...statuses: (number | Error)[]) {
  const calls: { url: string; body: Record<string, unknown> }[] = [];
  const fn = vi.fn(async (url: string | URL | Request, init?: RequestInit) => {
    calls.push({ url: String(url), body: JSON.parse(String(init?.body)) });
    const s = statuses[Math.min(calls.length - 1, statuses.length - 1)];
    if (s instanceof Error) throw s;
    return new Response(s === 200 ? "" : "nope", { status: s });
  });
  return { fetch: fn as unknown as typeof fetch, calls };
}

const PAGES = {
  "https://papergenerals.com/": "2026-11-01",
  "https://papergenerals.com/zh": "2026-11-01",
  "https://papergenerals.com/learn": "2026-11-02",
  "https://papergenerals.com/zh/learn": "2026-11-02",
};

const env = (bucket: IndexNowBucket, served?: string) => ({
  INDEXNOW: "1",
  R2: bucket,
  ASSETS: assets(served),
});

describe("publicPageUrls", () => {
  it("lists every public page in both languages, absolute, with lastmod", () => {
    const urls = publicPageUrls();
    const expected = SEO_PAGES.reduce((n, p) => n + pageLocales(p).length, 0);
    expect(Object.keys(urls)).toHaveLength(expected);
    expect(urls["https://papergenerals.com/"]).toBe(SEO_PAGES[0].lastmod);
    expect(urls["https://papergenerals.com/zh"]).toBe(SEO_PAGES[0].lastmod);
    expect(urls["https://papergenerals.com/ja"]).toBe(SEO_PAGES[0].lastmod);
    expect(
      urls["https://papergenerals.com/ja/players/paul-morphy"]
    ).toBeUndefined();
    expect(urls["https://papergenerals.com/ja/history-of-chess"]).toBeDefined();
    expect(urls["https://papergenerals.com/zh/rules/xiangqi"]).toBeDefined();
    expect(urls["https://papergenerals.com/rules/xiangqi"]).toBeDefined();
    for (const url of Object.keys(urls))
      expect(url).toMatch(/^https:\/\/papergenerals\.com\//);
  });
});

describe("the key", () => {
  it("is 32 hex digits and public/<key>.txt holds exactly it", () => {
    expect(INDEXNOW_KEY).toMatch(/^[0-9a-f]{32}$/);
    const file = readFileSync(
      new URL(`../../../public/${INDEXNOW_KEY}.txt`, import.meta.url),
      "utf8"
    );
    expect(file.trim()).toBe(INDEXNOW_KEY);
  });
});

describe("submitChangedPages", () => {
  it("does nothing unless enabled (production [vars]) and R2 is bound", async () => {
    const { bucket } = fakeBucket();
    const f = fakeFetch(200);
    expect(
      await submitChangedPages(
        { R2: bucket, ASSETS: assets() },
        { fetch: f.fetch, pages: PAGES }
      )
    ).toEqual({ skipped: "disabled", changed: 0 });
    expect(
      await submitChangedPages(
        { INDEXNOW: "1" },
        { fetch: f.fetch, pages: PAGES }
      )
    ).toEqual({ skipped: "disabled", changed: 0 });
    expect(f.calls).toHaveLength(0);
  });

  it("first run submits every page, as the protocol wants it", async () => {
    const { bucket, objects } = fakeBucket();
    const f = fakeFetch(200);
    const r = await submitChangedPages(env(bucket), {
      now: T0,
      fetch: f.fetch,
      pages: PAGES,
    });
    expect(r).toMatchObject({ ok: true, status: 200, submitted: 4 });
    expect(f.calls).toHaveLength(1);
    expect(f.calls[0].url).toBe(INDEXNOW_ENDPOINT);
    expect(f.calls[0].body).toEqual({
      host: "papergenerals.com",
      key: INDEXNOW_KEY,
      keyLocation: `https://papergenerals.com/${INDEXNOW_KEY}.txt`,
      urlList: Object.keys(PAGES),
    });
    expect(JSON.parse(objects.get(STATE_KEY) ?? "").pages).toEqual(PAGES);
    expect(JSON.parse(objects.get(ATTEMPT_KEY) ?? "")).toMatchObject({
      ok: true,
      status: 200,
      urls: 4,
    });
  });

  it("then only what changed: new pages, newer lastmod, removed pages", async () => {
    const { bucket } = fakeBucket();
    await submitChangedPages(env(bucket), {
      now: T0,
      fetch: fakeFetch(200).fetch,
      pages: PAGES,
    });

    const same = fakeFetch(200);
    expect(
      await submitChangedPages(env(bucket), {
        now: T0 + HOUR,
        fetch: same.fetch,
        pages: { ...PAGES },
      })
    ).toEqual({ skipped: "unchanged", changed: 0 });
    expect(same.calls).toHaveLength(0);

    const next = { ...PAGES } as Record<string, string>;
    next["https://papergenerals.com/learn"] = "2026-11-10";
    next["https://papergenerals.com/faq"] = "2026-11-10";
    delete next["https://papergenerals.com/zh/learn"];
    const f = fakeFetch(202);
    const r = await submitChangedPages(env(bucket), {
      now: T0 + 2 * HOUR,
      fetch: f.fetch,
      pages: next,
    });
    expect(r).toMatchObject({ ok: true, status: 202, submitted: 3 });
    expect(f.calls[0].body.urlList).toEqual([
      "https://papergenerals.com/learn",
      "https://papergenerals.com/faq",
      "https://papergenerals.com/zh/learn",
    ]);
  });

  it("network errors and 5xx: state untouched, retried on the next cron", async () => {
    const { bucket, objects } = fakeBucket();
    const down = fakeFetch(new Error("connection reset"));
    const r = await submitChangedPages(env(bucket), {
      now: T0,
      fetch: down.fetch,
      pages: PAGES,
    });
    expect(r).toMatchObject({ ok: false, status: "network", submitted: 0 });
    expect(objects.has(STATE_KEY)).toBe(false);

    const busy = fakeFetch(503);
    expect(
      await submitChangedPages(env(bucket), {
        now: T0 + 1000,
        fetch: busy.fetch,
        pages: PAGES,
      })
    ).toMatchObject({ ok: false, status: 503 });

    const up = fakeFetch(200);
    expect(
      await submitChangedPages(env(bucket), {
        now: T0 + 2000,
        fetch: up.fetch,
        pages: PAGES,
      })
    ).toMatchObject({ ok: true, submitted: 4 });
  });

  it("a busy endpoint (429) hands the same batch to the next one", async () => {
    const { bucket, objects } = fakeBucket();
    const f = fakeFetch(429, 202);
    const r = await submitChangedPages(env(bucket), {
      now: T0,
      fetch: f.fetch,
      pages: PAGES,
    });
    expect(r).toMatchObject({ ok: true, status: 202, submitted: 4 });
    expect(f.calls.map((c) => c.url)).toEqual([...INDEXNOW_ENDPOINTS]);
    expect(f.calls[1].body).toEqual(f.calls[0].body);
    expect(JSON.parse(objects.get(STATE_KEY) ?? "").pages).toEqual(PAGES);
  });

  it("a wrong request (422) is not retried elsewhere", async () => {
    const { bucket } = fakeBucket();
    const f = fakeFetch(422, 202);
    const r = await submitChangedPages(env(bucket), {
      now: T0,
      fetch: f.fetch,
      pages: PAGES,
    });
    expect(r).toMatchObject({ ok: false, status: 422 });
    expect(f.calls).toHaveLength(1);
  });

  it("429 waits 2 hours, 403 / 422 a day, and the answer is kept in R2", async () => {
    for (const [status, wait] of [
      [429, 2 * HOUR],
      [403, 24 * HOUR],
      [422, 24 * HOUR],
    ] as const) {
      const { bucket, objects } = fakeBucket();
      const r = await submitChangedPages(env(bucket), {
        now: T0,
        fetch: fakeFetch(status).fetch,
        pages: PAGES,
      });
      expect(r).toMatchObject({ ok: false, status });
      expect(JSON.parse(objects.get(ATTEMPT_KEY) ?? "")).toMatchObject({
        ok: false,
        status,
        detail: expect.stringContaining("nope"),
      });

      const early = fakeFetch(200);
      expect(
        await submitChangedPages(env(bucket), {
          now: T0 + wait - 1,
          fetch: early.fetch,
          pages: PAGES,
        })
      ).toEqual({ skipped: "backoff", changed: 4 });
      expect(early.calls).toHaveLength(0);

      expect(
        await submitChangedPages(env(bucket), {
          now: T0 + wait,
          fetch: fakeFetch(200).fetch,
          pages: PAGES,
        })
      ).toMatchObject({ ok: true });
    }
  });

  it("doesn't submit while our own key file isn't served right", async () => {
    for (const served of ["", "something else"]) {
      const { bucket, objects } = fakeBucket();
      const f = fakeFetch(200);
      const r = await submitChangedPages(env(bucket, served), {
        now: T0,
        fetch: f.fetch,
        pages: PAGES,
      });
      expect(r).toMatchObject({ ok: false, status: "key-file" });
      expect(f.calls).toHaveLength(0);
      expect(objects.has(STATE_KEY)).toBe(false);
    }
  });

  it("splits more than 10 000 addresses into several requests", async () => {
    const { bucket } = fakeBucket();
    const many: Record<string, string> = {};
    for (let i = 0; i < 10_001; i++)
      many[`https://papergenerals.com/p/${i}`] = "2026-11-01";
    const f = fakeFetch(200);
    expect(
      await submitChangedPages(env(bucket), {
        now: T0,
        fetch: f.fetch,
        pages: many,
      })
    ).toMatchObject({ ok: true, submitted: 10_001 });
    expect(f.calls.map((c) => (c.body.urlList as string[]).length)).toEqual([
      10_000, 1,
    ]);
  });

  it("an unreadable state counts as none (submit everything again)", async () => {
    const { bucket, objects } = fakeBucket();
    objects.set(STATE_KEY, "{not json");
    const f = fakeFetch(200);
    expect(
      await submitChangedPages(env(bucket), {
        now: T0,
        fetch: f.fetch,
        pages: PAGES,
      })
    ).toMatchObject({ ok: true, submitted: 4 });
  });
});
