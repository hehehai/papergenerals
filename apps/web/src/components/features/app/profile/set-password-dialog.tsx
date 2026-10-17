import { useForm } from "@tanstack/react-form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { z } from "zod";
import { DoodleButton, DoodleInput } from "@/components/doodle";
import { PaperField } from "@/components/features/common/form/paper-field";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { client, getErrorMessage, orpc } from "@/lib/orpc";
import { setPasswordDialog } from "@/stores/handlers";

const setPasswordSchema = z
  .object({
    newPassword: z.string().min(8, "密码至少需要 8 位"),
    confirmPassword: z.string().min(1, "请再次输入密码"),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "两次输入的密码不一致",
    path: ["confirmPassword"],
  });

export function SetPasswordDialog() {
  return (
    <Dialog handle={setPasswordDialog}>
      <DialogContent className="sm:max-w-md">
        <SetPasswordContent />
      </DialogContent>
    </Dialog>
  );
}

function SetPasswordContent() {
  const queryClient = useQueryClient();

  const setPasswordMutation = useMutation({
    mutationFn: (data: { newPassword: string }) =>
      client.app.user.setPassword(data),
    onSuccess: () => {
      toast.success("密码设置成功");
      queryClient.invalidateQueries({
        queryKey: orpc.app.user.getProfile.key(),
      });
      setPasswordDialog.close();
    },
    onError: (error) => {
      toast.error(getErrorMessage(error, "设置密码失败，请稍后再试"));
    },
  });

  const form = useForm({
    defaultValues: {
      newPassword: "",
      confirmPassword: "",
    },
    validators: {
      onSubmit: setPasswordSchema,
    },
    onSubmit: async ({ value }) => {
      await setPasswordMutation.mutateAsync({
        newPassword: value.newPassword,
      });
    },
  });

  const handleClose = () => {
    setPasswordDialog.close();
    form.reset();
  };

  return (
    <>
      <DialogHeader>
        <DialogTitle>设置密码</DialogTitle>
        <DialogDescription>
          设置密码后，就可以用「邮箱 + 密码」登录了。
        </DialogDescription>
      </DialogHeader>
      <form
        className="space-y-4 py-4"
        onSubmit={(e) => {
          e.preventDefault();
          form.handleSubmit();
        }}
      >
        <form.Field name="newPassword">
          {(field) => {
            const isInvalid =
              field.state.meta.isTouched && !field.state.meta.isValid;
            return (
              <PaperField
                errors={field.state.meta.errors}
                htmlFor="new-password"
                invalid={isInvalid}
                label="新密码"
              >
                <DoodleInput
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
              </PaperField>
            );
          }}
        </form.Field>

        <form.Field name="confirmPassword">
          {(field) => {
            const isInvalid =
              field.state.meta.isTouched && !field.state.meta.isValid;
            return (
              <PaperField
                errors={field.state.meta.errors}
                htmlFor="confirm-password"
                invalid={isInvalid}
                label="确认密码"
              >
                <DoodleInput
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
              </PaperField>
            );
          }}
        </form.Field>

        <DialogFooter className="border-ink/15 border-t-2 border-dashed bg-transparent">
          <DoodleButton onClick={handleClose} size="sm" tone="ghost">
            取消
          </DoodleButton>
          <DoodleButton
            disabled={form.state.isSubmitting}
            size="sm"
            tone="red"
            type="submit"
          >
            {form.state.isSubmitting ? "设置中…" : "设置密码"}
          </DoodleButton>
        </DialogFooter>
      </form>
    </>
  );
}
