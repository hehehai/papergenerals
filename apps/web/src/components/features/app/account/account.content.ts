import { type Dictionary, t } from "intlayer";

/** Account area frame: sidebar (desktop index + phone chips). */
const accountContent = {
  key: "account-sidebar",
  content: {
    overview: t({ zh: "总览", en: "Overview", ja: "概要" }),
    feedback: t({ zh: "意见反馈", en: "Feedback", ja: "フィードバック" }),
    profile: t({ zh: "个人资料", en: "Profile", ja: "プロフィール" }),
    avatar: t({ zh: "头像", en: "Avatar", ja: "アバター" }),
    subscription: t({ zh: "订阅", en: "Subscription", ja: "プラン" }),
    settings: t({ zh: "设置", en: "Settings", ja: "設定" }),
    changeAvatar: t({
      zh: "换头像",
      en: "Change avatar",
      ja: "アバター変更",
    }),
    signOut: t({ zh: "退出登录", en: "Log out", ja: "ログアウト" }),
    myAccount: t({
      zh: "我的账户",
      en: "My account",
      ja: "マイアカウント",
    }),
    mySpace: t({ zh: "我的空间", en: "My space", ja: "マイスペース" }),
    accountGroup: t({ zh: "账号", en: "Account", ja: "アカウント" }),
    fallbackName: t({ zh: "棋友", en: "Player", ja: "プレイヤー" }),
  },
} satisfies Dictionary;

export default accountContent;
