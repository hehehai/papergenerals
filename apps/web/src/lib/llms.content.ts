import { type Dictionary, t } from "intlayer";

/** Headings of /llms.txt and /llms-full.txt (lib/llms.ts). */
const llmsContent = {
  key: "llms",
  content: {
    colon: t({ zh: "：", en: ": " }),
    madeBy: t({ zh: "作者的主页", en: "The author’s page" }),
    play: t({ zh: "下棋", en: "Play" }),
    learn: t({ zh: "学下棋", en: "Learn" }),
    about: t({ zh: "了解纸上谈兵", en: "About" }),
    facts: t({ zh: "要点", en: "Key facts" }),
    optional: t({ zh: "更多", en: "Optional" }),
    full: t({
      zh: "全部内容（常见问题、规则、课程）",
      en: "Everything on one page (FAQ, rules, courses)",
    }),
    sitemap: t({ zh: "所有页面（中英文）", en: "All pages in both languages" }),
    otherLang: t({ zh: "English", en: "中文版本" }),
    rules: t({ zh: "规则", en: "Rules" }),
    howTo: t({ zh: "怎么玩", en: "How to play" }),
    courses: t({ zh: "新手教程", en: "Beginner courses" }),
    faq: t({ zh: "常见问题", en: "Frequently asked questions" }),
    pieces: t({ zh: "棋子怎么走", en: "How the pieces move" }),
    win: t({ zh: "怎么算赢", en: "How to win" }),
  },
} satisfies Dictionary;

export default llmsContent;
