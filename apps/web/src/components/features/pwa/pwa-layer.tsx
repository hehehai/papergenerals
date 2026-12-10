import { lazy, useEffect } from "react";
import { LazySlot } from "@/components/shared/widget-boundary";
import { useOnline } from "@/hooks/use-online";
import { exposeTestHook } from "@/lib/test-hooks";
import {
  serviceWorkerVersion,
  setServiceWorkerLocale,
  startServiceWorker,
} from "@/pwa/register";
import { updatePromptVisible, updateStore } from "@/pwa/update";
import { APP_VERSION } from "@/pwa/version";
import { useUpdateState } from "./use-pwa";

// The banner / note and their words load only when one has to show (the
// chunk is precached, so it is there offline too).
const PwaNotices = lazy(() => import("./pwa-notices"));

/**
 * Mounted once on user pages (root layout): starts the service worker after
 * the page has loaded, and shows 「有新版本啦」 / the offline note.
 */
export function PwaLayer({ locale }: { locale: "zh" | "en" | "ja" }) {
  useEffect(() => {
    startServiceWorker(locale);
    setServiceWorkerLocale(locale);
  }, [locale]);
  useEffect(() => {
    exposeTestHook("__pgPwa", {
      version: APP_VERSION,
      update: () => updateStore.get(),
      worker: serviceWorkerVersion,
    });
  }, []);
  const update = useUpdateState();
  const online = useOnline();
  if (!updatePromptVisible(update) && online) return null;
  return (
    <LazySlot name="pwa notices">
      <PwaNotices />
    </LazySlot>
  );
}
