import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { AccountSidebar } from "@/components/features/app/account/account-sidebar";
import { authQueryOptions } from "@/lib/queries";

export const Route = createFileRoute("/{-$locale}/(app)/(user)/account")({
  beforeLoad: async ({ context, params }) => {
    const user = await context.queryClient.ensureQueryData(authQueryOptions());
    if (!user)
      throw redirect({
        to: "/{-$locale}/signin",
        params: { locale: params.locale },
      });
  },
  // Titles come from each account page (index / profile / avatar / settings).
  component: AccountLayout,
});

function AccountLayout() {
  return (
    <div className="min-h-full">
      <div className="container mx-auto max-w-6xl px-4 py-9 pb-20">
        <div className="grid items-start gap-8 lg:grid-cols-[16.5rem_minmax(0,1fr)] lg:gap-12">
          <AccountSidebar />
          <main className="min-w-0">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
}
