import { lazy, Suspense } from "react";
import { useOnline } from "@/hooks/use-online";
import type { OfflineWhat } from "./offline-note";
import { useInstallMode } from "./use-pwa";

/*
 * Entry points of the PWA bits other pages use. Their code and words load
 * only when they show (offline, or when this browser can install the site),
 * so pages don't carry them on the first load; the chunks are precached, so
 * they are there offline.
 */
const Note = lazy(() =>
  import("./offline-note").then((m) => ({ default: m.OfflineNote }))
);
const Panel = lazy(() =>
  import("./offline-note").then((m) => ({ default: m.OfflinePanel }))
);
const Install = lazy(() =>
  import("./install-button").then((m) => ({ default: m.InstallButton }))
);

/** 「离线中：…要联网」 — only while offline. */
export function OfflineNotice({
  what,
  className,
}: {
  what?: OfflineWhat;
  className?: string;
}) {
  const online = useOnline();
  if (online) return null;
  return (
    <Suspense fallback={null}>
      <Note className={className} what={what} />
    </Suspense>
  );
}

/** The room page's 「房间要联网」 (render it while offline). */
export function OfflineRoomPanel() {
  return (
    <Suspense fallback={null}>
      <Panel />
    </Suspense>
  );
}

/** 「安装到桌面」 — only where this browser can install the site. */
export function InstallEntry(props: Parameters<typeof Install>[0]) {
  const mode = useInstallMode();
  if (mode === "installed" || mode === "unsupported") return null;
  return (
    <Suspense fallback={null}>
      <Install {...props} />
    </Suspense>
  );
}
