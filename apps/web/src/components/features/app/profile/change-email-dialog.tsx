import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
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
        <div className="flex items-center justify-center py-6">
          <div className="flex size-16 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/30">
            <span className="i-hugeicons-mail-send-01 size-8 text-green-600 dark:text-green-400" />
          </div>
        </div>
        <DialogFooter>
          <Button onClick={handleClose} variant="outline">
            关闭
          </Button>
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
        <Field>
          <FieldLabel htmlFor="new-email">新邮箱</FieldLabel>
          <Input
            autoComplete="email"
            id="new-email"
            onChange={(e) => setNewEmail(e.target.value)}
            placeholder="输入新邮箱"
            type="email"
            value={newEmail}
          />
        </Field>
      </div>
      <DialogFooter>
        <Button onClick={handleClose} type="button" variant="outline">
          取消
        </Button>
        <Button
          disabled={!newEmail || isSending}
          onClick={handleSendVerification}
        >
          {isSending ? "发送中…" : "发送验证邮件"}
        </Button>
      </DialogFooter>
    </DialogContent>
  );
}
