/**
 * A page from an earlier build whose files are gone (docs/SEO.md「错误页和
 * 状态码」): its lazy chunks fail to load. Most of them are still served
 * from R2 (src/server/old-assets.ts); when one isn't, load the page again
 * — once — to get the current build's HTML instead of showing an error.
 */

/** Messages browsers give a failed `import()` / a failed preload. */
const CHUNK_ERROR =
  /Failed to fetch dynamically imported module|error loading dynamically imported module|Importing a module script failed|Unable to preload CSS|Failed to load module script|ChunkLoadError|Loading (?:CSS )?chunk [\w-]+ failed/i;

export function isChunkLoadError(error: unknown): boolean {
  if (!error) return false;
  const message =
    typeof error === "string"
      ? error
      : `${(error as { name?: string }).name ?? ""} ${(error as { message?: string }).message ?? ""}`;
  return CHUNK_ERROR.test(message);
}

const KEY = "pg-stale-reload";
/** Don't reload the same page twice within this time (no reload loops). */
const AGAIN_MS = 60_000;

/**
 * Reload the page once for a stale build. False (nothing done) when it was
 * reloaded for this already, or when the browser keeps no session storage
 * (then a reload could loop): the caller shows its error instead.
 */
export function reloadForStaleBuild(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const store = window.sessionStorage;
    const here = window.location.pathname + window.location.search;
    const last = JSON.parse(store.getItem(KEY) ?? "null") as {
      at: number;
      url: string;
    } | null;
    if (last && last.url === here && Date.now() - last.at < AGAIN_MS)
      return false;
    store.setItem(KEY, JSON.stringify({ at: Date.now(), url: here }));
  } catch {
    return false;
  }
  window.location.reload();
  return true;
}

let listening = false;

/**
 * Vite's failed preloads (`vite:preloadError`): reload instead of letting
 * the import fail. Once per page.
 */
export function listenForStaleBuild(): void {
  if (listening || typeof window === "undefined") return;
  listening = true;
  window.addEventListener("vite:preloadError", (event) => {
    if (reloadForStaleBuild()) event.preventDefault();
  });
}
