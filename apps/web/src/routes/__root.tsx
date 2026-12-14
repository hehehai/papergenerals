import { site } from "@papergenerals/common";
import type { QueryClient } from "@tanstack/react-query";
import {
  createRootRouteWithContext,
  HeadContent,
  Outlet,
  Scripts,
  useRouter,
  useRouterState,
} from "@tanstack/react-router";
import { lazy, type ReactNode, useEffect } from "react";
import { IntlayerProvider } from "react-intlayer";
import { ConfirmHost } from "@/components/doodle/confirm-dialog";
import { PwaLayer } from "@/components/features/pwa/pwa-layer";
import { PrefsSync } from "@/components/features/common/prefs-sync";
import { PaperOverlay } from "@/components/doodle/paper";
import { ThemeProvider } from "@/components/shared/theme-provider";
import { LazySlot } from "@/components/shared/widget-boundary";
import { jsonLdScript, organizationSchema, websiteSchema } from "@/lib/json-ld";
import { armHomePerf } from "@/lib/home-perf-entry";
import { loadAnalyticsWhenIdle } from "@/lib/analytics";
import { loadExtFontsWhenIdle } from "@/lib/ext-fonts";
import { HTML_LANG, toLocale, useUrlLocale } from "@/lib/i18n";
import type { orpc } from "@/lib/orpc";
import { createPageMeta } from "@/lib/seo";
import { INSTALL_CAPTURE } from "@/pwa/install";
import { APP_VERSION } from "@/pwa/version";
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
          content:
            locale === "zh"
              ? site.nameZh
              : locale === "ja"
                ? site.nameJa
                : site.name,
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
              : locale === "ja"
                ? "/manifest.ja.webmanifest"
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

  // The document (<html>, <head>) is the shell, outside the root's error
  // boundary: whatever fails below, the page keeps its canonical, hreflang,
  // title and description. Before, a root-level error (a lazy chunk of the
  // toasts or 偏好同步 that didn't load while Google rendered) replaced the
  // whole document with the error page, <head> and all — and Google filed
  // the page as a duplicate without a canonical (docs/SEO.md「错误页和状态码」).
  shellComponent: RootShell,
  component: RootDocument,
});

/** Is the page on notebook paper? Everything except the admin panel (always light). */
const usePaper = () =>
  useRouterState({
    select: (s) => !s.location.pathname.startsWith("/panel"),
  });

/**
 * The document around every page. Keep it to what can't fail: anything
 * that loads or reads the browser goes in RootDocument (inside the error
 * boundary).
 */
function RootShell({ children }: { children: ReactNode }) {
  const paper = usePaper();
  // en pages have no prefix, zh pages live under /zh (see intlayer.config.ts);
  // /panel is outside {-$locale} and always zh.
  const locale = useUrlLocale();
  return (
    <html
      data-pg-version={APP_VERSION}
      dir="ltr"
      lang={HTML_LANG[locale]}
      suppressHydrationWarning
    >
      <head>
        <HeadContent />
      </head>
      <body
        className={cn("min-h-screen", paper && "pg-paper-theme paper-grid")}
      >
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootDocument() {
  useEffect(loadExtFontsWhenIdle, []);
  const paper = usePaper();
  // Pages made for other sites' iframes (/embed/…, lib/embed.ts): no
  // analytics, no account, no install prompt, no toasts or dialogs.
  const embed = useRouterState({
    select: (s) => isEmbedPath(s.location.pathname),
  });
  // Google Analytics: production hosts only, after load + idle.
  useEffect(() => {
    if (!embed && window.location.hash !== "#pg-perf") loadAnalyticsWhenIdle();
  }, [embed]);
  const site = paper && !embed;
  const locale = useUrlLocale();
  // The page's CSP nonce, for the theme's inline script (server only).
  const router = useRouter();
  const nonce = router.options.ssr?.nonce;
  useEffect(() => armHomePerf(router), [router]);
  const toaster = useAfterLoad();
  return (
    <>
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
          {/* The extras below never take the page down (LazySlot). */}
          {/* askConfirm(): the hand-drawn confirm box of user pages. */}
          {site && (
            <LazySlot name="confirm host">
              <PageConfirmHost />
            </LazySlot>
          )}
          {site && (
            <LazySlot name="pwa layer">
              <PwaLayer locale={locale} />
            </LazySlot>
          )}
          {site && (
            <LazySlot name="prefs sync">
              <PrefsSync />
            </LazySlot>
          )}
          {toaster && !embed && (
            <LazySlot name="toaster">
              <Toaster richColors {...(paper && { theme: "light" as const })} />
            </LazySlot>
          )}
        </ThemeProvider>
      </IntlayerProvider>
      {paper && <PaperOverlay />}
    </>
  );
}

/** The confirm box; a question still open when the page changes is cancelled. */
function PageConfirmHost() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  return <ConfirmHost resetKey={pathname} />;
}
