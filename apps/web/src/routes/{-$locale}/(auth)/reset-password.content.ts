import { type Dictionary, t } from "intlayer";

const content = {
  key: "reset-password-page",
  content: {
    meta: {
      title: t({
        zh: "重置密码",
        en: "Reset password",
        ja: "新しいパスワード設定",
      }),
      description: t({
        zh: "为你的纸上谈兵账号设置新密码。",
        en: "Choose a new password for your Paper Generals account.",
        ja: "Paper Generalsアカウントの新しいパスワードを設定します。設定完了後すぐにログインして対局できます。",
      }),
    },
  },
} satisfies Dictionary;

export default content;
