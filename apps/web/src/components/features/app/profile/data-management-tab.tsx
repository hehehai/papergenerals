import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useIntlayer } from "react-intlayer";
import { toast } from "sonner";
import { confirmDialog } from "@/components/shared/confirm-dialog";
import { DoodleButton, DoodleCard } from "@/components/doodle";
import { PanelHeading } from "@/components/features/app/account/settings-panel";
import { useLocalizedNavigate } from "@/hooks/use-localized-navigate";
import { authClient } from "@/lib/auth-client";
import { useAuthErrors } from "@/lib/auth-errors";
import { client, orpc } from "@/lib/orpc";

export function DataManagementTab() {
  const { data: d } = useIntlayer("account-profile");
  const { authError } = useAuthErrors();
  const navigate = useLocalizedNavigate();
  const queryClient = useQueryClient();

  // Delete all feedback mutation
  const deleteFeedbackMutation = useMutation({
    mutationFn: () => client.app.user.deleteAllFeedback(),
    onSuccess: (result) => {
      toast.success(String(d.feedbackDeleted(result.deletedCount)));
      queryClient.invalidateQueries({
        queryKey: orpc.app.feedback.list.key(),
      });
    },
  });

  // Delete account mutation
  const deleteAccountMutation = useMutation({
    mutationFn: async () => {
      const result = await authClient.deleteUser();
      if (result.error) {
        throw new Error(authError(result.error, d.deleteAccountFailed.value));
      }
      return result;
    },
    onSuccess: () => {
      toast.success(d.accountDeleted.value);
      navigate({ to: "/" });
    },
  });

  const handleDeleteAccount = () => {
    confirmDialog.openWithPayload({
      title: d.deleteAccount.value,
      description: d.deleteAccountConfirm.value,
      confirmText: d.deleteAccount.value,
      variant: "destructive",
      onConfirm: async () => {
        await deleteAccountMutation.mutateAsync();
      },
    });
  };

  return (
    <div className="space-y-8">
      <section>
        <PanelHeading description={d.feedbackHint}>{d.feedback}</PanelHeading>
        <DoodleButton
          loading={deleteFeedbackMutation.isPending}
          onClick={() =>
            confirmDialog.openWithPayload({
              title: d.deleteFeedback.value,
              description: d.deleteFeedbackConfirm.value,
              confirmText: d.deleteAll.value,
              variant: "destructive",
              onConfirm: async () => {
                await deleteFeedbackMutation.mutateAsync();
              },
            })
          }
          size="sm"
        >
          {deleteFeedbackMutation.isPending ? d.deleting : d.deleteFeedback}
        </DoodleButton>
      </section>

      <DoodleCard className="p-5" hatched={false} shadow={false} tone="red">
        <h3 className="font-cute text-crayon-red-line text-xl">
          {d.deleteAccount}
        </h3>
        <p className="mt-1 font-read text-ink-soft text-sm">
          {d.deleteAccountHint}
        </p>
        <DoodleButton
          className="mt-4"
          loading={deleteAccountMutation.isPending}
          onClick={handleDeleteAccount}
          size="sm"
          tone="red"
        >
          {deleteAccountMutation.isPending ? d.deleting : d.deleteAccount}
        </DoodleButton>
      </DoodleCard>
    </div>
  );
}
