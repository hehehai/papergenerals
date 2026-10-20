import { type Dictionary, insert, t } from "intlayer";

/**
 * Better Auth error codes → what we show. Codes come from
 * `@better-auth/core` BASE_ERROR_CODES plus the email-otp, magic-link and
 * admin plugins (used by lib/auth-errors.ts).
 */
const authErrorsContent = {
  key: "auth-errors",
  content: {
    codes: {
      // Core
      USER_NOT_FOUND: t({
        zh: "找不到该账号",
        en: "We can’t find that account",
      }),
      FAILED_TO_CREATE_USER: t({
        zh: "创建账号失败，请稍后再试",
        en: "Couldn’t create the account. Please try again later.",
      }),
      FAILED_TO_CREATE_SESSION: t({
        zh: "登录失败，请稍后再试",
        en: "Couldn’t log you in. Please try again later.",
      }),
      FAILED_TO_UPDATE_USER: t({
        zh: "更新账号信息失败，请稍后再试",
        en: "Couldn’t update your account. Please try again later.",
      }),
      FAILED_TO_GET_SESSION: t({
        zh: "获取登录状态失败，请刷新后重试",
        en: "Couldn’t check if you’re logged in. Please refresh and try again.",
      }),
      INVALID_PASSWORD: t({ zh: "密码不正确", en: "Wrong password" }),
      INVALID_EMAIL: t({
        zh: "邮箱格式不正确",
        en: "That email address doesn’t look right",
      }),
      INVALID_EMAIL_OR_PASSWORD: t({
        zh: "邮箱或密码不正确",
        en: "Wrong email or password",
      }),
      INVALID_USER: t({ zh: "账号无效", en: "Invalid account" }),
      SOCIAL_ACCOUNT_ALREADY_LINKED: t({
        zh: "该第三方账号已绑定其他账号",
        en: "That account is already linked to another user",
      }),
      PROVIDER_NOT_FOUND: t({
        zh: "暂不支持该登录方式",
        en: "That sign-in method isn’t available",
      }),
      INVALID_TOKEN: t({
        zh: "链接无效或已过期",
        en: "This link is invalid or has expired",
      }),
      TOKEN_EXPIRED: t({
        zh: "链接已过期，请重新获取",
        en: "This link has expired. Please ask for a new one.",
      }),
      FAILED_TO_GET_USER_INFO: t({
        zh: "获取第三方账号信息失败",
        en: "Couldn’t get your account details from that service",
      }),
      USER_EMAIL_NOT_FOUND: t({
        zh: "未能获取账号邮箱",
        en: "Couldn’t get the email address of that account",
      }),
      EMAIL_NOT_VERIFIED: t({
        zh: "邮箱尚未验证，请先完成验证",
        en: "Please verify your email first",
      }),
      PASSWORD_TOO_SHORT: t({
        zh: "密码太短了，至少需要 8 位",
        en: "That password is too short — use at least 8 characters",
      }),
      PASSWORD_TOO_LONG: t({
        zh: "密码太长了",
        en: "That password is too long",
      }),
      USER_ALREADY_EXISTS: t({
        zh: "该邮箱已注册，直接登录吧",
        en: "That email already has an account — just log in",
      }),
      USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: t({
        zh: "该邮箱已注册，请换一个邮箱",
        en: "That email already has an account. Please use another one.",
      }),
      EMAIL_CAN_NOT_BE_UPDATED: t({
        zh: "邮箱暂时无法修改",
        en: "Your email can’t be changed right now",
      }),
      CHANGE_EMAIL_DISABLED: t({
        zh: "暂不支持修改邮箱",
        en: "Changing your email isn’t available yet",
      }),
      CREDENTIAL_ACCOUNT_NOT_FOUND: t({
        zh: "该账号尚未设置密码",
        en: "This account doesn’t have a password yet",
      }),
      SESSION_EXPIRED: t({
        zh: "登录已过期，请重新登录后再操作",
        en: "Your session has expired. Please log in again.",
      }),
      FAILED_TO_UNLINK_LAST_ACCOUNT: t({
        zh: "不能解绑唯一的登录方式",
        en: "You can’t remove your only way to log in",
      }),
      ACCOUNT_NOT_FOUND: t({
        zh: "找不到该账号",
        en: "We can’t find that account",
      }),
      USER_ALREADY_HAS_PASSWORD: t({
        zh: "该账号已设置密码，请输入密码后再删除账号",
        en: "This account has a password. Enter it to delete the account.",
      }),
      CROSS_SITE_NAVIGATION_LOGIN_BLOCKED: t({
        zh: "登录请求被拦截，请回到本站重新登录",
        en: "That login was blocked. Please come back to this site and log in again.",
      }),
      VERIFICATION_EMAIL_NOT_ENABLED: t({
        zh: "暂不支持发送验证邮件",
        en: "Verification emails aren’t available yet",
      }),
      EMAIL_ALREADY_VERIFIED: t({
        zh: "邮箱已经验证过了",
        en: "Your email is already verified",
      }),
      EMAIL_MISMATCH: t({ zh: "邮箱不匹配", en: "The email doesn’t match" }),
      SESSION_NOT_FRESH: t({
        zh: "为了安全，请重新登录后再操作",
        en: "For your safety, please log in again first",
      }),
      LINKED_ACCOUNT_ALREADY_EXISTS: t({
        zh: "该账号已绑定",
        en: "That account is already linked",
      }),
      INVALID_ORIGIN: t({ zh: "请求来源无效", en: "Invalid request origin" }),
      INVALID_CALLBACK_URL: t({
        zh: "回调地址无效",
        en: "Invalid callback address",
      }),
      INVALID_REDIRECT_URL: t({
        zh: "跳转地址无效",
        en: "Invalid redirect address",
      }),
      FAILED_TO_CREATE_VERIFICATION: t({
        zh: "无法创建验证请求，请稍后再试",
        en: "Couldn’t start the verification. Please try again later.",
      }),
      VALIDATION_ERROR: t({
        zh: "提交的信息有误，请检查后重试",
        en: "Something in the form isn’t right. Please check and try again.",
      }),
      MISSING_FIELD: t({
        zh: "请填写必填项",
        en: "Please fill in the required fields",
      }),
      PASSWORD_ALREADY_SET: t({
        zh: "该账号已设置密码",
        en: "This account already has a password",
      }),
      // Email OTP plugin
      OTP_EXPIRED: t({
        zh: "验证码已过期，请重新获取",
        en: "That code has expired. Please get a new one.",
      }),
      INVALID_OTP: t({ zh: "验证码不正确", en: "Wrong code" }),
      TOO_MANY_ATTEMPTS: t({
        zh: "尝试次数过多，请重新获取验证码",
        en: "Too many tries. Please get a new code.",
      }),
      // Magic link plugin
      EXPIRED_TOKEN: t({
        zh: "链接已过期，请重新获取",
        en: "This link has expired. Please ask for a new one.",
      }),
      // Admin plugin
      BANNED_USER: t({
        zh: "你的账号已被封禁，如有疑问请联系我们",
        en: "Your account has been banned. Contact us if you think this is a mistake.",
      }),
      USER_BANNED: t({
        zh: "你的账号已被封禁，如有疑问请联系我们",
        en: "Your account has been banned. Contact us if you think this is a mistake.",
      }),
      // Captcha plugin (Cloudflare Turnstile on sign-up, sign-in and emails)
      VERIFICATION_FAILED: t({
        zh: "人机验证没通过，请刷新页面后再试",
        en: "The robot check didn’t pass. Please refresh the page and try again.",
      }),
      MISSING_RESPONSE: t({
        zh: "请先完成人机验证",
        en: "Please finish the robot check first",
      }),
      // Rate limit
      TOO_MANY_REQUESTS: t({
        zh: "操作太频繁了，请稍后再试",
        en: "Slow down a little — please try again in a moment",
      }),
      // Our own limits (packages/auth/src/plugins/send-limits.ts)
      EMAIL_COOLDOWN: t({
        zh: "发得太频繁了，过一会儿再试",
        en: "That’s a lot of emails! Please wait a moment and try again.",
      }),
      EMAIL_IP_LIMIT: t({
        zh: "发得太频繁了，过一会儿再试",
        en: "That’s a lot of emails! Please wait a while and try again.",
      }),
      EMAIL_DAILY_LIMIT: t({
        zh: "今天给这个邮箱发的信太多了，明天再试吧",
        en: "This address has had a lot of emails today — try again tomorrow.",
      }),
      EMAIL_SITE_LIMIT: t({
        zh: "今天的邮件发完啦，明天再试，或者用第三方账号登录",
        en: "We’ve sent all our emails for today. Try again tomorrow, or log in with Google / GitHub.",
      }),
      AUTH_RATE_LIMITED: t({
        zh: "试得太多了，歇一分钟再来吧",
        en: "That’s a lot of tries — take a minute’s break.",
      }),
      NAME_INVALID: t({
        zh: "昵称要 1–20 个字",
        en: "Nicknames are 1–20 characters",
      }),
      NAME_BLOCKED: t({
        zh: "这个名字不太合适，换一个吧",
        en: "That name isn’t quite right — try another one?",
      }),
    },
    /** Added to a rate-limit message: how long to wait. */
    waitSeconds: insert(
      t({ zh: "（{{n}} 秒后可以再试）", en: " (try again in {{n}} s)" })
    ),
    waitMinutes: insert(
      t({ zh: "（{{n}} 分钟后可以再试）", en: " (try again in {{n}} min)" })
    ),
    /** Send buttons while cooling down. */
    resendIn: insert(t({ zh: "{{n}} 秒后可再发", en: "Resend in {{n}} s" })),
  },
} satisfies Dictionary;

export default authErrorsContent;
