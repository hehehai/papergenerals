import { useEffect, useMemo, useState } from "react";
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
import type { FeedbackRow } from "./types";
import { useFeedbackActions } from "./use-submit-actions";

interface EditFeedbackDialogProps {
  submission: FeedbackRow | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function EditFeedbackDialog({
  submission,
  open,
  onOpenChange,
}: EditFeedbackDialogProps) {
  const actions = useFeedbackActions();
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [snapshots, setSnapshots] = useState<string[]>([""]);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (submission) {
      setTitle(submission.title);
      setContent(submission.content ?? "");
      setSnapshots(
        submission.snapshots?.length ? submission.snapshots.slice(0, 3) : [""]
      );
      setErrors({});
    }
  }, [submission]);

  const canAddSnapshot = useMemo(
    () => snapshots.length < 3 && snapshots.every((value) => value.trim()),
    [snapshots]
  );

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

    const cleanSnapshots = snapshots.filter((value) => value.trim());
    if (cleanSnapshots.length > 3) {
      nextErrors.snapshots = "最多只能添加 3 张截图";
    }
    cleanSnapshots.forEach((url, index) => {
      try {
        new URL(url);
      } catch {
        nextErrors[`snapshot-${index}`] = "链接格式不正确";
      }
    });

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!(submission && validate())) return;

    await actions.update.mutateAsync({
      id: submission.id,
      title: title.trim(),
      content: content.trim(),
      snapshots: snapshots.filter((value) => value.trim()),
    });

    onOpenChange(false);
  };

  if (!submission) return null;
  const isPending = submission.status === "PENDING";

  return (
    <Dialog onOpenChange={onOpenChange} open={open}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>编辑反馈</DialogTitle>
          <DialogDescription>
            {isPending
              ? "反馈还在处理中，可以随时修改。"
              : "这条反馈已有回复，修改后回复仍会保留。"}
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
              id="feedback-title"
              maxLength={200}
              onChange={(event) => setTitle(event.target.value)}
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
              id="feedback-content"
              maxLength={2000}
              onChange={(event) => setContent(event.target.value)}
              rows={4}
              value={content}
            />
            {errors.content && <PencilError>{errors.content}</PencilError>}
          </div>

          <div className="flex flex-col gap-1.5">
            <PaperLabel>截图（选填）</PaperLabel>
            <div className="flex flex-col gap-1.5">
              {snapshots.map((value, index) => (
                <div className="flex items-center gap-2" key={index}>
                  <DoodleInput
                    aria-label={`截图 ${index + 1} 链接`}
                    frameClassName="min-w-0 flex-1"
                    onChange={(event) => {
                      const next = [...snapshots];
                      next[index] = event.target.value;
                      setSnapshots(next);
                    }}
                    placeholder="https://images.example.com/screenshot.jpg"
                    value={value}
                  />
                  {snapshots.length > 1 && (
                    <DoodleButton
                      aria-label={`删除截图 ${index + 1}`}
                      onClick={() => {
                        setSnapshots((prev) =>
                          prev.filter((_, i) => i !== index)
                        );
                      }}
                      size="sm"
                      tone="ghost"
                    >
                      删除
                    </DoodleButton>
                  )}
                </div>
              ))}
            </div>
            {errors.snapshots && <PencilError>{errors.snapshots}</PencilError>}
            {snapshots.map((_, index) => {
              const errorKey = `snapshot-${index}`;
              if (!errors[errorKey]) return null;
              return (
                <PencilError key={errorKey}>
                  截图 {index + 1}：{errors[errorKey]}
                </PencilError>
              );
            })}
            {canAddSnapshot && (
              <DoodleButton
                onClick={() => setSnapshots((prev) => [...prev, ""])}
                size="sm"
              >
                添加截图
              </DoodleButton>
            )}
          </div>

          <DialogFooter className="border-ink/15 border-t-2 border-dashed bg-transparent">
            <DoodleButton
              onClick={() => onOpenChange(false)}
              size="sm"
              tone="ghost"
            >
              取消
            </DoodleButton>
            <DoodleButton
              loading={actions.update.isPending}
              size="sm"
              tone="red"
              type="submit"
            >
              {actions.update.isPending ? "保存中…" : "保存修改"}
            </DoodleButton>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
