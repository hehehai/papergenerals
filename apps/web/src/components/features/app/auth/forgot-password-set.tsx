import {
  type ResetPasswordSetFormData,
  resetPasswordSetSchema,
} from "@papergenerals/common";
import { useForm } from "@tanstack/react-form";
import { DoodleInput } from "@/components/doodle";
import { PaperField } from "@/components/features/common/form/paper-field";
import { FieldGroup } from "@/components/ui/field";

interface ForgotPasswordSetProps {
  onSubmit: (data: ResetPasswordSetFormData) => void;
  children?: React.ReactNode;
}

export const ForgotPasswordSet = ({
  onSubmit,
  children,
}: ForgotPasswordSetProps) => {
  const form = useForm({
    validators: {
      onSubmit: resetPasswordSetSchema,
    },
    defaultValues: {
      password: "",
      passwordConfirmation: "",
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
      <FieldGroup>
        <form.Field name="password">
          {(field) => {
            const isInvalid =
              field.state.meta.isTouched && !field.state.meta.isValid;
            return (
              <PaperField
                errors={field.state.meta.errors}
                htmlFor="reset-password"
                invalid={isInvalid}
                label="新密码"
              >
                <DoodleInput
                  aria-invalid={isInvalid}
                  autoComplete="off"
                  id="reset-password"
                  name={field.name}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.target.value)}
                  placeholder="新密码"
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
                htmlFor="reset-password-confirm"
                invalid={isInvalid}
                label="确认新密码"
              >
                <DoodleInput
                  aria-invalid={isInvalid}
                  autoComplete="off"
                  id="reset-password-confirm"
                  name={field.name}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.target.value)}
                  placeholder="再次输入新密码"
                  type="password"
                  value={field.state.value}
                />
              </PaperField>
            );
          }}
        </form.Field>
      </FieldGroup>
      {children}
    </form>
  );
};
