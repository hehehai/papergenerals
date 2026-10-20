/**
 * Cloudflare Turnstile (bot check on sign-up, sign-in and every auth
 * endpoint that sends an email; see packages/auth/src/plugins/captcha.ts).
 *
 * Site key: `VITE_TURNSTILE_SITE_KEY` (build time, public). In development
 * without one, Cloudflare's documented always-pass test key is used so local
 * dev and automated tests work. No key in a production build → no widget
 * (then also leave TURNSTILE_SECRET_KEY unset, or sign-up will be rejected).
 * https://developers.cloudflare.com/turnstile/troubleshooting/testing/
 */
const TURNSTILE_TEST_SITE_KEY = "1x00000000000000000000AA";

/**
 * The papergenerals.com widget's site key (public by design; its secret is
 * the Worker secret TURNSTILE_SECRET_KEY). Used by production builds that
 * don't set VITE_TURNSTILE_SITE_KEY, e.g. Cloudflare Workers Builds.
 */
export const TURNSTILE_PRODUCTION_SITE_KEY = "0x4AAAAAAFcchk6Jlu_FLUcM";

export const turnstileSiteKey: string | null =
  (import.meta.env.VITE_TURNSTILE_SITE_KEY as string | undefined) ||
  (import.meta.env.DEV
    ? TURNSTILE_TEST_SITE_KEY
    : TURNSTILE_PRODUCTION_SITE_KEY);

interface TurnstileRenderOptions {
  sitekey: string;
  action?: string;
  language?: string;
  theme?: "auto" | "light" | "dark";
  size?: "normal" | "flexible" | "compact";
  appearance?: "always" | "execute" | "interaction-only";
  "refresh-expired"?: "auto" | "manual" | "never";
  callback?: (token: string) => void;
  "expired-callback"?: () => void;
  "error-callback"?: (code: string) => boolean | void;
}

export interface TurnstileApi {
  render(el: HTMLElement, options: TurnstileRenderOptions): string;
  reset(widgetId: string): void;
  remove(widgetId: string): void;
}

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

const SCRIPT_URL =
  "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
let loading: Promise<TurnstileApi> | null = null;

/** Loads Cloudflare's api.js once (must come from this exact URL). */
export function loadTurnstile(): Promise<TurnstileApi> {
  if (window.turnstile) return Promise.resolve(window.turnstile);
  loading ??= new Promise<TurnstileApi>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = SCRIPT_URL;
    script.async = true;
    script.onload = () =>
      window.turnstile
        ? resolve(window.turnstile)
        : reject(new Error("turnstile missing"));
    script.onerror = () => {
      loading = null;
      script.remove();
      reject(new Error("turnstile failed to load"));
    };
    document.head.appendChild(script);
  });
  return loading;
}
