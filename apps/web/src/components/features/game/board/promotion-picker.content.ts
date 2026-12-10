import { type Dictionary, t } from "intlayer";

/** Chess: which piece a pawn on the last rank becomes (promotion-picker.tsx). */
const promotionPickerContent = {
  key: "promotion-picker",
  content: {
    title: t({
      zh: "兵到底线啦！变成…",
      en: "Your pawn made it! Turn it into…",
      ja: "ポーンが昇格！どの駒にしますか？",
    }),
    hint: t({
      zh: "通常选后，最强",
      en: "Usually the queen — she’s the strongest",
      ja: "迷ったら一番強いクイーンがおすすめ",
    }),
    cancel: t({ zh: "再想想", en: "Not yet", ja: "キャンセル" }),
  },
} satisfies Dictionary;

export default promotionPickerContent;
