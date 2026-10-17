import { confirmDialog } from "@/components/shared/confirm-dialog";
import { DoodleButton } from "@/components/doodle";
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
    <div className="flex shrink-0 items-center justify-end gap-2">
      {canEdit && (
        <DoodleButton
          icon={<span className="i-hugeicons-pencil-edit-02 size-full" />}
          onClick={() => onEdit(feedback)}
          size="xs"
        >
          编辑
        </DoodleButton>
      )}
      <DoodleButton
        icon={<span className="i-hugeicons-delete-03 size-full" />}
        onClick={handleDelete}
        size="xs"
        tone="ghost"
      >
        删除
      </DoodleButton>
    </div>
  );
}
