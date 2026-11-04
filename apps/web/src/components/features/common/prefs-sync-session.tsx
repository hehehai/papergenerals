/**
 * Starts 偏好同步 (lib/prefs-sync.ts) for a signed-in person once the page
 * is idle — the sync code loads then, never on the first screen. Loaded by
 * `PrefsSync` (prefs-sync.tsx) after the page has loaded: the session hook
 * brings the auth client (better-auth), which the first screen doesn't need.
 */
import { useEffect } from "react";
import { authClient } from "@/lib/auth-client";

export function PrefsSyncSession() {
  const { data } = authClient.useSession();
  const user = data?.user?.id;
  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    let stop: (() => void) | undefined;
    const go = () =>
      void import("@/lib/prefs-sync").then((m) => {
        if (!cancelled) stop = m.startPrefsSync(user);
      });
    const idle = "requestIdleCallback" in window;
    const handle = idle
      ? window.requestIdleCallback(go, { timeout: 5000 })
      : window.setTimeout(go, 2000);
    return () => {
      cancelled = true;
      if (idle) window.cancelIdleCallback(handle);
      else window.clearTimeout(handle);
      stop?.();
    };
  }, [user]);
  return null;
}
