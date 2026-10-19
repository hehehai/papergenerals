import { type Dictionary, t } from "intlayer";

const content = {
  key: "signup-page",
  content: {
    meta: {
      title: t({ zh: "注册", en: "Sign up" }),
      description: t({
        zh: "注册纸上谈兵账号，和朋友下中国象棋和国际象棋，画一套属于自己的棋子。",
        en: "Create a Paper Generals account to play Chinese chess and chess with friends and draw your own set of pieces.",
      }),
    },
  },
} satisfies Dictionary;

export default content;
