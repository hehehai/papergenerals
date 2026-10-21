/**
 * Codes of user-facing API errors. Procedures throw
 * `ORPCError(status, { message: <Chinese fallback>, data: { code, ... } })`
 * (`appError` in @papergenerals/api); the web app shows `data.code` in the
 * page's language (apps/web/src/lib/errors.content.ts) and only falls back to
 * the Chinese message on Chinese pages. See docs/多语言开发.md.
 */
export const APP_ERROR_CODES = [
  // rooms
  "missing_identity",
  "room_rate_limited",
  "room_codes_exhausted",
  "too_many_waiting_rooms",
  /** 「一次只下一盘」 (G1): a game in progress elsewhere (`room`). */
  "game_in_progress",
  // feedback
  "feedback_not_found",
  "feedback_locked",
  // AI polish
  "ai_bad_image",
  "ai_image_too_large",
  "ai_busy",
  "ai_quota",
  "ai_global_cap",
  "ai_unavailable",
  "ai_rate_limited",
  "ai_failed",
  // account
  "user_not_found",
  "avatar_invalid",
  "session_current",
  "session_not_found",
  "password_already_set",
  "billing_disabled",
  "billing_needs_email",
  "name_invalid",
  // 内容安全 (word filter)
  "name_blocked",
  "text_blocked",
  // uploads (UPLOAD_LIMITS)
  "upload_rate_limited",
  "upload_quota_guest",
  "upload_quota_user",
  "upload_quota_site",
  // synced settings (prefs.ts)
  "prefs_rate_limited",
  "prefs_too_large",
] as const;

export type AppErrorCode = (typeof APP_ERROR_CODES)[number];

/** `data` of an app error (extra fields fill the translated message). */
export interface AppErrorData {
  code: AppErrorCode;
  /** ai_quota: polishes per day; too_many_waiting_rooms: rooms. */
  limit?: number;
  /** too_many_waiting_rooms: the codes of the waiting rooms. */
  rooms?: string[];
  /** game_in_progress: the room of the game in progress. */
  room?: string;
  /** Rate limits and quotas: seconds until it can be tried again. */
  retryAfter?: number;
}
