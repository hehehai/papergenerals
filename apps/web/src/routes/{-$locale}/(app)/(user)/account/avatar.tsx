import {
  type AvatarConfig,
  avatarFromSeed,
  parseAvatar,
} from "@papergenerals/game";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { getIntlayerAsync } from "intlayer";
import { useIntlayer } from "react-intlayer";
import { toast } from "sonner";
import { PageLoader } from "@/components/doodle";
import {
  AccountPageHeader,
  SettingsPanel,
} from "@/components/features/app/account/settings-panel";
import { AvatarEditor } from "@/components/features/app/avatar/avatar-editor";
import { authClient } from "@/lib/auth-client";
import { client, orpc } from "@/lib/orpc";
import { toLocale } from "@/lib/i18n";
import { authQueryOptions } from "@/lib/queries";
import { createPageMeta, metaOf } from "@/lib/seo";

export const Route = createFileRoute("/{-$locale}/(app)/(user)/account/avatar")(
  {
    component: AccountAvatarPage,
    loader: async ({ params }) =>
      metaOf(
        await getIntlayerAsync("account-avatar-page", toLocale(params.locale))
      ),
    staleTime: Number.POSITIVE_INFINITY,
    head: ({ params, loaderData }) =>
      createPageMeta({ locale: params.locale, ...loaderData, noIndex: true }),
  }
);

function AccountAvatarPage() {
  const c = useIntlayer("account-avatar-page");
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
      toast.success(c.saved.value);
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
      toast.error(error.message || c.saveFailed.value);
    },
  });

  return (
    <div className="space-y-8">
      <AccountPageHeader
        description={c.description}
        eyebrow={c.eyebrow}
        title={c.title}
      />
      <SettingsPanel title={c.panel}>
        {saved ? (
          <AvatarEditor
            onSave={(c) => save.mutateAsync(c).catch(() => null)}
            saved={saved}
            saving={save.isPending}
          />
        ) : (
          <div className="flex justify-center py-10">
            {isPending ? <PageLoader /> : null}
          </div>
        )}
      </SettingsPanel>
    </div>
  );
}
