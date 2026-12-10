import { type Dictionary, t } from "intlayer";

/** Cloudflare Turnstile (robot check) on the sign-in / sign-up forms. */
const turnstileContent = {
  key: "turnstile",
  content: {
    label: t({ zh: "人机验证", en: "Robot check", ja: "ロボット確認" }),
    loadFailed: t({
      zh: "人机验证（Cloudflare）没加载出来，可能是网络连不上它。可以换个网络，或者先用游客身份下棋。",
      en: "The robot check (Cloudflare) didn’t load — your network may be blocking it. Try another network, or play as a guest for now.",
      ja: "ロボット確認（Cloudflare）を読み込めませんでした。ネットワークでブロックされている可能性があります。別の回線をお試しいただくか、まずはゲストで対局をお楽しみください。",
    }),
    slow: t({
      zh: "人机验证有点慢，还在等……",
      en: "The robot check is taking a while…",
      ja: "ロボット確認に少し時間がかかっています…",
    }),
    retry: t({ zh: "重试", en: "Retry", ja: "再試行" }),
    timeout: t({
      zh: "人机验证还没完成，请稍后再试一次",
      en: "The robot check isn’t done yet. Please try again in a moment.",
      ja: "ロボット確認がまだ完了していません。しばらくしてからもう一度お試しください。",
    }),
  },
} satisfies Dictionary;

export default turnstileContent;
