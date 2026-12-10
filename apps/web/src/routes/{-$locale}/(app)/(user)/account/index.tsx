import { site, UserRole } from "@papergenerals/common";
import { VARIANTS, type Variant } from "@papergenerals/game";
import { useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { getIntlayerAsync } from "intlayer";
import type { ReactNode } from "react";
import { useIntlayer, useLocale } from "react-intlayer";
import {
  DoodleButton,
  DoodleCard,
  DoodleLoader,
  StickyNote,
  type StickyNoteProps,
} from "@/components/doodle";
import { AccountPageHeader } from "@/components/features/app/account/settings-panel";
import { VariantIcon } from "@/components/features/game/common/variant-ui";
import { useGameWords } from "@/game/game-words";
import { LocalizedLink } from "@/components/i18n/localized-link";
import { formatDate } from "@/lib/formatters";
import { orpc } from "@/lib/orpc";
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

      <section aria-labelledby="account-records">
        <h2
          className="mb-3 font-hand text-[1.75rem] text-ink"
          id="account-records"
        >
          {c.records.title}
        </h2>
        <div
          className="grid gap-5 sm:grid-cols-2"
          data-testid="account-records"
        >
          {VARIANTS.map((v) => (
            <VariantRecord key={v} variant={v} />
          ))}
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

/** 战绩 of one 棋种: wins / losses / draws and the last few games. */
function VariantRecord({ variant }: { variant: Variant }) {
  const { records: c } = useIntlayer("account-overview-page");
  const { locale } = useLocale();
  const words = useGameWords(variant);
  const me = useQuery(orpc.app.game.me.queryOptions({ input: { variant } }));
  const d = me.data;
  const total = d ? d.games : 0;
  return (
    <DoodleCard
      className="px-5 pt-4 pb-4"
      data-variant={variant}
      rotate={variant === "chess" ? 0.6 : variant === "shogi" ? 0.2 : -0.6}
      tone="white"
    >
      <h3 className="flex items-center gap-2 font-cute text-[1.35rem] text-ink">
        <VariantIcon variant={variant} />
        {words.variantName(variant)}
      </h3>
      {!d ? (
        <DoodleLoader className="mt-2 text-lg" label={c.loading.value} />
      ) : total === 0 ? (
        <p className="mt-2 font-hand text-lg text-pencil">{c.none}</p>
      ) : (
        <>
          <p
            className="mt-1 font-cute text-[1.5rem] text-ink tabular-nums"
            data-testid="record-line"
          >
            {c.line({ wins: d.wins, losses: d.losses, draws: d.draws })}
            <span className="ml-2 font-hand text-base text-faint">
              {c.total(total)}
            </span>
          </p>
          <p
            className="font-hand text-base text-ink-soft"
            data-testid="record-rate"
            title={c.how.value}
          >
            {d.winRate !== null &&
              c.winRate({ rate: `${Math.round(d.winRate * 100)}%` })}
            {d.uncounted > 0 && (
              <span className="text-faint">
                {d.winRate !== null && " · "}
                {c.uncounted({ count: d.uncounted })}
              </span>
            )}
          </p>
          {d.guest.games > 0 && (
            <p
              className="font-hand text-sm text-faint"
              data-testid="record-guest"
            >
              {c.guest({
                wins: d.guest.wins,
                losses: d.guest.losses,
                draws: d.guest.draws,
              })}
            </p>
          )}
          <p className="mt-2 font-hand text-base text-faint">{c.recent}</p>
          <ul className="mt-1 space-y-1 font-cute text-[0.95rem] text-ink-soft">
            {d.recent.slice(0, 4).map((g) => {
              const outcome =
                g.uncountedReason === "void"
                  ? "void"
                  : g.result === "draw"
                    ? "draw"
                    : g.result === g.side
                      ? "win"
                      : "lose";
              return (
                <li
                  className="flex flex-wrap items-baseline gap-x-2"
                  data-testid="record-game"
                  key={g.id}
                >
                  <span
                    className={cn(
                      "font-hand text-lg",
                      outcome === "win"
                        ? "text-crayon-red"
                        : outcome === "lose"
                          ? "text-crayon-blue"
                          : "text-pencil"
                    )}
                  >
                    {outcome === "win"
                      ? c.win
                      : outcome === "lose"
                        ? c.lose
                        : outcome === "void"
                          ? c.void
                          : c.draw}
                  </span>
                  <span>{c.vs({ name: g.opponent ?? "—" })}</span>
                  <span className="text-faint">
                    {words.side(g.side)} · {c.plies({ count: g.plyCount })} ·{" "}
                    {formatDate(g.endedAt, "—", locale)}
                  </span>
                  {g.uncountedReason && g.uncountedReason !== "void" && (
                    <span
                      className="font-hand text-sm text-crayon-red"
                      data-testid="record-uncounted"
                    >
                      {c.notCounted} · {c.why[g.uncountedReason]}
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
        </>
      )}
    </DoodleCard>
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
