/**
 * Locale routing for the Worker (zh default without prefix, en under /en).
 *
 * Intlayer's official TanStack Start setup runs this as a Vite dev/preview
 * middleware plus a Nitro server middleware in production. This app runs on
 * Cloudflare Workers through @cloudflare/vite-plugin — there is no Nitro, so
 * the production middleware would never run, and the Vite one would only run
 * in `vite dev` (with different, URL-only behaviour). Instead the Worker entry
 * (src/server.ts) calls Intlayer's own Fetch-API proxy handler
 * (`vite-intlayer/web-proxy-handler`, the same code the Nitro handler wraps)
 * for page requests, so dev, `vite preview` and production behave the same:
 *
 * - `/en/...`                → English, served as is.
 * - `/zh/...`                → 302 to `/...` (default language has no prefix)
 *                              and the INTLAYER_LOCALE cookie is set to zh.
 * - `/...` (no prefix)       → language from the INTLAYER_LOCALE cookie, else
 *                              the browser's Accept-Language, else zh; English
 *                              → 302 to `/en/...`, Chinese → served as is.
 *
 * The cookie is written when the visitor picks a language in the header
 * switcher (client side) or follows a `/zh/...` link, so the choice sticks.
 *
 * Not localized (never redirected): /api (oRPC, auth, room WebSockets),
 * /panel (admin, Chinese only), /media, TanStack internals (/_serverFn…)
 * and files (anything with an extension).
 */
import * as configuration from "@intlayer/config/built";
import { createIntlayerWebProxyHandler } from "vite-intlayer/web-proxy-handler";

const proxy = createIntlayerWebProxyHandler({
  configuration: configuration as never,
});

const UNLOCALIZED = /^\/(?:api|panel|media|dev-sw|_[^/]*)(?:\/|$)/;

export type LocaleRouting =
  | { kind: "response"; response: Response }
  | { kind: "next"; request: Request; headers: Headers };

export function routeLocale(request: Request): LocaleRouting {
  const url = new URL(request.url);
  const page =
    (request.method === "GET" || request.method === "HEAD") &&
    !UNLOCALIZED.test(url.pathname) &&
    request.headers.get("upgrade")?.toLowerCase() !== "websocket";
  if (!page) return { kind: "next", request, headers: new Headers() };

  const outcome = proxy({ url, headers: request.headers });
  if (outcome.kind === "response") return outcome;
  const next = outcome.rewrittenPath
    ? new Request(new URL(outcome.rewrittenPath, url.origin), request)
    : request;
  return { kind: "next", request: next, headers: outcome.headers };
}

/** Adds the proxy's outgoing headers (e.g. Set-Cookie) to a response. */
export function withLocaleHeaders(response: Response, headers: Headers) {
  if ([...headers.keys()].length === 0) return response;
  // A WebSocket upgrade response can't be re-wrapped (never localized anyway).
  if (response.status === 101) return response;
  const out = new Response(response.body, response);
  for (const [name, value] of headers) out.headers.append(name, value);
  return out;
}
