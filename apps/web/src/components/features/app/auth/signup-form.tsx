import { type SignUpFormData, signUpSchema } from "@papergenerals/common";
import { useForm } from "@tanstack/react-form";
import { ImageUpload } from "@/components/features/common/media/image-upload";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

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
      firstName: "",
      lastName: "",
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
      className="space-y-3"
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
                <span className="flex size-12 items-center justify-center rounded-full bg-muted">
                  <span className="i-hugeicons-user-account size-5 text-muted-foreground" />
                </span>
              }
              size="sm"
              uploadType="public"
              value={field.state.value}
              variant="avatar"
            />
          )}
        </form.Field>
        <div className="flex-1">
          <p className="text-muted-foreground text-sm">上传头像</p>
          <p className="text-muted-foreground/60 text-xs">选填</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <form.Field name="firstName">
          {(field) => {
            const isInvalid =
              field.state.meta.isTouched && !field.state.meta.isValid;
            return (
              <Field>
                <FieldLabel className="sr-only">名字</FieldLabel>
                <Input
                  aria-invalid={isInvalid}
                  name={field.name}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.target.value)}
                  placeholder="名字"
                  value={field.state.value}
                />
                {isInvalid && <FieldError errors={field.state.meta.errors} />}
              </Field>
            );
          }}
        </form.Field>
        <form.Field name="lastName">
          {(field) => {
            const isInvalid =
              field.state.meta.isTouched && !field.state.meta.isValid;
            return (
              <Field>
                <FieldLabel className="sr-only">姓氏</FieldLabel>
                <Input
                  aria-invalid={isInvalid}
                  name={field.name}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.target.value)}
                  placeholder="姓氏"
                  value={field.state.value}
                />
                {isInvalid && <FieldError errors={field.state.meta.errors} />}
              </Field>
            );
          }}
        </form.Field>
      </div>

      <form.Field name="email">
        {(field) => {
          const isInvalid =
            field.state.meta.isTouched && !field.state.meta.isValid;

          return (
            <Field data-invalid={isInvalid}>
              <FieldLabel className="sr-only">邮箱</FieldLabel>
              <Input
                aria-invalid={isInvalid}
                autoComplete="off"
                name={field.name}
                onBlur={field.handleBlur}
                onChange={(e) => field.handleChange(e.target.value)}
                placeholder="邮箱"
                type="email"
                value={field.state.value}
              />
              {isInvalid && <FieldError errors={field.state.meta.errors} />}
            </Field>
          );
        }}
      </form.Field>

      <form.Field name="password">
        {(field) => {
          const isInvalid =
            field.state.meta.isTouched && !field.state.meta.isValid;
          return (
            <Field data-invalid={isInvalid}>
              <FieldLabel className="sr-only">密码</FieldLabel>
              <Input
                aria-invalid={isInvalid}
                autoComplete="off"
                id={field.name}
                name={field.name}
                onBlur={field.handleBlur}
                onChange={(e) => field.handleChange(e.target.value)}
                placeholder="密码（8 位以上，含大小写字母和数字）"
                type="password"
                value={field.state.value}
              />
              {isInvalid && <FieldError errors={field.state.meta.errors} />}
            </Field>
          );
        }}
      </form.Field>

      <form.Field name="passwordConfirmation">
        {(field) => {
          const isInvalid =
            field.state.meta.isTouched && !field.state.meta.isValid;
          return (
            <Field data-invalid={isInvalid}>
              <FieldLabel className="sr-only">确认密码</FieldLabel>
              <Input
                aria-invalid={isInvalid}
                autoComplete="off"
                id={field.name}
                name={field.name}
                onBlur={field.handleBlur}
                onChange={(e) => field.handleChange(e.target.value)}
                placeholder="再次输入密码"
                type="password"
                value={field.state.value}
              />
              {isInvalid && <FieldError errors={field.state.meta.errors} />}
            </Field>
          );
        }}
      </form.Field>

      {children}
    </form>
  );
};
