/**
 * Browser checks and performance scripts reach into the board through small
 * `window.__pg*` hooks. They are always on in dev; a production build turns
 * them on only when the page was opened with `window.__PG_TEST__ = true` set
 * before its scripts ran (Playwright's addInitScript, see scripts/perf).
 */
export function testHooks(): boolean {
  if (import.meta.env.DEV) return true;
  return (
    typeof window !== "undefined" &&
    (window as unknown as { __PG_TEST__?: boolean }).__PG_TEST__ === true
  );
}
