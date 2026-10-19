import { type Dictionary, t } from "intlayer";

/** Route meta only; the page itself is translated in phase 2. */
const aiPageContent = {
  key: "ai-page",
  content: {
    meta: {
      title: t({ zh: "人机对战", en: "Play the computer" }),
      description: t({
        zh: "和纸上的小电脑杀一盘中国象棋或国际象棋：四档难度，随时悔棋、要提示。",
        en: "Play Chinese chess or chess against the little paper computer: four levels, take back moves and ask for hints any time.",
      }),
    },
  },
} satisfies Dictionary;

export default aiPageContent;
