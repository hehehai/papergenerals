import type { SignUpFormData } from "@papergenerals/common";
import { useRef, useState } from "react";
import { useIntlayer } from "react-intlayer";
import { toast } from "sonner";
import { DoodleButton, DoodleDivider } from "@/components/doodle";
import { useLocalizedNavigate } from "@/hooks/use-localized-navigate";
import { authClient } from "@/lib/auth-client";
import { useAuthErrors } from "@/lib/auth-errors";
import { turnstileSiteKey } from "@/lib/turnstile";
import { AuthCard, AuthLink, GuestLink } from "./auth-card";
import { SigninThirdAuth } from "./signin-third-auth";
import { SignupForm } from "./signup-form";
import { type TurnstileHandle, TurnstileWidget } from "./turnstile-widget";

export const SignUp = () => {
  const c = useIntlayer("auth");
  const navigate = useLocalizedNavigate();
  const { authError, thrownError } = useAuthErrors();
  const [isPending, setIsPending] = useState(false);
  // Turnstile token (sent as x-captcha-response; checked by Better Auth).
  const [captcha, setCaptcha] = useState<string | null>(null);
  const turnstile = useRef<TurnstileHandle>(null);
  const waitingForCaptcha = !!turnstileSiteKey && !captcha;

  const handleSubmit = async (data: SignUpFormData) => {
    if (waitingForCaptcha) {
      toast.info(c.signUp.waitRobot.value);
      return;
    }
    setIsPending(true);

    try {
      const { error } = await authClient.signUp.email({
        email: data.email,
        password: data.password,
        name: data.name.trim(),
        image: data.image || "",
        fetchOptions: captcha
          ? { headers: { "x-captcha-response": captcha } }
          : undefined,
      });
      if (error) {
        toast.error(authError(error, c.signUp.failed.value));
      } else {
        toast.success(c.signUp.done.value);
        navigate({ to: "/" });
      }
    } catch (err) {
      toast.error(thrownError(err, c.signUp.failed.value));
    } finally {
      setIsPending(false);
      // Turnstile tokens are single-use.
      turnstile.current?.reset();
    }
  };

  return (
    <AuthCard
      description={c.signUp.description}
      footer={
        <p>
          {c.signUp.haveAccount}
          <AuthLink to="/signin">{c.toSignIn}</AuthLink>
        </p>
      }
      title={c.signUp.title}
    >
      <SignupForm onSubmit={handleSubmit}>
        <TurnstileWidget action="signup" onToken={setCaptcha} ref={turnstile} />
        <DoodleButton
          block
          disabled={waitingForCaptcha}
          loading={isPending}
          tone="red"
          type="submit"
        >
          {isPending
            ? c.signUp.submitting
            : waitingForCaptcha
              ? c.signUp.checkingRobot
              : c.signUp.submit}
        </DoodleButton>
      </SignupForm>
      <DoodleDivider className="my-5" label={c.or} />
      <SigninThirdAuth size="md" />
      <GuestLink className="mt-5" />
    </AuthCard>
  );
};
