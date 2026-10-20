import type {
  SignInEmailFormData,
  SignInOtpFormData,
  SignInPasswordFormData,
} from "@papergenerals/common";
import { getRouteApi } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useIntlayer } from "react-intlayer";
import { toast } from "sonner";
import {
  DoodleButton,
  DoodleDivider,
  DoodleSegmented,
} from "@/components/doodle";
import { PencilError } from "@/components/features/common/form/paper-field";
import { signInPassword } from "@/functions/sign-in-password";
import { useCooldown } from "@/hooks/use-cooldown";
import { useLocalizedNavigate } from "@/hooks/use-localized-navigate";
import { authClient } from "@/lib/auth-client";
import {
  isBannedAuthError,
  retryAfterOf,
  useAuthErrors,
} from "@/lib/auth-errors";
import { useLocalizedPath } from "@/lib/i18n";
import { AuthCard, AuthLink, GuestLink } from "./auth-card";
import { SigninEmail } from "./signin-email";
import { SigninEmailOtp } from "./signin-email-otp";
import { SigninEmailPassword } from "./signin-email-password";
import { SigninThirdAuth } from "./signin-third-auth";
import {
  captchaFetchOptions,
  captchaHeaders,
  useTurnstile,
} from "./turnstile-widget";

const signinApi = getRouteApi("/{-$locale}/(auth)/signin");

export const SignIn = () => {
  const c = useIntlayer("auth");
  const navigate = useLocalizedNavigate();
  const localizedPath = useLocalizedPath();
  const { authError, thrownError, resendIn } = useAuthErrors();
  // One sign-in link per address per minute (server: send-limits.ts).
  const linkCooldown = useCooldown();
  const { mode, error, error_description } = signinApi.useSearch();
  const [isPending, setIsPending] = useState(false);
  /** Wrong email / password, shown in red pencil above the button. */
  const [formError, setFormError] = useState<string | null>(null);
  // One robot check for the whole card: every email way in needs a token
  // (sending a code and signing in with it take one each).
  const turnstile = useTurnstile();

  // Handle OAuth callback errors (e.g., banned user)
  useEffect(() => {
    if (error) {
      if (
        isBannedAuthError({ code: error }) ||
        error_description?.includes("banned") ||
        error_description?.includes("封禁")
      ) {
        toast.error(c.banned.value, { duration: 6000 });
      } else {
        toast.error(
          authError(
            { code: error.toUpperCase(), message: error_description },
            c.signIn.retry.value
          )
        );
      }
      // Clean up URL params
      navigate({ to: "/signin" });
    }
  }, [error, error_description, navigate, authError, c]);

  const handleEmailSubmit = async (data: SignInEmailFormData) => {
    setIsPending(true);
    try {
      const token = await turnstile.getToken();
      if (token === null) return;
      const { error } = await authClient.signIn.magicLink({
        email: data.email,
        // Back to the home page in the language the link was asked for.
        callbackURL: localizedPath("/"),
        fetchOptions: captchaFetchOptions(token),
      });
      if (error) {
        const wait = retryAfterOf(error);
        if (wait) linkCooldown.start(wait);
        toast.error(authError(error, c.signIn.linkFailed.value));
      } else {
        linkCooldown.start(60);
        toast.success(c.signIn.linkSent.value);
      }
    } catch (err) {
      toast.error(thrownError(err, c.signIn.linkFailed.value));
    } finally {
      setIsPending(false);
      turnstile.consumeToken();
    }
  };

  const handlePasswordSubmit = async (data: SignInPasswordFormData) => {
    setIsPending(true);
    setFormError(null);
    try {
      const token = await turnstile.getToken();
      if (token === null) return;
      const response = await signInPassword({
        data,
        headers: captchaHeaders(token),
      });
      if (!response.ok) {
        if (isBannedAuthError(response.error)) {
          toast.error(c.banned.value, {
            duration: 6000,
          });
          return;
        }
        setFormError(authError(response.error, c.signIn.wrongPassword.value));
        return;
      }

      window.location.assign(localizedPath("/"));
    } catch (err) {
      toast.error(thrownError(err, c.signIn.failed.value));
    } finally {
      setIsPending(false);
      turnstile.consumeToken();
    }
  };

  const handleOtpSubmit = async (data: SignInOtpFormData) => {
    if (data.otp) {
      setIsPending(true);
      try {
        const token = await turnstile.getToken();
        if (token === null) return;
        const { error } = await authClient.signIn.emailOtp({
          email: data.email,
          otp: data.otp,
          fetchOptions: captchaFetchOptions(token),
        });
        if (error) {
          // Handle banned user error
          if (isBannedAuthError(error)) {
            const banReason = (error as { banReason?: string })?.banReason;
            toast.error(
              banReason
                ? c.bannedWithReason({ reason: banReason }).value
                : c.banned.value,
              { duration: 6000 }
            );
            return;
          }
          toast.error(authError(error, c.signIn.otpFailed.value));
        } else {
          navigate({ to: "/" });
        }
      } catch (err) {
        toast.error(thrownError(err, c.signIn.otpFailed.value));
      } finally {
        setIsPending(false);
        turnstile.consumeToken();
      }
    }
  };

  const signinMap = {
    email: {
      label: c.signIn.modes.email.value,
      onSubmit: handleEmailSubmit,
      submitLabel: c.signIn.submit.email,
    },
    "email-otp": {
      label: c.signIn.modes.otp.value,
      onSubmit: handleOtpSubmit,
      submitLabel: c.signIn.submit.otp,
    },
    password: {
      label: c.signIn.modes.password.value,
      onSubmit: handlePasswordSubmit,
      submitLabel: c.signIn.submit.password,
    },
  };

  const activeKey = mode ?? "email";
  const activeMode = signinMap[activeKey];
  const modeOptions = (
    Object.keys(signinMap) as Array<keyof typeof signinMap>
  ).map((key) => ({ value: key, label: signinMap[key].label }));

  const modeButtons = (
    <DoodleSegmented
      aria-label={c.signIn.method.value}
      className="justify-center"
      onValueChange={(next) => {
        setFormError(null);
        navigate({ to: "/signin", search: { mode: next } });
      }}
      options={modeOptions}
      size="sm"
      tone="blue"
      value={activeKey}
    />
  );

  const submitButton = (
    <>
      {formError && <PencilError>{formError}</PencilError>}
      <DoodleButton
        block
        data-testid="signin-submit"
        disabled={activeKey === "email" && linkCooldown.remaining > 0}
        loading={isPending}
        tone="red"
        type="submit"
      >
        {isPending
          ? c.signIn.working
          : activeKey === "email" && linkCooldown.remaining > 0
            ? resendIn(linkCooldown.remaining)
            : activeMode.submitLabel}
      </DoodleButton>
    </>
  );

  return (
    <AuthCard
      description={c.signIn.description}
      footer={
        <>
          <p>
            {c.signIn.noAccount}
            <AuthLink to="/signup">{c.signIn.toSignUp}</AuthLink>
          </p>
          <p>
            <AuthLink to="/forget-password">{c.signIn.forgot}</AuthLink>
          </p>
        </>
      }
      title={c.signIn.title}
    >
      <SigninThirdAuth />

      <DoodleDivider className="my-5" label={c.signIn.withEmail} />

      <div className="space-y-4">
        {modeButtons}

        {activeKey === "email" && (
          <SigninEmail onSubmit={handleEmailSubmit}>{submitButton}</SigninEmail>
        )}

        {activeKey === "email-otp" && (
          <SigninEmailOtp
            onSubmit={handleOtpSubmit}
            submitButton={submitButton}
            turnstile={turnstile}
          />
        )}

        {activeKey === "password" && (
          <SigninEmailPassword onSubmit={handlePasswordSubmit}>
            {submitButton}
          </SigninEmailPassword>
        )}
      </div>

      {/* Invisible unless Cloudflare wants a click; mounted for every mode,
          so the next token is ready before a button is pressed. */}
      {turnstile.widget}

      <DoodleDivider className="mt-6 mb-3" label={c.or} />
      <GuestLink />
    </AuthCard>
  );
};
