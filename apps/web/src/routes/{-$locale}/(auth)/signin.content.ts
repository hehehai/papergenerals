import { type Dictionary, t } from "intlayer";

const content = {
  key: "signin-page",
  content: {
    meta: {
      title: t({ zh: "登录", en: "Log in", ja: "ログイン" }),
      description: t({
        zh: "登录纸上谈兵，和朋友下中国象棋和国际象棋，画一套属于自己的棋子。",
        en: "Log in to Paper Generals to play Chinese chess and chess with friends and draw your own set of pieces.",
        ja: "Paper Generalsにログインして、友達とチェスやシャンチーを楽しみ、手描きのオリジナル駒を保存しましょう。",
      }),
    },
  },
} satisfies Dictionary;

export default content;
