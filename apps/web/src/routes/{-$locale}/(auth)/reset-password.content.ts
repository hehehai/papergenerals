import { type Dictionary, t } from "intlayer";

const content = {
  key: "reset-password-page",
  content: {
    meta: {
      title: t({ zh: "重置密码", en: "Reset password" }),
      description: t({
        zh: "为你的纸上谈兵账号设置新密码。",
        en: "Choose a new password for your Paper Generals account.",
      }),
    },
  },
} satisfies Dictionary;

export default content;
