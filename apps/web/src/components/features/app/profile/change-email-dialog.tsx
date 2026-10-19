import { useState } from "react";
import { useIntlayer } from "react-intlayer";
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
import { useAuthErrors } from "@/lib/auth-errors";
import { useLocalizedPath } from "@/lib/i18n";
import { changeEmailDialog } from "@/stores/handlers";

export function ChangeEmailDialog() {
  return (
    <Dialog<{ currentEmail: string }> handle={changeEmailDialog}>
      {({ payload }) => payload && <ChangeEmailContent />}
    </Dialog>
  );
}

function ChangeEmailContent() {
  const c = useIntlayer("account-profile");
  const { authError, thrownError } = useAuthErrors();
  const localizedPath = useLocalizedPath();
  const [newEmail, setNewEmail] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [emailSent, setEmailSent] = useState(false);

  const handleSendVerification = async () => {
    if (!newEmail) {
      toast.error(c.changeEmail.enterEmail.value);
      return;
    }

    setIsSending(true);
    try {
      const { error } = await authClient.changeEmail({
        newEmail,
        callbackURL: localizedPath("/"),
      });

      if (error) {
        toast.error(authError(error, c.verifyMailFailed.value));
      } else {
        setEmailSent(true);
        toast.success(c.changeEmail.sent.value);
      }
    } catch (err) {
      toast.error(thrownError(err, c.verifyMailFailed.value));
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
          <DialogTitle>{c.checkMail}</DialogTitle>
          <DialogDescription>
            {c.changeEmail.sentDescription({
              email: <strong key="email">{newEmail}</strong>,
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
        <DialogTitle>{c.changeEmail.title}</DialogTitle>
        <DialogDescription>{c.changeEmail.description}</DialogDescription>
      </DialogHeader>
      <div className="space-y-4 py-4">
        <PaperField htmlFor="new-email" label={c.changeEmail.newEmail}>
          <DoodleInput
            autoComplete="email"
            id="new-email"
            onChange={(e) => setNewEmail(e.target.value)}
            placeholder={c.changeEmail.placeholder.value}
            type="email"
            value={newEmail}
          />
        </PaperField>
      </div>
      <DialogFooter className="border-ink/15 border-t-2 border-dashed bg-transparent">
        <DoodleButton onClick={handleClose} size="sm" tone="ghost">
          {c.cancel}
        </DoodleButton>
        <DoodleButton
          disabled={!newEmail || isSending}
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
