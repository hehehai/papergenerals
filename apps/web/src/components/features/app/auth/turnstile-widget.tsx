import { useCallback, useEffect, useRef, useState } from "react";
import { useIntlayer, useLocale } from "react-intlayer";
import { toast } from "sonner";
import {
  loadTurnstile,
  turnstileLastFailed,
  turnstileSiteKey,
} from "@/lib/turnstile";
import { cn } from "@/lib/utils";

/**
 * Must match TURNSTILE_ACTION in packages/auth (the server refuses tokens
 * solved for another action).
 */
const TURNSTILE_ACTION = "login";

// Long enough for a visitor to finish an interactive challenge.
const TOKEN_WAIT_MS = 60_000;
/** A submit waited this long without a token: say so, offer a retry. */
const SLOW_AFTER_MS = 8_000;
/** Challenge errors while someone waits before giving up (Turnstile retries itself). */
const MAX_WAITING_ERRORS = 2;

type Failure = "load" | "challenge";

interface TurnstileWidgetProps {
  onFailure: (kind: Failure) => void;
  onTokenChange: (token: string | null) => void;
  /** A submit is waiting for this challenge, so a failure concerns the reader. */
  revealFailure: boolean;
  /** The submit has waited long (SLOW_AFTER_MS): show that it is still checking. */
  slow: boolean;
  /** Start a fresh challenge (the 「重试」 link). */
  onRetry: () => void;
}

/** Renders one challenge; remount it (new `key`) for a fresh one. */
function TurnstileWidget({
  onFailure,
  onTokenChange,
  revealFailure,
  slow,
  onRetry,
}: TurnstileWidgetProps) {
  const c = useIntlayer("turnstile");
  const { locale } = useLocale();
  const box = useRef<HTMLDivElement>(null);
  // Hidden until Cloudflare asks for interaction; takes no space until then.
  const [shown, setShown] = useState(false);
  // The challenge prepared for the next submit failed. Its "failed" box would
  // read as the verdict on the request just sent, so it waits for a submit.
  const [failed, setFailed] = useState(false);
  // (Still failing from the last try: keep saying so while this one loads.)
  const [loadFailed, setLoadFailed] = useState(turnstileLastFailed);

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
        setLoadFailed(false);
        widgetId = api.render(container, {
          sitekey: turnstileSiteKey!,
          action: TURNSTILE_ACTION,
          language: locale === "zh" ? "zh-cn" : locale === "ja" ? "ja" : "en",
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
            onFailure("challenge");
            // Let Turnstile retry on its own.
            return false;
          },
        });
      })
      .catch(() => {
        // api.js did not load (blocked or far too slow, see loadTurnstile).
        if (disposed) return;
        setLoadFailed(true);
        onFailure("load");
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
      {/* Shown as soon as it fails (not only on submit): a network that
          blocks the check should be clear before anyone fills the form. */}
      {loadFailed ? (
        <p className="text-destructive text-xs" data-testid="turnstile-failed">
          {c.loadFailed}{" "}
          <button
            className="underline underline-offset-2"
            data-testid="turnstile-retry"
            onClick={onRetry}
            type="button"
          >
            {c.retry}
          </button>
        </p>
      ) : (
        revealFailure &&
        slow &&
        !shown && (
          <p
            className="text-muted-foreground text-xs"
            data-testid="turnstile-slow"
          >
            {c.slow}{" "}
            <button
              className="underline underline-offset-2"
              onClick={onRetry}
              type="button"
            >
              {c.retry}
            </button>
          </p>
        )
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
  const loadFailedMessage = c.loadFailed.value;
  const tokenRef = useRef<string | null>(null);
  const waitersRef = useRef<Array<(token: string | null) => void>>([]);
  // A new widget per attempt: `interaction-only` widgets have been reported
  // to stay hidden after `turnstile.reset()` when the next challenge needs a
  // click.
  const [challenge, setChallenge] = useState(0);
  const failedRef = useRef(false);
  /** api.js did not load: a submit fails at once instead of waiting. */
  const loadFailedRef = useRef(false);
  const errorsWhileWaiting = useRef(0);
  const [waiting, setWaiting] = useState(false);
  const [slow, setSlow] = useState(false);

  // Stable: the widget re-renders its challenge when this changes.
  const onTokenChange = useCallback((token: string | null) => {
    tokenRef.current = token;
    if (!token) return;
    failedRef.current = false;
    const waiters = waitersRef.current;
    waitersRef.current = [];
    for (const resolve of waiters) resolve(token);
  }, []);

  /** Answer everyone waiting with "no token" (they show why). */
  const giveUp = useCallback(() => {
    const waiters = waitersRef.current;
    waitersRef.current = [];
    for (const resolve of waiters) resolve(null);
  }, []);

  const onFailure = useCallback(
    (kind: Failure) => {
      failedRef.current = true;
      if (kind === "load") {
        loadFailedRef.current = true;
        giveUp();
      } else if (
        waitersRef.current.length &&
        ++errorsWhileWaiting.current >= MAX_WAITING_ERRORS
      )
        giveUp();
    },
    [giveUp]
  );

  const retry = useCallback(() => {
    failedRef.current = false;
    loadFailedRef.current = false;
    errorsWhileWaiting.current = 0;
    setSlow(false);
    setChallenge((value) => value + 1);
  }, []);

  const getToken = useCallback(async (): Promise<string | null | undefined> => {
    if (!turnstileSiteKey) return undefined;
    if (tokenRef.current) return tokenRef.current;
    if (loadFailedRef.current) {
      // api.js is known not to load here: say so now (not after another
      // wait) and try loading it again in the background for the next go.
      failedRef.current = false;
      loadFailedRef.current = false;
      setChallenge((value) => value + 1);
      toast.error(loadFailedMessage);
      return null;
    }
    if (failedRef.current) {
      // A failed background challenge: start a fresh one now that someone
      // is waiting, rather than wait for the widget's own retry.
      failedRef.current = false;
      setChallenge((value) => value + 1);
    }
    errorsWhileWaiting.current = 0;
    setWaiting(true);
    setSlow(false);
    let gaveUp = false;
    const token = await new Promise<string | null>((resolve) => {
      const waiter = (value: string | null) => {
        clearTimeout(timer);
        clearTimeout(slowTimer);
        gaveUp = value === null;
        resolve(value);
      };
      const slowTimer = setTimeout(() => setSlow(true), SLOW_AFTER_MS);
      const timer = setTimeout(() => {
        clearTimeout(slowTimer);
        waitersRef.current = waitersRef.current.filter(
          (item) => item !== waiter
        );
        resolve(null);
      }, TOKEN_WAIT_MS);
      waitersRef.current.push(waiter);
    });
    setWaiting(waitersRef.current.length > 0);
    setSlow(false);
    if (!token)
      // It failed to load (again): say that, not 「还没完成」.
      toast.error(
        gaveUp && loadFailedRef.current ? loadFailedMessage : timeoutMessage
      );
    return token;
  }, [loadFailedMessage, timeoutMessage]);

  const consumeToken = useCallback(() => {
    tokenRef.current = null;
    setChallenge((value) => value + 1);
  }, []);

  const widget = (
    <TurnstileWidget
      key={challenge}
      onFailure={onFailure}
      onRetry={retry}
      onTokenChange={onTokenChange}
      revealFailure={waiting}
      slow={slow}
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
