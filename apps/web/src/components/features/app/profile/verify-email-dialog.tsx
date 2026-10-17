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
import { authClient } from "@/lib/auth-client";
import { getAuthErrorMessage, getThrownErrorMessage } from "@/lib/auth-errors";
import { verifyEmailDialog } from "@/stores/handlers";

export function VerifyEmailDialog() {
  return (
    <Dialog<{ email: string }> handle={verifyEmailDialog}>
      {({ payload }) => payload && <VerifyEmailContent email={payload.email} />}
    </Dialog>
  );
}

function VerifyEmailContent({ email }: { email: string }) {
  const [isSending, setIsSending] = useState(false);
  const [emailSent, setEmailSent] = useState(false);

  const handleSendVerification = async () => {
    if (!email) {
      toast.error("未找到邮箱地址");
      return;
    }

    setIsSending(true);
    try {
      const { error } = await authClient.sendVerificationEmail({
        email,
        callbackURL: "/",
      });

      if (error) {
        toast.error(getAuthErrorMessage(error, "验证邮件发送失败，请稍后再试"));
      } else {
        setEmailSent(true);
        toast.success("验证邮件已发送");
      }
    } catch (err) {
      toast.error(getThrownErrorMessage(err, "验证邮件发送失败，请稍后再试"));
    } finally {
      setIsSending(false);
    }
  };

  const handleClose = () => {
    verifyEmailDialog.close();
    setEmailSent(false);
  };

  if (emailSent) {
    return (
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>查收邮件</DialogTitle>
          <DialogDescription>
            验证链接已发送至 <strong>{email}</strong>
            ，点击邮件中的链接即可完成验证。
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
        <DialogTitle>验证邮箱</DialogTitle>
        <DialogDescription>
          你的邮箱 <strong>{email}</strong>{" "}
          还没有验证，点击下方按钮获取验证链接。
        </DialogDescription>
      </DialogHeader>
      <div className="flex items-center justify-center py-6">
        <div className="flex size-16 items-center justify-center rounded-full bg-yellow-100 dark:bg-yellow-900/30">
          <span className="i-hugeicons-mail-02 size-8 text-yellow-600 dark:text-yellow-400" />
        </div>
      </div>
      <DialogFooter>
        <Button onClick={handleClose} type="button" variant="outline">
          取消
        </Button>
        <Button disabled={isSending} onClick={handleSendVerification}>
          {isSending ? "发送中…" : "发送验证邮件"}
        </Button>
      </DialogFooter>
    </DialogContent>
  );
}
