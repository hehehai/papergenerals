import { type Dictionary, insert, t } from "intlayer";

/**
 * Sign in / sign up / forgot & reset password / verify email: the cards,
 * forms and toasts of the whole account-entry flow (one dictionary, the
 * pages share most words).
 */
const authContent = {
  key: "auth",
  content: {
    back: t({ zh: "返回", en: "Back", ja: "戻る" }),
    guest: t({
      zh: "先当游客玩一盘 →",
      en: "Play a game as a guest first →",
      ja: "まずはゲストで1局遊ぶ →",
    }),
    checkMail: t({
      zh: "去邮箱看看吧",
      en: "Go check your inbox",
      ja: "メールを確認してください",
    }),
    or: t({ zh: "或者", en: "or", ja: "または" }),
    toSignIn: t({ zh: "去登录", en: "Log in", ja: "ログインへ" }),
    rememberedIt: t({
      zh: "想起密码了？",
      en: "Remembered it? ",
      ja: "パスワードを思い出しましたか？",
    }),
    alreadyVerified: t({
      zh: "已经验证过了？",
      en: "Already verified? ",
      ja: "すでに確認済みですか？",
    }),
    sending: t({ zh: "发送中…", en: "Sending…", ja: "送信中…" }),
    banned: t({
      zh: "你的账号已被封禁，如有疑问请联系我们",
      en: "Your account has been banned. Contact us if you think this is a mistake.",
      ja: "アカウントが停止されています。ご不明な点はお問い合わせください。",
    }),
    bannedWithReason: insert(
      t({
        zh: "你的账号已被封禁：{{reason}}",
        en: "Your account has been banned: {{reason}}",
        ja: "アカウントが停止されています：{{reason}}",
      })
    ),
    fields: {
      email: t({ zh: "邮箱", en: "Email", ja: "メールアドレス" }),
      password: t({ zh: "密码", en: "Password", ja: "パスワード" }),
      passwordPlaceholder: t({
        zh: "输入密码",
        en: "Your password",
        ja: "パスワードを入力",
      }),
      otp: t({ zh: "验证码", en: "Code", ja: "確認コード" }),
      nickname: t({ zh: "昵称", en: "Nickname", ja: "ニックネーム" }),
      nicknamePlaceholder: t({
        zh: "对局时对手看到的名字",
        en: "The name your opponent sees",
        ja: "対局相手に表示される名前",
      }),
      newPassword: t({
        zh: "设置一个密码",
        en: "Choose a password",
        ja: "パスワードを設定",
      }),
      passwordHint: t({
        zh: "8 位以上，含大小写字母和数字",
        en: "8+ characters, with upper- and lowercase letters and a number",
        ja: "8文字以上、大文字・小文字・数字を含めてください",
      }),
      confirmPassword: t({
        zh: "确认密码",
        en: "Confirm password",
        ja: "パスワード（確認）",
      }),
      confirmPlaceholder: t({
        zh: "再次输入密码",
        en: "Type it again",
        ja: "もう一度入力してください",
      }),
      resetNew: t({ zh: "新密码", en: "New password", ja: "新しいパスワード" }),
      resetConfirm: t({
        zh: "确认新密码",
        en: "Confirm new password",
        ja: "新しいパスワード（確認）",
      }),
      resetConfirmPlaceholder: t({
        zh: "再次输入新密码",
        en: "Type the new password again",
        ja: "新しいパスワードをもう一度入力",
      }),
    },
    signIn: {
      title: t({ zh: "登录", en: "Log in", ja: "ログイン" }),
      description: t({
        zh: "登录后，你的战绩和亲手画的棋子都会保存下来。",
        en: "Log in and your game record and hand-drawn pieces are saved.",
        ja: "ログインすると、対局記録や手描きの駒が保存されます。",
      }),
      noAccount: t({
        zh: "还没有账号？",
        en: "No account yet? ",
        ja: "アカウントをお持ちでないですか？",
      }),
      toSignUp: t({ zh: "去注册", en: "Sign up", ja: "新規登録" }),
      forgot: t({
        zh: "忘记密码？",
        en: "Forgot your password?",
        ja: "パスワードをお忘れですか？",
      }),
      withEmail: t({
        zh: "或者用邮箱",
        en: "or use your email",
        ja: "またはメールでログイン",
      }),
      method: t({ zh: "登录方式", en: "How to log in", ja: "ログイン方法" }),
      modes: {
        email: t({ zh: "邮箱链接", en: "Email link", ja: "メールリンク" }),
        otp: t({ zh: "验证码", en: "Code", ja: "確認コード" }),
        password: t({ zh: "密码", en: "Password", ja: "パスワード" }),
      },
      submit: {
        email: t({
          zh: "发送登录链接",
          en: "Send me a login link",
          ja: "ログインリンクを送信",
        }),
        otp: t({
          zh: "验证并登录",
          en: "Check code and log in",
          ja: "確認してログイン",
        }),
        password: t({ zh: "登录", en: "Log in", ja: "ログイン" }),
      },
      working: t({ zh: "处理中…", en: "One moment…", ja: "処理中…" }),
      linkSent: t({
        zh: "登录链接已发送，快去邮箱看看吧！",
        en: "Login link sent — go check your inbox!",
        ja: "ログインリンクを送信しました。メールをご確認ください！",
      }),
      linkFailed: t({
        zh: "登录链接发送失败，请稍后再试",
        en: "Couldn’t send the login link. Please try again later.",
        ja: "ログインリンクを送信できませんでした。しばらくしてからもう一度お試しください。",
      }),
      wrongPassword: t({
        zh: "邮箱或密码不正确",
        en: "Wrong email or password",
        ja: "メールアドレスまたはパスワードが正しくありません",
      }),
      failed: t({
        zh: "登录失败，请稍后再试",
        en: "Couldn’t log you in. Please try again later.",
        ja: "ログインできませんでした。しばらくしてからもう一度お試しください。",
      }),
      retry: t({
        zh: "登录失败，请重试",
        en: "Login failed, please try again",
        ja: "ログインに失敗しました。もう一度お試しください。",
      }),
      otpFailed: t({
        zh: "验证码校验失败，请重试",
        en: "That code didn’t work. Please try again.",
        ja: "確認コードが正しくありません。もう一度お試しください。",
      }),
      sendCode: t({
        zh: "发送验证码",
        en: "Send me a code",
        ja: "確認コードを送信",
      }),
      resendCode: t({
        zh: "没收到？再发一次",
        en: "Didn’t get it? Send again",
        ja: "届きませんか？再送信",
      }),
      enterEmailFirst: t({
        zh: "请先输入邮箱",
        en: "Please enter your email first",
        ja: "先にメールアドレスを入力してください",
      }),
      codeSent: t({
        zh: "验证码已发送到你的邮箱",
        en: "We’ve emailed you a code",
        ja: "確認コードをメールで送信しました",
      }),
      codeFailed: t({
        zh: "验证码发送失败，请稍后再试",
        en: "Couldn’t send the code. Please try again later.",
        ja: "確認コードを送信できませんでした。しばらくしてからもう一度お試しください。",
      }),
    },
    social: {
      google: t({
        zh: "Google 登录",
        en: "Continue with Google",
        ja: "Googleでログイン",
      }),
      github: t({
        zh: "GitHub 登录",
        en: "Continue with GitHub",
        ja: "GitHubでログイン",
      }),
      failed: insert(
        t({
          zh: "{{provider}} 登录失败，请稍后再试",
          en: "Couldn’t log in with {{provider}}. Please try again later.",
          ja: "{{provider}}でのログインに失敗しました。しばらくしてからもう一度お試しください。",
        })
      ),
    },
    signUp: {
      title: t({ zh: "注册", en: "Sign up", ja: "新規登録" }),
      description: t({
        zh: "注册后即可发链接约好友对局，你的战绩和亲手画的棋子也都会保存下来。",
        en: "With an account you can invite friends with a link, and your game record and hand-drawn pieces are saved.",
        ja: "登録するとリンクで友達を対局に招待でき、対局記録や手描きの駒も保存されます。",
      }),
      haveAccount: t({
        zh: "已有账号？",
        en: "Already have an account? ",
        ja: "すでにアカウントをお持ちですか？",
      }),
      avatarNote: t({
        zh: "🎨 注册后会随机送你一个手绘头像，随时可以在「换头像」里改",
        en: "🎨 You’ll get a random hand-drawn avatar — change it any time under “Change avatar”",
        ja: "🎨 登録すると手描きアバターがランダムで届きます。「アバター変更」からいつでも変えられます",
      }),
      submit: t({ zh: "注册", en: "Sign up", ja: "新規登録" }),
      submitting: t({ zh: "注册中…", en: "Signing up…", ja: "登録中…" }),
      done: t({
        zh: "注册成功，欢迎加入纸上谈兵！",
        en: "You’re in — welcome to Paper Generals!",
        ja: "登録が完了しました。Paper Generalsへようこそ！",
      }),
      failed: t({
        zh: "注册失败，请稍后再试",
        en: "Couldn’t sign you up. Please try again later.",
        ja: "登録できませんでした。しばらくしてからもう一度お試しください。",
      }),
    },
    forgot: {
      title: t({
        zh: "忘记密码",
        en: "Forgot password",
        ja: "パスワードをお忘れですか",
      }),
      description: t({
        zh: "输入注册邮箱，我们会发一个验证码帮你重置密码。",
        en: "Enter the email you signed up with and we’ll send a code to reset your password.",
        ja: "登録したメールアドレスを入力すると、パスワード再設定用の確認コードをお送りします。",
      }),
      sentTitle: t({
        zh: "查收邮件",
        en: "Check your email",
        ja: "メールをご確認ください",
      }),
      sentDescription: insert(
        t({
          zh: "重置密码的验证码已发送至 {{email}}，请查收邮件并按提示重置密码。",
          en: "We sent a password reset code to {{email}}. Open the email and follow the steps.",
          ja: "パスワード再設定用の確認コードを {{email}} に送信しました。メールの案内に沿って再設定してください。",
        })
      ),
      resend: t({ zh: "重新发送", en: "Send again", ja: "再送信" }),
    },
    reset: {
      title: t({
        zh: "设置新密码",
        en: "Set a new password",
        ja: "新しいパスワードを設定",
      }),
      description: insert(
        t({
          zh: "为 {{email}} 设置一个新密码。",
          en: "Choose a new password for {{email}}.",
          ja: "{{email}} の新しいパスワードを設定してください。",
        })
      ),
      submit: t({
        zh: "重置密码",
        en: "Reset password",
        ja: "パスワードを再設定",
      }),
      submitting: t({ zh: "重置中…", en: "Resetting…", ja: "再設定中…" }),
      doneToast: t({
        zh: "密码已重置",
        en: "Password reset",
        ja: "パスワードを再設定しました",
      }),
      doneTitle: t({
        zh: "密码已重置",
        en: "Password reset",
        ja: "パスワードを再設定しました",
      }),
      doneDescription: t({
        zh: "密码重置成功，现在可以用新密码登录了。",
        en: "All done — you can log in with your new password now.",
        ja: "パスワードの再設定が完了しました。新しいパスワードでログインできます。",
      }),
      doneNote: t({ zh: "改好啦 ✓", en: "All set ✓", ja: "設定完了 ✓" }),
      failed: t({
        zh: "重置密码失败，请稍后再试",
        en: "Couldn’t reset your password. Please try again later.",
        ja: "パスワードを再設定できませんでした。しばらくしてからもう一度お試しください。",
      }),
      invalidTitle: t({
        zh: "链接无效或已过期",
        en: "This link is invalid or has expired",
        ja: "リンクが無効か期限切れです",
      }),
      invalidDescription: t({
        zh: "这个重置密码的链接已失效，请重新申请一个。",
        en: "This password reset link no longer works. Please ask for a new one.",
        ja: "このパスワード再設定リンクは無効になっています。もう一度申請してください。",
      }),
      again: t({
        zh: "重新申请",
        en: "Ask for a new one",
        ja: "もう一度申請する",
      }),
    },
    verify: {
      invalidTitle: t({
        zh: "链接无效或已过期",
        en: "This link is invalid or has expired",
        ja: "リンクが無効か期限切れです",
      }),
      invalidDescription: t({
        zh: "这个验证链接已失效，请重新获取。",
        en: "This verification link no longer works. Please get a new one.",
        ja: "この確認リンクは無効になっています。もう一度取得してください。",
      }),
      resend: t({
        zh: "重新发送验证邮件",
        en: "Send a new verification email",
        ja: "確認メールを再送信",
      }),
      resentTitle: t({
        zh: "查收邮件",
        en: "Check your email",
        ja: "メールをご確認ください",
      }),
      resentDescription: insert(
        t({
          zh: "新的验证邮件已发送至 {{email}}，请查收。",
          en: "We sent a new verification email to {{email}}.",
          ja: "新しい確認メールを {{email}} に送信しました。ご確認ください。",
        })
      ),
      sent: t({
        zh: "验证邮件已发送",
        en: "Verification email sent",
        ja: "確認メールを送信しました",
      }),
      failed: t({
        zh: "验证邮件发送失败，请稍后再试",
        en: "Couldn’t send the verification email. Please try again later.",
        ja: "確認メールを送信できませんでした。しばらくしてからもう一度お試しください。",
      }),
      successTitle: t({
        zh: "邮箱验证成功",
        en: "Email verified",
        ja: "メールアドレスを確認しました",
      }),
      successDescription: t({
        zh: "你的邮箱已验证成功，现在可以登录账号了。",
        en: "Your email is verified. You can log in now.",
        ja: "メールアドレスの確認が完了しました。ログインできます。",
      }),
      successNote: t({ zh: "验证通过 ✓", en: "Verified ✓", ja: "確認完了 ✓" }),
    },
  },
} satisfies Dictionary;

export default authContent;
