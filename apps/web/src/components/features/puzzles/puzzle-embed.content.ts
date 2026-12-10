import { type Dictionary, insert, t } from "intlayer";

/**
 * The embeddable 每日一题 widget (/embed/puzzle, in other sites' iframes).
 * Its own small dictionary, so the widget doesn't download the whole
 * /puzzles page's text. The levels, goals and hints repeat puzzles-page's
 * (puzzles.content.ts): change them in both places.
 */
const puzzleEmbed = {
  key: "puzzle-embed",
  content: {
    meta: {
      title: t({
        zh: "每日一题（嵌入）",
        en: "Daily puzzle (embed)",
        ja: "毎日パズル（埋め込み）",
      }),
    },
    heading: {
      xiangqi: t({
        zh: "每日象棋题",
        en: "Daily xiangqi puzzle",
        ja: "今日のシャンチー問題",
      }),
      chess: t({
        zh: "每日国际象棋题",
        en: "Daily chess puzzle",
        ja: "今日のチェス問題",
      }),
    },
    levels: {
      "1": t({ zh: "★ 一步杀", en: "★ Mate in one", ja: "★ 1手詰み" }),
      "2": t({ zh: "★★ 吃子", en: "★★ Win a piece", ja: "★★ 駒得" }),
      "3": t({ zh: "★★★ 两步杀", en: "★★★ Mate in two", ja: "★★★ 2手詰み" }),
    },
    goals: {
      "1": t({
        zh: "一步将死对方",
        en: "checkmate in one move",
        ja: "1手で詰み（チェックメイト）",
      }),
      "2": t({
        zh: "赢对方一个子（走一两步）",
        en: "win a piece (in one or two moves)",
        ja: "1〜2手で相手の駒を1つ取る",
      }),
      "3": t({
        zh: "两步将死对方",
        en: "checkmate in two moves",
        ja: "2手で詰み（チェックメイト）",
      }),
    },
    prompt: insert(
      t({
        zh: "{{side}}先走，{{goal}}",
        en: "{{side}} to move: {{goal}}",
        ja: "{{side}}の手番：{{goal}}",
      })
    ),
    alt: insert(
      t({
        zh: "{{variant}}题目的局面：{{prompt}}",
        en: "{{variant}} puzzle position: {{prompt}}",
        ja: "{{variant}}パズルの局面：{{prompt}}",
      })
    ),
    variants: {
      xiangqi: t({ zh: "象棋", en: "Xiangqi", ja: "シャンチー" }),
      chess: t({ zh: "国际象棋", en: "Chess", ja: "チェス" }),
    },
    hintLabel: t({ zh: "提示", en: "Hint", ja: "ヒント" }),
    hints: {
      "1": t({
        zh: "先找出所有能将军的走法，再看哪一步让对方躲不开、挡不住、吃不掉。",
        en: "Find every move that gives check, then pick the one the king can't run from, block or capture.",
        ja: "まずは王手になる手をすべて探し、相手が逃げられず、合駒もできず、取ることもできない手を見つけましょう。",
      }),
      "2": t({
        zh: "找一找没有保护的子，或者一步能同时攻击两个子的走法。",
        en: "Look for a piece nobody protects, or a move that attacks two things at once.",
        ja: "守られていない浮き駒や、1手で2つの駒を同時に狙える手を探してみましょう。",
      }),
      "3": t({
        zh: "第一步常常是将军或者堵住对方的路，逼对方只能那样应，第二步再将死。",
        en: "The first move often gives check or blocks an escape square, so there is only one reply. Then mate.",
        ja: "1手目で王手をかけたり逃げ道をふさいだりして相手の応手を絞り、2手目で詰みに導きます。",
      }),
    },
    nice: t({ zh: "做得好！", en: "Well done!", ja: "お見事です！" }),
    more: t({
      zh: "3D 棋盘和更多题 ↗",
      en: "3D board & more ↗",
      ja: "3D盤ともっと多くの問題 ↗",
    }),
    newDay: t({
      zh: "每天 UTC 0 点（北京时间 8 点）换新题",
      en: "A new puzzle every day at 00:00 UTC",
      ja: "日本時間 毎朝9時（UTC 0時）に更新",
    }),
    credit: t({
      zh: "每日一题 · 纸上谈兵",
      en: "Daily puzzle by Paper Generals",
      ja: "毎日パズル · Paper Generals",
    }),
  },
} satisfies Dictionary;

export default puzzleEmbed;
