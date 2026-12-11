import { type Dictionary, t } from "intlayer";

const content = {
  key: "verify-email-page",
  content: {
    meta: {
      title: t({ zh: "验证邮箱", en: "Verify email", ja: "メール確認" }),
      description: t({
        zh: "验证你的纸上谈兵账号邮箱。",
        en: "Verify the email of your Paper Generals account.",
        ja: "紙の上の将軍アカウントのメールアドレスを確認します。確認が完了するとすべての機能をご利用いただけます。",
      }),
    },
  },
} satisfies Dictionary;

export default content;
