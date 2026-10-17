import { useForm } from "@tanstack/react-form";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { authClient } from "@/lib/auth-client";
import { getAuthErrorMessage, getThrownErrorMessage } from "@/lib/auth-errors";
import { orpc } from "@/lib/orpc";
import { changePasswordDialog } from "@/stores/handlers";

const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "请输入当前密码"),
    newPassword: z.string().min(8, "密码至少需要 8 位"),
    confirmPassword: z.string().min(1, "请再次输入新密码"),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "两次输入的密码不一致",
    path: ["confirmPassword"],
  });

export function ChangePasswordDialog() {
  return (
    <Dialog handle={changePasswordDialog}>
      <DialogContent className="sm:max-w-md">
        <ChangePasswordContent />
      </DialogContent>
    </Dialog>
  );
}

function ChangePasswordContent() {
  const queryClient = useQueryClient();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [revokeOtherSessions, setRevokeOtherSessions] = useState(true);

  const form = useForm({
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
    validators: {
      onSubmit: changePasswordSchema,
    },
    onSubmit: async ({ value }) => {
      setIsSubmitting(true);
      try {
        const { error } = await authClient.changePassword({
          currentPassword: value.currentPassword,
          newPassword: value.newPassword,
          revokeOtherSessions,
        });

        if (error) {
          toast.error(getAuthErrorMessage(error, "修改密码失败，请稍后再试"));
          return;
        }

        toast.success("密码已修改");
        queryClient.invalidateQueries({
          queryKey: orpc.app.user.getSessions.key(),
        });
        changePasswordDialog.close();
      } catch (err) {
        toast.error(getThrownErrorMessage(err, "修改密码失败，请稍后再试"));
      } finally {
        setIsSubmitting(false);
      }
    },
  });

  const handleClose = () => {
    changePasswordDialog.close();
    form.reset();
    setRevokeOtherSessions(true);
  };

  return (
    <>
      <DialogHeader>
        <DialogTitle>修改密码</DialogTitle>
        <DialogDescription>
          输入当前密码，然后设置一个新密码。
        </DialogDescription>
      </DialogHeader>
      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          form.handleSubmit();
        }}
      >
        <form.Field name="currentPassword">
          {(field) => {
            const isInvalid =
              field.state.meta.isTouched && !field.state.meta.isValid;
            return (
              <Field>
                <FieldLabel htmlFor="current-password">当前密码</FieldLabel>
                <Input
                  aria-invalid={isInvalid}
                  autoComplete="current-password"
                  id="current-password"
                  name={field.name}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.target.value)}
                  placeholder="输入当前密码"
                  type="password"
                  value={field.state.value}
                />
                {isInvalid && <FieldError errors={field.state.meta.errors} />}
              </Field>
            );
          }}
        </form.Field>

        <form.Field name="newPassword">
          {(field) => {
            const isInvalid =
              field.state.meta.isTouched && !field.state.meta.isValid;
            return (
              <Field>
                <FieldLabel htmlFor="new-password">新密码</FieldLabel>
                <Input
                  aria-invalid={isInvalid}
                  autoComplete="new-password"
                  id="new-password"
                  name={field.name}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.target.value)}
                  placeholder="输入新密码（至少 8 位）"
                  type="password"
                  value={field.state.value}
                />
                {isInvalid && <FieldError errors={field.state.meta.errors} />}
              </Field>
            );
          }}
        </form.Field>

        <form.Field name="confirmPassword">
          {(field) => {
            const isInvalid =
              field.state.meta.isTouched && !field.state.meta.isValid;
            return (
              <Field>
                <FieldLabel htmlFor="confirm-password">确认新密码</FieldLabel>
                <Input
                  aria-invalid={isInvalid}
                  autoComplete="new-password"
                  id="confirm-password"
                  name={field.name}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.target.value)}
                  placeholder="再次输入新密码"
                  type="password"
                  value={field.state.value}
                />
                {isInvalid && <FieldError errors={field.state.meta.errors} />}
              </Field>
            );
          }}
        </form.Field>

        <div className="flex items-center gap-2">
          <Checkbox
            checked={revokeOtherSessions}
            id="revoke-sessions"
            onCheckedChange={(checked) => setRevokeOtherSessions(!!checked)}
          />
          <label
            className="cursor-pointer text-sm leading-none"
            htmlFor="revoke-sessions"
          >
            同时退出其他设备上的登录
          </label>
        </div>

        <DialogFooter>
          <Button onClick={handleClose} type="button" variant="outline">
            取消
          </Button>
          <Button disabled={isSubmitting} type="submit">
            {isSubmitting ? "修改中…" : "修改密码"}
          </Button>
        </DialogFooter>
      </form>
    </>
  );
}
