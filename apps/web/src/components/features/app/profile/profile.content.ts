import { type Dictionary, insert, plural, t } from "intlayer";

/**
 * 个人资料 / 账号安全 / 数据管理 panels of the account area, and the email /
 * password dialogs they open.
 */
const accountProfileContent = {
  key: "account-profile",
  content: {
    cancel: t({ zh: "取消", en: "Cancel", ja: "キャンセル" }),
    close: t({ zh: "关闭", en: "Close", ja: "閉じる" }),
    sending: t({ zh: "发送中…", en: "Sending…", ja: "送信中…" }),
    sendVerification: t({
      zh: "发送验证邮件",
      en: "Send verification email",
      ja: "確認メールを送信",
    }),
    checkMail: t({
      zh: "查收邮件",
      en: "Check your email",
      ja: "メールをご確認ください",
    }),
    goCheckMail: t({
      zh: "去邮箱看看吧",
      en: "Go check your inbox",
      ja: "メールを確認してください",
    }),
    verifyMailFailed: t({
      zh: "验证邮件发送失败，请稍后再试",
      en: "Couldn’t send the verification email. Please try again later.",
      ja: "確認メールを送信できませんでした。しばらくしてからもう一度お試しください。",
    }),
    verified: t({ zh: "已验证 ✓", en: "Verified ✓", ja: "確認済み ✓" }),
    unverified: t({ zh: "未验证", en: "Not verified", ja: "未確認" }),
    profile: {
      heading: t({ zh: "个人资料", en: "Profile", ja: "プロフィール" }),
      avatarNote: t({
        zh: "对手看到的手绘头像",
        en: "The hand-drawn avatar your opponent sees",
        ja: "対局相手に表示される手描きアバター",
      }),
      changeAvatar: t({
        zh: "换头像",
        en: "Change avatar",
        ja: "アバター変更",
      }),
      nickname: t({ zh: "昵称", en: "Nickname", ja: "ニックネーム" }),
      nicknamePlaceholder: t({
        zh: "输入你的昵称",
        en: "Your nickname",
        ja: "ニックネームを入力",
      }),
      bio: t({ zh: "个人简介", en: "About me", ja: "自己紹介" }),
      bioHint: t({
        zh: "最多 500 字",
        en: "Up to 500 characters",
        ja: "最大500文字",
      }),
      bioPlaceholder: t({
        zh: "介绍一下自己吧",
        en: "Say something about yourself",
        ja: "自己紹介を書いてみましょう",
      }),
      save: t({ zh: "保存修改", en: "Save changes", ja: "変更を保存" }),
      saving: t({ zh: "保存中…", en: "Saving…", ja: "保存中…" }),
      saved: t({
        zh: "个人资料已更新",
        en: "Profile updated",
        ja: "プロフィールを更新しました",
      }),
      errors: {
        nameRequired: t({
          zh: "请填写昵称",
          en: "Please pick a nickname",
          ja: "ニックネームを入力してください",
        }),
        nameTooLong: t({
          zh: "昵称最多 20 个字",
          en: "Nicknames can be at most 20 characters",
          ja: "ニックネームは20文字以内で入力してください",
        }),
        bioTooLong: t({
          zh: "个人简介不能超过 500 个字符",
          en: "“About me” can be at most 500 characters",
          ja: "自己紹介は500文字以内で入力してください",
        }),
        tooManyLinks: t({
          zh: "最多添加 4 个社交链接",
          en: "You can add up to 4 links",
          ja: "リンクは最大4つまで追加できます",
        }),
        duplicatePlatform: t({
          zh: "每个平台只能添加一个链接",
          en: "Only one link per site",
          ja: "同じサービスのリンクは1つまでです",
        }),
        linkRequired: t({
          zh: "请填写链接",
          en: "Please add the link",
          ja: "リンクを入力してください",
        }),
        linkInvalid: t({
          zh: "链接格式不正确",
          en: "That link doesn’t look right",
          ja: "リンクの形式が正しくありません",
        }),
      },
    },
    social: {
      label: t({ zh: "社交链接", en: "Links", ja: "SNS・リンク" }),
      platform: t({ zh: "平台", en: "Site", ja: "サービス" }),
      website: t({ zh: "个人网站", en: "Website", ja: "ウェブサイト" }),
      linkOf: insert(
        t({
          zh: "{{platform}}链接",
          en: "{{platform}} link",
          ja: "{{platform}}のリンク",
        })
      ),
      removeLinkOf: insert(
        t({
          zh: "移除{{platform}}链接",
          en: "Remove {{platform}} link",
          ja: "{{platform}}のリンクを削除",
        })
      ),
      remove: t({ zh: "移除", en: "Remove", ja: "削除" }),
      add: t({ zh: "添加链接", en: "Add a link", ja: "リンクを追加" }),
    },
    login: {
      heading: t({ zh: "登录账号", en: "Login", ja: "ログイン情報" }),
      email: t({ zh: "邮箱", en: "Email", ja: "メールアドレス" }),
      change: t({ zh: "修改", en: "Change", ja: "変更" }),
      verify: t({ zh: "去验证", en: "Verify", ja: "確認する" }),
      password: t({ zh: "密码", en: "Password", ja: "パスワード" }),
      setPassword: t({
        zh: "设置密码",
        en: "Set a password",
        ja: "パスワードを設定",
      }),
      hasPassword: t({
        zh: "已设置密码",
        en: "Password is set",
        ja: "パスワード設定済み",
      }),
      noPassword: t({
        zh: "尚未设置密码（当前使用第三方登录）",
        en: "No password yet (you log in with Google or GitHub)",
        ja: "パスワード未設定（Google または GitHub でログイン中）",
      }),
    },
    sessions: {
      heading: t({ zh: "登录设备", en: "Devices", ja: "ログイン中の端末" }),
      current: t({ zh: "当前设备", en: "This device", ja: "この端末" }),
      other: t({ zh: "其他设备", en: "Another device", ja: "その他の端末" }),
      online: t({ zh: "在线", en: "Online", ja: "オンライン" }),
      signOut: t({ zh: "退出登录", en: "Log out", ja: "ログアウト" }),
      confirmTitle: t({
        zh: "退出设备登录",
        en: "Log out a device",
        ja: "端末からログアウト",
      }),
      confirmText: t({
        zh: "确定要让这台设备退出登录吗？",
        en: "Log this device out?",
        ja: "この端末からログアウトしてもよろしいですか？",
      }),
      done: t({
        zh: "已退出该设备",
        en: "That device is logged out",
        ja: "この端末からログアウトしました",
      }),
      linked: t({
        zh: "已绑定的账号",
        en: "Linked accounts",
        ja: "連携中のアカウント",
      }),
      credential: t({
        zh: "邮箱密码",
        en: "Email & password",
        ja: "メール・パスワード",
      }),
    },
    data: {
      feedback: t({
        zh: "我的反馈",
        en: "My feedback",
        ja: "自分のフィードバック",
      }),
      feedbackHint: t({
        zh: "删除你提交过的所有反馈。",
        en: "Delete all the feedback you’ve sent.",
        ja: "これまでに送信したフィードバックをすべて削除します。",
      }),
      deleteFeedback: t({
        zh: "删除全部反馈",
        en: "Delete all feedback",
        ja: "すべてのフィードバックを削除",
      }),
      deleteFeedbackConfirm: t({
        zh: "确定要删除你的全部反馈吗？删除后无法恢复。",
        en: "Delete all your feedback? This can’t be undone.",
        ja: "すべてのフィードバックを削除してもよろしいですか？削除後は元に戻せません。",
      }),
      deleteAll: t({ zh: "全部删除", en: "Delete all", ja: "すべて削除" }),
      deleting: t({ zh: "删除中…", en: "Deleting…", ja: "削除中…" }),
      feedbackDeleted: t({
        // zh has no singular form; `one` only keeps `intlayer test` happy
        zh: plural({
          one: "已删除 {{count}} 条反馈",
          other: "已删除 {{count}} 条反馈",
        }),
        en: plural({
          one: "Deleted {{count}} feedback note",
          other: "Deleted {{count}} feedback notes",
        }),
        ja: plural({
          one: "{{count}}件のフィードバックを削除しました",
          other: "{{count}}件のフィードバックを削除しました",
        }),
      }),
      deleteAccount: t({
        zh: "删除账号",
        en: "Delete account",
        ja: "アカウントを削除",
      }),
      deleteAccountHint: t({
        zh: "永久删除你的账号及所有相关数据，此操作无法撤销。",
        en: "Permanently delete your account and everything in it. This can’t be undone.",
        ja: "アカウントとすべての関連データを完全に削除します。この操作は取り消せません。",
      }),
      deleteAccountConfirm: t({
        zh: "确定要删除账号吗？你的所有数据都将被永久删除，且无法恢复。",
        en: "Delete your account? All your data will be gone for good.",
        ja: "本当にアカウントを削除しますか？すべてのデータが完全に削除され、復元できません。",
      }),
      deleteAccountFailed: t({
        zh: "删除账号失败，请稍后再试",
        en: "Couldn’t delete the account. Please try again later.",
        ja: "アカウントを削除できませんでした。しばらくしてからもう一度お試しください。",
      }),
      accountDeleted: t({
        zh: "账号已删除，期待再会",
        en: "Account deleted. Hope to see you again!",
        ja: "アカウントを削除しました。またお会いできる日を楽しみにしています。",
      }),
    },
    changeEmail: {
      title: t({
        zh: "修改邮箱",
        en: "Change email",
        ja: "メールアドレスを変更",
      }),
      description: t({
        zh: "输入新的邮箱地址，我们会发送一封验证邮件来确认修改。",
        en: "Enter your new email address and we’ll send a message to confirm it.",
        ja: "新しいメールアドレスを入力すると、確認用のメールをお送りします。",
      }),
      newEmail: t({
        zh: "新邮箱",
        en: "New email",
        ja: "新しいメールアドレス",
      }),
      placeholder: t({
        zh: "输入新邮箱",
        en: "Your new email",
        ja: "新しいメールアドレスを入力",
      }),
      enterEmail: t({
        zh: "请输入新邮箱",
        en: "Please enter a new email",
        ja: "新しいメールアドレスを入力してください",
      }),
      sent: t({
        zh: "验证邮件已发送到新邮箱",
        en: "We sent a verification email to the new address",
        ja: "新しいメールアドレスに確認メールを送信しました",
      }),
      sentDescription: insert(
        t({
          zh: "验证链接已发送至 {{email}}，点击邮件中的链接即可完成邮箱修改。",
          en: "We sent a link to {{email}}. Click it to finish changing your email.",
          ja: "{{email}} に確認リンクを送信しました。メール内のリンクをクリックすると変更が完了します。",
        })
      ),
    },
    verifyEmail: {
      title: t({
        zh: "验证邮箱",
        en: "Verify email",
        ja: "メールアドレスの確認",
      }),
      description: insert(
        t({
          zh: "你的邮箱 {{email}} 还没有验证，点击下方按钮获取验证链接。",
          en: "Your email {{email}} isn’t verified yet. Press the button below to get a verification link.",
          ja: "{{email}} はまだ確認されていません。下のボタンから確認リンクを取得してください。",
        })
      ),
      almost: t({ zh: "还差一步", en: "One more step", ja: "あと一歩です" }),
      noEmail: t({
        zh: "未找到邮箱地址",
        en: "No email address found",
        ja: "メールアドレスが見つかりません",
      }),
      sent: t({
        zh: "验证邮件已发送",
        en: "Verification email sent",
        ja: "確認メールを送信しました",
      }),
      sentDescription: insert(
        t({
          zh: "验证链接已发送至 {{email}}，点击邮件中的链接即可完成验证。",
          en: "We sent a link to {{email}}. Click it to verify your email.",
          ja: "{{email}} に確認リンクを送信しました。メール内のリンクをクリックして確認を完了してください。",
        })
      ),
    },
    password: {
      changeTitle: t({
        zh: "修改密码",
        en: "Change password",
        ja: "パスワードを変更",
      }),
      changeDescription: t({
        zh: "输入当前密码，然后设置一个新密码。",
        en: "Enter your current password, then choose a new one.",
        ja: "現在のパスワードを入力してから、新しいパスワードを設定してください。",
      }),
      current: t({
        zh: "当前密码",
        en: "Current password",
        ja: "現在のパスワード",
      }),
      currentPlaceholder: t({
        zh: "输入当前密码",
        en: "Your current password",
        ja: "現在のパスワードを入力",
      }),
      new: t({ zh: "新密码", en: "New password", ja: "新しいパスワード" }),
      newPlaceholder: t({
        zh: "输入新密码（至少 8 位）",
        en: "New password (8+ characters)",
        ja: "新しいパスワード（8文字以上）",
      }),
      confirmNew: t({
        zh: "确认新密码",
        en: "Confirm new password",
        ja: "新しいパスワード（確認）",
      }),
      confirm: t({
        zh: "确认密码",
        en: "Confirm password",
        ja: "パスワード（確認）",
      }),
      confirmPlaceholder: t({
        zh: "再次输入新密码",
        en: "Type the new password again",
        ja: "新しいパスワードをもう一度入力",
      }),
      revokeOthers: t({
        zh: "同时退出其他设备上的登录",
        en: "Also log out on my other devices",
        ja: "他の端末からも同時にログアウトする",
      }),
      change: t({
        zh: "修改密码",
        en: "Change password",
        ja: "パスワードを変更",
      }),
      changing: t({ zh: "修改中…", en: "Changing…", ja: "変更中…" }),
      changed: t({
        zh: "密码已修改",
        en: "Password changed",
        ja: "パスワードを変更しました",
      }),
      changeFailed: t({
        zh: "修改密码失败，请稍后再试",
        en: "Couldn’t change your password. Please try again later.",
        ja: "パスワードを変更できませんでした。しばらくしてからもう一度お試しください。",
      }),
      setTitle: t({
        zh: "设置密码",
        en: "Set a password",
        ja: "パスワードを設定",
      }),
      setDescription: t({
        zh: "设置密码后，就可以用「邮箱 + 密码」登录了。",
        en: "With a password you can also log in with your email and password.",
        ja: "パスワードを設定すると、「メールアドレス＋パスワード」でもログインできるようになります。",
      }),
      set: t({
        zh: "设置密码",
        en: "Set password",
        ja: "パスワードを設定",
      }),
      setting: t({ zh: "设置中…", en: "Saving…", ja: "設定中…" }),
      setDone: t({
        zh: "密码设置成功",
        en: "Password set",
        ja: "パスワードを設定しました",
      }),
      setFailed: t({
        zh: "设置密码失败，请稍后再试",
        en: "Couldn’t set your password. Please try again later.",
        ja: "パスワードを設定できませんでした。しばらくしてからもう一度お試しください。",
      }),
      errors: {
        currentRequired: t({
          zh: "请输入当前密码",
          en: "Please enter your current password",
          ja: "現在のパスワードを入力してください",
        }),
        tooShort: t({
          zh: "密码至少需要 8 位",
          en: "Use at least 8 characters",
          ja: "パスワードは8文字以上にしてください",
        }),
        confirmRequired: t({
          zh: "请再次输入新密码",
          en: "Please type the new password again",
          ja: "新しいパスワードをもう一度入力してください",
        }),
        confirmRequiredSet: t({
          zh: "请再次输入密码",
          en: "Please type the password again",
          ja: "パスワードをもう一度入力してください",
        }),
        mismatch: t({
          zh: "两次输入的密码不一致",
          en: "The two passwords don’t match",
          ja: "入力されたパスワードが一致しません",
        }),
      },
    },
  },
} satisfies Dictionary;

export default accountProfileContent;
