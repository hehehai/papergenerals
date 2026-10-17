import { useState } from "react";
import { toast } from "sonner";
import {
  DoodleButton,
  DoodleInput,
  PaperPlane,
  StickyNote,
} from "@/components/doodle";
import { PaperField } from "@/components/features/common/form/paper-field";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { authClient } from "@/lib/auth-client";
import { getAuthErrorMessage, getThrownErrorMessage } from "@/lib/auth-errors";
import { changeEmailDialog } from "@/stores/handlers";

export function ChangeEmailDialog() {
  return (
    <Dialog<{ currentEmail: string }> handle={changeEmailDialog}>
      {({ payload }) => payload && <ChangeEmailContent />}
    </Dialog>
  );
}

function ChangeEmailContent() {
  const [newEmail, setNewEmail] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [emailSent, setEmailSent] = useState(false);

  const handleSendVerification = async () => {
    if (!newEmail) {
      toast.error("请输入新邮箱");
      return;
    }

    setIsSending(true);
    try {
      const { error } = await authClient.changeEmail({
        newEmail,
        callbackURL: "/",
      });

      if (error) {
        toast.error(getAuthErrorMessage(error, "验证邮件发送失败，请稍后再试"));
      } else {
        setEmailSent(true);
        toast.success("验证邮件已发送到新邮箱");
      }
    } catch (err) {
      toast.error(getThrownErrorMessage(err, "验证邮件发送失败，请稍后再试"));
    } finally {
      setIsSending(false);
    }
  };

  const handleClose = () => {
    changeEmailDialog.close();
    setNewEmail("");
    setEmailSent(false);
  };

  if (emailSent) {
    return (
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>查收邮件</DialogTitle>
          <DialogDescription>
            验证链接已发送至 <strong>{newEmail}</strong>
            ，点击邮件中的链接即可完成邮箱修改。
          </DialogDescription>
        </DialogHeader>
        <div className="flex justify-center py-4">
          <StickyNote
            className="flex items-center gap-3 text-2xl"
            rotate={-3}
            tone="blue"
          >
            <PaperPlane className="w-12" />
            去邮箱看看吧
          </StickyNote>
        </div>
        <DialogFooter className="border-ink/15 border-t-2 border-dashed bg-transparent">
          <DoodleButton onClick={handleClose} size="sm" tone="ghost">
            关闭
          </DoodleButton>
        </DialogFooter>
      </DialogContent>
    );
  }

  return (
    <DialogContent className="sm:max-w-md">
      <DialogHeader>
        <DialogTitle>修改邮箱</DialogTitle>
        <DialogDescription>
          输入新的邮箱地址，我们会发送一封验证邮件来确认修改。
        </DialogDescription>
      </DialogHeader>
      <div className="space-y-4 py-4">
        <PaperField htmlFor="new-email" label="新邮箱">
          <DoodleInput
            autoComplete="email"
            id="new-email"
            onChange={(e) => setNewEmail(e.target.value)}
            placeholder="输入新邮箱"
            type="email"
            value={newEmail}
          />
        </PaperField>
      </div>
      <DialogFooter className="border-ink/15 border-t-2 border-dashed bg-transparent">
        <DoodleButton onClick={handleClose} size="sm" tone="ghost">
          取消
        </DoodleButton>
        <DoodleButton
          disabled={!newEmail || isSending}
          onClick={handleSendVerification}
          size="sm"
          tone="red"
        >
          {isSending ? "发送中…" : "发送验证邮件"}
        </DoodleButton>
      </DialogFooter>
    </DialogContent>
  );
}
