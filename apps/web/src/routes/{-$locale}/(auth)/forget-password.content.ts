import { type Dictionary, t } from "intlayer";

const content = {
  key: "forget-password-page",
  content: {
    meta: {
      title: t({ zh: "忘记密码", en: "Forgot password" }),
      description: t({
        zh: "重置你的纸上谈兵账号密码。",
        en: "Reset the password of your Paper Generals account.",
      }),
    },
  },
} satisfies Dictionary;

export default content;
