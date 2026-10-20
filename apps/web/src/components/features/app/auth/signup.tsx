import type { SignUpFormData } from "@papergenerals/common";
import { useState } from "react";
import { useIntlayer } from "react-intlayer";
import { toast } from "sonner";
import { DoodleButton, DoodleDivider } from "@/components/doodle";
import { useLocalizedNavigate } from "@/hooks/use-localized-navigate";
import { authClient } from "@/lib/auth-client";
import { useAuthErrors } from "@/lib/auth-errors";
import { AuthCard, AuthLink, GuestLink } from "./auth-card";
import { SigninThirdAuth } from "./signin-third-auth";
import { SignupForm } from "./signup-form";
import { captchaFetchOptions, useTurnstile } from "./turnstile-widget";

export const SignUp = () => {
  const c = useIntlayer("auth");
  const navigate = useLocalizedNavigate();
  const { authError, thrownError } = useAuthErrors();
  const [isPending, setIsPending] = useState(false);
  const turnstile = useTurnstile();

  const handleSubmit = async (data: SignUpFormData) => {
    setIsPending(true);
    try {
      const token = await turnstile.getToken();
      if (token === null) return;
      const { error } = await authClient.signUp.email({
        email: data.email,
        password: data.password,
        name: data.name.trim(),
        image: data.image || "",
        fetchOptions: captchaFetchOptions(token),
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
      turnstile.consumeToken();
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
        {turnstile.widget}
        <DoodleButton block loading={isPending} tone="red" type="submit">
          {isPending ? c.signUp.submitting : c.signUp.submit}
        </DoodleButton>
      </SignupForm>
      <DoodleDivider className="my-5" label={c.or} />
      <SigninThirdAuth size="md" />
      <GuestLink className="mt-5" />
    </AuthCard>
  );
};
