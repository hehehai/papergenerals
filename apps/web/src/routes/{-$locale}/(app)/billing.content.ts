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
      title: t({ zh: "会员与价格", en: "Plans & pricing", ja: "料金プラン" }),
      description: t({
        zh: "纸上谈兵会员方案：免费和朋友对弈，升级解锁更多自定义棋子。",
        en: "Paper Generals plans: play friends for free, upgrade for more custom pieces.",
        ja: "Paper Generals の料金プラン。友達との対局は無料、アップグレードでオリジナル駒の上限を拡張できます。",
      }),
    },
    subscription: {
      title: t({ zh: "订阅", en: "Subscription", ja: "プラン管理" }),
    },
  },
} satisfies Dictionary;

export default billingMetaContent;
