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
import { toast } from "sonner";

const ERROR_CODE_MESSAGES: Record<string, string> = {
  BAD_REQUEST: "请求有误，请检查后重试",
  UNAUTHORIZED: "请先登录",
  FORBIDDEN: "没有权限执行此操作",
  NOT_FOUND: "内容不存在或已被删除",
  CONFLICT: "数据有冲突，请刷新后重试",
  TOO_MANY_REQUESTS: "操作太频繁了，请稍后再试",
  INTERNAL_SERVER_ERROR: "服务器开小差了，请稍后再试",
};

/**
 * Turn an oRPC / fetch error into a Chinese message. Messages that are
 * already Chinese (thrown by our routers) are shown as-is.
 */
export function getErrorMessage(
  error: unknown,
  fallback = "操作失败，请稍后再试"
) {
  const { code, message, data } = (error ?? {}) as {
    code?: string;
    message?: string;
    data?: { issues?: Array<{ message?: string }> };
  };
  if (message && /[㐀-鿿]/.test(message)) return message;
  // oRPC input validation errors carry the zod issues (Chinese messages)
  const issueMessage = data?.issues?.[0]?.message;
  if (issueMessage && /[㐀-鿿]/.test(issueMessage)) return issueMessage;
  if (code && ERROR_CODE_MESSAGES[code]) return ERROR_CODE_MESSAGES[code];
  if (message === "Failed to fetch") return "网络连接失败，请检查网络后重试";
  return fallback;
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
        toast.error(getErrorMessage(error, "加载失败，请稍后再试"), {
          action: {
            label: "重试",
            onClick: () => {
              queryClient.invalidateQueries();
            },
          },
        });
      },
    }),
    mutationCache: new MutationCache({
      onError: (error) => {
        toast.error(getErrorMessage(error));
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
