import type { QueryClient } from "@tanstack/react-query";
import {
  createRootRouteWithContext,
  HeadContent,
  Outlet,
  Scripts,
  useRouterState,
} from "@tanstack/react-router";
import { useEffect } from "react";
import { IntlayerProvider } from "react-intlayer";
import { PaperOverlay } from "@/components/doodle/paper";
import { ThemeProvider } from "@/components/shared/theme-provider";
import { Toaster } from "@/components/ui/sonner";
import {
  createJsonLdScript,
  createOrganizationSchema,
  createWebSiteSchema,
} from "@/lib/json-ld";
import { loadAnalyticsWhenIdle } from "@/lib/analytics";
import { loadExtFontsWhenIdle } from "@/lib/ext-fonts";
import { HTML_LANG, toLocale, useUrlLocale } from "@/lib/i18n";
import type { orpc } from "@/lib/orpc";
import { createPageMeta } from "@/lib/seo";
import { cn } from "@/lib/utils";
import appCss from "../index.css?url";

export interface RouterAppContext {
  orpc: typeof orpc;
  queryClient: QueryClient;
}

const organizationSchema = createOrganizationSchema();

export const Route = createRootRouteWithContext<RouterAppContext>()({
  head: ({ matches }) => {
    // Root head has no params of its own: read the locale of the page.
    const locale = toLocale(
      (matches.at(-1)?.params as { locale?: string } | undefined)?.locale
    );
    const defaultMeta = createPageMeta({ locale });
    return {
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
        createJsonLdScript(createWebSiteSchema(locale)),
      ],
    };
  },

  component: RootDocument,
});

function RootDocument() {
  useEffect(loadExtFontsWhenIdle, []);
  // Google Analytics: production hosts only, after load + idle.
  useEffect(loadAnalyticsWhenIdle, []);
  // Everything except the admin panel is drawn on notebook paper (always light).
  const paper = useRouterState({
    select: (s) => !s.location.pathname.startsWith("/panel"),
  });
  // zh pages have no prefix, en pages live under /en (see intlayer.config.ts);
  // /panel and /api are outside {-$locale} and always zh.
  const locale = useUrlLocale();
  return (
    <html dir="ltr" lang={HTML_LANG[locale]} suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body
        className={cn("min-h-screen", paper && "pg-paper-theme paper-grid")}
      >
        {/* User pages are always light paper; only the admin panel can switch themes. */}
        <IntlayerProvider locale={locale}>
          <ThemeProvider
            attribute="class"
            defaultTheme="system"
            enableSystem
            forcedTheme={paper ? "light" : undefined}
          >
            <Outlet />
            <Toaster richColors {...(paper && { theme: "light" as const })} />
          </ThemeProvider>
        </IntlayerProvider>
        {paper && <PaperOverlay />}

        <Scripts />
      </body>
    </html>
  );
}
