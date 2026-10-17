import { useQuery } from "@tanstack/react-query";
import { useHydrated } from "@tanstack/react-router";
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
        <PanelHeading>个人资料</PanelHeading>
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
        <PanelHeading>登录账号</PanelHeading>
        <div>
          <PanelRow
            actions={
              <DoodleButton onClick={handleEmailAction} size="sm">
                {profile.emailVerified ? "修改" : "去验证"}
              </DoodleButton>
            }
            description={profile.email}
            title={
              <>
                邮箱
                {profile.emailVerified ? (
                  <DoodleBadge rotate={-2} tone="green">
                    已验证 ✓
                  </DoodleBadge>
                ) : (
                  <DoodleBadge rotate={-2} tone="yellow">
                    未验证
                  </DoodleBadge>
                )}
              </>
            }
          />
          <PanelRow
            actions={
              <DoodleButton onClick={handlePasswordAction} size="sm">
                {profile.hasCredential ? "修改" : "设置密码"}
              </DoodleButton>
            }
            description={
              profile.hasCredential
                ? "已设置密码"
                : "尚未设置密码（当前使用第三方登录）"
            }
            title="密码"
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
