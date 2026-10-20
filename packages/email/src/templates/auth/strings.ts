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
    copyLink: "按钮点不动？把这个链接复制到浏览器里打开：",
    help: "帮助页面",
    helpEnd: "。",
    signature: `${site.nameZh} · 画在笔记本上的中国象棋和国际象棋`,
    subjects: {
      signIn: `${site.nameZh}｜你的登录验证码`,
      signUp: `${site.nameZh}｜欢迎！验证一下你的邮箱`,
      verify: `${site.nameZh}｜验证一下你的邮箱`,
      reset: `${site.nameZh}｜重置密码`,
      magicLink: `${site.nameZh}｜你的登录链接`,
    },
    verification: {
      title: "验证一下你的邮箱",
      preview: "你的验证码在这里，10 分钟内有效",
      intro: "有人（希望是你）在纸上谈兵用这个邮箱登录或注册。",
      introLink: "点下面的按钮，就能确认这个邮箱是你的。",
      codeLabel: "✎ 你的验证码",
      codeHint: "把这 6 个数字填回页面就好，10 分钟内有效",
      buttonHint: "懒得抄？直接点下面的按钮也行：",
      button: "验证邮箱 →",
      linkNote: "链接只能用一次，过期了回网站再要一封就行。",
      footer:
        "如果你没有在纸上谈兵登录或注册，直接忽略这封邮件就好，没人能用它进你的账号。担心账号安全？请看我们的",
    },
    reset: {
      title: "重新设个密码",
      preview: "重置密码的验证码，10 分钟内有效",
      intro: "我们收到了重置纸上谈兵密码的请求。",
      codeLabel: "✎ 重置验证码",
      codeHint: "把这 6 个数字填回页面，再设一个新密码，10 分钟内有效",
      buttonHint: "或者点下面的按钮，直接去设新密码：",
      button: "设置新密码 →",
      footer:
        "如果你没有申请重置密码，忽略这封邮件就好，你的密码不会变。担心账号安全？请看我们的",
    },
    magicLink: {
      title: "点一下就能登录",
      preview: "你的登录链接，10 分钟内有效",
      intro: "这是你要的纸上谈兵登录链接，点下面的按钮就能回到棋盘前。",
      introNew: "第一次来？点开就会自动帮你建好账号，还会送你一个手绘头像。",
      button: "登录纸上谈兵 →",
      note: "链接 10 分钟内有效，只能用一次。",
      footer:
        "如果你没有要过登录链接，直接忽略这封邮件就好，没人能用它进你的账号。担心账号安全？请看我们的",
    },
    previewName: "棋友",
  },
  en: {
    brand: site.name,
    htmlLang: "en",
    helloBefore: "Hi ",
    helloAfter: ",",
    copyLink: "Button not working? Copy this link into your browser:",
    help: "help page",
    helpEnd: ".",
    signature: `${site.name} · Chinese chess and chess, doodled on notebook paper`,
    subjects: {
      signIn: `${site.name} | Your login code`,
      signUp: `Welcome to ${site.name} | Verify your email`,
      verify: `${site.name} | Verify your email`,
      reset: `${site.name} | Reset your password`,
      magicLink: `${site.name} | Your login link`,
    },
    verification: {
      title: "Verify your email",
      preview: "Here’s your code — it works for 10 minutes",
      intro:
        "Someone (hopefully you) is logging in or signing up to Paper Generals with this email.",
      introLink: "Tap the button below to confirm this email is yours.",
      codeLabel: "✎ Your code",
      codeHint: "Type these 6 digits back on the page. Works for 10 minutes.",
      buttonHint: "Too lazy to copy? Just tap the button:",
      button: "Verify email →",
      linkNote:
        "The link works once. If it has expired, ask for a new one on the site.",
      footer:
        "Didn’t try to log in or sign up? Just ignore this email — nobody can get into your account with it. Worried about your account? See our ",
    },
    reset: {
      title: "Pick a new password",
      preview: "Your password reset code — works for 10 minutes",
      intro: "We got a request to reset your Paper Generals password.",
      codeLabel: "✎ Reset code",
      codeHint:
        "Type these 6 digits on the page, then choose a new password. Works for 10 minutes.",
      buttonHint: "Or tap the button to go straight to a new password:",
      button: "Set a new password →",
      footer:
        "Didn’t ask to reset your password? Just ignore this email — your password stays the same. Worried about your account? See our ",
    },
    magicLink: {
      title: "One tap to log in",
      preview: "Your login link — works for 10 minutes",
      intro:
        "Here’s the Paper Generals login link you asked for. Tap the button to get back to the board.",
      introNew:
        "First time here? Opening it sets up your account — with a hand-drawn avatar to start.",
      button: "Log in to Paper Generals →",
      note: "The link works once, for 10 minutes.",
      footer:
        "Didn’t ask for a login link? Just ignore this email — nobody can get into your account with it. Worried about your account? See our ",
    },
    previewName: "Player",
  },
} as const satisfies Record<EmailLocale, unknown>;
