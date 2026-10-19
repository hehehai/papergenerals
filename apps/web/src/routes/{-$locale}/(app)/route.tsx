import { createFileRoute, Outlet } from "@tanstack/react-router";
import { localeParams } from "@/lib/locale-params";
import { Suspense } from "react";
import { SiteFooter } from "@/components/features/app/layout/site-footer";
import { SiteHeader } from "@/components/features/app/layout/site-header";
import {
  LazyChangeEmailDialog,
  LazyChangePasswordDialog,
  LazyConfirmDialog,
  LazyFeedbackDialog,
  LazyImagePreviewDialog,
  LazySetPasswordDialog,
  LazyVerifyEmailDialog,
} from "@/components/shared/lazy-dialogs";
import { getUser } from "@/functions/get-user";
import { useAfterLoad } from "@/hooks/use-after-load";

export const Route = createFileRoute("/{-$locale}/(app)")({
  // Same locale gate as {-$locale} (see lib/locale-params.ts).
  params: localeParams,
  component: RouteComponent,
  beforeLoad: async () => {
    const session = await getUser();

    return { session };
  },
});

function RouteComponent() {
  const { session } = Route.useRouteContext();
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
          <LazyConfirmDialog />
          <LazyFeedbackDialog />
          <LazyImagePreviewDialog />
        </Suspense>
      )}
    </div>
  );
}
