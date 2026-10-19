import { createFileRoute, Outlet } from "@tanstack/react-router";
import { localeParams } from "@/lib/locale-params";
import { AuthLayout } from "@/components/features/app/auth/auth-layout";

export const Route = createFileRoute("/{-$locale}/(auth)")({
  // Same locale gate as {-$locale} (see lib/locale-params.ts).
  params: localeParams,
  component: RouteComponent,
});

function RouteComponent() {
  return (
    <AuthLayout>
      <Outlet />
    </AuthLayout>
  );
}
