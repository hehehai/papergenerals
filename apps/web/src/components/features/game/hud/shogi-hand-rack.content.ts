import { type Dictionary, t } from "intlayer";

/** Shogi hand rack (驹台) and face style toggle (shogi-hand-rack.tsx). */
const shogiHandRackContent = {
  key: "shogi-hand-rack",
  content: {
    label: t({ zh: "持驹", en: "In hand", ja: "持ち駒" }),
    empty: t({ zh: "暂无持驹", en: "No pieces in hand", ja: "持ち駒なし" }),
    dropHint: t({
      zh: "点棋盘空格打入",
      en: "Tap an empty square to drop",
      ja: "空きマスを選んで打つ",
    }),
    faceKanji: t({ zh: "汉字", en: "Kanji", ja: "漢字" }),
    faceIntl: t({ zh: "图标", en: "Icons", ja: "国際アイコン" }),
    faceToggleTitle: t({
      zh: "切换经典汉字 / 国际方向图标棋面",
      en: "Switch between classic kanji and movement icons",
      ja: "漢字 / 国際アイコンを切り替え",
    }),
  },
} satisfies Dictionary;

export default shogiHandRackContent;
