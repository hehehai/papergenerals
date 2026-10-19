import { useEffect, useImperativeHandle, useRef, useState } from "react";
import { useIntlayer, useLocale } from "react-intlayer";
import { loadTurnstile, turnstileSiteKey } from "@/lib/turnstile";

export interface TurnstileHandle {
  /** Tokens are single-use: get a fresh one after every submit. */
  reset(): void;
}

interface TurnstileWidgetProps {
  /** Shown in Turnstile analytics (e.g. "signup"). */
  action: string;
  /** A fresh token, or null when it expired / failed / was reset. */
  onToken: (token: string | null) => void;
  ref?: React.Ref<TurnstileHandle>;
}

/**
 * Cloudflare Turnstile in managed mode, in the page's language. With
 * `interaction-only` it stays invisible unless Cloudflare needs the visitor
 * to click; the token arrives through `onToken`. Renders nothing when no
 * site key is configured.
 */
export function TurnstileWidget({
  action,
  onToken,
  ref,
}: TurnstileWidgetProps) {
  const { signUp } = useIntlayer("auth");
  const { locale } = useLocale();
  const box = useRef<HTMLDivElement>(null);
  const widget = useRef<string | null>(null);
  const onTokenRef = useRef(onToken);
  onTokenRef.current = onToken;
  const [failed, setFailed] = useState(false);

  useImperativeHandle(ref, () => ({
    reset() {
      onTokenRef.current(null);
      if (widget.current) window.turnstile?.reset(widget.current);
    },
  }));

  useEffect(() => {
    if (!turnstileSiteKey) return;
    let cancelled = false;
    loadTurnstile()
      .then((api) => {
        if (cancelled || !box.current) return;
        widget.current = api.render(box.current, {
          sitekey: turnstileSiteKey!,
          action,
          language: locale === "en" ? "en" : "zh-cn",
          theme: "light",
          size: "flexible",
          appearance: "interaction-only",
          "refresh-expired": "auto",
          callback: (token) => {
            setFailed(false);
            onTokenRef.current(token);
          },
          "expired-callback": () => onTokenRef.current(null),
          "error-callback": () => {
            setFailed(true);
            onTokenRef.current(null);
            // Let Turnstile retry on its own.
            return false;
          },
        });
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
      if (widget.current) window.turnstile?.remove(widget.current);
      widget.current = null;
    };
  }, [action, locale]);

  if (!turnstileSiteKey) return null;
  return (
    <div data-testid="turnstile">
      <div ref={box} />
      {failed && (
        <p className="text-destructive text-xs">{signUp.robotLoadFailed}</p>
      )}
    </div>
  );
}
