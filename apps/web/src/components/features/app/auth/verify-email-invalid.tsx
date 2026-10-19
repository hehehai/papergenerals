import { useState } from "react";
import { useIntlayer } from "react-intlayer";
import { toast } from "sonner";
import { DoodleButton } from "@/components/doodle";
import { authClient } from "@/lib/auth-client";
import { useAuthErrors } from "@/lib/auth-errors";
import { AuthCard, AuthLink, GuestLink, MailNote } from "./auth-card";

interface VerifyEmailInvalidProps {
  email?: string;
}

export const VerifyEmailInvalid = ({ email }: VerifyEmailInvalidProps) => {
  const c = useIntlayer("auth");
  const { authError, thrownError } = useAuthErrors();
  const [isPending, setIsPending] = useState(false);
  const [isResent, setIsResent] = useState(false);

  const handleResend = async () => {
    if (!email) return;

    setIsPending(true);
    try {
      const { error } = await authClient.emailOtp.sendVerificationOtp({
        email,
        type: "email-verification",
      });
      if (error) {
        toast.error(authError(error, c.verify.failed.value));
      } else {
        setIsResent(true);
        toast.success(c.verify.sent.value);
      }
    } catch (err) {
      toast.error(thrownError(err, c.verify.failed.value));
    } finally {
      setIsPending(false);
    }
  };

  if (isResent) {
    return (
      <AuthCard
        description={c.verify.resentDescription({
          email: (
            <strong className="font-medium text-ink" key="email">
              {email}
            </strong>
          ),
        })}
        footer={
          <p>
            {c.alreadyVerified}
            <AuthLink to="/signin">{c.toSignIn}</AuthLink>
          </p>
        }
        title={c.verify.resentTitle}
      >
        <MailNote />
      </AuthCard>
    );
  }

  return (
    <AuthCard
      description={c.verify.invalidDescription}
      footer={
        <p>
          {c.alreadyVerified}
          <AuthLink to="/signin">{c.toSignIn}</AuthLink>
        </p>
      }
      title={c.verify.invalidTitle}
    >
      {email && (
        <DoodleButton
          block
          loading={isPending}
          onClick={handleResend}
          tone="red"
        >
          {isPending ? c.sending : c.verify.resend}
        </DoodleButton>
      )}
      <GuestLink className={email ? "mt-6" : undefined} />
    </AuthCard>
  );
};
