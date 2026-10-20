import { useState } from "react";
import { useIntlayer } from "react-intlayer";
import { toast } from "sonner";
import { DoodleButton } from "@/components/doodle";
import { useCooldown } from "@/hooks/use-cooldown";
import { authClient } from "@/lib/auth-client";
import { retryAfterOf, useAuthErrors } from "@/lib/auth-errors";
import { AuthCard, AuthLink, GuestLink, MailNote } from "./auth-card";
import { captchaFetchOptions, useTurnstile } from "./turnstile-widget";

interface VerifyEmailInvalidProps {
  email?: string;
}

export const VerifyEmailInvalid = ({ email }: VerifyEmailInvalidProps) => {
  const c = useIntlayer("auth");
  const { authError, thrownError, resendIn } = useAuthErrors();
  const cooldown = useCooldown();
  const [isPending, setIsPending] = useState(false);
  const [isResent, setIsResent] = useState(false);
  const turnstile = useTurnstile();

  const handleResend = async () => {
    if (!email) return;

    setIsPending(true);
    try {
      const token = await turnstile.getToken();
      if (token === null) return;
      const { error } = await authClient.emailOtp.sendVerificationOtp({
        email,
        type: "email-verification",
        fetchOptions: captchaFetchOptions(token),
      });
      if (error) {
        const wait = retryAfterOf(error);
        if (wait) cooldown.start(wait);
        toast.error(authError(error, c.verify.failed.value));
      } else {
        setIsResent(true);
        toast.success(c.verify.sent.value);
      }
    } catch (err) {
      toast.error(thrownError(err, c.verify.failed.value));
    } finally {
      setIsPending(false);
      turnstile.consumeToken();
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
      {email && turnstile.widget}
      {email && (
        <DoodleButton
          block
          disabled={cooldown.remaining > 0}
          loading={isPending}
          onClick={handleResend}
          tone="red"
        >
          {isPending
            ? c.sending
            : cooldown.remaining > 0
              ? resendIn(cooldown.remaining)
              : c.verify.resend}
        </DoodleButton>
      )}
      <GuestLink className={email ? "mt-6" : undefined} />
    </AuthCard>
  );
};
