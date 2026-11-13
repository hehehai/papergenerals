/**
 * The signed-in user for the (app) layout's `beforeLoad`
 * (routes/{-$locale}/(app)/route.tsx), without ever failing a page in the
 * browser.
 *
 * In the browser, a session that can't be read — offline, the server
 * function blocked (Google's renderer obeys robots.txt, which Disallows
 * /_serverFn and /api), a 5xx, no answer within `BROWSER_TIMEOUT_MS` —
 * means «not signed in» (or the account the tab had): the page still shows. Throwing there swapped the
 * page for the router's error page while Google rendered it (docs/SEO.md
 * 「错误页和状态码」).
 *
 * On the server it still throws: a real failure answers 5xx +
 * `X-Robots-Tag: noindex` (src/server.ts). Crawlers send no cookie, so
 * their session read never touches the database.
 */
export const BROWSER_TIMEOUT_MS = 8000;

export async function loadSession<S>(
  read: () => Promise<S>,
  last: S | undefined,
  inBrowser = typeof window !== "undefined",
  timeoutMs = BROWSER_TIMEOUT_MS
): Promise<S | null> {
  if (!inBrowser) return read();
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      read(),
      new Promise<never>((_, reject) => {
        timer = setTimeout(
          () => reject(new Error("session read timed out")),
          timeoutMs
        );
      }),
    ]);
  } catch (error) {
    console.warn("session not read, shown as signed out", error);
    return last ?? null;
  } finally {
    clearTimeout(timer);
  }
}
