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
  },
} satisfies Dictionary;

export default promotionPickerContent;
