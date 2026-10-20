import type { AppErrorCode, AppErrorData } from "@papergenerals/common";

/** `data` of one of our API errors (`appError` in @papergenerals/api), if it is one. */
export function appErrorData(error: unknown): AppErrorData | null {
  const data = (error as { data?: Partial<AppErrorData> } | null)?.data;
  return data && typeof data.code === "string" ? (data as AppErrorData) : null;
}

const UPLOAD_QUOTA: readonly AppErrorCode[] = [
  "upload_quota_guest",
  "upload_quota_user",
  "upload_quota_site",
];

/** Out of today's uploads (UPLOAD_LIMITS) — not worth retrying today. */
export function isUploadQuotaError(error: unknown) {
  const code = appErrorData(error)?.code;
  return !!code && UPLOAD_QUOTA.includes(code);
}
