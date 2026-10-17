import { userFormSchema } from "@papergenerals/common";
import { useForm } from "@tanstack/react-form";
import type { ReactElement } from "react";
import { useEffect } from "react";
import { ImageUpload } from "@/components/features/common/media/image-upload";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { UserRow } from "./columns";

const ROLE_ITEMS = [
  { value: "USER", label: "普通用户" },
  { value: "ADMIN", label: "管理员" },
];

interface UserFormDialogProps {
  mode: "create" | "edit";
  user?: UserRow;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: {
    name: string;
    email: string;
    password?: string;
    role: "ADMIN" | "USER";
    image?: string | null;
  }) => Promise<void>;
  trigger?: ReactElement<Record<string, unknown>>;
}

export function UserFormDialog({
  mode,
  user,
  open,
  onOpenChange,
  onSubmit,
  trigger,
}: UserFormDialogProps) {
  const form = useForm({
    defaultValues: {
      name: "",
      email: "",
      password: "",
      role: "USER" as "ADMIN" | "USER",
      image: null as string | null,
      mode,
    },
    validators: {
      onSubmit: userFormSchema,
    },
    onSubmit: async ({ value }) => {
      await onSubmit({
        name: value.name,
        email: value.email,
        password: value.password || undefined,
        role: value.role,
        image: value.image,
      });
      onOpenChange(false);
    },
  });

  // Reset form when dialog opens or user changes
  useEffect(() => {
    if (open) {
      form.reset();
      form.setFieldValue("mode", mode);
      if (user) {
        form.setFieldValue("name", user.name ?? "");
        form.setFieldValue("email", user.email);
        form.setFieldValue("role", user.role as "ADMIN" | "USER");
        form.setFieldValue("image", user.image ?? null);
        form.setFieldValue("password", "");
      }
    }
  }, [open, user, mode, form]);

  return (
    <Dialog onOpenChange={onOpenChange} open={open}>
      {trigger && <DialogTrigger render={trigger} />}
      <DialogContent overlayProps={{ forceRender: true }}>
        <DialogHeader>
          <DialogTitle>
            {mode === "create" ? "新建用户" : "编辑用户"}
          </DialogTitle>
          <DialogDescription>
            {mode === "create" ? "向系统中添加一个新用户。" : "修改用户信息。"}
          </DialogDescription>
        </DialogHeader>

        <form
          className="space-y-4"
          id="user-form"
          onSubmit={(e) => {
            e.preventDefault();
            form.handleSubmit();
          }}
        >
          {/* Avatar */}
          <form.Field name="image">
            {(field) => (
              <div className="flex justify-center">
                <ImageUpload
                  disabled={form.state.isSubmitting}
                  fallback={form.getFieldValue("name")?.charAt(0) || "?"}
                  onChange={(value) => field.handleChange(value)}
                  value={field.state.value}
                  variant="avatar"
                />
              </div>
            )}
          </form.Field>

          {/* Name */}
          <form.Field name="name">
            {(field) => {
              const isInvalid =
                field.state.meta.isTouched && !field.state.meta.isValid;
              return (
                <Field>
                  <FieldLabel htmlFor="name">昵称</FieldLabel>
                  <Input
                    aria-invalid={isInvalid}
                    disabled={form.state.isSubmitting}
                    id="name"
                    name={field.name}
                    onBlur={field.handleBlur}
                    onChange={(e) => field.handleChange(e.target.value)}
                    placeholder="请输入昵称"
                    value={field.state.value}
                  />
                  {isInvalid && <FieldError errors={field.state.meta.errors} />}
                </Field>
              );
            }}
          </form.Field>

          {/* Email */}
          <form.Field name="email">
            {(field) => {
              const isInvalid =
                field.state.meta.isTouched && !field.state.meta.isValid;
              return (
                <Field>
                  <FieldLabel htmlFor="email">邮箱</FieldLabel>
                  <Input
                    aria-invalid={isInvalid}
                    disabled={mode === "edit" || form.state.isSubmitting}
                    id="email"
                    name={field.name}
                    onBlur={field.handleBlur}
                    onChange={(e) => field.handleChange(e.target.value)}
                    placeholder="请输入邮箱"
                    type="email"
                    value={field.state.value}
                  />
                  {isInvalid && <FieldError errors={field.state.meta.errors} />}
                </Field>
              );
            }}
          </form.Field>

          {/* Password */}
          <form.Field name="password">
            {(field) => {
              const isInvalid =
                field.state.meta.isTouched && !field.state.meta.isValid;
              return (
                <Field>
                  <FieldLabel htmlFor="password">
                    密码
                    {mode === "edit" && (
                      <span className="ml-1 font-normal text-muted-foreground">
                        （留空则不修改）
                      </span>
                    )}
                  </FieldLabel>
                  <Input
                    aria-invalid={isInvalid}
                    disabled={form.state.isSubmitting}
                    id="password"
                    name={field.name}
                    onBlur={field.handleBlur}
                    onChange={(e) => field.handleChange(e.target.value)}
                    placeholder={
                      mode === "create" ? "请输入密码" : "请输入新密码"
                    }
                    type="password"
                    value={field.state.value}
                  />
                  {isInvalid && <FieldError errors={field.state.meta.errors} />}
                </Field>
              );
            }}
          </form.Field>

          {/* Role */}
          <form.Field name="role">
            {(field) => (
              <Field>
                <FieldLabel>角色</FieldLabel>
                <Select
                  disabled={form.state.isSubmitting}
                  items={ROLE_ITEMS}
                  onValueChange={(v) =>
                    field.handleChange(v as "ADMIN" | "USER")
                  }
                  value={field.state.value}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="USER">普通用户</SelectItem>
                    <SelectItem value="ADMIN">管理员</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
            )}
          </form.Field>
        </form>

        <DialogFooter className="py-2">
          <Button
            disabled={form.state.isSubmitting}
            onClick={() => onOpenChange(false)}
            type="button"
            variant="outline"
          >
            取消
          </Button>
          <Button
            disabled={form.state.isSubmitting}
            form="user-form"
            type="submit"
          >
            {form.state.isSubmitting
              ? "保存中…"
              : mode === "create"
                ? "创建"
                : "保存"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
