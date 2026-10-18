import type { QueryClient } from "@tanstack/react-query";
import {
  createRootRouteWithContext,
  HeadContent,
  Outlet,
  Scripts,
  useRouterState,
} from "@tanstack/react-router";
import { PaperOverlay } from "@/components/doodle/paper";
import { ThemeProvider } from "@/components/shared/theme-provider";
import { Toaster } from "@/components/ui/sonner";
import {
  createJsonLdScript,
  createOrganizationSchema,
  createWebSiteSchema,
} from "@/lib/json-ld";
import type { orpc } from "@/lib/orpc";
import { createPageMeta } from "@/lib/seo";
import { cn } from "@/lib/utils";
import appCss from "../index.css?url";

export interface RouterAppContext {
  orpc: typeof orpc;
  queryClient: QueryClient;
}

const defaultMeta = createPageMeta();
const organizationSchema = createOrganizationSchema();
const websiteSchema = createWebSiteSchema();

export const Route = createRootRouteWithContext<RouterAppContext>()({
  head: () => ({
    meta: [
      {
        charSet: "utf-8",
      },
      {
        name: "viewport",
        content: "width=device-width, initial-scale=1",
      },
      ...defaultMeta.meta,
    ],
    links: [
      {
        rel: "icon",
        type: "image/svg+xml",
        href: "/favicon.svg",
      },
      {
        rel: "stylesheet",
        href: appCss,
      },
      ...defaultMeta.links,
    ],
    scripts: [
      createJsonLdScript(organizationSchema),
      createJsonLdScript(websiteSchema),
    ],
  }),

  component: RootDocument,
});

function RootDocument() {
  // Everything except the admin panel is drawn on notebook paper (always light).
  const paper = useRouterState({
    select: (s) => !s.location.pathname.startsWith("/panel"),
  });
  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body
        className={cn("min-h-screen", paper && "pg-paper-theme paper-grid")}
      >
        {/* User pages are always light paper; only the admin panel can switch themes. */}
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          forcedTheme={paper ? "light" : undefined}
        >
          <Outlet />
          <Toaster richColors {...(paper && { theme: "light" as const })} />
        </ThemeProvider>
        {paper && <PaperOverlay />}

        <Scripts />
      </body>
    </html>
  );
}
