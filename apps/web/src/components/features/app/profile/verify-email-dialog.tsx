import { useState } from "react";
import { useIntlayer } from "react-intlayer";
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
import { useAuthErrors } from "@/lib/auth-errors";
import { useLocalizedPath } from "@/lib/i18n";
import { verifyEmailDialog } from "@/stores/handlers";
import { captchaFetchOptions, useTurnstile } from "../auth/turnstile-widget";

export function VerifyEmailDialog() {
  return (
    <Dialog<{ email: string }> handle={verifyEmailDialog}>
      {({ payload }) => payload && <VerifyEmailContent email={payload.email} />}
    </Dialog>
  );
}

function VerifyEmailContent({ email }: { email: string }) {
  const c = useIntlayer("account-profile");
  const { authError, thrownError } = useAuthErrors();
  const localizedPath = useLocalizedPath();
  const [isSending, setIsSending] = useState(false);
  const [emailSent, setEmailSent] = useState(false);
  const turnstile = useTurnstile();

  const handleSendVerification = async () => {
    if (!email) {
      toast.error(c.verifyEmail.noEmail.value);
      return;
    }

    setIsSending(true);
    try {
      const token = await turnstile.getToken();
      if (token === null) return;
      const { error } = await authClient.sendVerificationEmail({
        email,
        callbackURL: localizedPath("/"),
        fetchOptions: captchaFetchOptions(token),
      });

      if (error) {
        toast.error(authError(error, c.verifyMailFailed.value));
      } else {
        setEmailSent(true);
        toast.success(c.verifyEmail.sent.value);
      }
    } catch (err) {
      toast.error(thrownError(err, c.verifyMailFailed.value));
    } finally {
      setIsSending(false);
      turnstile.consumeToken();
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
          <DialogTitle>{c.checkMail}</DialogTitle>
          <DialogDescription>
            {c.verifyEmail.sentDescription({
              email: <strong key="email">{email}</strong>,
            })}
          </DialogDescription>
        </DialogHeader>
        <div className="flex justify-center py-4">
          <StickyNote
            className="flex items-center gap-3 text-2xl"
            rotate={-3}
            tone="blue"
          >
            <PaperPlane className="w-12" />
            {c.goCheckMail}
          </StickyNote>
        </div>
        <DialogFooter className="border-ink/15 border-t-2 border-dashed bg-transparent">
          <DoodleButton onClick={handleClose} size="sm" tone="ghost">
            {c.close}
          </DoodleButton>
        </DialogFooter>
      </DialogContent>
    );
  }

  return (
    <DialogContent className="sm:max-w-md">
      <DialogHeader>
        <DialogTitle>{c.verifyEmail.title}</DialogTitle>
        <DialogDescription>
          {c.verifyEmail.description({
            email: <strong key="email">{email}</strong>,
          })}
        </DialogDescription>
      </DialogHeader>
      <div className="flex justify-center py-4">
        <StickyNote
          className="flex items-center gap-3 text-2xl"
          rotate={-3}
          tone="yellow"
        >
          <PaperPlane className="w-12" />
          {c.verifyEmail.almost}
        </StickyNote>
      </div>
      {turnstile.widget}
      <DialogFooter className="border-ink/15 border-t-2 border-dashed bg-transparent">
        <DoodleButton onClick={handleClose} size="sm" tone="ghost">
          {c.cancel}
        </DoodleButton>
        <DoodleButton
          disabled={isSending}
          onClick={handleSendVerification}
          size="sm"
          tone="red"
        >
          {isSending ? c.sending : c.sendVerification}
        </DoodleButton>
      </DialogFooter>
    </DialogContent>
  );
}
