import { useEffect, useSyncExternalStore } from "react";
import { installMode, type InstallMode, subscribeInstall } from "@/pwa/install";
import { holdUpdates, type UpdateState, updateStore } from "@/pwa/update";

export function useUpdateState(): UpdateState {
  return useSyncExternalStore(
    updateStore.subscribe,
    updateStore.get,
    updateStore.initial
  );
}

/**
 * While `active` (a game in progress), the 「有新版本啦」 prompt waits: it
 * shows once the game ends or the player leaves.
 */
export function useHoldUpdates(active: boolean): void {
  useEffect(() => (active ? holdUpdates() : undefined), [active]);
}

/** How this browser can install the site ("unsupported" on the server). */
export function useInstallMode(): InstallMode {
  return useSyncExternalStore(
    subscribeInstall,
    installMode,
    () => "unsupported" as const
  );
}
