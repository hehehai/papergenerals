import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useIntlayer } from "react-intlayer";
import { toast } from "sonner";
import { MediaCarouselUpload } from "@/components/features/common/media/media-carousel-upload";
import { DoodleButton, DoodleInput, DoodleTextarea } from "@/components/doodle";
import {
  PaperLabel,
  PencilError,
} from "@/components/features/common/form/paper-field";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { client, orpc } from "@/lib/orpc";
import { feedbackDialog } from "@/stores/handlers";

export function FeedbackDialog() {
  return (
    <Dialog handle={feedbackDialog}>
      <DialogContent className="sm:max-w-md">
        <FeedbackDialogContent />
      </DialogContent>
    </Dialog>
  );
}

function FeedbackDialogContent() {
  const c = useIntlayer("feedback");
  const { form: f, errors: e } = c;
  const queryClient = useQueryClient();
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [snapshots, setSnapshots] = useState<Array<string | null>>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const mutation = useMutation({
    mutationFn: (input: {
      title: string;
      content: string;
      snapshots: string[];
    }) => client.app.feedback.create(input),
    onSuccess: () => {
      toast.success(c.submitted.value);
      queryClient.invalidateQueries({
        queryKey: orpc.app.feedback.list.key(),
      });
      resetForm();
      feedbackDialog.close();
    },
  });

  const resetForm = () => {
    setTitle("");
    setContent("");
    setSnapshots([]);
    setErrors({});
  };

  const validate = () => {
    const nextErrors: Record<string, string> = {};

    if (!title.trim()) {
      nextErrors.title = e.titleRequired.value;
    } else if (title.length > 200) {
      nextErrors.title = e.titleTooLong.value;
    }

    if (!content.trim()) {
      nextErrors.content = e.contentRequired.value;
    } else if (content.length > 2000) {
      nextErrors.content = e.contentTooLong.value;
    }

    const cleanSnapshots = snapshots.map((value) => value?.trim() ?? "");
    const filledSnapshots = cleanSnapshots.filter(Boolean);
    if (filledSnapshots.length > 3) {
      nextErrors.snapshots = e.tooManyScreenshots.value;
    }
    cleanSnapshots.forEach((url, index) => {
      if (!url) return;
      try {
        new URL(url);
      } catch {
        nextErrors[`snapshot-${index}`] = e.badUrl.value;
      }
    });

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!validate()) return;

    mutation.mutate({
      title: title.trim(),
      content: content.trim(),
      snapshots: snapshots.map((value) => value?.trim() ?? "").filter(Boolean),
    });
  };

  return (
    <>
      <DialogHeader>
        <DialogTitle>{f.newTitle}</DialogTitle>
        <DialogDescription>{f.newDescription}</DialogDescription>
      </DialogHeader>

      <form className="space-y-4" onSubmit={handleSubmit}>
        <div className="flex flex-col gap-1.5">
          <PaperLabel htmlFor="feedback-title">
            {f.title}{" "}
            <span aria-hidden="true" className="text-crayon-red">
              *
            </span>
          </PaperLabel>
          <DoodleInput
            aria-invalid={!!errors.title}
            id="feedback-title"
            maxLength={200}
            onChange={(event) => setTitle(event.target.value)}
            placeholder={f.titlePlaceholder.value}
            value={title}
          />
          {errors.title && <PencilError>{errors.title}</PencilError>}
        </div>

        <div className="flex flex-col gap-1.5">
          <PaperLabel htmlFor="feedback-content">
            {f.content}{" "}
            <span aria-hidden="true" className="text-crayon-red">
              *
            </span>
          </PaperLabel>
          <DoodleTextarea
            aria-invalid={!!errors.content}
            id="feedback-content"
            maxLength={2000}
            onChange={(event) => setContent(event.target.value)}
            placeholder={f.contentPlaceholder.value}
            rows={4}
            value={content}
          />
          {errors.content && <PencilError>{errors.content}</PencilError>}
        </div>

        <div className="flex flex-col gap-1.5">
          <MediaCarouselUpload
            addLabel={f.add.value}
            disabled={mutation.isPending}
            label={f.screenshots.value}
            maxItems={3}
            mediaType="image"
            onChange={setSnapshots}
            value={snapshots}
          />
          {errors.snapshots && <PencilError>{errors.snapshots}</PencilError>}
          {snapshots.map((_, index) => {
            const key = `snapshot-${index}`;
            if (!errors[key]) return null;
            return (
              <PencilError key={key}>
                {f.screenshotError({ n: index + 1, error: errors[key] })}
              </PencilError>
            );
          })}
        </div>

        <DialogFooter className="border-ink/15 border-t-2 border-dashed bg-transparent">
          <DoodleButton
            loading={mutation.isPending}
            size="sm"
            tone="red"
            type="submit"
          >
            {mutation.isPending ? f.submitting : f.submit}
          </DoodleButton>
        </DialogFooter>
      </form>
    </>
  );
}
