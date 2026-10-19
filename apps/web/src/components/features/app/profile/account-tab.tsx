import { useQuery } from "@tanstack/react-query";
import { useHydrated } from "@tanstack/react-router";
import { useIntlayer } from "react-intlayer";
import { DoodleBadge, DoodleButton } from "@/components/doodle";
import {
  PanelHeading,
  PanelRow,
} from "@/components/features/app/account/settings-panel";
import { Skeleton } from "@/components/ui/skeleton";
import { orpc } from "@/lib/orpc";
import {
  changeEmailDialog,
  changePasswordDialog,
  setPasswordDialog,
  verifyEmailDialog,
} from "@/stores/handlers";
import { ProfileForm } from "./profile-form";

export function AccountTab() {
  const c = useIntlayer("account-profile");
  const hydrated = useHydrated();
  const { data: profile, isLoading } = useQuery(
    orpc.app.user.getProfile.queryOptions()
  );

  const handleEmailAction = () => {
    if (!profile?.email) return;
    if (profile.emailVerified) {
      changeEmailDialog.openWithPayload({ currentEmail: profile.email });
    } else {
      verifyEmailDialog.openWithPayload({ email: profile.email });
    }
  };

  const handlePasswordAction = () => {
    if (profile?.hasCredential) {
      changePasswordDialog.openWithPayload(undefined);
    } else {
      setPasswordDialog.openWithPayload(undefined);
    }
  };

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
              <DoodleButton onClick={handleEmailAction} size="sm">
                {profile.emailVerified ? c.login.change : c.login.verify}
              </DoodleButton>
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
              <DoodleButton onClick={handlePasswordAction} size="sm">
                {profile.hasCredential ? c.login.change : c.login.setPassword}
              </DoodleButton>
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
