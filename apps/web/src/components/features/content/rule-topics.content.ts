import { type Dictionary, t } from "intlayer";

/** Shared words of the 规则小题 pages (rule-topic-pages.tsx). */
const ruleTopicUi = {
  key: "rule-topic-ui",
  content: {
    rulesCrumb: t({ zh: "国际象棋规则", en: "Chess rules" }),
    hint: t({ zh: "提示", en: "Hint" }),
    answer: t({ zh: "答案", en: "Answer" }),
    fide: t({
      zh: "规则以国际棋联（FIDE）的《[国际象棋规则](https://handbook.fide.com/chapter/E012023)》为准；正式比赛里的细节（比如摸子走子）以原文为准。",
      en: "The rules here follow the [FIDE Laws of Chess](https://handbook.fide.com/chapter/E012023); for tournament details (such as touch-move), the Laws themselves decide.",
    }),
  },
} satisfies Dictionary;

export default ruleTopicUi;
