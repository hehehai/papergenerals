import { useQuery } from "@tanstack/react-query";
import { useHydrated } from "@tanstack/react-router";
import { lazy } from "react";
import { useIntlayer } from "react-intlayer";
import { DoodleBadge, DoodleButton } from "@/components/doodle";
import {
  PanelHeading,
  PanelRow,
} from "@/components/features/app/account/settings-panel";
import { Skeleton } from "@/components/ui/skeleton";
import { orpc } from "@/lib/orpc";
import { ActionDialog } from "../layout/action-dialog";
import { ProfileForm } from "./profile-form";

const ChangeEmailDialog = lazy(() => import("./change-email-dialog"));
const VerifyEmailDialog = lazy(() => import("./verify-email-dialog"));
const SetPasswordDialog = lazy(() => import("./set-password-dialog"));
const ChangePasswordDialog = lazy(() => import("./change-password-dialog"));

export function AccountTab() {
  const c = useIntlayer("account-profile");
  const hydrated = useHydrated();
  const { data: profile, isLoading } = useQuery(
    orpc.app.user.getProfile.queryOptions()
  );

  // Skeleton until hydrated: the server has no profile data, the client may
  // already have it cached — rendering it straight away would mismatch.
  if (!hydrated || isLoading || !profile) {
    return <AccountTabSkeleton />;
  }

  return (
    <div className="space-y-8">
      <section>
        <PanelHeading>{c.profile.heading}</PanelHeading>
        <ProfileForm
          profile={{
            name: profile.name,
            image: profile.image,
            bio: profile.bio,
            socialLinks: profile.socialLinks,
          }}
        />
      </section>

      <section>
        <PanelHeading>{c.login.heading}</PanelHeading>
        <div>
          <PanelRow
            actions={
              <ActionDialog
                trigger={
                  <DoodleButton disabled={!profile.email} size="sm">
                    {profile.emailVerified ? c.login.change : c.login.verify}
                  </DoodleButton>
                }
              >
                {(close) =>
                  profile.emailVerified ? (
                    <ChangeEmailDialog close={close} />
                  ) : (
                    <VerifyEmailDialog close={close} email={profile.email} />
                  )
                }
              </ActionDialog>
            }
            description={profile.email}
            title={
              <>
                {c.login.email}
                {profile.emailVerified ? (
                  <DoodleBadge rotate={-2} tone="green">
                    {c.verified}
                  </DoodleBadge>
                ) : (
                  <DoodleBadge rotate={-2} tone="yellow">
                    {c.unverified}
                  </DoodleBadge>
                )}
              </>
            }
          />
          <PanelRow
            actions={
              <ActionDialog
                trigger={
                  <DoodleButton size="sm">
                    {profile.hasCredential
                      ? c.login.change
                      : c.login.setPassword}
                  </DoodleButton>
                }
              >
                {(close) =>
                  profile.hasCredential ? (
                    <ChangePasswordDialog close={close} />
                  ) : (
                    <SetPasswordDialog close={close} />
                  )
                }
              </ActionDialog>
            }
            description={
              profile.hasCredential ? c.login.hasPassword : c.login.noPassword
            }
            title={c.login.password}
          />
        </div>
      </section>
    </div>
  );
}

function AccountTabSkeleton() {
  return (
    <div className="space-y-6">
      <section className="space-y-4">
        <Skeleton className="h-5 w-16" />
        <div className="flex gap-4">
          <Skeleton className="size-16 rounded-full" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-9 w-full" />
          </div>
        </div>
      </section>

      <section className="space-y-3">
        <Skeleton className="h-5 w-20" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-16 w-full rounded-lg" />
          <Skeleton className="h-16 w-full rounded-lg" />
        </div>
      </section>
    </div>
  );
}
