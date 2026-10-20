import { lazy, Suspense, useEffect, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import {
  confirmSnapshot,
  dismissConfirm,
  idleConfirmSnapshot,
  registerConfirmHost,
  subscribeConfirm,
} from "./confirm-store";

const loadBox = () => import("./confirm-box");
const ConfirmBox = lazy(loadBox);

/**
 * Shows the questions of `askConfirm()` (./confirm-store.ts) in the
 * hand-drawn box (./confirm-box.tsx). Mount once, in the root layout of user
 * pages. `resetKey` (the path) cancels an open question when the page
 * changes. The box's code isn't part of the first load: it is fetched once
 * the page is idle (and is precached for offline use).
 */
export function ConfirmHost({ resetKey }: { resetKey?: string }) {
  const { request, busy } = useSyncExternalStore(
    subscribeConfirm,
    confirmSnapshot,
    idleConfirmSnapshot
  );
  useEffect(registerConfirmHost, []);
  useEffect(() => {
    dismissConfirm();
  }, [resetKey]);
  useEffect(() => {
    const warm = () => void loadBox().catch(() => {});
    const idle =
      window.requestIdleCallback ?? ((cb: () => void) => setTimeout(cb, 2000));
    const id = idle(warm, { timeout: 6000 });
    return () => {
      if (window.cancelIdleCallback && typeof id === "number")
        window.cancelIdleCallback(id);
    };
  }, []);
  if (!request) return null;
  return createPortal(
    <Suspense fallback={null}>
      <ConfirmBox busy={busy} key={request.id} request={request} />
    </Suspense>,
    document.body
  );
}
