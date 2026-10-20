import type { ResetPasswordEmailFormData } from "@papergenerals/common";
import { useState } from "react";
import { useIntlayer } from "react-intlayer";
import { toast } from "sonner";
import { DoodleButton } from "@/components/doodle";
import { useCooldown } from "@/hooks/use-cooldown";
import { useLocalizedNavigate } from "@/hooks/use-localized-navigate";
import { authClient } from "@/lib/auth-client";
import { retryAfterOf, useAuthErrors } from "@/lib/auth-errors";
import { AuthCard, AuthLink, GuestLink, MailNote } from "./auth-card";
import { ForgotPasswordEmail } from "./forgot-password-email";
import { captchaFetchOptions, useTurnstile } from "./turnstile-widget";

export const ForgotPassword = () => {
  const c = useIntlayer("auth");
  const navigate = useLocalizedNavigate();
  const { authError, thrownError, resendIn } = useAuthErrors();
  // One code per address per minute (server: send-limits.ts).
  const cooldown = useCooldown();
  const [emailSent, setEmailSent] = useState(false);
  const [email, setEmail] = useState("");
  const [isPending, setIsPending] = useState(false);
  const turnstile = useTurnstile();

  const handleEmailSubmit = async (data: ResetPasswordEmailFormData) => {
    setEmail(data.email);
    setIsPending(true);

    try {
      const token = await turnstile.getToken();
      if (token === null) return;
      const { error } = await authClient.emailOtp.sendVerificationOtp({
        email: data.email,
        type: "forget-password",
        fetchOptions: captchaFetchOptions(token),
      });
      if (error) {
        const wait = retryAfterOf(error);
        if (wait) cooldown.start(wait);
        toast.error(authError(error, c.signIn.codeFailed.value));
      } else {
        cooldown.start(60);
        setEmailSent(true);
        toast.success(c.signIn.codeSent.value);
      }
    } catch (err) {
      toast.error(thrownError(err, c.signIn.codeFailed.value));
    } finally {
      setIsPending(false);
      turnstile.consumeToken();
    }
  };

  // Show email sent confirmation
  if (emailSent) {
    return (
      <AuthCard
        description={c.forgot.sentDescription({
          email: (
            <strong className="font-medium text-ink" key="email">
              {email}
            </strong>
          ),
        })}
        footer={
          <p>
            {c.rememberedIt}
            <AuthLink to="/signin">{c.toSignIn}</AuthLink>
          </p>
        }
        title={c.forgot.sentTitle}
      >
        <MailNote />
        <div className="space-y-3">
          <DoodleButton
            block
            onClick={() =>
              navigate({ to: "/signin", search: { mode: "email-otp" } })
            }
            tone="red"
          >
            {c.toSignIn}
          </DoodleButton>
          <DoodleButton
            block
            disabled={cooldown.remaining > 0}
            onClick={() => setEmailSent(false)}
            tone="ghost"
          >
            {cooldown.remaining > 0
              ? resendIn(cooldown.remaining)
              : c.forgot.resend}
          </DoodleButton>
        </div>
      </AuthCard>
    );
  }

  // Show email input form
  return (
    <AuthCard
      description={c.forgot.description}
      footer={
        <p>
          {c.rememberedIt}
          <AuthLink to="/signin">{c.toSignIn}</AuthLink>
        </p>
      }
      title={c.forgot.title}
    >
      <ForgotPasswordEmail onSubmit={handleEmailSubmit}>
        {turnstile.widget}
        <DoodleButton
          block
          disabled={cooldown.remaining > 0}
          loading={isPending}
          tone="red"
          type="submit"
        >
          {isPending
            ? c.sending
            : cooldown.remaining > 0
              ? resendIn(cooldown.remaining)
              : c.signIn.sendCode}
        </DoodleButton>
      </ForgotPasswordEmail>
      <GuestLink className="mt-6" />
    </AuthCard>
  );
};
