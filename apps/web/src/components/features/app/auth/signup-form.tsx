import type { SignUpFormData } from "@papergenerals/common";
import { useForm } from "@tanstack/react-form";
import { useIntlayer } from "react-intlayer";
import { DoodleInput } from "@/components/doodle";
import { PaperField } from "@/components/features/common/form/paper-field";
import { useAuthSchemas } from "@/lib/validation";

interface SignupFormProps {
  onSubmit: (data: SignUpFormData) => void;
  children?: React.ReactNode;
}

export const SignupForm = ({ onSubmit, children }: SignupFormProps) => {
  const { fields: f, signUp } = useIntlayer("auth");
  const schemas = useAuthSchemas();
  const form = useForm({
    validators: {
      onSubmit: schemas.signUpSchema,
    },
    defaultValues: {
      name: "",
      email: "",
      password: "",
      passwordConfirmation: "",
      image: null,
    } as SignUpFormData,
    onSubmit: ({ value }) => {
      onSubmit(value);
    },
  });

  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        form.handleSubmit();
      }}
    >
      <p
        className="-rotate-1 font-hand text-lg text-pencil leading-snug"
        data-testid="signup-avatar-note"
      >
        {signUp.avatarNote}
      </p>

      <form.Field name="name">
        {(field) => {
          const isInvalid =
            field.state.meta.isTouched && !field.state.meta.isValid;
          return (
            <PaperField
              errors={field.state.meta.errors}
              htmlFor="signup-name"
              invalid={isInvalid}
              label={f.nickname}
            >
              <DoodleInput
                aria-invalid={isInvalid}
                autoComplete="nickname"
                id="signup-name"
                name={field.name}
                onBlur={field.handleBlur}
                onChange={(e) => field.handleChange(e.target.value)}
                placeholder={f.nicknamePlaceholder.value}
                value={field.state.value}
              />
            </PaperField>
          );
        }}
      </form.Field>

      <form.Field name="email">
        {(field) => {
          const isInvalid =
            field.state.meta.isTouched && !field.state.meta.isValid;

          return (
            <PaperField
              errors={field.state.meta.errors}
              htmlFor="signup-email"
              invalid={isInvalid}
              label={f.email}
            >
              <DoodleInput
                aria-invalid={isInvalid}
                autoComplete="off"
                id="signup-email"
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

      <form.Field name="password">
        {(field) => {
          const isInvalid =
            field.state.meta.isTouched && !field.state.meta.isValid;
          return (
            <PaperField
              errors={field.state.meta.errors}
              htmlFor="signup-password"
              hint={f.passwordHint}
              invalid={isInvalid}
              label={f.password}
            >
              <DoodleInput
                aria-invalid={isInvalid}
                autoComplete="off"
                id="signup-password"
                name={field.name}
                onBlur={field.handleBlur}
                onChange={(e) => field.handleChange(e.target.value)}
                placeholder={f.newPassword.value}
                type="password"
                value={field.state.value}
              />
            </PaperField>
          );
        }}
      </form.Field>

      <form.Field name="passwordConfirmation">
        {(field) => {
          const isInvalid =
            field.state.meta.isTouched && !field.state.meta.isValid;
          return (
            <PaperField
              errors={field.state.meta.errors}
              htmlFor="signup-password-confirm"
              invalid={isInvalid}
              label={f.confirmPassword}
            >
              <DoodleInput
                aria-invalid={isInvalid}
                autoComplete="off"
                id="signup-password-confirm"
                name={field.name}
                onBlur={field.handleBlur}
                onChange={(e) => field.handleChange(e.target.value)}
                placeholder={f.confirmPlaceholder.value}
                type="password"
                value={field.state.value}
              />
            </PaperField>
          );
        }}
      </form.Field>

      {children}
    </form>
  );
};
