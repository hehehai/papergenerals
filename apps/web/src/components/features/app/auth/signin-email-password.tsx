import type { SignInPasswordFormData } from "@papergenerals/common";
import { useForm } from "@tanstack/react-form";
import { useIntlayer } from "react-intlayer";
import { DoodleInput } from "@/components/doodle";
import { PaperField } from "@/components/features/common/form/paper-field";
import { useAuthSchemas } from "@/lib/validation";

interface SigninEmailPasswordProps {
  onSubmit: (data: SignInPasswordFormData) => void;
  children?: React.ReactNode;
}

export const SigninEmailPassword = ({
  onSubmit,
  children,
}: SigninEmailPasswordProps) => {
  const { fields } = useIntlayer("auth");
  const schemas = useAuthSchemas();
  const form = useForm({
    validators: {
      onSubmit: schemas.signInPasswordSchema,
    },
    defaultValues: {
      email: "",
      password: "",
    },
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
      <form.Field name="email">
        {(field) => {
          const isInvalid =
            field.state.meta.isTouched && !field.state.meta.isValid;
          return (
            <PaperField
              errors={field.state.meta.errors}
              htmlFor="signin-email"
              invalid={isInvalid}
              label={fields.email}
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
      <form.Field name="password">
        {(field) => {
          const isInvalid =
            field.state.meta.isTouched && !field.state.meta.isValid;
          return (
            <PaperField
              errors={field.state.meta.errors}
              htmlFor="signin-password"
              invalid={isInvalid}
              label={fields.password}
            >
              <DoodleInput
                aria-invalid={isInvalid}
                autoComplete="off"
                id="signin-password"
                name={field.name}
                onBlur={field.handleBlur}
                onChange={(e) => field.handleChange(e.target.value)}
                placeholder={fields.passwordPlaceholder.value}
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
