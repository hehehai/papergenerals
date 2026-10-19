import { useForm } from "@tanstack/react-form";
import { useQueryClient } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { useIntlayer } from "react-intlayer";
import { toast } from "sonner";
import { z } from "zod";
import { DoodleButton, DoodleInput, DoodleToggle } from "@/components/doodle";
import { PaperField } from "@/components/features/common/form/paper-field";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { authClient } from "@/lib/auth-client";
import { useAuthErrors } from "@/lib/auth-errors";
import { orpc } from "@/lib/orpc";
import { changePasswordDialog } from "@/stores/handlers";

const makeChangePasswordSchema = (m: {
  currentRequired: string;
  tooShort: string;
  confirmRequired: string;
  mismatch: string;
}) =>
  z
    .object({
      currentPassword: z.string().min(1, m.currentRequired),
      newPassword: z.string().min(8, m.tooShort),
      confirmPassword: z.string().min(1, m.confirmRequired),
    })
    .refine((data) => data.newPassword === data.confirmPassword, {
      message: m.mismatch,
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
  const { password: c, cancel } = useIntlayer("account-profile");
  const { authError, thrownError } = useAuthErrors();
  const changePasswordSchema = useMemo(
    () =>
      makeChangePasswordSchema({
        currentRequired: c.errors.currentRequired.value,
        tooShort: c.errors.tooShort.value,
        confirmRequired: c.errors.confirmRequired.value,
        mismatch: c.errors.mismatch.value,
      }),
    [c]
  );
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
          toast.error(authError(error, c.changeFailed.value));
          return;
        }

        toast.success(c.changed.value);
        queryClient.invalidateQueries({
          queryKey: orpc.app.user.getSessions.key(),
        });
        changePasswordDialog.close();
      } catch (err) {
        toast.error(thrownError(err, c.changeFailed.value));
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
        <DialogTitle>{c.changeTitle}</DialogTitle>
        <DialogDescription>{c.changeDescription}</DialogDescription>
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
              <PaperField
                errors={field.state.meta.errors}
                htmlFor="current-password"
                invalid={isInvalid}
                label={c.current}
              >
                <DoodleInput
                  aria-invalid={isInvalid}
                  autoComplete="current-password"
                  id="current-password"
                  name={field.name}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.target.value)}
                  placeholder={c.currentPlaceholder.value}
                  type="password"
                  value={field.state.value}
                />
              </PaperField>
            );
          }}
        </form.Field>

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
                label={c.confirmNew}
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

        <DoodleToggle
          checked={revokeOtherSessions}
          id="revoke-sessions"
          label={c.revokeOthers}
          onCheckedChange={setRevokeOtherSessions}
          size="sm"
        />

        <DialogFooter className="border-ink/15 border-t-2 border-dashed bg-transparent">
          <DoodleButton onClick={handleClose} size="sm" tone="ghost">
            {cancel}
          </DoodleButton>
          <DoodleButton
            disabled={isSubmitting}
            size="sm"
            tone="red"
            type="submit"
          >
            {isSubmitting ? c.changing : c.change}
          </DoodleButton>
        </DialogFooter>
      </form>
    </>
  );
}
