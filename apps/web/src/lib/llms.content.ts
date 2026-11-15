import { type Dictionary, t } from "intlayer";

/** Headings of /llms.txt and /llms-full.txt (lib/llms.ts). */
const llmsContent = {
  key: "llms",
  content: {
    colon: t({ zh: "：", en: ": " }),
    madeBy: t({ zh: "作者的主页", en: "The author’s page" }),
    email: t({
      zh: "联系邮箱（删除数据、安全问题、授权等）",
      en: "Contact email (data deletion, safety, permissions and more)",
    }),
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
    guides: t({ zh: "规则和杀法", en: "Rules and checkmates" }),
    famous: t({ zh: "名局", en: "Famous games" }),
    families: t({ zh: "家长和老师", en: "For parents and teachers" }),
    files: t({ zh: "可以下载的文件", en: "Files to download" }),
    articles: t({
      zh: "文章：规则、杀法、名局、家长和老师（全文）",
      en: "Articles: rules, checkmates, famous games, parents and teachers (full text)",
    }),
    moves: t({ zh: "完整棋谱", en: "All the moves" }),
    puzzle: t({ zh: "试一试", en: "Try it" }),
    answer: t({ zh: "答案", en: "Answer" }),
    quick: t({ zh: "快问快答", en: "Quick answers" }),
  },
} satisfies Dictionary;

export default llmsContent;
