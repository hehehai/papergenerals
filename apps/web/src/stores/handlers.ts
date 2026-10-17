import { Dialog } from "@base-ui/react/dialog";

// User Detail Sheet
export const userDetailSheet = Dialog.createHandle<{ userId: string }>();
export const feedbackDetailSheet = Dialog.createHandle<{
  feedbackId: string;
}>();

// Feedback Dialog (for app section)
export const feedbackDialog = Dialog.createHandle();

// Profile Settings Dialogs
export const changeEmailDialog = Dialog.createHandle<{
  currentEmail: string;
}>();
export const verifyEmailDialog = Dialog.createHandle<{ email: string }>();
export const setPasswordDialog = Dialog.createHandle();
export const changePasswordDialog = Dialog.createHandle();

// Image Preview Dialog
export const imagePreviewDialog = Dialog.createHandle<{
  src?: string;
  images?: string[];
  index?: number;
  alt?: string;
  title?: string;
  filename?: string;
}>();
