import {
  type AvatarConfig,
  avatarFromSeed,
  parseAvatar,
} from "@papergenerals/game";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { Spinner } from "@/components/doodle";
import {
  AccountPageHeader,
  SettingsPanel,
} from "@/components/features/app/account/settings-panel";
import { AvatarEditor } from "@/components/features/app/avatar/avatar-editor";
import { authClient } from "@/lib/auth-client";
import { client, orpc } from "@/lib/orpc";
import { authQueryOptions } from "@/lib/queries";
import { createPageMeta } from "@/lib/seo";

const avatarMeta = createPageMeta({ title: "换头像", noIndex: true });

export const Route = createFileRoute("/(app)/(user)/account/avatar")({
  component: AccountAvatarPage,
  head: () => ({ meta: avatarMeta.meta }),
});

function AccountAvatarPage() {
  const queryClient = useQueryClient();
  const { data: user } = useQuery(authQueryOptions());
  const { data: profile, isPending } = useQuery(
    orpc.app.user.getProfile.queryOptions()
  );
  const saved: AvatarConfig | null = profile
    ? (profile.avatar ?? avatarFromSeed(profile.id))
    : user
      ? (parseAvatar(user.avatar) ?? avatarFromSeed(user.id))
      : null;

  const save = useMutation({
    mutationFn: (avatar: AvatarConfig) => client.app.user.updateAvatar(avatar),
    onSuccess: async ({ avatar }) => {
      queryClient.setQueryData(orpc.app.user.getProfile.queryKey(), (old) =>
        old ? { ...old, avatar } : old
      );
      toast.success("头像已保存，下一局对手就能看到啦");
      // refresh the session (cookie cache) so rooms see the new avatar now
      await authClient
        .getSession({ query: { disableCookieCache: true } })
        .catch(() => null);
      authClient.$store.notify("$sessionSignal");
      void queryClient.invalidateQueries({
        queryKey: authQueryOptions().queryKey,
      });
      void queryClient.invalidateQueries({
        queryKey: orpc.app.user.getProfile.key(),
      });
    },
    onError: (error) => {
      toast.error(error.message || "保存失败了，请稍后再试");
    },
  });

  return (
    <div className="space-y-8">
      <AccountPageHeader
        description="挑一个角色、表情和背景，再贴几张贴纸。对手在棋盘边看到的就是它。"
        eyebrow="账号"
        title="换头像"
      />
      <SettingsPanel title="我的头像">
        {saved ? (
          <AvatarEditor
            onSave={(c) => save.mutateAsync(c).catch(() => null)}
            saved={saved}
            saving={save.isPending}
          />
        ) : (
          <div className="flex justify-center py-16">
            {isPending ? <Spinner /> : null}
          </div>
        )}
      </SettingsPanel>
    </div>
  );
}
