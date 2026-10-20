/**
 * Online / offline, from the browser's `online` / `offline` events. Pages
 * that need the network (rooms, signing in, AI polish, saving to the
 * account) show a hand-drawn note instead of failing; 人机 and the lessons
 * keep working (the engine runs in a Web Worker on this device).
 */

export function isOnline(): boolean {
  return typeof navigator === "undefined" ? true : navigator.onLine !== false;
}

export function subscribeOnline(listener: () => void): () => void {
  window.addEventListener("online", listener);
  window.addEventListener("offline", listener);
  return () => {
    window.removeEventListener("online", listener);
    window.removeEventListener("offline", listener);
  };
}

/** A failed request that looks like "no network" (not a server error). */
export function isNetworkError(error: unknown): boolean {
  if (!isOnline()) return true;
  const message = error instanceof Error ? error.message : String(error ?? "");
  return (
    error instanceof TypeError &&
    /fetch|network|load failed|internet/i.test(message)
  );
}
