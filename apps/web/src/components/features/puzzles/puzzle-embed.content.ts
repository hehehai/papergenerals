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
      title: t({ zh: "每日一题（嵌入）", en: "Daily puzzle (embed)" }),
    },
    heading: {
      xiangqi: t({ zh: "每日象棋题", en: "Daily xiangqi puzzle" }),
      chess: t({ zh: "每日国际象棋题", en: "Daily chess puzzle" }),
    },
    levels: {
      "1": t({ zh: "★ 一步杀", en: "★ Mate in one" }),
      "2": t({ zh: "★★ 吃子", en: "★★ Win a piece" }),
      "3": t({ zh: "★★★ 两步杀", en: "★★★ Mate in two" }),
    },
    goals: {
      "1": t({ zh: "一步将死对方", en: "checkmate in one move" }),
      "2": t({
        zh: "赢对方一个子（走一两步）",
        en: "win a piece (in one or two moves)",
      }),
      "3": t({ zh: "两步将死对方", en: "checkmate in two moves" }),
    },
    prompt: insert(
      t({ zh: "{{side}}先走，{{goal}}", en: "{{side}} to move: {{goal}}" })
    ),
    alt: insert(
      t({
        zh: "{{variant}}题目的局面：{{prompt}}",
        en: "{{variant}} puzzle position: {{prompt}}",
      })
    ),
    variants: {
      xiangqi: t({ zh: "象棋", en: "Xiangqi" }),
      chess: t({ zh: "国际象棋", en: "Chess" }),
    },
    hintLabel: t({ zh: "提示", en: "Hint" }),
    answerLabel: t({ zh: "答案", en: "Answer" }),
    hints: {
      "1": t({
        zh: "先找出所有能将军的走法，再看哪一步让对方躲不开、挡不住、吃不掉。",
        en: "Find every move that gives check, then pick the one the king can't run from, block or capture.",
      }),
      "2": t({
        zh: "找一找没有保护的子，或者一步能同时攻击两个子的走法。",
        en: "Look for a piece nobody protects, or a move that attacks two things at once.",
      }),
      "3": t({
        zh: "第一步常常是将军或者堵住对方的路，逼对方只能那样应，第二步再将死。",
        en: "The first move often gives check or blocks an escape square, so there is only one reply. Then mate.",
      }),
    },
    nice: t({ zh: "做得好！", en: "Well done!" }),
    more: t({ zh: "3D 棋盘和更多题 ↗", en: "3D board & more ↗" }),
    newDay: t({
      zh: "每天 UTC 0 点（北京时间 8 点）换新题",
      en: "A new puzzle every day at 00:00 UTC",
    }),
    credit: t({
      zh: "每日一题 · 纸上谈兵",
      en: "Daily puzzle by Paper Generals",
    }),
  },
} satisfies Dictionary;

export default puzzleEmbed;
