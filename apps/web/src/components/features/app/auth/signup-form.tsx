import { type SignUpFormData, signUpSchema } from "@papergenerals/common";
import { useForm } from "@tanstack/react-form";
import { ImageUpload } from "@/components/features/common/media/image-upload";
import { DoodleInput } from "@/components/doodle";
import { PaperField } from "@/components/features/common/form/paper-field";

interface SignupFormProps {
  onSubmit: (data: SignUpFormData) => void;
  children?: React.ReactNode;
}

export const SignupForm = ({ onSubmit, children }: SignupFormProps) => {
  const form = useForm({
    validators: {
      onSubmit: signUpSchema,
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
      <div className="flex items-center gap-3">
        <form.Field name="image">
          {(field) => (
            <ImageUpload
              fallback="?"
              onChange={(url) => field.handleChange(url)}
              placeholder={
                <span className="flex size-12 items-center justify-center rounded-full border-2 border-faint border-dashed bg-paper-white">
                  <span className="i-hugeicons-user-account size-5 text-pencil-muted" />
                </span>
              }
              size="sm"
              uploadType="public"
              value={field.state.value}
              variant="avatar"
            />
          )}
        </form.Field>
        <div className="flex-1 font-cute">
          <p className="text-[0.9375rem] text-ink-soft">上传头像</p>
          <p className="font-hand text-faint text-lg leading-tight">选填</p>
        </div>
      </div>

      <form.Field name="name">
        {(field) => {
          const isInvalid =
            field.state.meta.isTouched && !field.state.meta.isValid;
          return (
            <PaperField
              errors={field.state.meta.errors}
              htmlFor="signup-name"
              invalid={isInvalid}
              label="昵称"
            >
              <DoodleInput
                aria-invalid={isInvalid}
                autoComplete="nickname"
                id="signup-name"
                name={field.name}
                onBlur={field.handleBlur}
                onChange={(e) => field.handleChange(e.target.value)}
                placeholder="对局时对手看到的名字"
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
              label="邮箱"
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
              hint="8 位以上，含大小写字母和数字"
              invalid={isInvalid}
              label="密码"
            >
              <DoodleInput
                aria-invalid={isInvalid}
                autoComplete="off"
                id="signup-password"
                name={field.name}
                onBlur={field.handleBlur}
                onChange={(e) => field.handleChange(e.target.value)}
                placeholder="设置一个密码"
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
              label="确认密码"
            >
              <DoodleInput
                aria-invalid={isInvalid}
                autoComplete="off"
                id="signup-password-confirm"
                name={field.name}
                onBlur={field.handleBlur}
                onChange={(e) => field.handleChange(e.target.value)}
                placeholder="再次输入密码"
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
