import { type Dictionary, insert, t } from "intlayer";

/**
 * Sign in / sign up / forgot & reset password / verify email: the cards,
 * forms and toasts of the whole account-entry flow (one dictionary, the
 * pages share most words).
 */
const authContent = {
  key: "auth",
  content: {
    back: t({ zh: "返回", en: "Back" }),
    guest: t({ zh: "先当游客玩一盘 →", en: "Play a game as a guest first →" }),
    checkMail: t({ zh: "去邮箱看看吧", en: "Go check your inbox" }),
    or: t({ zh: "或者", en: "or" }),
    toSignIn: t({ zh: "去登录", en: "Log in" }),
    rememberedIt: t({ zh: "想起密码了？", en: "Remembered it? " }),
    alreadyVerified: t({ zh: "已经验证过了？", en: "Already verified? " }),
    sending: t({ zh: "发送中…", en: "Sending…" }),
    banned: t({
      zh: "你的账号已被封禁，如有疑问请联系我们",
      en: "Your account has been banned. Contact us if you think this is a mistake.",
    }),
    bannedWithReason: insert(
      t({
        zh: "你的账号已被封禁：{{reason}}",
        en: "Your account has been banned: {{reason}}",
      })
    ),
    fields: {
      email: t({ zh: "邮箱", en: "Email" }),
      password: t({ zh: "密码", en: "Password" }),
      passwordPlaceholder: t({ zh: "输入密码", en: "Your password" }),
      otp: t({ zh: "验证码", en: "Code" }),
      nickname: t({ zh: "昵称", en: "Nickname" }),
      nicknamePlaceholder: t({
        zh: "对局时对手看到的名字",
        en: "The name your opponent sees",
      }),
      newPassword: t({ zh: "设置一个密码", en: "Choose a password" }),
      passwordHint: t({
        zh: "8 位以上，含大小写字母和数字",
        en: "8+ characters, with upper- and lowercase letters and a number",
      }),
      confirmPassword: t({ zh: "确认密码", en: "Confirm password" }),
      confirmPlaceholder: t({ zh: "再次输入密码", en: "Type it again" }),
      resetNew: t({ zh: "新密码", en: "New password" }),
      resetConfirm: t({ zh: "确认新密码", en: "Confirm new password" }),
      resetConfirmPlaceholder: t({
        zh: "再次输入新密码",
        en: "Type the new password again",
      }),
    },
    signIn: {
      title: t({ zh: "登录", en: "Log in" }),
      description: t({
        zh: "登录后，你的战绩和亲手画的棋子都会保存下来。",
        en: "Log in and your game record and hand-drawn pieces are saved.",
      }),
      noAccount: t({ zh: "还没有账号？", en: "No account yet? " }),
      toSignUp: t({ zh: "去注册", en: "Sign up" }),
      forgot: t({ zh: "忘记密码？", en: "Forgot your password?" }),
      withEmail: t({ zh: "或者用邮箱", en: "or use your email" }),
      method: t({ zh: "登录方式", en: "How to log in" }),
      modes: {
        email: t({ zh: "邮箱链接", en: "Email link" }),
        otp: t({ zh: "验证码", en: "Code" }),
        password: t({ zh: "密码", en: "Password" }),
      },
      submit: {
        email: t({ zh: "发送登录链接", en: "Send me a login link" }),
        otp: t({ zh: "验证并登录", en: "Check code and log in" }),
        password: t({ zh: "登录", en: "Log in" }),
      },
      working: t({ zh: "处理中…", en: "One moment…" }),
      linkSent: t({
        zh: "登录链接已发送，快去邮箱看看吧！",
        en: "Login link sent — go check your inbox!",
      }),
      linkFailed: t({
        zh: "登录链接发送失败，请稍后再试",
        en: "Couldn’t send the login link. Please try again later.",
      }),
      wrongPassword: t({
        zh: "邮箱或密码不正确",
        en: "Wrong email or password",
      }),
      failed: t({
        zh: "登录失败，请稍后再试",
        en: "Couldn’t log you in. Please try again later.",
      }),
      retry: t({
        zh: "登录失败，请重试",
        en: "Login failed, please try again",
      }),
      otpFailed: t({
        zh: "验证码校验失败，请重试",
        en: "That code didn’t work. Please try again.",
      }),
      sendCode: t({ zh: "发送验证码", en: "Send me a code" }),
      enterEmailFirst: t({
        zh: "请先输入邮箱",
        en: "Please enter your email first",
      }),
      codeSent: t({
        zh: "验证码已发送到你的邮箱",
        en: "We’ve emailed you a code",
      }),
      codeFailed: t({
        zh: "验证码发送失败，请稍后再试",
        en: "Couldn’t send the code. Please try again later.",
      }),
    },
    social: {
      google: t({ zh: "Google 登录", en: "Continue with Google" }),
      github: t({ zh: "GitHub 登录", en: "Continue with GitHub" }),
      failed: insert(
        t({
          zh: "{{provider}} 登录失败，请稍后再试",
          en: "Couldn’t log in with {{provider}}. Please try again later.",
        })
      ),
    },
    signUp: {
      title: t({ zh: "注册", en: "Sign up" }),
      description: t({
        zh: "注册后即可发链接约好友对局，你的战绩和亲手画的棋子也都会保存下来。",
        en: "With an account you can invite friends with a link, and your game record and hand-drawn pieces are saved.",
      }),
      haveAccount: t({ zh: "已有账号？", en: "Already have an account? " }),
      avatarNote: t({
        zh: "🎨 注册后会随机送你一个手绘头像，随时可以在「换头像」里改",
        en: "🎨 You’ll get a random hand-drawn avatar — change it any time under “Change avatar”",
      }),
      submit: t({ zh: "注册", en: "Sign up" }),
      submitting: t({ zh: "注册中…", en: "Signing up…" }),
      checkingRobot: t({ zh: "人机验证中…", en: "Checking you’re human…" }),
      waitRobot: t({
        zh: "正在确认你不是机器人，请稍等一下再点注册",
        en: "Still checking you’re not a robot — wait a second, then press Sign up",
      }),
      done: t({
        zh: "注册成功，欢迎加入纸上谈兵！",
        en: "You’re in — welcome to Paper Generals!",
      }),
      failed: t({
        zh: "注册失败，请稍后再试",
        en: "Couldn’t sign you up. Please try again later.",
      }),
      robotLoadFailed: t({
        zh: "人机验证加载失败，请检查网络后刷新页面",
        en: "The robot check didn’t load. Check your connection and refresh the page.",
      }),
    },
    forgot: {
      title: t({ zh: "忘记密码", en: "Forgot password" }),
      description: t({
        zh: "输入注册邮箱，我们会发一个验证码帮你重置密码。",
        en: "Enter the email you signed up with and we’ll send a code to reset your password.",
      }),
      sentTitle: t({ zh: "查收邮件", en: "Check your email" }),
      sentDescription: insert(
        t({
          zh: "重置密码的验证码已发送至 {{email}}，请查收邮件并按提示重置密码。",
          en: "We sent a password reset code to {{email}}. Open the email and follow the steps.",
        })
      ),
      resend: t({ zh: "重新发送", en: "Send again" }),
    },
    reset: {
      title: t({ zh: "设置新密码", en: "Set a new password" }),
      description: insert(
        t({
          zh: "为 {{email}} 设置一个新密码。",
          en: "Choose a new password for {{email}}.",
        })
      ),
      submit: t({ zh: "重置密码", en: "Reset password" }),
      submitting: t({ zh: "重置中…", en: "Resetting…" }),
      doneToast: t({ zh: "密码已重置", en: "Password reset" }),
      doneTitle: t({ zh: "密码已重置", en: "Password reset" }),
      doneDescription: t({
        zh: "密码重置成功，现在可以用新密码登录了。",
        en: "All done — you can log in with your new password now.",
      }),
      doneNote: t({ zh: "改好啦 ✓", en: "All set ✓" }),
      failed: t({
        zh: "重置密码失败，请稍后再试",
        en: "Couldn’t reset your password. Please try again later.",
      }),
      invalidTitle: t({
        zh: "链接无效或已过期",
        en: "This link is invalid or has expired",
      }),
      invalidDescription: t({
        zh: "这个重置密码的链接已失效，请重新申请一个。",
        en: "This password reset link no longer works. Please ask for a new one.",
      }),
      again: t({ zh: "重新申请", en: "Ask for a new one" }),
    },
    verify: {
      invalidTitle: t({
        zh: "链接无效或已过期",
        en: "This link is invalid or has expired",
      }),
      invalidDescription: t({
        zh: "这个验证链接已失效，请重新获取。",
        en: "This verification link no longer works. Please get a new one.",
      }),
      resend: t({
        zh: "重新发送验证邮件",
        en: "Send a new verification email",
      }),
      resentTitle: t({ zh: "查收邮件", en: "Check your email" }),
      resentDescription: insert(
        t({
          zh: "新的验证邮件已发送至 {{email}}，请查收。",
          en: "We sent a new verification email to {{email}}.",
        })
      ),
      sent: t({ zh: "验证邮件已发送", en: "Verification email sent" }),
      failed: t({
        zh: "验证邮件发送失败，请稍后再试",
        en: "Couldn’t send the verification email. Please try again later.",
      }),
      successTitle: t({ zh: "邮箱验证成功", en: "Email verified" }),
      successDescription: t({
        zh: "你的邮箱已验证成功，现在可以登录账号了。",
        en: "Your email is verified. You can log in now.",
      }),
      successNote: t({ zh: "验证通过 ✓", en: "Verified ✓" }),
    },
  },
} satisfies Dictionary;

export default authContent;
