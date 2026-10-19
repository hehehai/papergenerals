import type { ResetPasswordSetFormData } from "@papergenerals/common";
import { useState } from "react";
import { useIntlayer } from "react-intlayer";
import { toast } from "sonner";
import { DoodleButton } from "@/components/doodle";
import { useLocalizedNavigate } from "@/hooks/use-localized-navigate";
import { authClient } from "@/lib/auth-client";
import { useAuthErrors } from "@/lib/auth-errors";
import { AuthCard, AuthLink, DoneNote } from "./auth-card";
import { ForgotPasswordSet } from "./forgot-password-set";

interface ResetPasswordFormProps {
  email: string;
  token: string;
}

export const ResetPasswordForm = ({ email, token }: ResetPasswordFormProps) => {
  const c = useIntlayer("auth");
  const navigate = useLocalizedNavigate();
  const { authError, thrownError } = useAuthErrors();
  const [isPending, setIsPending] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [isInvalid, setIsInvalid] = useState(false);

  const handleSubmit = async (data: ResetPasswordSetFormData) => {
    setIsPending(true);

    try {
      // Use emailOtp.resetPassword which validates OTP and resets password together
      const { error } = await authClient.emailOtp.resetPassword({
        email,
        otp: token,
        password: data.password,
      });

      if (error) {
        // Check if it's an invalid/expired OTP error
        if (error.code === "INVALID_OTP" || error.code === "OTP_EXPIRED") {
          setIsInvalid(true);
        } else {
          toast.error(authError(error, c.reset.failed.value));
        }
      } else {
        setIsSuccess(true);
        toast.success(c.reset.doneToast.value);
      }
    } catch (err) {
      toast.error(thrownError(err, c.reset.failed.value));
    } finally {
      setIsPending(false);
    }
  };

  // Invalid/expired token state
  if (isInvalid) {
    return (
      <AuthCard
        description={c.reset.invalidDescription}
        footer={
          <p>
            {c.rememberedIt}
            <AuthLink to="/signin">{c.toSignIn}</AuthLink>
          </p>
        }
        title={c.reset.invalidTitle}
      >
        <DoodleButton
          block
          onClick={() => navigate({ to: "/forget-password" })}
          tone="red"
        >
          {c.reset.again}
        </DoodleButton>
      </AuthCard>
    );
  }

  // Success state
  if (isSuccess) {
    return (
      <AuthCard description={c.reset.doneDescription} title={c.reset.doneTitle}>
        <DoneNote>{c.reset.doneNote}</DoneNote>
        <DoodleButton
          block
          onClick={() =>
            navigate({ to: "/signin", search: { mode: "password" } })
          }
          tone="green"
        >
          {c.toSignIn}
        </DoodleButton>
      </AuthCard>
    );
  }

  // Reset password form
  return (
    <AuthCard
      description={c.reset.description({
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
      title={c.reset.title}
    >
      <ForgotPasswordSet onSubmit={handleSubmit}>
        <DoodleButton block loading={isPending} tone="red" type="submit">
          {isPending ? c.reset.submitting : c.reset.submit}
        </DoodleButton>
      </ForgotPasswordSet>
    </AuthCard>
  );
};
