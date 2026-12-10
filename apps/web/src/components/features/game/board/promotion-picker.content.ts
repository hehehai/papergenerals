import { type Dictionary, t } from "intlayer";

/** Chess: which piece a pawn on the last rank becomes (promotion-picker.tsx). */
const promotionPickerContent = {
  key: "promotion-picker",
  content: {
    title: t({
      zh: "兵到底线啦！变成…",
      en: "Your pawn made it! Turn it into…",
    }),
    hint: t({
      zh: "通常选后，最强",
      en: "Usually the queen — she’s the strongest",
    }),
    cancel: t({ zh: "再想想", en: "Not yet" }),
    shogiTitle: t({
      zh: "要升变吗？",
      en: "Promote this piece?",
    }),
    shogiHint: t({
      zh: "进入敌阵，可翻面成更强的子",
      en: "Inside the promotion zone — flip for stronger moves",
    }),
    shogiPromote: t({ zh: "升变", en: "Promote" }),
    shogiKeep: t({ zh: "不升变", en: "Keep" }),
  },
} satisfies Dictionary;

export default promotionPickerContent;
