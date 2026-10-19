import { useForm } from "@tanstack/react-form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useMemo } from "react";
import { useIntlayer } from "react-intlayer";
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

const makeSetPasswordSchema = (m: {
  tooShort: string;
  confirmRequired: string;
  mismatch: string;
}) =>
  z
    .object({
      newPassword: z.string().min(8, m.tooShort),
      confirmPassword: z.string().min(1, m.confirmRequired),
    })
    .refine((data) => data.newPassword === data.confirmPassword, {
      message: m.mismatch,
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
  const { password: c, cancel } = useIntlayer("account-profile");
  const setPasswordSchema = useMemo(
    () =>
      makeSetPasswordSchema({
        tooShort: c.errors.tooShort.value,
        confirmRequired: c.errors.confirmRequiredSet.value,
        mismatch: c.errors.mismatch.value,
      }),
    [c]
  );
  const queryClient = useQueryClient();

  const setPasswordMutation = useMutation({
    mutationFn: (data: { newPassword: string }) =>
      client.app.user.setPassword(data),
    onSuccess: () => {
      toast.success(c.setDone.value);
      queryClient.invalidateQueries({
        queryKey: orpc.app.user.getProfile.key(),
      });
      setPasswordDialog.close();
    },
    onError: (error) => {
      toast.error(getErrorMessage(error, c.setFailed.value));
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
        <DialogTitle>{c.setTitle}</DialogTitle>
        <DialogDescription>{c.setDescription}</DialogDescription>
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
                label={c.new}
              >
                <DoodleInput
                  aria-invalid={isInvalid}
                  autoComplete="new-password"
                  id="new-password"
                  name={field.name}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.target.value)}
                  placeholder={c.newPlaceholder.value}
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
                label={c.confirm}
              >
                <DoodleInput
                  aria-invalid={isInvalid}
                  autoComplete="new-password"
                  id="confirm-password"
                  name={field.name}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.target.value)}
                  placeholder={c.confirmPlaceholder.value}
                  type="password"
                  value={field.state.value}
                />
              </PaperField>
            );
          }}
        </form.Field>

        <DialogFooter className="border-ink/15 border-t-2 border-dashed bg-transparent">
          <DoodleButton onClick={handleClose} size="sm" tone="ghost">
            {cancel}
          </DoodleButton>
          <DoodleButton
            disabled={form.state.isSubmitting}
            size="sm"
            tone="red"
            type="submit"
          >
            {form.state.isSubmitting ? c.setting : c.set}
          </DoodleButton>
        </DialogFooter>
      </form>
    </>
  );
}
