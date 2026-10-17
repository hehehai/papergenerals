/**
 * Maps Better Auth error codes (which come with English messages) to
 * user-facing Simplified Chinese messages.
 *
 * Codes come from `@better-auth/core` BASE_ERROR_CODES plus the email-otp,
 * magic-link and admin plugins.
 */
const AUTH_ERROR_MESSAGES: Record<string, string> = {
  // Core
  USER_NOT_FOUND: "找不到该账号",
  FAILED_TO_CREATE_USER: "创建账号失败，请稍后再试",
  FAILED_TO_CREATE_SESSION: "登录失败，请稍后再试",
  FAILED_TO_UPDATE_USER: "更新账号信息失败，请稍后再试",
  FAILED_TO_GET_SESSION: "获取登录状态失败，请刷新后重试",
  INVALID_PASSWORD: "密码不正确",
  INVALID_EMAIL: "邮箱格式不正确",
  INVALID_EMAIL_OR_PASSWORD: "邮箱或密码不正确",
  INVALID_USER: "账号无效",
  SOCIAL_ACCOUNT_ALREADY_LINKED: "该第三方账号已绑定其他账号",
  PROVIDER_NOT_FOUND: "暂不支持该登录方式",
  INVALID_TOKEN: "链接无效或已过期",
  TOKEN_EXPIRED: "链接已过期，请重新获取",
  FAILED_TO_GET_USER_INFO: "获取第三方账号信息失败",
  USER_EMAIL_NOT_FOUND: "未能获取账号邮箱",
  EMAIL_NOT_VERIFIED: "邮箱尚未验证，请先完成验证",
  PASSWORD_TOO_SHORT: "密码太短了，至少需要 8 位",
  PASSWORD_TOO_LONG: "密码太长了",
  USER_ALREADY_EXISTS: "该邮箱已注册，直接登录吧",
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: "该邮箱已注册，请换一个邮箱",
  EMAIL_CAN_NOT_BE_UPDATED: "邮箱暂时无法修改",
  CHANGE_EMAIL_DISABLED: "暂不支持修改邮箱",
  CREDENTIAL_ACCOUNT_NOT_FOUND: "该账号尚未设置密码",
  SESSION_EXPIRED: "登录已过期，请重新登录后再操作",
  FAILED_TO_UNLINK_LAST_ACCOUNT: "不能解绑唯一的登录方式",
  ACCOUNT_NOT_FOUND: "找不到该账号",
  USER_ALREADY_HAS_PASSWORD: "该账号已设置密码，请输入密码后再删除账号",
  CROSS_SITE_NAVIGATION_LOGIN_BLOCKED: "登录请求被拦截，请回到本站重新登录",
  VERIFICATION_EMAIL_NOT_ENABLED: "暂不支持发送验证邮件",
  EMAIL_ALREADY_VERIFIED: "邮箱已经验证过了",
  EMAIL_MISMATCH: "邮箱不匹配",
  SESSION_NOT_FRESH: "为了安全，请重新登录后再操作",
  LINKED_ACCOUNT_ALREADY_EXISTS: "该账号已绑定",
  INVALID_ORIGIN: "请求来源无效",
  INVALID_CALLBACK_URL: "回调地址无效",
  INVALID_REDIRECT_URL: "跳转地址无效",
  FAILED_TO_CREATE_VERIFICATION: "无法创建验证请求，请稍后再试",
  VALIDATION_ERROR: "提交的信息有误，请检查后重试",
  MISSING_FIELD: "请填写必填项",
  PASSWORD_ALREADY_SET: "该账号已设置密码",
  // Email OTP plugin
  OTP_EXPIRED: "验证码已过期，请重新获取",
  INVALID_OTP: "验证码不正确",
  TOO_MANY_ATTEMPTS: "尝试次数过多，请重新获取验证码",
  // Magic link plugin
  EXPIRED_TOKEN: "链接已过期，请重新获取",
  // Admin plugin
  BANNED_USER: "你的账号已被封禁，如有疑问请联系我们",
  USER_BANNED: "你的账号已被封禁，如有疑问请联系我们",
  // Captcha plugin (Cloudflare Turnstile on sign-up)
  VERIFICATION_FAILED: "人机验证没通过，请刷新页面后再试",
  MISSING_RESPONSE: "请先完成人机验证",
  // Rate limit
  TOO_MANY_REQUESTS: "操作太频繁了，请稍后再试",
};

const RATE_LIMIT_MESSAGE = AUTH_ERROR_MESSAGES.TOO_MANY_REQUESTS as string;

interface AuthErrorLike {
  code?: string | null;
  message?: string | null;
  status?: number | null;
}

function hasCjk(text: string) {
  return /[㐀-鿿]/.test(text);
}

export function isBannedAuthError(error?: AuthErrorLike | null) {
  return error?.code === "BANNED_USER" || error?.code === "USER_BANNED";
}

/**
 * Returns a Chinese message for a Better Auth error.
 *
 * Priority: known error code → rate limit (429) → message that is already
 * Chinese → the given fallback.
 */
export function getAuthErrorMessage(
  error: AuthErrorLike | null | undefined,
  fallback: string
): string {
  if (!error) return fallback;

  const code = error.code ?? undefined;
  if (code && AUTH_ERROR_MESSAGES[code]) {
    return AUTH_ERROR_MESSAGES[code];
  }

  if (error.status === 429) {
    return RATE_LIMIT_MESSAGE;
  }

  if (error.message && hasCjk(error.message)) {
    return error.message;
  }

  return fallback;
}

/**
 * Same as `getAuthErrorMessage`, for values caught from `try/catch`.
 */
export function getThrownErrorMessage(error: unknown, fallback: string) {
  if (error instanceof Error) {
    return getAuthErrorMessage(
      { message: error.message, code: (error as AuthErrorLike).code },
      fallback
    );
  }
  return fallback;
}
