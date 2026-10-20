import { useCallback, useEffect, useRef, useState } from "react";
import { useIntlayer, useLocale } from "react-intlayer";
import { toast } from "sonner";
import { loadTurnstile, turnstileSiteKey } from "@/lib/turnstile";
import { cn } from "@/lib/utils";

/**
 * Must match TURNSTILE_ACTION in packages/auth (the server refuses tokens
 * solved for another action).
 */
const TURNSTILE_ACTION = "login";

// Long enough for a visitor to finish an interactive challenge.
const TOKEN_WAIT_MS = 60_000;

interface TurnstileWidgetProps {
  onFailure: () => void;
  onTokenChange: (token: string | null) => void;
  /** A submit is waiting for this challenge, so a failure concerns the reader. */
  revealFailure: boolean;
}

/** Renders one challenge; remount it (new `key`) for a fresh one. */
function TurnstileWidget({
  onFailure,
  onTokenChange,
  revealFailure,
}: TurnstileWidgetProps) {
  const c = useIntlayer("turnstile");
  const { locale } = useLocale();
  const box = useRef<HTMLDivElement>(null);
  // Hidden until Cloudflare asks for interaction; takes no space until then.
  const [shown, setShown] = useState(false);
  // The challenge prepared for the next submit failed. Its "failed" box would
  // read as the verdict on the request just sent, so it waits for a submit.
  const [failed, setFailed] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);

  useEffect(() => {
    const container = box.current;
    if (!turnstileSiteKey || !container) return;
    let disposed = false;
    let widgetId: string | undefined;
    const observer = new ResizeObserver(() =>
      setShown(container.scrollHeight > 0)
    );
    observer.observe(container);

    loadTurnstile()
      .then((api) => {
        if (disposed) return;
        widgetId = api.render(container, {
          sitekey: turnstileSiteKey!,
          action: TURNSTILE_ACTION,
          language: locale === "zh" ? "zh-cn" : "en",
          theme: "light",
          size: "flexible",
          // Shown only when Cloudflare asks the visitor to interact, as
          // Cloudflare recommends for login forms.
          appearance: "interaction-only",
          "refresh-expired": "auto",
          callback: (token) => {
            setFailed(false);
            onTokenChange(token);
          },
          // `refresh-expired: "auto"` solves a new challenge.
          "expired-callback": () => onTokenChange(null),
          "error-callback": () => {
            setFailed(true);
            onTokenChange(null);
            onFailure();
            // Let Turnstile retry on its own.
            return false;
          },
        });
      })
      .catch(() => {
        if (disposed) return;
        setLoadFailed(true);
        onFailure();
      });

    return () => {
      disposed = true;
      observer.disconnect();
      if (widgetId) window.turnstile?.remove(widgetId);
    };
  }, [locale, onFailure, onTokenChange]);

  if (!turnstileSiteKey) return null;
  return (
    <div data-testid="turnstile">
      <div
        aria-label={c.label.value}
        className={cn(
          "w-full [&>div>div]:w-full [&>div]:w-full",
          shown && "my-2",
          failed && !revealFailure && "hidden"
        )}
        ref={box}
      />
      {loadFailed && revealFailure && (
        <p className="text-destructive text-xs">{c.loadFailed}</p>
      )}
    </div>
  );
}

/**
 * Cloudflare Turnstile for one auth form. Better Auth's captcha plugin
 * refuses sign-up, sign-in and the email-sending endpoints without a token
 * (packages/auth/src/plugins/captcha.ts), so every form that calls them
 * renders `widget` and sends `captchaHeaders(await getToken())`.
 *
 * The widget solves its challenge as soon as it renders and stays invisible
 * unless Cloudflare asks for a click. Tokens are single-use, so call
 * `consumeToken` after every attempt: the next challenge starts in the
 * background, and a submit made before it is solved waits for it instead of
 * failing. `getToken` resolves undefined when Turnstile is off and null,
 * after telling the reader, when no token arrives in time.
 */
export function useTurnstile() {
  const c = useIntlayer("turnstile");
  const timeoutMessage = c.timeout.value;
  const tokenRef = useRef<string | null>(null);
  const waitersRef = useRef<Array<(token: string) => void>>([]);
  // A new widget per attempt: `interaction-only` widgets have been reported
  // to stay hidden after `turnstile.reset()` when the next challenge needs a
  // click.
  const [challenge, setChallenge] = useState(0);
  const failedRef = useRef(false);
  const [waiting, setWaiting] = useState(false);

  // Stable: the widget re-renders its challenge when this changes.
  const onTokenChange = useCallback((token: string | null) => {
    tokenRef.current = token;
    if (!token) return;
    failedRef.current = false;
    const waiters = waitersRef.current;
    waitersRef.current = [];
    for (const resolve of waiters) resolve(token);
  }, []);

  const onFailure = useCallback(() => {
    failedRef.current = true;
  }, []);

  const getToken = useCallback(async (): Promise<string | null | undefined> => {
    if (!turnstileSiteKey) return undefined;
    if (tokenRef.current) return tokenRef.current;
    if (failedRef.current) {
      // A failed background challenge: start a fresh one now that someone
      // is waiting, rather than wait for the widget's own retry.
      failedRef.current = false;
      setChallenge((value) => value + 1);
    }
    setWaiting(true);
    const token = await new Promise<string | null>((resolve) => {
      const waiter = (value: string) => {
        clearTimeout(timer);
        resolve(value);
      };
      const timer = setTimeout(() => {
        waitersRef.current = waitersRef.current.filter(
          (item) => item !== waiter
        );
        resolve(null);
      }, TOKEN_WAIT_MS);
      waitersRef.current.push(waiter);
    });
    setWaiting(waitersRef.current.length > 0);
    if (!token) toast.error(timeoutMessage);
    return token;
  }, [timeoutMessage]);

  const consumeToken = useCallback(() => {
    tokenRef.current = null;
    setChallenge((value) => value + 1);
  }, []);

  const widget = (
    <TurnstileWidget
      key={challenge}
      onFailure={onFailure}
      onTokenChange={onTokenChange}
      revealFailure={waiting}
    />
  );
  return { consumeToken, getToken, widget };
}

export type TurnstileControls = ReturnType<typeof useTurnstile>;

/** Request headers that carry a Turnstile token (none when it is off). */
export function captchaHeaders(
  token: string | undefined
): Record<string, string> | undefined {
  return token ? { "x-captcha-response": token } : undefined;
}

/** Better Auth client `fetchOptions` that carry a Turnstile token. */
export function captchaFetchOptions(token: string | undefined) {
  const headers = captchaHeaders(token);
  return headers ? { headers } : undefined;
}
