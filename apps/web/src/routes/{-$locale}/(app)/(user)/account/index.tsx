import { site, UserRole } from "@papergenerals/common";
import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { getIntlayerAsync } from "intlayer";
import type { ReactNode } from "react";
import { useIntlayer, useLocale } from "react-intlayer";
import {
  DoodleButton,
  DoodleCard,
  type StickyNoteProps,
  StickyNote,
} from "@/components/doodle";
import { AccountPageHeader } from "@/components/features/app/account/settings-panel";
import { LocalizedLink } from "@/components/i18n/localized-link";
import { formatDate } from "@/lib/formatters";
import { toLocale } from "@/lib/i18n";
import { authQueryOptions } from "@/lib/queries";
import { createPageMeta, metaOf } from "@/lib/seo";
import { getPlanLabel } from "@/lib/subscription";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/{-$locale}/(app)/(user)/account/")({
  component: AccountDashboardPage,
  loader: async ({ params }) =>
    metaOf(
      await getIntlayerAsync("account-overview-page", toLocale(params.locale))
    ),
  staleTime: Number.POSITIVE_INFINITY,
  head: ({ params, loaderData }) =>
    createPageMeta({ locale: params.locale, ...loaderData, noIndex: true }),
});

function AccountDashboardPage() {
  const c = useIntlayer("account-overview-page");
  const { locale } = useLocale();
  const { data: user } = useSuspenseQuery(authQueryOptions());
  const isAdmin = user?.role === UserRole.ADMIN;

  return (
    <div className="space-y-10">
      <AccountPageHeader
        action={
          isAdmin && (
            <DoodleButton render={<Link to="/panel" />} size="sm" tone="blue">
              {c.admin}
            </DoodleButton>
          )
        }
        description={c.description}
        eyebrow={c.eyebrow}
        title={c.welcome({ name: user?.name || c.fallbackName.value })}
      />

      <section aria-labelledby="account-overview">
        <h2 className="sr-only" id="account-overview">
          {c.overview}
        </h2>
        <div
          className={cn(
            "grid gap-6 pt-2 sm:gap-5",
            site.billingEnabled ? "sm:grid-cols-3" : "sm:grid-cols-2"
          )}
        >
          <Stat
            label={c.joined}
            rotate={-2}
            tone="yellow"
            value={formatDate(user?.createdAt, "—", locale)}
          />
          <Stat
            label={c.email}
            rotate={1.5}
            tone={user?.emailVerified ? "green" : "pink"}
            value={user?.emailVerified ? c.verified : c.unverified}
          />
          {site.billingEnabled && (
            <Stat
              label={c.plan}
              rotate={-1}
              tone="blue"
              value={getPlanLabel(user?.subscriptionPlan)}
            />
          )}
        </div>
      </section>

      <section aria-labelledby="account-links">
        <h2
          className="mb-3 font-hand text-[1.75rem] text-ink"
          id="account-links"
        >
          {c.account}
        </h2>
        <div className="grid gap-4 sm:max-w-xl">
          <QuickLink
            description={c.editProfileHint}
            icon="i-hugeicons-user-account"
            label={c.editProfile}
            to="/account/profile"
          />
        </div>
      </section>
    </div>
  );
}

function Stat({
  label,
  value,
  tone,
  rotate,
}: {
  label: ReactNode;
  value: ReactNode;
  tone: StickyNoteProps["tone"];
  rotate: number;
}) {
  return (
    <StickyNote
      className="px-5 pt-5 pb-4 sm:min-h-28"
      rotate={rotate}
      tone={tone}
    >
      <p className="font-hand text-[1.35rem] text-ink-soft leading-none">
        {label}
      </p>
      <p className="mt-3 truncate font-cute text-[1.75rem] text-ink tabular-nums leading-tight">
        {value}
      </p>
    </StickyNote>
  );
}

function QuickLink({
  description,
  icon,
  label,
  to,
}: {
  description: ReactNode;
  icon: string;
  label: ReactNode;
  to: "/account/profile";
}) {
  return (
    <DoodleCard
      className="group transition-transform hover:-rotate-[0.6deg]"
      render={<LocalizedLink to={to} />}
      tone="white"
    >
      <span className="flex items-center gap-4 p-4">
        <span
          className={cn(
            icon,
            "size-7 shrink-0 text-crayon-red-line transition-transform group-hover:-rotate-6"
          )}
        />
        <span className="min-w-0">
          <span className="block font-cute text-[1.1875rem] text-ink">
            {label}
          </span>
          <span className="mt-0.5 block font-read text-pencil-muted text-sm">
            {description}
          </span>
        </span>
        <span
          aria-hidden="true"
          className="ml-auto shrink-0 font-cute text-2xl text-pencil-muted transition-transform group-hover:translate-x-1"
        >
          →
        </span>
      </span>
    </DoodleCard>
  );
}
