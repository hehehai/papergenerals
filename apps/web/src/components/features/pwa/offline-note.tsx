import type { ReactNode } from "react";
import { useIntlayer } from "react-intlayer";
import { DoodleButton, DoodleCard } from "@/components/doodle";
import { LocalizedLink } from "@/components/i18n/localized-link";
import { cn } from "@/lib/utils";

/** A sleepy cloud over a cut line: 「没网」. */
export function OfflineMark({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      viewBox="0 0 48 40"
    >
      <path
        d="M13 27c-5 0-8-3-7.4-7 .5-3.4 3.7-5.2 6.8-4.9.9-4.6 5-7.7 9.9-7.4 4 .3 7 2.8 8.3 6.1 1.3-.6 2.8-.9 4.3-.6 4 .7 6.4 4 5.8 7.7-.4 3.4-3.1 6.1-6.8 6.1H13Z"
        fill="#e6eafb"
        stroke="#232b6e"
        strokeWidth="2.2"
      />
      <path
        d="M18 19q1-1 2 0M27 19q1-1 2 0M21.5 23q2-1.3 4 0"
        stroke="#232b6e"
        strokeWidth="1.8"
      />
      <path
        d="M4 35h17"
        stroke="#5a5560"
        strokeDasharray="3 3.5"
        strokeWidth="2"
      />
      <path d="M25 31.5l6 7M31 31.5l-6 7" stroke="#e0572e" strokeWidth="2.4" />
    </svg>
  );
}

/**
 * Hand-drawn 「这里要联网」 note for things that need the network (rooms,
 * signing in, AI polish, saving to the account) while offline.
 */
export type OfflineWhat = "create" | "signIn" | "polish";

export function OfflineNote({
  what,
  className,
  action,
}: {
  /** What needs the network (default: 「这里要联网才能用…」). */
  what?: OfflineWhat;
  className?: string;
  /** A button / link after the text. */
  action?: ReactNode;
}) {
  const { offline: c } = useIntlayer("pwa");
  const text =
    what === "create"
      ? c.create
      : what === "signIn"
        ? c.signIn
        : what === "polish"
          ? c.polish
          : c.needsNet;
  return (
    <div
      className={cn(
        "relative flex items-center gap-3 rounded-[var(--dd-wobble)] border-[1.5px] border-dashed border-crayon-blue-line/50 bg-crayon-blue-light/80 px-3 py-2.5",
        className
      )}
      data-testid="offline-note"
      role="note"
    >
      <OfflineMark className="size-10 shrink-0" />
      <div className="min-w-0 flex-1 font-cute text-[1rem] leading-snug text-ink">
        <span className="mr-1.5 font-brush text-[1.15rem] text-crayon-blue-line">
          {c.badge}
        </span>
        {text}
      </div>
      {action}
    </div>
  );
}

/**
 * A room while offline: what's wrong, and the two things that do work
 * offline.
 */
export function OfflinePanel({ className }: { className?: string }) {
  const { offline: c, offlinePage: p } = useIntlayer("pwa");
  const title = c.room.title;
  const text = c.room.text;
  return (
    <DoodleCard
      className={cn(
        "w-full max-w-[27rem] px-6 pt-7 pb-6 text-center",
        className
      )}
      data-testid="offline-panel"
      rotate={-0.8}
      tape
      tone="white"
    >
      <OfflineMark className="mx-auto w-28" />
      <h1 className="mt-2 font-brush text-[2.1rem] leading-tight text-crayon-blue-line">
        {title}
      </h1>
      <p className="mx-auto mt-1 max-w-[22rem] font-cute text-[1.05rem] leading-relaxed text-ink-soft">
        {text}
      </p>
      <div className="mt-5 flex flex-wrap justify-center gap-3">
        <DoodleButton render={<LocalizedLink to="/ai" />} tone="purple">
          {p.ai}
        </DoodleButton>
        <DoodleButton render={<LocalizedLink to="/learn" />} tone="green">
          {p.learn}
        </DoodleButton>
      </div>
      <button
        className="dd-focus mt-4 font-hand text-[1.25rem] text-pencil underline decoration-crayon-red decoration-dashed underline-offset-4 hover:text-ink"
        onClick={() => window.location.reload()}
        type="button"
      >
        {c.room.retry}
      </button>
    </DoodleCard>
  );
}
