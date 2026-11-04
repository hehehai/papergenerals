/**
 * 偏好同步 for a signed-in person (see prefs-sync-session.tsx). Mounted once
 * in the root layout (user pages); its code (and the auth client it reads
 * the session with) loads once the page is up and the browser is idle.
 */
import { lazy, Suspense } from "react";
import { useAfterLoad } from "@/hooks/use-after-load";

const Session = lazy(() =>
  import("./prefs-sync-session").then((m) => ({
    default: m.PrefsSyncSession,
  }))
);

export function PrefsSync() {
  const ready = useAfterLoad();
  if (!ready) return null;
  return (
    <Suspense fallback={null}>
      <Session />
    </Suspense>
  );
}
