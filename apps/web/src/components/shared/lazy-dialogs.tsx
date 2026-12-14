import { lazy } from "react";

export const LazyConfirmDialog = lazy(() =>
  import("@/components/shared/confirm-dialog").then((m) => ({
    default: m.ConfirmDialog,
  }))
);

export const LazyImagePreviewDialog = lazy(() =>
  import("@/components/features/common/media/image-preview-dialog").then(
    (m) => ({
      default: m.ImagePreviewDialog,
    })
  )
);

// Panel Sheets
export const LazyUserDetailSheet = lazy(() =>
  import("@/components/features/panel/users/user-detail-sheet").then((m) => ({
    default: m.UserDetailSheet,
  }))
);

export const LazyFeedbackDetailSheet = lazy(() =>
  import("@/components/features/panel/feedback/feedback-detail-sheet").then(
    (m) => ({
      default: m.FeedbackDetailSheet,
    })
  )
);
