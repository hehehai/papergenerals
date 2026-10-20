import { createIsomorphicFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";

/**
 * Request header through which the Worker (src/server.ts) hands a page's
 * CSP nonce to the renderer. Set by the Worker on every page request (a
 * value sent by the browser is replaced), never sent back.
 */
export const CSP_NONCE_HEADER = "x-pg-csp-nonce";

/**
 * This page's CSP nonce, for the router's `ssr.nonce` (TanStack puts it on
 * its inline scripts and in `<meta property="csp-nonce">`; the browser
 * reads it from there). Undefined in the browser.
 */
export const cspNonce = createIsomorphicFn()
  .server((): string | undefined => {
    try {
      return getRequest().headers.get(CSP_NONCE_HEADER) ?? undefined;
    } catch {
      return undefined;
    }
  })
  .client((): string | undefined => undefined);
