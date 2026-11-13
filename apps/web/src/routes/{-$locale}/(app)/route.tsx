import { createFileRoute, Outlet } from "@tanstack/react-router";
import { localeParams } from "@/lib/locale-params";
import { Suspense, useEffect } from "react";
import { SiteFooter } from "@/components/features/app/layout/site-footer";
import { SiteHeader } from "@/components/features/app/layout/site-header";
import {
  LazyChangeEmailDialog,
  LazyChangePasswordDialog,
  LazyFeedbackDialog,
  LazyImagePreviewDialog,
  LazySetPasswordDialog,
  LazyVerifyEmailDialog,
} from "@/components/shared/lazy-dialogs";
import { getUser } from "@/functions/get-user";
import { useAfterLoad } from "@/hooks/use-after-load";
import { loadSession } from "@/lib/session-load";

type Session = Awaited<ReturnType<typeof getUser>>;
/** The last session seen in this tab: offline navigation keeps using it. */
let lastSession: Session | undefined;

export const Route = createFileRoute("/{-$locale}/(app)")({
  // Same locale gate as {-$locale} (see lib/locale-params.ts).
  params: localeParams,
  component: RouteComponent,
  beforeLoad: async () => {
    // In the browser a failed read never fails the page: offline (the
    // installed app) it keeps the account the tab had (人机, lessons and the
    // workshop work locally); anything else is «signed out»
    // (lib/session-load.ts). On the server it still throws (5xx).
    const session = await loadSession(() => getUser(), lastSession);
    lastSession = session ?? undefined;
    return { session };
  },
});

function RouteComponent() {
  const { session } = Route.useRouteContext();
  // (from the server's render on the first page)
  useEffect(() => {
    lastSession = session;
  }, [session]);
  const dialogs = useAfterLoad();

  return (
    <div className="grid min-h-svh grid-rows-[auto_1fr_auto]">
      <SiteHeader user={session ?? null} />
      <main className="min-w-0">
        <Outlet />
      </main>
      <SiteFooter />
      {/* Opened from account / feedback pages only: their chunks load once
          the page is up instead of with it. */}
      {dialogs && (
        <Suspense fallback={null}>
          <LazyChangeEmailDialog />
          <LazyVerifyEmailDialog />
          <LazySetPasswordDialog />
          <LazyChangePasswordDialog />
          <LazyFeedbackDialog />
          <LazyImagePreviewDialog />
        </Suspense>
      )}
    </div>
  );
}
