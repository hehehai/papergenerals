import { useIntlayer } from "react-intlayer";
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
  const c = useIntlayer("feedback");
  const actions = useFeedbackActions();

  const handleDelete = () => {
    confirmDialog.openWithPayload({
      title: c.deleteTitle.value,
      description: c.deleteConfirm({
        title: <strong key="title">{feedback.title}</strong>,
      }),
      confirmText: c.delete.value,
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
          {c.edit}
        </DoodleButton>
      )}
      <DoodleButton
        icon={<span className="i-hugeicons-delete-03 size-full" />}
        onClick={handleDelete}
        size="xs"
        tone="ghost"
      >
        {c.delete}
      </DoodleButton>
    </div>
  );
}
