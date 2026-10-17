import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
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
      toast.success("反馈已提交，感谢你的建议！");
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
      nextErrors.title = "请填写标题";
    } else if (title.length > 200) {
      nextErrors.title = "标题不能超过 200 个字符";
    }

    if (!content.trim()) {
      nextErrors.content = "请填写内容";
    } else if (content.length > 2000) {
      nextErrors.content = "内容不能超过 2000 个字符";
    }

    const cleanSnapshots = snapshots.map((value) => value?.trim() ?? "");
    const filledSnapshots = cleanSnapshots.filter(Boolean);
    if (filledSnapshots.length > 3) {
      nextErrors.snapshots = "最多只能上传 3 张截图";
    }
    cleanSnapshots.forEach((url, index) => {
      if (!url) return;
      try {
        new URL(url);
      } catch {
        nextErrors[`snapshot-${index}`] = "链接格式不正确";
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
        <DialogTitle>意见反馈</DialogTitle>
        <DialogDescription>
          遇到问题，或者有想要的新玩法？告诉我们吧。
        </DialogDescription>
      </DialogHeader>

      <form className="space-y-4" onSubmit={handleSubmit}>
        <div className="flex flex-col gap-1.5">
          <PaperLabel htmlFor="feedback-title">
            标题{" "}
            <span aria-hidden="true" className="text-crayon-red">
              *
            </span>
          </PaperLabel>
          <DoodleInput
            aria-invalid={!!errors.title}
            id="feedback-title"
            maxLength={200}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="一句话概括你的想法"
            value={title}
          />
          {errors.title && <PencilError>{errors.title}</PencilError>}
        </div>

        <div className="flex flex-col gap-1.5">
          <PaperLabel htmlFor="feedback-content">
            内容{" "}
            <span aria-hidden="true" className="text-crayon-red">
              *
            </span>
          </PaperLabel>
          <DoodleTextarea
            aria-invalid={!!errors.content}
            id="feedback-content"
            maxLength={2000}
            onChange={(event) => setContent(event.target.value)}
            placeholder="详细说说你遇到的问题或希望改进的地方…"
            rows={4}
            value={content}
          />
          {errors.content && <PencilError>{errors.content}</PencilError>}
        </div>

        <div className="flex flex-col gap-1.5">
          <MediaCarouselUpload
            addLabel="添加"
            disabled={mutation.isPending}
            label="截图（选填）"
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
                截图 {index + 1}：{errors[key]}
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
            {mutation.isPending ? "提交中…" : "提交反馈"}
          </DoodleButton>
        </DialogFooter>
      </form>
    </>
  );
}
