import { z } from "zod";
import {
  makeEmailSchema,
  makePasswordSchema,
  makeSimplePasswordSchema,
  type ValidationMessages,
  zhValidationMessages,
} from "./common";

/** All account-form schemas with messages in one language. */
export function makeAuthSchemas(m: ValidationMessages) {
  const email = makeEmailSchema(m);
  const password = makePasswordSchema(m);

  // Sign in with email (magic link)
  const signInEmailSchema = z.object({ email });

  // Sign in with email and password
  const signInPasswordSchema = z.object({
    email,
    password: makeSimplePasswordSchema(m),
  });

  // Sign in with email OTP
  const signInOtpSchema = z.object({ email, otp: z.string() });

  // Sign up
  const signUpSchema = z
    .object({
      name: z.string().trim().min(1, m.nameRequired).max(20, m.nameTooLong),
      email,
      password,
      passwordConfirmation: z.string().min(1, m.passwordConfirmRequired),
      image: z.string().nullable(),
    })
    .refine((data) => data.password === data.passwordConfirmation, {
      message: m.passwordMismatch,
      path: ["passwordConfirmation"],
    });

  // Forgot password / Reset password email
  const forgotPasswordSchema = z.object({ email });

  // Reset password / Set new password
  const resetPasswordSchema = z
    .object({
      password,
      passwordConfirmation: z.string().min(1, m.passwordConfirmRequired),
    })
    .refine((data) => data.password === data.passwordConfirmation, {
      message: m.passwordMismatch,
      path: ["passwordConfirmation"],
    });

  return {
    signInEmailSchema,
    signInPasswordSchema,
    signInOtpSchema,
    signUpSchema,
    forgotPasswordSchema,
    resetPasswordSchema,
  };
}

const zh = makeAuthSchemas(zhValidationMessages);

// Legacy: User auth schema for old UserAuthForm component
export const userAuthSchema = z.object({
  email: makeEmailSchema(zhValidationMessages),
});

export const signInEmailSchema = zh.signInEmailSchema;
export type SignInEmailFormData = z.infer<typeof signInEmailSchema>;

export const signInPasswordSchema = zh.signInPasswordSchema;
export type SignInPasswordFormData = z.infer<typeof signInPasswordSchema>;

export const signInOtpSchema = zh.signInOtpSchema;
export type SignInOtpFormData = z.infer<typeof signInOtpSchema>;

export const signUpSchema = zh.signUpSchema;
export type SignUpFormData = z.infer<typeof signUpSchema>;

export const forgotPasswordSchema = zh.forgotPasswordSchema;
export type ForgotPasswordFormData = z.infer<typeof forgotPasswordSchema>;

// Alias for forgot-password-email component
export const resetPasswordEmailSchema = forgotPasswordSchema;
export type ResetPasswordEmailFormData = ForgotPasswordFormData;

export const resetPasswordSchema = zh.resetPasswordSchema;
export type ResetPasswordFormData = z.infer<typeof resetPasswordSchema>;

// Alias for forgot-password-set component
export const resetPasswordSetSchema = resetPasswordSchema;
export type ResetPasswordSetFormData = ResetPasswordFormData;
