import { useQuery } from "@tanstack/react-query";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemTitle,
} from "@/components/ui/item";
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

  if (isLoading || !profile) {
    return <AccountTabSkeleton />;
  }

  return (
    <div className="space-y-6">
      <section className="space-y-4">
        <h3 className="font-medium">个人资料</h3>
        <ProfileForm
          profile={{
            name: profile.name,
            image: profile.image,
            bio: profile.bio,
            socialLinks: profile.socialLinks,
          }}
        />
      </section>

      <section className="space-y-3">
        <h3 className="font-medium">账号</h3>
        <ItemGroup>
          <Item size="sm" variant="muted">
            <ItemContent>
              <ItemTitle>
                邮箱
                {profile.emailVerified ? (
                  <Badge className="py-px" shape="dot" variant="default">
                    已验证
                  </Badge>
                ) : (
                  <Badge className="py-px" shape="dot" variant="secondary">
                    未验证
                  </Badge>
                )}
              </ItemTitle>
              <ItemDescription>{profile.email}</ItemDescription>
            </ItemContent>
            <ItemActions>
              <Button
                className="min-w-18"
                onClick={handleEmailAction}
                size="sm"
                variant="outline"
              >
                {profile.emailVerified ? "修改" : "去验证"}
              </Button>
            </ItemActions>
          </Item>

          <Item size="sm" variant="muted">
            <ItemContent>
              <ItemTitle>密码</ItemTitle>
              <ItemDescription>
                {profile.hasCredential
                  ? "已设置密码"
                  : "尚未设置密码（当前使用第三方登录）"}
              </ItemDescription>
            </ItemContent>
            <ItemActions>
              <Button
                className="min-w-18"
                onClick={handlePasswordAction}
                size="sm"
                variant="outline"
              >
                {profile.hasCredential ? "修改" : "设置密码"}
              </Button>
            </ItemActions>
          </Item>
        </ItemGroup>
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
