import { useState } from "react";
import { toast } from "sonner";
import { DoodleButton, PaperPlane, StickyNote } from "@/components/doodle";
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
        <DialogTitle>验证邮箱</DialogTitle>
        <DialogDescription>
          你的邮箱 <strong>{email}</strong>{" "}
          还没有验证，点击下方按钮获取验证链接。
        </DialogDescription>
      </DialogHeader>
      <div className="flex justify-center py-4">
        <StickyNote
          className="flex items-center gap-3 text-2xl"
          rotate={-3}
          tone="yellow"
        >
          <PaperPlane className="w-12" />
          还差一步
        </StickyNote>
      </div>
      <DialogFooter className="border-ink/15 border-t-2 border-dashed bg-transparent">
        <DoodleButton onClick={handleClose} size="sm" tone="ghost">
          取消
        </DoodleButton>
        <DoodleButton
          disabled={isSending}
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
