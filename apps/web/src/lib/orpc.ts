import { createContext } from "@papergenerals/api/context";
import { appRouter } from "@papergenerals/api/routers/index";
import { createORPCClient } from "@orpc/client";
import { RPCLink } from "@orpc/client/fetch";
import type { RouterClient } from "@orpc/server";
import { createRouterClient } from "@orpc/server";
import { createTanstackQueryUtils } from "@orpc/tanstack-query";
import { MutationCache, QueryCache, QueryClient } from "@tanstack/react-query";
import { createIsomorphicFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import type { AppErrorCode, AppErrorData } from "@papergenerals/common";
import { getIntlayer } from "intlayer";
import type { AppLocale } from "@/lib/i18n";
import type appErrorsContent from "./errors.content";

// Every APP_ERROR_CODES entry needs a message in errors.content.ts: a missing
// one is a type error here (naming the code).
type UntranslatedCode = Exclude<
  AppErrorCode,
  keyof (typeof appErrorsContent)["content"]["codes"]
>;
const allCodesTranslated: [UntranslatedCode] extends [never]
  ? true
  : UntranslatedCode = true;
void allCodesTranslated;

/** Language of the page being shown (outside React: from `<html lang>`). */
function pageLocale(): AppLocale {
  if (typeof document === "undefined") return "en";
  const lang = document.documentElement.lang;
  if (lang.startsWith("zh")) return "zh";
  if (lang.startsWith("ja")) return "ja";
  return "en";
}

const hasCjk = (text: string) => /[\u3400-\u9fff]/.test(text);

/**
 * Turn an oRPC / fetch error into a message in the page's language
 * (dictionary: lib/errors.content.ts).
 *
 * Priority: our error code (`data.code`, see APP_ERROR_CODES) → (Chinese
 * pages only) a Chinese message / zod issue from the server → the oRPC
 * status code → network failure → `fallback` → a generic message.
 */
export function getErrorMessage(
  error: unknown,
  fallback?: string,
  locale: AppLocale = pageLocale()
) {
  const c = getIntlayer("app-errors", locale);
  const { code, message, data } = (error ?? {}) as {
    code?: string;
    message?: string;
    data?: Partial<AppErrorData> & { issues?: Array<{ message?: string }> };
  };
  const appCode = data?.code;
  if (appCode === "ai_quota")
    return String(c.codes.ai_quota({ limit: data?.limit ?? 7 }));
  if (appCode === "too_many_waiting_rooms")
    return String(c.codes.too_many_waiting_rooms({ limit: data?.limit ?? 3 }));
  if (appCode && appCode in c.codes) {
    // Runtime error codes: the one dynamic lookup (like lib/auth-errors.ts).
    const text = (c.codes as Record<string, unknown>)[appCode];
    if (typeof text === "string") return text;
  }
  if (locale === "zh") {
    if (message && hasCjk(message)) return message;
    // oRPC input validation errors carry the zod issues (Chinese messages)
    const issueMessage = data?.issues?.[0]?.message;
    if (issueMessage && hasCjk(issueMessage)) return issueMessage;
  }
  if (code && code in c.http)
    return String((c.http as Record<string, unknown>)[code]);
  if (message === "Failed to fetch") return c.network;
  return fallback ?? c.fallback;
}

/** An error toast; sonner (and its Toaster) are not part of the first screen. */
function errorToast(...args: Parameters<typeof import("sonner").toast.error>) {
  void import("sonner").then(({ toast }) => toast.error(...args));
}

/**
 * Create a QueryClient. Call once per router (getRouter runs per SSR request
 * and once in the browser) — a module-level singleton would share cached
 * data, including the signed-in user, across requests on the server.
 */
export function createQueryClient() {
  const queryClient: QueryClient = new QueryClient({
    defaultOptions: {
      queries: {
        refetchOnWindowFocus: false,
        staleTime: 1000 * 60 * 2, // 2 minutes
      },
    },
    queryCache: new QueryCache({
      onError: (error) => {
        const c = getIntlayer("app-errors", pageLocale());
        errorToast(getErrorMessage(error, c.loadFailed), {
          action: {
            label: c.retry,
            onClick: () => {
              queryClient.invalidateQueries();
            },
          },
        });
      },
    }),
    mutationCache: new MutationCache({
      onError: (error) => {
        errorToast(getErrorMessage(error));
      },
    }),
  });
  return queryClient;
}

const getORPCClient = createIsomorphicFn()
  .server(() =>
    createRouterClient(appRouter, {
      context: async () => {
        const req = getRequest();
        return createContext({ req });
      },
    })
  )
  .client((): RouterClient<typeof appRouter> => {
    const link = new RPCLink({
      url: `${window.location.origin}/api/rpc`,
      fetch(url, options) {
        return fetch(url, {
          ...options,
          credentials: "include",
        });
      },
    });

    return createORPCClient(link);
  });

export const client: RouterClient<typeof appRouter> = getORPCClient();

export const orpc = createTanstackQueryUtils(client);
