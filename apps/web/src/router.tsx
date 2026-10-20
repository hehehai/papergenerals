// Before anything that may load zod (see the file).
import "./lib/zod-jitless";
import { createRouter } from "@tanstack/react-router";
import { NotFoundPage } from "./components/features/app/layout/not-found";
import Loader from "./components/shared/loader";
import "./index.css";
import { QueryClientProvider } from "@tanstack/react-query";
import { cspNonce } from "./lib/csp-nonce";
import { createQueryClient, orpc } from "./lib/orpc";
import { routeTree } from "./routeTree.gen";

export const getRouter = () => {
  const queryClient = createQueryClient();
  const router = createRouter({
    routeTree,
    scrollRestoration: true,
    // Hovering / touching a link loads the next page's code (and runs its
    // loaders) before the click: navigation is near-instant.
    defaultPreload: "intent",
    defaultPreloadStaleTime: 0,
    context: { orpc, queryClient },
    defaultPendingMs: 5000,
    // Also what the server sends for `ssr: false` pages (工坊, 新手课, 人机,
    // 房间): it holds a screen's height, so the footer doesn't sit under the
    // header and jump away when the page renders (layout shift).
    defaultPendingComponent: () => (
      <div className="flex min-h-[calc(100svh-4rem)] w-full items-center justify-center">
        <Loader />
      </div>
    ),
    defaultNotFoundComponent: NotFoundPage,
    // Inline scripts (hydration data, streaming) carry the page's CSP nonce
    // (src/server/security-headers.ts).
    ssr: { nonce: cspNonce() },
    Wrap: ({ children }) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    ),
  });
  return router;
};

declare module "@tanstack/react-router" {
  interface Register {
    router: ReturnType<typeof getRouter>;
  }
}
