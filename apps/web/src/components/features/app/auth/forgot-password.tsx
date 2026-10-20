import type { ResetPasswordEmailFormData } from "@papergenerals/common";
import { useState } from "react";
import { useIntlayer } from "react-intlayer";
import { toast } from "sonner";
import { DoodleButton } from "@/components/doodle";
import { useLocalizedNavigate } from "@/hooks/use-localized-navigate";
import { authClient } from "@/lib/auth-client";
import { useAuthErrors } from "@/lib/auth-errors";
import { AuthCard, AuthLink, GuestLink, MailNote } from "./auth-card";
import { ForgotPasswordEmail } from "./forgot-password-email";
import { captchaFetchOptions, useTurnstile } from "./turnstile-widget";

export const ForgotPassword = () => {
  const c = useIntlayer("auth");
  const navigate = useLocalizedNavigate();
  const { authError, thrownError } = useAuthErrors();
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
        toast.error(authError(error, c.signIn.codeFailed.value));
      } else {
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
          <DoodleButton block onClick={() => setEmailSent(false)} tone="ghost">
            {c.forgot.resend}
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
        <DoodleButton block loading={isPending} tone="red" type="submit">
          {isPending ? c.sending : c.signIn.sendCode}
        </DoodleButton>
      </ForgotPasswordEmail>
      <GuestLink className="mt-6" />
    </AuthCard>
  );
};
