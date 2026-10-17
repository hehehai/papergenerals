import { confirmDialog } from "@/components/shared/confirm-dialog";
import { Button } from "@/components/ui/button";
import type { FeedbackRow } from "./types";
import { useFeedbackActions } from "./use-submit-actions";

interface FeedbackRowActionsProps {
  feedback: FeedbackRow;
  onEdit: (feedback: FeedbackRow) => void;
}

export function FeedbackRowActions({
  feedback,
  onEdit,
}: FeedbackRowActionsProps) {
  const actions = useFeedbackActions();

  const handleDelete = () => {
    confirmDialog.openWithPayload({
      title: "删除反馈",
      description: (
        <>
          确定要删除「<strong>{feedback.title}</strong>」吗？删除后无法恢复。
        </>
      ),
      confirmText: "删除",
      variant: "destructive",
      onConfirm: async () => {
        await actions.remove.mutateAsync({ id: feedback.id });
      },
    });
  };

  const canEdit = feedback.status === "PENDING";

  return (
    <div className="flex items-center justify-end gap-1.5">
      {canEdit && (
        <Button onClick={() => onEdit(feedback)} size="sm" variant="outline">
          <span className="i-hugeicons-pencil-edit-02 size-3.5" />
          编辑
        </Button>
      )}
      <Button onClick={handleDelete} size="sm" variant="outline">
        <span className="i-hugeicons-delete-03 size-3.5" />
        删除
      </Button>
    </div>
  );
}
