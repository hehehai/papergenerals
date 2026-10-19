import { type Dictionary, t } from "intlayer";

/** Account area frame: sidebar (desktop index + phone chips). */
const accountContent = {
  key: "account-sidebar",
  content: {
    overview: t({ zh: "总览", en: "Overview" }),
    feedback: t({ zh: "意见反馈", en: "Feedback" }),
    profile: t({ zh: "个人资料", en: "Profile" }),
    avatar: t({ zh: "头像", en: "Avatar" }),
    subscription: t({ zh: "订阅", en: "Subscription" }),
    settings: t({ zh: "设置", en: "Settings" }),
    changeAvatar: t({ zh: "换头像", en: "Change avatar" }),
    signOut: t({ zh: "退出登录", en: "Log out" }),
    myAccount: t({ zh: "我的账户", en: "My account" }),
    mySpace: t({ zh: "我的空间", en: "My space" }),
    accountGroup: t({ zh: "账号", en: "Account" }),
    fallbackName: t({ zh: "棋友", en: "Player" }),
  },
} satisfies Dictionary;

export default accountContent;
