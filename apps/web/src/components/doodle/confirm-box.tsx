import { useEffect, useId, useRef } from "react";
import { useIntlayer } from "react-intlayer";
import { cn } from "@/lib/utils";
import { DoodleButton } from "./button";
import { DoodleCard } from "./card";
import {
  answerChoice,
  answerConfirm,
  type ConfirmRequest,
} from "./confirm-store";

/**
 * The confirm box itself (lazy: its chunk loads after the page, see
 * confirm-dialog.tsx): taped paper card, pencil title, two pencil buttons.
 */
const FOCUSABLE =
  'button:not([disabled]), [href], input:not([disabled]), [tabindex]:not([tabindex="-1"])';

export default function ConfirmBox({
  request,
  busy,
}: {
  request: ConfirmRequest;
  busy: boolean;
}) {
  const { confirm: text } = useIntlayer("ui-common");
  const id = useId();
  const cardRef = useRef<HTMLDivElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const okRef = useRef<HTMLButtonElement>(null);
  const danger = request.tone === "danger";
  const choices = request.choices;

  // Focus: the safe choice first (cancel for danger; the first of several
  // choices), back where it was after.
  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    ((danger && cancelRef.current) || okRef.current)?.focus({
      preventScroll: true,
    });
    const root = document.documentElement;
    const overflow = root.style.overflow;
    root.style.overflow = "hidden";
    return () => {
      root.style.overflow = overflow;
      if (before?.isConnected) before.focus({ preventScroll: true });
    };
  }, [danger]);

  // Esc cancels (before any other Esc handler on the page); Tab stays inside.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopImmediatePropagation();
        void answerConfirm(false);
        return;
      }
      if (e.key !== "Tab") return;
      const items = [
        ...(cardRef.current?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? []),
      ];
      if (!items.length) return;
      const first = items[0];
      const last = items.at(-1)!;
      const inside = cardRef.current?.contains(document.activeElement);
      if (e.shiftKey && (document.activeElement === first || !inside)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (document.activeElement === last || !inside)) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, []);

  return (
    <div
      className="dd-confirm"
      data-testid="confirm-dialog"
      data-tone={danger ? "danger" : "default"}
      onPointerDown={(e) => {
        // Tapping the paper around the card = cancel.
        if (e.target === e.currentTarget) void answerConfirm(false);
      }}
    >
      <DoodleCard
        aria-busy={busy || undefined}
        aria-describedby={request.description ? `${id}-d` : undefined}
        aria-labelledby={`${id}-t`}
        aria-modal="true"
        className="dd-confirm-card"
        ref={cardRef}
        role="alertdialog"
        rotate={-0.8}
        seed={`confirm-${request.id}`}
        tape
        tone="white"
      >
        <div className="flex items-start gap-3">
          {request.icon ?? <ConfirmMark danger={danger} />}
          <div className="min-w-0 flex-1 pt-0.5">
            <h2 className="dd-confirm-title" id={`${id}-t`}>
              {request.title}
            </h2>
            {request.description && (
              <div className="dd-confirm-text" id={`${id}-d`}>
                {request.description}
              </div>
            )}
          </div>
        </div>
        {choices ? (
          <div className="dd-confirm-choices">
            {choices.map((choice, i) => (
              <DoodleButton
                block
                data-testid={`confirm-choice-${choice.value}`}
                key={choice.value}
                onClick={() => answerChoice(choice.value)}
                ref={i === 0 ? okRef : undefined}
                seed={`confirm-${choice.value}-${request.id}`}
                shadow={i === 0}
                tone={choice.tone ?? "plain"}
              >
                {choice.label}
              </DoodleButton>
            ))}
          </div>
        ) : (
          <div className="dd-confirm-actions">
            {!request.onlyConfirm && (
              <DoodleButton
                data-testid="confirm-cancel"
                disabled={busy}
                onClick={() => void answerConfirm(false)}
                ref={cancelRef}
                seed={`confirm-no-${request.id}`}
                shadow={false}
              >
                {request.cancelText ?? text.cancel}
              </DoodleButton>
            )}
            <DoodleButton
              data-testid="confirm-ok"
              loading={busy}
              onClick={() => void answerConfirm(true)}
              ref={okRef}
              seed={`confirm-yes-${request.id}`}
              tone={danger ? "red" : "blue"}
            >
              {busy
                ? (request.busyText ?? text.working)
                : (request.confirmText ?? text.ok)}
            </DoodleButton>
          </div>
        )}
      </DoodleCard>
    </div>
  );
}

/** A pencil circle with 「!」 (danger) or 「?」 in it. */
function ConfirmMark({ danger }: { danger: boolean }) {
  return (
    <svg
      aria-hidden="true"
      className={cn(
        "mt-1 size-11 shrink-0",
        danger ? "text-crayon-red" : "text-crayon-blue"
      )}
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      viewBox="0 0 48 48"
    >
      <path
        d="M24 4.5c10.6-.4 19.6 8.4 19.3 19.4-.3 10.6-8.9 19.4-19.6 19.3C13 43.1 4.6 34.6 4.8 23.7 5 13.6 13.4 4.9 23.8 4.6c4-.1 8.6 1.3 11.3 3.4"
        strokeWidth="2.6"
      />
      <path
        d="M9.5 30.5 13 34M35 12.5l3.2 3.6M36 33l3-3.2"
        opacity=".45"
        strokeWidth="1.8"
      />
      {danger ? (
        <>
          <path d="M24.4 13.2c-.6 4.4-.4 8.6.2 13.4" strokeWidth="4" />
          <circle cx="24.6" cy="33.6" fill="currentColor" r="2.4" />
        </>
      ) : (
        <>
          <path
            d="M18 17.6c.8-3.6 4-5.4 7.2-4.8 3.6.7 5.2 4.4 3.4 7.2-1.5 2.3-4.6 3-4.6 6.6"
            strokeWidth="3.6"
          />
          <circle cx="24" cy="33.6" fill="currentColor" r="2.3" />
        </>
      )}
    </svg>
  );
}
