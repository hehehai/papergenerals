import { type Dictionary, t } from "intlayer";

/** Route meta only; the page itself is translated in phase 2. */
const aiPageContent = {
  key: "ai-page",
  content: {
    meta: {
      title: t({
        zh: "中国象棋、国际象棋人机对战：免费，四档难度",
        en: "Play chess & xiangqi vs the computer, free",
        ja: "将棋・チェス・シャンチーAI対戦",
      }),
      description: t({
        zh: "和纸上的小电脑下一盘中国象棋或国际象棋：免费、不用下载，新手、普通、高手、大师四档难度，随时悔棋、要提示，打开过一次以后没网也能玩。",
        en: "Play Chinese chess or chess against the little paper computer: four levels, take back moves and ask for hints any time.",
        ja: "紙の盤面でチェスやシャンチー（中国将棋）の無料AI対戦。登録・ダウンロード不要、4段階の難易度で待ったやヒントもいつでも使えます。",
      }),
    },
  },
} satisfies Dictionary;

export default aiPageContent;
