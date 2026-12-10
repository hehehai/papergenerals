import { type Dictionary, t } from "intlayer";

/** Headings of /llms.txt and /llms-full.txt (lib/llms.ts). */
const llmsContent = {
  key: "llms",
  content: {
    colon: t({ zh: "：", en: ": ", ja: "：" }),
    madeBy: t({
      zh: "作者的主页",
      en: "The author’s page",
      ja: "制作者ページ",
    }),
    email: t({
      zh: "联系邮箱（删除数据、安全问题、授权等）",
      en: "Contact email (data deletion, safety, permissions and more)",
      ja: "お問い合わせメール（データ削除・安全性・許諾など）",
    }),
    play: t({ zh: "下棋", en: "Play", ja: "対局する" }),
    learn: t({ zh: "学下棋", en: "Learn", ja: "学ぶ" }),
    about: t({ zh: "了解纸上谈兵", en: "About", ja: "サイトについて" }),
    facts: t({ zh: "要点", en: "Key facts", ja: "主なポイント" }),
    optional: t({ zh: "更多", en: "Optional", ja: "その他" }),
    full: t({
      zh: "全部内容（常见问题、规则、课程）",
      en: "Everything on one page (FAQ, rules, courses)",
      ja: "全コンテンツまとめ（FAQ・ルール・教材）",
    }),
    sitemap: t({
      zh: "所有页面（中英文）",
      en: "All pages in both languages",
      ja: "全ページ一覧（多言語）",
    }),
    otherLang: t({ zh: "English", en: "中文版本", ja: "English" }),
    rules: t({ zh: "规则", en: "Rules", ja: "ルール" }),
    howTo: t({ zh: "怎么玩", en: "How to play", ja: "遊び方" }),
    courses: t({ zh: "新手教程", en: "Beginner courses", ja: "初心者コース" }),
    faq: t({
      zh: "常见问题",
      en: "Frequently asked questions",
      ja: "よくある質問",
    }),
    pieces: t({
      zh: "棋子怎么走",
      en: "How the pieces move",
      ja: "駒の動かし方",
    }),
    win: t({ zh: "怎么算赢", en: "How to win", ja: "勝ち方" }),
    guides: t({
      zh: "规则和杀法",
      en: "Rules and checkmates",
      ja: "ルールと詰み",
    }),
    famous: t({ zh: "名局", en: "Famous games", ja: "名局" }),
    families: t({
      zh: "家长和老师",
      en: "For parents and teachers",
      ja: "保護者・先生の方へ",
    }),
    files: t({
      zh: "可以下载的文件",
      en: "Files to download",
      ja: "ダウンロード資料",
    }),
    articles: t({
      zh: "文章：规则、杀法、名局、家长和老师（全文）",
      en: "Articles: rules, checkmates, famous games, parents and teachers (full text)",
      ja: "記事一覧（ルール・詰み・名局・保護者向け）",
    }),
    moves: t({ zh: "完整棋谱", en: "All the moves", ja: "全棋譜" }),
    puzzle: t({ zh: "试一试", en: "Try it", ja: "解いてみる" }),
    answer: t({ zh: "答案", en: "Answer", ja: "答え" }),
    quick: t({ zh: "快问快答", en: "Quick answers", ja: "クイックQ&A" }),
  },
} satisfies Dictionary;

export default llmsContent;
