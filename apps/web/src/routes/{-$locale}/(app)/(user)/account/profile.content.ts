import { type Dictionary, t } from "intlayer";

const accountProfilePageContent = {
  key: "account-profile-page",
  content: {
    meta: { title: t({ zh: "个人资料", en: "Profile" }) },
    eyebrow: t({ zh: "账号", en: "Account" }),
    title: t({ zh: "个人资料", en: "Profile" }),
    description: t({
      zh: "对手在棋盘边看到的名字和头像，以及你的登录方式。",
      en: "The name and avatar your opponent sees next to the board, and how you sign in.",
    }),
    profilePanel: t({ zh: "个人资料与账号", en: "Profile & account" }),
    securityPanel: t({ zh: "账号安全", en: "Security" }),
  },
} satisfies Dictionary;

export default accountProfilePageContent;
