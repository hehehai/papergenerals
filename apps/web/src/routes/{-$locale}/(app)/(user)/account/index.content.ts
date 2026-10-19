import { type Dictionary, insert, plural, t } from "intlayer";

const accountOverviewContent = {
  key: "account-overview-page",
  content: {
    meta: {
      title: t({ zh: "我的账户", en: "My account" }),
    },
    eyebrow: t({ zh: "我的账户", en: "My account" }),
    welcome: insert(
      t({ zh: "欢迎回来，{{name}}", en: "Welcome back, {{name}}" })
    ),
    fallbackName: t({ zh: "棋友", en: "friend" }),
    description: t({
      zh: "在这里管理你的个人资料和账号设置。",
      en: "Manage your profile and account settings here.",
    }),
    admin: t({ zh: "管理后台", en: "Admin panel" }),
    overview: t({ zh: "总览", en: "Overview" }),
    joined: t({ zh: "注册时间", en: "Joined" }),
    email: t({ zh: "邮箱", en: "Email" }),
    verified: t({ zh: "已验证 ✓", en: "Verified ✓" }),
    unverified: t({ zh: "未验证", en: "Not verified" }),
    plan: t({ zh: "会员方案", en: "Plan" }),
    account: t({ zh: "账号", en: "Account" }),
    records: {
      title: t({ zh: "我的战绩", en: "My record" }),
      line: insert(
        t({
          zh: "{{wins}} 胜 · {{losses}} 负 · {{draws}} 和",
          en: "{{wins}} W · {{losses}} L · {{draws}} D",
        })
      ),
      total: t({
        zh: plural({ one: "共 {{count}} 局", other: "共 {{count}} 局" }),
        en: plural({ one: "{{count}} game", other: "{{count}} games" }),
      }),
      none: t({ zh: "还没下过，去开一盘吧", en: "No games yet — go play one" }),
      loading: t({ zh: "读取中…", en: "Loading…" }),
      recent: t({ zh: "最近几局", en: "Recent games" }),
      vs: insert(t({ zh: "对 {{name}}", en: "vs {{name}}" })),
      win: t({ zh: "胜", en: "Won" }),
      lose: t({ zh: "负", en: "Lost" }),
      draw: t({ zh: "和", en: "Draw" }),
      plies: insert(t({ zh: "{{count}} 步", en: "{{count}} moves" })),
    },
    editProfile: t({ zh: "编辑个人资料", en: "Edit profile" }),
    editProfileHint: t({
      zh: "修改昵称、头像和个人资料。",
      en: "Change your nickname, avatar and profile.",
    }),
  },
} satisfies Dictionary;

export default accountOverviewContent;
