import { type Dictionary, t } from "intlayer";

/**
 * Page titles of the hidden paid-plan pages (/prices, /account/subscription:
 * 404 while site.billingEnabled is false). The pages themselves are still
 * Chinese only — translate them when billing comes back.
 */
const billingMetaContent = {
  key: "billing-meta",
  content: {
    prices: {
      title: t({ zh: "会员与价格", en: "Plans & pricing" }),
      description: t({
        zh: "纸上谈兵会员方案：免费和朋友对弈，升级解锁更多自定义棋子。",
        en: "Paper Generals plans: play friends for free, upgrade for more custom pieces.",
      }),
    },
    subscription: {
      title: t({ zh: "订阅", en: "Subscription" }),
    },
  },
} satisfies Dictionary;

export default billingMetaContent;
