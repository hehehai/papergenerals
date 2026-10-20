import type { SignInOtpFormData } from "@papergenerals/common";
import { useForm } from "@tanstack/react-form";
import { REGEXP_ONLY_DIGITS } from "input-otp";
import { useState } from "react";
import { useIntlayer } from "react-intlayer";
import { toast } from "sonner";
import { DoodleButton, DoodleInput } from "@/components/doodle";
import { PaperField } from "@/components/features/common/form/paper-field";
import { FieldGroup } from "@/components/ui/field";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { useCooldown } from "@/hooks/use-cooldown";
import { authClient } from "@/lib/auth-client";
import { retryAfterOf, useAuthErrors } from "@/lib/auth-errors";
import { useAuthSchemas } from "@/lib/validation";
import {
  captchaFetchOptions,
  type TurnstileControls,
} from "./turnstile-widget";

/** Separate paper slips per digit, ink outline, blue pencil when active. */
const OTP_SLOT_CLASS =
  "h-12 grow rounded-md border-2 border-ink/40 bg-paper-white font-cute text-2xl text-ink first:rounded-md last:rounded-md data-[active=true]:border-crayon-blue data-[active=true]:ring-0 aria-invalid:border-destructive";

interface SigninEmailOtpProps {
  onSubmit: (data: SignInOtpFormData) => void;
  submitButton?: React.ReactNode;
  modeButtons?: React.ReactNode;
  /** The sign-in card's robot check (its widget sits by the submit button). */
  turnstile: TurnstileControls;
}

export const SigninEmailOtp = ({
  onSubmit,
  submitButton,
  modeButtons,
  turnstile,
}: SigninEmailOtpProps) => {
  const c = useIntlayer("auth");
  const schemas = useAuthSchemas();
  const { authError, thrownError, resendIn } = useAuthErrors();
  const [otpSent, setOtpSent] = useState(false);
  const [sending, setSending] = useState(false);
  // One code per address per minute (server: send-limits.ts).
  const cooldown = useCooldown();

  const form = useForm({
    validators: {
      onSubmit: schemas.signInOtpSchema,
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
      toast.error(c.signIn.enterEmailFirst.value);
      return;
    }

    setSending(true);
    try {
      const token = await turnstile.getToken();
      if (token === null) return;
      const { error } = await authClient.emailOtp.sendVerificationOtp({
        email,
        type: "sign-in",
        fetchOptions: captchaFetchOptions(token),
      });

      if (error) {
        const wait = retryAfterOf(error);
        if (wait) cooldown.start(wait);
        toast.error(authError(error, c.signIn.codeFailed.value));
      } else {
        setOtpSent(true);
        cooldown.start(60);
        toast.success(c.signIn.codeSent.value);
      }
    } catch (err) {
      toast.error(thrownError(err, c.signIn.codeFailed.value));
    } finally {
      setSending(false);
      turnstile.consumeToken();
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
                label={c.fields.email}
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
                    label={c.fields.otp}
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
            <DoodleButton
              block
              data-testid="otp-resend"
              disabled={cooldown.remaining > 0}
              loading={sending}
              onClick={handleSendOtp}
              size="sm"
              tone="plain"
            >
              {cooldown.remaining > 0
                ? resendIn(cooldown.remaining)
                : c.signIn.resendCode}
            </DoodleButton>
          </>
        ) : (
          <form.Subscribe<string> selector={(state) => state.values.email}>
            {(email) => (
              <DoodleButton
                block
                data-testid="otp-send"
                disabled={!email || cooldown.remaining > 0}
                loading={sending}
                onClick={handleSendOtp}
                tone="yellow"
              >
                {sending
                  ? c.sending
                  : cooldown.remaining > 0
                    ? resendIn(cooldown.remaining)
                    : c.signIn.sendCode}
              </DoodleButton>
            )}
          </form.Subscribe>
        )}
      </FieldGroup>

      {modeButtons}
    </form>
  );
};
