import { type SignInOtpFormData, signInOtpSchema } from "@papergenerals/common";
import { useForm } from "@tanstack/react-form";
import { REGEXP_ONLY_DIGITS } from "input-otp";
import { useState } from "react";
import { toast } from "sonner";
import { DoodleButton, DoodleInput } from "@/components/doodle";
import { PaperField } from "@/components/features/common/form/paper-field";
import { FieldGroup } from "@/components/ui/field";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { authClient } from "@/lib/auth-client";
import { getAuthErrorMessage, getThrownErrorMessage } from "@/lib/auth-errors";

/** Separate paper slips per digit, ink outline, blue pencil when active. */
const OTP_SLOT_CLASS =
  "h-12 grow rounded-md border-2 border-ink/40 bg-paper-white font-cute text-2xl text-ink first:rounded-md last:rounded-md data-[active=true]:border-crayon-blue data-[active=true]:ring-0 aria-invalid:border-destructive";

interface SigninEmailOtpProps {
  onSubmit: (data: SignInOtpFormData) => void;
  submitButton?: React.ReactNode;
  modeButtons?: React.ReactNode;
}

export const SigninEmailOtp = ({
  onSubmit,
  submitButton,
  modeButtons,
}: SigninEmailOtpProps) => {
  const [otpSent, setOtpSent] = useState(false);
  const [sending, setSending] = useState(false);

  const form = useForm({
    validators: {
      onSubmit: signInOtpSchema,
    },
    defaultValues: {
      email: "",
      otp: "",
    },
    onSubmit: ({ value }) => {
      onSubmit(value);
    },
  });

  const handleSendOtp = async () => {
    const email = form.getFieldValue("email");
    if (!email) {
      toast.error("请先输入邮箱");
      return;
    }

    setSending(true);
    try {
      const { error } = await authClient.emailOtp.sendVerificationOtp({
        email,
        type: "sign-in",
      });

      if (error) {
        toast.error(getAuthErrorMessage(error, "验证码发送失败，请稍后再试"));
      } else {
        setOtpSent(true);
        toast.success("验证码已发送到你的邮箱");
      }
    } catch (err) {
      toast.error(getThrownErrorMessage(err, "验证码发送失败，请稍后再试"));
    } finally {
      setSending(false);
    }
  };

  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        form.handleSubmit(onSubmit);
      }}
    >
      <FieldGroup>
        <form.Field name="email">
          {(field) => {
            const isInvalid =
              field.state.meta.isTouched && !field.state.meta.isValid;

            return (
              <PaperField
                errors={field.state.meta.errors}
                htmlFor="signin-email"
                invalid={isInvalid}
                label="邮箱"
              >
                <DoodleInput
                  aria-invalid={isInvalid}
                  autoComplete="off"
                  id="signin-email"
                  name={field.name}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.target.value)}
                  placeholder="name@example.com"
                  type="email"
                  value={field.state.value}
                />
              </PaperField>
            );
          }}
        </form.Field>

        {otpSent ? (
          <>
            <form.Field name="otp">
              {(field) => {
                const isInvalid =
                  field.state.meta.isTouched && !field.state.meta.isValid;
                return (
                  <PaperField
                    errors={field.state.meta.errors}
                    htmlFor="signin-otp"
                    invalid={isInvalid}
                    label="验证码"
                  >
                    {/* Children mode: InputOTPSlot reads the slot state from
                        input-otp's context, which `render` mode doesn't provide. */}
                    <InputOTP
                      aria-invalid={isInvalid}
                      containerClassName="gap-4"
                      id="signin-otp"
                      maxLength={6}
                      name={field.name}
                      onBlur={field.handleBlur}
                      onChange={field.handleChange}
                      pattern={REGEXP_ONLY_DIGITS}
                      value={field.state.value}
                    >
                      {[0, 3].map((start) => (
                        <InputOTPGroup className="grow gap-2" key={start}>
                          {[start, start + 1, start + 2].map((index) => (
                            <InputOTPSlot
                              aria-invalid={isInvalid}
                              className={OTP_SLOT_CLASS}
                              index={index}
                              key={index}
                            />
                          ))}
                        </InputOTPGroup>
                      ))}
                    </InputOTP>
                  </PaperField>
                );
              }}
            </form.Field>
            {submitButton}
          </>
        ) : (
          <form.Subscribe<string> selector={(state) => state.values.email}>
            {(email) => (
              <DoodleButton
                block
                disabled={!email}
                loading={sending}
                onClick={handleSendOtp}
                tone="yellow"
              >
                {sending ? "发送中…" : "发送验证码"}
              </DoodleButton>
            )}
          </form.Subscribe>
        )}
      </FieldGroup>

      {modeButtons}
    </form>
  );
};
