import { useSyncExternalStore } from "react";
import { isOnline, subscribeOnline } from "@/pwa/online";

/** Whether the browser is online (true on the server and before hydration). */
export function useOnline(): boolean {
  return useSyncExternalStore(subscribeOnline, isOnline, () => true);
}
