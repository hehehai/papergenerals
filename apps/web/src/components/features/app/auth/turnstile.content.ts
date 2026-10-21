import { type Dictionary, t } from "intlayer";

/** Cloudflare Turnstile (robot check) on the sign-in / sign-up forms. */
const turnstileContent = {
  key: "turnstile",
  content: {
    label: t({ zh: "人机验证", en: "Robot check" }),
    loadFailed: t({
      zh: "人机验证（Cloudflare）没加载出来，可能是网络连不上它。可以换个网络，或者先用游客身份下棋。",
      en: "The robot check (Cloudflare) didn’t load — your network may be blocking it. Try another network, or play as a guest for now.",
    }),
    slow: t({
      zh: "人机验证有点慢，还在等……",
      en: "The robot check is taking a while…",
    }),
    retry: t({ zh: "重试", en: "Retry" }),
    timeout: t({
      zh: "人机验证还没完成，请稍后再试一次",
      en: "The robot check isn’t done yet. Please try again in a moment.",
    }),
  },
} satisfies Dictionary;

export default turnstileContent;
