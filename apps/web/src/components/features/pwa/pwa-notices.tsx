import { useEffect, useState } from "react";
import { useIntlayer } from "react-intlayer";
import { DoodleButton, Star, StickyNote } from "@/components/doodle";
import { useOnline } from "@/hooks/use-online";
import { applyUpdate } from "@/pwa/register";
import { dismissUpdate, updatePromptVisible } from "@/pwa/update";
import { OfflineMark } from "./offline-note";
import { useUpdateState } from "./use-pwa";

/** 「有新版本啦」 and the offline note (lazy: see pwa-layer.tsx). */
export default function PwaNotices() {
  const update = useUpdateState();
  const online = useOnline();
  return (
    <>
      {updatePromptVisible(update) && <UpdateBanner />}
      {!online && <OfflineToast />}
    </>
  );
}

/** A yellow sticky note at the bottom: refresh now, or later. */
function UpdateBanner() {
  const { update: c } = useIntlayer("pwa");
  const [busy, setBusy] = useState(false);
  return (
    <div aria-live="polite" className="dd-pwa-note" data-testid="update-banner">
      <StickyNote
        className="pointer-events-auto flex w-full max-w-[25rem] items-center gap-3 px-4 py-3"
        rotate={-1.2}
        tone="yellow"
      >
        <Star className="w-9 shrink-0" color="red" />
        <div className="min-w-0 flex-1">
          <p className="font-brush text-[1.45rem] leading-tight text-ink">
            {c.title}
          </p>
          <p className="font-cute text-[0.95rem] leading-snug text-ink-soft max-sm:hidden">
            {c.text}
          </p>
        </div>
        <div className="flex shrink-0 flex-col items-stretch gap-1.5">
          <DoodleButton
            data-testid="update-refresh"
            loading={busy}
            onClick={() => {
              setBusy(true);
              applyUpdate();
            }}
            shadow={false}
            size="sm"
            tone="green"
          >
            {c.refresh}
          </DoodleButton>
          <button
            className="dd-focus font-hand text-[1.05rem] text-pencil underline decoration-dashed underline-offset-4 hover:text-ink"
            data-testid="update-later"
            onClick={dismissUpdate}
            type="button"
          >
            {c.later}
          </button>
        </div>
      </StickyNote>
    </div>
  );
}

/**
 * Going offline: a blue note at the bottom for a few seconds — what still
 * works (人机, the lessons). Comes back the next time the network drops.
 */
function OfflineToast() {
  const { offline: c } = useIntlayer("pwa");
  const [open, setOpen] = useState(true);
  useEffect(() => {
    const t = setTimeout(() => setOpen(false), 9000);
    return () => clearTimeout(t);
  }, []);
  if (!open) return null;
  return (
    <div aria-live="polite" className="dd-pwa-note" data-testid="offline-toast">
      <StickyNote
        className="pointer-events-auto flex w-full max-w-[24rem] items-center gap-3 px-3.5 py-2.5"
        rotate={0.8}
        tape={false}
        tone="blue"
      >
        <OfflineMark className="size-9 shrink-0" />
        <p className="min-w-0 flex-1 font-cute text-[0.95rem] leading-snug text-ink">
          <strong className="mr-1 font-brush text-[1.15rem] font-normal">
            {c.badge}
          </strong>
          {c.note}
        </p>
        <button
          className="dd-focus shrink-0 font-hand text-[1.05rem] text-pencil underline decoration-dashed underline-offset-4 hover:text-ink"
          onClick={() => setOpen(false)}
          type="button"
        >
          {c.close}
        </button>
      </StickyNote>
    </div>
  );
}
