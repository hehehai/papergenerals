import type { QueryClient } from "@tanstack/react-query";
import {
  createRootRouteWithContext,
  HeadContent,
  Outlet,
  Scripts,
  useRouter,
  useRouterState,
} from "@tanstack/react-router";
import { lazy, Suspense, useEffect } from "react";
import { IntlayerProvider } from "react-intlayer";
import { ConfirmHost } from "@/components/doodle/confirm-dialog";
import { PwaLayer } from "@/components/features/pwa/pwa-layer";
import { PrefsSync } from "@/components/features/common/prefs-sync";
import { PaperOverlay } from "@/components/doodle/paper";
import { ThemeProvider } from "@/components/shared/theme-provider";
import { jsonLdScript, organizationSchema, websiteSchema } from "@/lib/json-ld";
import { loadAnalyticsWhenIdle } from "@/lib/analytics";
import { loadExtFontsWhenIdle } from "@/lib/ext-fonts";
import { HTML_LANG, toLocale, useUrlLocale } from "@/lib/i18n";
import type { orpc } from "@/lib/orpc";
import { createPageMeta } from "@/lib/seo";
import { INSTALL_CAPTURE } from "@/pwa/install";
import { isEmbedPath } from "@/lib/embed";
import { cn } from "@/lib/utils";
import { useAfterLoad } from "@/hooks/use-after-load";
import appCss from "../index.css?url";

export interface RouterAppContext {
  orpc: typeof orpc;
  queryClient: QueryClient;
}

const organization = jsonLdScript(organizationSchema());

// sonner mounts once the page is up (a toast shown before that — e.g. a
// failed query — is replayed when the Toaster subscribes).
const Toaster = lazy(() =>
  import("@/components/ui/sonner").then((m) => ({ default: m.Toaster }))
);

export const Route = createRootRouteWithContext<RouterAppContext>()({
  head: ({ matches }) => {
    // Root head has no params of its own: read the locale of the page.
    // The admin panel is never indexed (also Disallowed in robots.txt) and
    // is Chinese only.
    const admin = matches.some((m) => m.routeId.startsWith("/(admin)"));
    const locale = admin
      ? "zh"
      : toLocale(
          (matches.at(-1)?.params as { locale?: string } | undefined)?.locale
        );
    const defaultMeta = createPageMeta({ locale, noIndex: admin });
    return {
      meta: [
        {
          charSet: "utf-8",
        },
        {
          name: "viewport",
          content: "width=device-width, initial-scale=1",
        },
        // Baidu: the same page serves phones and computers.
        { name: "applicable-device", content: "pc,mobile" },
        // The installable app (manifest per language; iOS reads the meta).
        { name: "theme-color", content: "#f4efe3" },
        { name: "mobile-web-app-capable", content: "yes" },
        { name: "apple-mobile-web-app-capable", content: "yes" },
        { name: "apple-mobile-web-app-status-bar-style", content: "default" },
        {
          name: "apple-mobile-web-app-title",
          content: locale === "en" ? "Paper Generals" : "纸上谈兵",
        },
        ...defaultMeta.meta,
      ],
      links: [
        // .ico for Bing, feed readers and older browsers; the rest use the SVG.
        { rel: "icon", href: "/favicon.ico", sizes: "48x48" },
        {
          rel: "icon",
          type: "image/svg+xml",
          href: "/favicon.svg",
        },
        {
          rel: "manifest",
          href:
            locale === "zh"
              ? "/manifest.zh.webmanifest"
              : "/manifest.webmanifest",
        },
        { rel: "apple-touch-icon", href: "/icons/apple-touch-icon.png" },
        {
          rel: "stylesheet",
          href: appCss,
        },
        ...defaultMeta.links,
      ],
      scripts: [
        // Chrome's install offer can come before the app is up: keep it.
        { children: INSTALL_CAPTURE },
        organization,
        jsonLdScript(websiteSchema(locale)),
      ],
    };
  },

  component: RootDocument,
});

function RootDocument() {
  useEffect(loadExtFontsWhenIdle, []);
  // Everything except the admin panel is drawn on notebook paper (always light).
  const paper = useRouterState({
    select: (s) => !s.location.pathname.startsWith("/panel"),
  });
  // Pages made for other sites' iframes (/embed/…, lib/embed.ts): no
  // analytics, no account, no install prompt, no toasts or dialogs.
  const embed = useRouterState({
    select: (s) => isEmbedPath(s.location.pathname),
  });
  // Google Analytics: production hosts only, after load + idle.
  useEffect(() => {
    if (!embed) loadAnalyticsWhenIdle();
  }, [embed]);
  const site = paper && !embed;
  // en pages have no prefix, zh pages live under /zh (see intlayer.config.ts);
  // /panel is outside {-$locale} and always zh.
  const locale = useUrlLocale();
  // The page's CSP nonce, for the theme's inline script (server only).
  const nonce = useRouter().options.ssr?.nonce;
  const toaster = useAfterLoad();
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
            nonce={nonce}
          >
            <Outlet />
            {/* askConfirm(): the hand-drawn confirm box of user pages. */}
            {site && <PageConfirmHost />}
            {site && <PwaLayer locale={locale} />}
            {site && <PrefsSync />}
            {toaster && !embed && (
              <Suspense fallback={null}>
                <Toaster
                  richColors
                  {...(paper && { theme: "light" as const })}
                />
              </Suspense>
            )}
          </ThemeProvider>
        </IntlayerProvider>
        {paper && <PaperOverlay />}

        <Scripts />
      </body>
    </html>
  );
}

/** The confirm box; a question still open when the page changes is cancelled. */
function PageConfirmHost() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  return <ConfirmHost resetKey={pathname} />;
}
