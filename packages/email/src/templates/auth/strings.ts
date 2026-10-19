/**
 * Texts of the account emails in both languages. The language comes from
 * the request that triggered the email (packages/auth `requestLocale`).
 */
import { site } from "@papergenerals/common";

export type EmailLocale = "zh" | "en";

export const EMAIL_TEXT = {
  zh: {
    brand: site.nameZh,
    htmlLang: "zh-CN",
    helloBefore: "",
    helloAfter: "，你好：",
    copyLink: "或者将下面的链接复制到浏览器中打开：",
    help: "帮助页面",
    helpEnd: "。",
    subjects: {
      signIn: `${site.nameZh}登录｜验证你的邮箱`,
      signUp: `${site.nameZh}注册｜验证你的邮箱`,
      verify: `${site.nameZh}｜验证你的邮箱`,
      reset: `${site.nameZh}｜重置密码`,
      magicLink: `${site.nameZh}｜登录链接`,
    },
    verification: {
      title: `验证邮箱，登录${site.nameZh}`,
      intro: "我们收到了你的邮箱验证请求，验证码为：",
      codeHint: "复制验证码回到页面即可完成验证，验证码 10 分钟内有效。",
      buttonHint: "也可以直接点击下方按钮完成验证。",
      button: "验证邮箱",
      footer:
        "如果你没有尝试登录或注册却收到了这封邮件，请直接忽略。如担心账号安全，请访问我们的",
    },
    reset: {
      title: `重置你的${site.nameZh}密码`,
      intro: "我们收到了你的重置密码请求，验证码为：",
      codeHint: "复制验证码回到页面即可完成密码重置，验证码 10 分钟内有效。",
      buttonHint: "也可以直接点击下方按钮重置密码。",
      button: "重置密码",
      footer:
        "如果你没有申请重置密码却收到了这封邮件，请直接忽略。如担心账号安全，请访问我们的",
    },
    magicLink: {
      title: `登录${site.nameZh}`,
      intro: "点击下方按钮即可登录你的账号，链接 10 分钟内有效。",
      button: "登录",
      footer:
        "如果你没有尝试登录却收到了这封邮件，请直接忽略。如担心账号安全，请访问我们的",
    },
    previewName: "棋友",
  },
  en: {
    brand: site.name,
    htmlLang: "en",
    helloBefore: "Hi ",
    helloAfter: ",",
    copyLink: "Or copy this link into your browser:",
    help: "help page",
    helpEnd: ".",
    subjects: {
      signIn: `Log in to ${site.name} | Verify your email`,
      signUp: `Welcome to ${site.name} | Verify your email`,
      verify: `${site.name} | Verify your email`,
      reset: `${site.name} | Reset your password`,
      magicLink: `${site.name} | Your login link`,
    },
    verification: {
      title: `Verify your email for ${site.name}`,
      intro: "Here’s your verification code:",
      codeHint: "Type it on the page to finish. The code works for 10 minutes.",
      buttonHint: "Or just tap the button below.",
      button: "Verify email",
      footer:
        "Didn’t try to log in or sign up? Then you can ignore this email. Worried about your account? Visit our ",
    },
    reset: {
      title: `Reset your ${site.name} password`,
      intro: "We got a request to reset your password. Here’s your code:",
      codeHint:
        "Type it on the page to set a new password. The code works for 10 minutes.",
      buttonHint: "Or just tap the button below.",
      button: "Reset password",
      footer:
        "Didn’t ask to reset your password? Then you can ignore this email. Worried about your account? Visit our ",
    },
    magicLink: {
      title: `Log in to ${site.name}`,
      intro: "Tap the button below to log in. The link works for 10 minutes.",
      button: "Log in",
      footer:
        "Didn’t try to log in? Then you can ignore this email. Worried about your account? Visit our ",
    },
    previewName: "Player",
  },
} as const satisfies Record<EmailLocale, unknown>;
