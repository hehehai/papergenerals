import { Dialog } from "@base-ui/react/dialog";

// User Detail Sheet
export const userDetailSheet = Dialog.createHandle<{ userId: string }>();
export const feedbackDetailSheet = Dialog.createHandle<{
  feedbackId: string;
}>();

// Image Preview Dialog
export const imagePreviewDialog = Dialog.createHandle<{
  src?: string;
  images?: string[];
  index?: number;
  alt?: string;
  title?: string;
  filename?: string;
}>();
