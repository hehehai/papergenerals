import { useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { orpc } from "@/lib/orpc";
import { authQueryOptions } from "@/lib/queries";

export const Route = createFileRoute("/(app)/(user)/account/")({
  component: AccountDashboardPage,
});

function AccountDashboardPage() {
  const { data: user } = useSuspenseQuery(authQueryOptions());
  const { data: profile } = useQuery(orpc.app.user.getProfile.queryOptions());
  const isAdmin = user?.role === "admin";

  return (
    <div className="space-y-8">
      <section className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-6">
        <div>
          <p className="font-medium text-[11px] text-brand uppercase tracking-[0.16em]">
            Your account
          </p>
          <h1 className="mt-2 text-balance font-medium text-3xl tracking-tight">
            Welcome back, {user?.name?.split(" ")[0] ?? "there"}
          </h1>
          <p className="mt-2 text-muted-foreground text-sm">
            Manage your profile and account preferences.
          </p>
        </div>
        {isAdmin && (
          <Button
            className="h-11 rounded-xl"
            nativeButton={false}
            render={<Link to="/panel" />}
          >
            Admin panel
          </Button>
        )}
      </section>

      <section>
        <h2 className="mb-3 font-medium text-[11px] text-muted-foreground uppercase tracking-[0.16em]">
          Overview
        </h2>
        <div className="grid gap-px overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-3">
          <Stat
            label="Member since"
            value={
              profile?.createdAt
                ? new Date(profile.createdAt).toLocaleDateString()
                : "—"
            }
          />
          <Stat
            label="Email"
            value={profile?.emailVerified ? "Verified" : "Unverified"}
          />
          <Stat label="Plan" value={profile?.subscription?.plan ?? "Free"} />
        </div>
      </section>

      <section>
        <h2 className="mb-3 font-medium text-[11px] text-muted-foreground uppercase tracking-[0.16em]">
          Account
        </h2>
        <div className="grid gap-3 sm:max-w-xl">
          <QuickLink
            description="Update your name, avatar, and profile details."
            icon="i-hugeicons-user-account"
            label="Edit profile"
            to="/account/profile"
          />
        </div>
      </section>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="bg-card p-5">
      <p className="text-muted-foreground text-xs uppercase tracking-wide">
        {label}
      </p>
      <p className="mt-2 truncate font-medium text-2xl tabular-nums">{value}</p>
    </div>
  );
}

function QuickLink({
  description,
  icon,
  label,
  to,
}: {
  description: string;
  icon: string;
  label: string;
  to: "/account/profile";
}) {
  return (
    <Link
      className="flex items-center gap-3 rounded-2xl border border-border bg-card p-4 transition-colors hover:border-brand"
      to={to}
    >
      <span
        className={`${icon} flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-muted text-brand-strong`}
      />
      <span className="min-w-0">
        <span className="block font-medium">{label}</span>
        <span className="mt-0.5 block text-muted-foreground text-xs">
          {description}
        </span>
      </span>
      <span className="i-hugeicons-arrow-up-right-01 ml-auto size-4 shrink-0 text-muted-foreground" />
    </Link>
  );
}
