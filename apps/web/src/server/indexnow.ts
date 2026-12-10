/**
 * IndexNow (https://www.indexnow.org/documentation): tell Bing, Yandex,
 * Seznam, Naver… which public pages are new or changed, instead of waiting
 * for their crawlers (docs/SEO.md「IndexNow」).
 *
 * The cron trigger (wrangler.toml [triggers], every 30 min) compares the
 * public pages (lib/seo-pages.ts, both languages, with their lastmod) with
 * what was last submitted (R2 `indexnow/state.json`) and POSTs the
 * difference to api.indexnow.org — so after a deploy that adds a page or
 * bumps a lastmod, the new addresses go out within 30 minutes, once. The
 * first run submits every page. Nothing changed → one R2 read, no request.
 *
 * Failures never touch pages or the asset archive: the state is only
 * written after a 200 / 202, so the next cron retries; 429 and the
 * "this won't fix itself" answers (400 / 403 / 422) wait a while first
 * (R2 `indexnow/last-attempt.json` remembers the last answer).
 *
 * The key is not a secret (anyone can read it at /<key>.txt): it lives
 * here and in public/<key>.txt — a unit test keeps the two the same.
 */
import { site } from "@papergenerals/common";
import { getLocalizedUrl, type Locale } from "intlayer";
import { pageLocales, SEO_PAGES, type SeoPage } from "@/lib/seo-pages";

export const INDEXNOW_KEY = "99a1cf9ca4a422fbbc7379d66fa34978";
/**
 * Tried in order. api.indexnow.org answered 429 to the very first push from
 * the Worker (2026-11-11; shared Cloudflare egress IPs, probably) while the
 * same request from elsewhere got 202 from Bing, so Bing's own endpoint goes
 * first. All IndexNow engines share submissions, so one 200 / 202 is enough;
 * on 429, 5xx or a network error the next endpoint gets the same batch.
 */
export const INDEXNOW_ENDPOINTS = [
  "https://www.bing.com/indexnow",
  "https://api.indexnow.org/indexnow",
] as const;
export const INDEXNOW_ENDPOINT = INDEXNOW_ENDPOINTS[0];
export const STATE_KEY = "indexnow/state.json";
export const ATTEMPT_KEY = "indexnow/last-attempt.json";
/** One POST holds at most this many addresses (protocol limit). */
export const MAX_URLS = 10_000;

const HOUR = 3_600_000;
/** After an answer like this, wait before trying again (ms). */
function backoffFor(status: number | "network" | "key-file"): number {
  if (status === 429) return 2 * HOUR; // too many requests
  if (status === 400 || status === 403 || status === 422) return 24 * HOUR;
  if (status === "key-file") return HOUR; // our own /<key>.txt missing
  return 0; // 5xx / network: next cron
}

/** What each answer means (logged with it). */
export const STATUS_MEANING: Record<number, string> = {
  200: "ok",
  202: "accepted (key validation pending)",
  400: "bad request",
  403: "key not valid (key file missing or different)",
  422: "URLs don't belong to the host, or key doesn't match",
  429: "too many requests",
};

/** Every public page's absolute address (en + zh + ja where live) with its lastmod. */
export function publicPageUrls(
  pages: readonly SeoPage[] = SEO_PAGES
): Record<string, string> {
  const out: Record<string, string> = {};
  for (const page of pages)
    for (const locale of pageLocales(page) as Locale[])
      out[`${site.url}${getLocalizedUrl(page.path, locale)}`] = page.lastmod;
  return out;
}

/** The parts of R2Bucket used here (tests pass a fake). */
export interface IndexNowBucket {
  get(key: string): Promise<{ text(): Promise<string> } | null>;
  put(
    key: string,
    value: string,
    options?: { httpMetadata?: { contentType?: string } }
  ): Promise<unknown>;
}

export interface IndexNowEnv {
  R2?: IndexNowBucket;
  ASSETS?: { fetch(input: Request | string): Promise<Response> };
  /** "1" only in production's wrangler.toml [vars]. */
  INDEXNOW?: string;
}

interface State {
  /** url → lastmod as last accepted by IndexNow. */
  pages: Record<string, string>;
  submittedAt: string;
  status: number;
}

interface Attempt {
  at: string;
  status: number | "network" | "key-file";
  urls: number;
  ok: boolean;
  detail?: string;
}

export type IndexNowResult =
  | { skipped: "disabled" | "unchanged" | "backoff"; changed: number }
  | {
      skipped?: undefined;
      ok: boolean;
      status: Attempt["status"];
      submitted: number;
      detail?: string;
    };

async function readJson<T>(bucket: IndexNowBucket, key: string) {
  try {
    const obj = await bucket.get(key);
    return obj ? (JSON.parse(await obj.text()) as T) : null;
  } catch {
    return null; // missing or unreadable: as if never written
  }
}

/** Our own key file, as the search engines will fetch it. */
async function keyFileServed(env: IndexNowEnv): Promise<boolean> {
  if (!env.ASSETS) return true; // can't check here; IndexNow will
  try {
    const res = await env.ASSETS.fetch(
      new Request(`https://assets.local/${INDEXNOW_KEY}.txt`)
    );
    return res.ok && (await res.text()).trim() === INDEXNOW_KEY;
  } catch {
    return false;
  }
}

/**
 * Submit the public pages that are new or whose lastmod changed since the
 * last accepted submission (plus addresses no longer public, so engines
 * re-fetch them). Idempotent; rejects only when writing to R2 fails.
 */
export async function submitChangedPages(
  env: IndexNowEnv,
  {
    now = Date.now(),
    fetch: doFetch = fetch,
    pages = publicPageUrls(),
  }: {
    now?: number;
    fetch?: typeof fetch;
    pages?: Record<string, string>;
  } = {}
): Promise<IndexNowResult> {
  if (env.INDEXNOW !== "1" || !env.R2)
    return { skipped: "disabled", changed: 0 };
  const bucket = env.R2;
  const state = await readJson<State>(bucket, STATE_KEY);
  const before = state?.pages ?? {};
  const changed = [
    ...Object.keys(pages).filter((url) => before[url] !== pages[url]),
    ...Object.keys(before).filter((url) => !(url in pages)),
  ];
  if (changed.length === 0) return { skipped: "unchanged", changed: 0 };

  const last = await readJson<Attempt>(bucket, ATTEMPT_KEY);
  if (last && !last.ok) {
    const wait = backoffFor(last.status);
    if (now - Date.parse(last.at) < wait)
      return { skipped: "backoff", changed: changed.length };
  }

  const record = async (attempt: Omit<Attempt, "at">) => {
    await bucket
      .put(
        ATTEMPT_KEY,
        JSON.stringify({ at: new Date(now).toISOString(), ...attempt }),
        {
          httpMetadata: { contentType: "application/json" },
        }
      )
      .catch(() => {});
    return attempt;
  };

  if (!(await keyFileServed(env))) {
    const a = await record({
      status: "key-file",
      urls: changed.length,
      ok: false,
      detail: `/${INDEXNOW_KEY}.txt is not served`,
    });
    return { ok: false, status: a.status, submitted: 0, detail: a.detail };
  }

  const host = new URL(site.url).host;
  let status: Attempt["status"] = 200;
  let detail: string | undefined;
  for (let i = 0; i < changed.length; i += MAX_URLS) {
    const body = JSON.stringify({
      host,
      key: INDEXNOW_KEY,
      keyLocation: `${site.url}/${INDEXNOW_KEY}.txt`,
      urlList: changed.slice(i, i + MAX_URLS),
    });
    for (const endpoint of INDEXNOW_ENDPOINTS) {
      try {
        const res = await doFetch(endpoint, {
          method: "POST",
          headers: { "content-type": "application/json; charset=utf-8" },
          body,
        });
        status = res.status;
        detail = STATUS_MEANING[res.status];
        if (!res.ok) {
          const text = (await res.text().catch(() => "")).slice(0, 300);
          if (text) detail = `${detail ?? "error"}: ${text}`;
        } else await res.body?.cancel();
      } catch (error) {
        status = "network";
        detail = String(error).slice(0, 300);
      }
      detail = detail ? `${new URL(endpoint).host}: ${detail}` : undefined;
      // Only "busy" or "broken" answers are worth another endpoint; 400 /
      // 403 / 422 mean the request itself is wrong, everywhere.
      const retryElsewhere =
        status === "network" || status === 429 || (status as number) >= 500;
      if (!retryElsewhere) break;
    }
    if (status !== 200 && status !== 202) break;
  }
  const ok = status === 200 || status === 202;
  if (ok)
    await bucket.put(
      STATE_KEY,
      JSON.stringify({
        pages,
        submittedAt: new Date(now).toISOString(),
        status: status as number,
      } satisfies State),
      { httpMetadata: { contentType: "application/json" } }
    );
  await record({ status, urls: changed.length, ok, detail });
  return { ok, status, submitted: ok ? changed.length : 0, detail };
}

/** For the cron: never rejects, logs what happened. */
export function runIndexNow(env: IndexNowEnv): Promise<void> {
  return submitChangedPages(env).then(
    (r) => {
      if (r.skipped) return;
      const log = r.ok ? console.log : console.warn;
      log("indexnow", r);
    },
    (error) => console.warn("indexnow failed", error)
  );
}
