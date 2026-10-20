import { type Dictionary, insert, plural, t } from "intlayer";

/**
 * 个人资料 / 账号安全 / 数据管理 panels of the account area, and the email /
 * password dialogs they open.
 */
const accountProfileContent = {
  key: "account-profile",
  content: {
    cancel: t({ zh: "取消", en: "Cancel" }),
    close: t({ zh: "关闭", en: "Close" }),
    sending: t({ zh: "发送中…", en: "Sending…" }),
    sendVerification: t({ zh: "发送验证邮件", en: "Send verification email" }),
    checkMail: t({ zh: "查收邮件", en: "Check your email" }),
    goCheckMail: t({ zh: "去邮箱看看吧", en: "Go check your inbox" }),
    verifyMailFailed: t({
      zh: "验证邮件发送失败，请稍后再试",
      en: "Couldn’t send the verification email. Please try again later.",
    }),
    verified: t({ zh: "已验证 ✓", en: "Verified ✓" }),
    unverified: t({ zh: "未验证", en: "Not verified" }),
    profile: {
      heading: t({ zh: "个人资料", en: "Profile" }),
      avatarNote: t({
        zh: "对手看到的手绘头像",
        en: "The hand-drawn avatar your opponent sees",
      }),
      changeAvatar: t({ zh: "换头像", en: "Change avatar" }),
      nickname: t({ zh: "昵称", en: "Nickname" }),
      nicknamePlaceholder: t({ zh: "输入你的昵称", en: "Your nickname" }),
      bio: t({ zh: "个人简介", en: "About me" }),
      bioHint: t({ zh: "最多 500 字", en: "Up to 500 characters" }),
      bioPlaceholder: t({
        zh: "介绍一下自己吧",
        en: "Say something about yourself",
      }),
      save: t({ zh: "保存修改", en: "Save changes" }),
      saving: t({ zh: "保存中…", en: "Saving…" }),
      saved: t({ zh: "个人资料已更新", en: "Profile updated" }),
      errors: {
        nameRequired: t({ zh: "请填写昵称", en: "Please pick a nickname" }),
        nameTooLong: t({
          zh: "昵称最多 20 个字",
          en: "Nicknames can be at most 20 characters",
        }),
        bioTooLong: t({
          zh: "个人简介不能超过 500 个字符",
          en: "“About me” can be at most 500 characters",
        }),
        tooManyLinks: t({
          zh: "最多添加 4 个社交链接",
          en: "You can add up to 4 links",
        }),
        duplicatePlatform: t({
          zh: "每个平台只能添加一个链接",
          en: "Only one link per site",
        }),
        linkRequired: t({ zh: "请填写链接", en: "Please add the link" }),
        linkInvalid: t({
          zh: "链接格式不正确",
          en: "That link doesn’t look right",
        }),
      },
    },
    social: {
      label: t({ zh: "社交链接", en: "Links" }),
      platform: t({ zh: "平台", en: "Site" }),
      website: t({ zh: "个人网站", en: "Website" }),
      linkOf: insert(t({ zh: "{{platform}}链接", en: "{{platform}} link" })),
      removeLinkOf: insert(
        t({ zh: "移除{{platform}}链接", en: "Remove {{platform}} link" })
      ),
      remove: t({ zh: "移除", en: "Remove" }),
      add: t({ zh: "添加链接", en: "Add a link" }),
    },
    login: {
      heading: t({ zh: "登录账号", en: "Login" }),
      email: t({ zh: "邮箱", en: "Email" }),
      change: t({ zh: "修改", en: "Change" }),
      verify: t({ zh: "去验证", en: "Verify" }),
      password: t({ zh: "密码", en: "Password" }),
      setPassword: t({ zh: "设置密码", en: "Set a password" }),
      hasPassword: t({ zh: "已设置密码", en: "Password is set" }),
      noPassword: t({
        zh: "尚未设置密码（当前使用第三方登录）",
        en: "No password yet (you log in with Google or GitHub)",
      }),
    },
    sessions: {
      heading: t({ zh: "登录设备", en: "Devices" }),
      current: t({ zh: "当前设备", en: "This device" }),
      other: t({ zh: "其他设备", en: "Another device" }),
      online: t({ zh: "在线", en: "Online" }),
      signOut: t({ zh: "退出登录", en: "Log out" }),
      confirmTitle: t({ zh: "退出设备登录", en: "Log out a device" }),
      confirmText: t({
        zh: "确定要让这台设备退出登录吗？",
        en: "Log this device out?",
      }),
      done: t({ zh: "已退出该设备", en: "That device is logged out" }),
      linked: t({ zh: "已绑定的账号", en: "Linked accounts" }),
      credential: t({ zh: "邮箱密码", en: "Email & password" }),
    },
    data: {
      feedback: t({ zh: "我的反馈", en: "My feedback" }),
      feedbackHint: t({
        zh: "删除你提交过的所有反馈。",
        en: "Delete all the feedback you’ve sent.",
      }),
      deleteFeedback: t({ zh: "删除全部反馈", en: "Delete all feedback" }),
      deleteFeedbackConfirm: t({
        zh: "确定要删除你的全部反馈吗？删除后无法恢复。",
        en: "Delete all your feedback? This can’t be undone.",
      }),
      deleteAll: t({ zh: "全部删除", en: "Delete all" }),
      deleting: t({ zh: "删除中…", en: "Deleting…" }),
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
      }),
      deleteAccount: t({ zh: "删除账号", en: "Delete account" }),
      deleteAccountHint: t({
        zh: "永久删除你的账号及所有相关数据，此操作无法撤销。",
        en: "Permanently delete your account and everything in it. This can’t be undone.",
      }),
      deleteAccountConfirm: t({
        zh: "确定要删除账号吗？你的所有数据都将被永久删除，且无法恢复。",
        en: "Delete your account? All your data will be gone for good.",
      }),
      deleteAccountFailed: t({
        zh: "删除账号失败，请稍后再试",
        en: "Couldn’t delete the account. Please try again later.",
      }),
      accountDeleted: t({
        zh: "账号已删除，期待再会",
        en: "Account deleted. Hope to see you again!",
      }),
    },
    changeEmail: {
      title: t({ zh: "修改邮箱", en: "Change email" }),
      description: t({
        zh: "输入新的邮箱地址，我们会发送一封验证邮件来确认修改。",
        en: "Enter your new email address and we’ll send a message to confirm it.",
      }),
      newEmail: t({ zh: "新邮箱", en: "New email" }),
      placeholder: t({ zh: "输入新邮箱", en: "Your new email" }),
      enterEmail: t({ zh: "请输入新邮箱", en: "Please enter a new email" }),
      sent: t({
        zh: "验证邮件已发送到新邮箱",
        en: "We sent a verification email to the new address",
      }),
      sentDescription: insert(
        t({
          zh: "验证链接已发送至 {{email}}，点击邮件中的链接即可完成邮箱修改。",
          en: "We sent a link to {{email}}. Click it to finish changing your email.",
        })
      ),
    },
    verifyEmail: {
      title: t({ zh: "验证邮箱", en: "Verify email" }),
      description: insert(
        t({
          zh: "你的邮箱 {{email}} 还没有验证，点击下方按钮获取验证链接。",
          en: "Your email {{email}} isn’t verified yet. Press the button below to get a verification link.",
        })
      ),
      almost: t({ zh: "还差一步", en: "One more step" }),
      noEmail: t({ zh: "未找到邮箱地址", en: "No email address found" }),
      sent: t({ zh: "验证邮件已发送", en: "Verification email sent" }),
      sentDescription: insert(
        t({
          zh: "验证链接已发送至 {{email}}，点击邮件中的链接即可完成验证。",
          en: "We sent a link to {{email}}. Click it to verify your email.",
        })
      ),
    },
    password: {
      changeTitle: t({ zh: "修改密码", en: "Change password" }),
      changeDescription: t({
        zh: "输入当前密码，然后设置一个新密码。",
        en: "Enter your current password, then choose a new one.",
      }),
      current: t({ zh: "当前密码", en: "Current password" }),
      currentPlaceholder: t({
        zh: "输入当前密码",
        en: "Your current password",
      }),
      new: t({ zh: "新密码", en: "New password" }),
      newPlaceholder: t({
        zh: "输入新密码（至少 8 位）",
        en: "New password (8+ characters)",
      }),
      confirmNew: t({ zh: "确认新密码", en: "Confirm new password" }),
      confirm: t({ zh: "确认密码", en: "Confirm password" }),
      confirmPlaceholder: t({
        zh: "再次输入新密码",
        en: "Type the new password again",
      }),
      revokeOthers: t({
        zh: "同时退出其他设备上的登录",
        en: "Also log out on my other devices",
      }),
      change: t({ zh: "修改密码", en: "Change password" }),
      changing: t({ zh: "修改中…", en: "Changing…" }),
      changed: t({ zh: "密码已修改", en: "Password changed" }),
      changeFailed: t({
        zh: "修改密码失败，请稍后再试",
        en: "Couldn’t change your password. Please try again later.",
      }),
      setTitle: t({ zh: "设置密码", en: "Set a password" }),
      setDescription: t({
        zh: "设置密码后，就可以用「邮箱 + 密码」登录了。",
        en: "With a password you can also log in with your email and password.",
      }),
      set: t({ zh: "设置密码", en: "Set password" }),
      setting: t({ zh: "设置中…", en: "Saving…" }),
      setDone: t({ zh: "密码设置成功", en: "Password set" }),
      setFailed: t({
        zh: "设置密码失败，请稍后再试",
        en: "Couldn’t set your password. Please try again later.",
      }),
      errors: {
        currentRequired: t({
          zh: "请输入当前密码",
          en: "Please enter your current password",
        }),
        tooShort: t({
          zh: "密码至少需要 8 位",
          en: "Use at least 8 characters",
        }),
        confirmRequired: t({
          zh: "请再次输入新密码",
          en: "Please type the new password again",
        }),
        confirmRequiredSet: t({
          zh: "请再次输入密码",
          en: "Please type the password again",
        }),
        mismatch: t({
          zh: "两次输入的密码不一致",
          en: "The two passwords don’t match",
        }),
      },
    },
  },
} satisfies Dictionary;

export default accountProfileContent;
