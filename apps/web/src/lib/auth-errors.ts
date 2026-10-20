/**
 * User-facing messages for Better Auth errors, in the page's language
 * (dictionary: auth-errors.content.ts).
 *
 * Priority: known error code → rate limit (429) → (Chinese pages only) a
 * message that is already Chinese → the given fallback.
 */
import { useMemo } from "react";
import { useIntlayer, useLocale } from "react-intlayer";

interface AuthErrorLike {
  code?: string | null;
  message?: string | null;
  status?: number | null;
  /** Our rate limits (send-limits.ts): seconds to wait. */
  retryAfter?: number | null;
}

/** Limits that pass soon: the message says how long, send buttons count down. */
const WAIT_CODES = new Set([
  "EMAIL_COOLDOWN",
  "EMAIL_IP_LIMIT",
  "AUTH_RATE_LIMITED",
]);

/**
 * Seconds to wait before sending again, for a send that was refused by a
 * short limit (60 s per address, the hourly per-IP cap); null otherwise.
 */
export function retryAfterOf(error?: AuthErrorLike | null) {
  const wait = error?.retryAfter;
  return error?.code &&
    WAIT_CODES.has(error.code) &&
    typeof wait === "number" &&
    wait > 0
    ? Math.min(Math.ceil(wait), 3600)
    : null;
}

function hasCjk(text: string) {
  return /[\u3400-\u9fff]/.test(text);
}

export function isBannedAuthError(error?: AuthErrorLike | null) {
  return error?.code === "BANNED_USER" || error?.code === "USER_BANNED";
}

export interface AuthErrorMessages {
  /** Message for a Better Auth `{ error }` result. */
  authError: (
    error: AuthErrorLike | null | undefined,
    fallback: string
  ) => string;
  /** Same, for values caught from `try/catch`. */
  thrownError: (error: unknown, fallback: string) => string;
  /** Label of a send button that is cooling down. */
  resendIn: (seconds: number) => string;
}

export function useAuthErrors(): AuthErrorMessages {
  const { codes, waitSeconds, waitMinutes, resendIn } =
    useIntlayer("auth-errors");
  const { locale } = useLocale();
  return useMemo(() => {
    // Error codes are runtime values, so this is the one dynamic lookup.
    const byCode = codes as unknown as Record<
      string,
      { value: string } | undefined
    >;
    const authError: AuthErrorMessages["authError"] = (error, fallback) => {
      if (!error) return fallback;
      const known = error.code ? byCode[error.code]?.value : undefined;
      const wait = retryAfterOf(error);
      if (known && wait)
        return `${known}${
          wait < 120
            ? waitSeconds({ n: wait }).value
            : waitMinutes({ n: Math.ceil(wait / 60) }).value
        }`;
      if (known) return known;
      if (error.status === 429) return codes.TOO_MANY_REQUESTS.value;
      if (locale !== "en" && error.message && hasCjk(error.message))
        return error.message;
      return fallback;
    };
    const thrownError: AuthErrorMessages["thrownError"] = (error, fallback) =>
      error instanceof Error
        ? authError(
            { message: error.message, code: (error as AuthErrorLike).code },
            fallback
          )
        : fallback;
    return {
      authError,
      thrownError,
      resendIn: (n: number) => resendIn({ n }).value,
    };
  }, [codes, locale, waitSeconds, waitMinutes, resendIn]);
}
