import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { confirmDialog } from "@/components/shared/confirm-dialog";
import { DoodleButton, DoodleCard } from "@/components/doodle";
import { PanelHeading } from "@/components/features/app/account/settings-panel";
import { authClient } from "@/lib/auth-client";
import { getAuthErrorMessage } from "@/lib/auth-errors";
import { client, orpc } from "@/lib/orpc";

export function DataManagementTab() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  // Delete all feedback mutation
  const deleteFeedbackMutation = useMutation({
    mutationFn: () => client.app.user.deleteAllFeedback(),
    onSuccess: (result) => {
      toast.success(`已删除 ${result.deletedCount} 条反馈`);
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
        throw new Error(
          getAuthErrorMessage(result.error, "删除账号失败，请稍后再试")
        );
      }
      return result;
    },
    onSuccess: () => {
      toast.success("账号已删除，期待再会");
      navigate({ to: "/" });
    },
  });

  const handleDeleteAccount = () => {
    confirmDialog.openWithPayload({
      title: "删除账号",
      description: "确定要删除账号吗？你的所有数据都将被永久删除，且无法恢复。",
      confirmText: "删除账号",
      variant: "destructive",
      onConfirm: async () => {
        await deleteAccountMutation.mutateAsync();
      },
    });
  };

  return (
    <div className="space-y-8">
      <section>
        <PanelHeading description="删除你提交过的所有反馈。">
          我的反馈
        </PanelHeading>
        <DoodleButton
          loading={deleteFeedbackMutation.isPending}
          onClick={() =>
            confirmDialog.openWithPayload({
              title: "删除全部反馈",
              description: "确定要删除你的全部反馈吗？删除后无法恢复。",
              confirmText: "全部删除",
              variant: "destructive",
              onConfirm: async () => {
                await deleteFeedbackMutation.mutateAsync();
              },
            })
          }
          size="sm"
        >
          {deleteFeedbackMutation.isPending ? "删除中…" : "删除全部反馈"}
        </DoodleButton>
      </section>

      <DoodleCard className="p-5" hatched={false} shadow={false} tone="red">
        <h3 className="font-cute text-crayon-red-line text-xl">删除账号</h3>
        <p className="mt-1 font-read text-ink-soft text-sm">
          永久删除你的账号及所有相关数据，此操作无法撤销。
        </p>
        <DoodleButton
          className="mt-4"
          loading={deleteAccountMutation.isPending}
          onClick={handleDeleteAccount}
          size="sm"
          tone="red"
        >
          {deleteAccountMutation.isPending ? "删除中…" : "删除账号"}
        </DoodleButton>
      </DoodleCard>
    </div>
  );
}
