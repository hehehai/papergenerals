import { type Dictionary, t } from "intlayer";

/** Cloudflare Turnstile (robot check) on the sign-in / sign-up forms. */
const turnstileContent = {
  key: "turnstile",
  content: {
    label: t({ zh: "人机验证", en: "Robot check" }),
    loadFailed: t({
      zh: "人机验证加载失败，请检查网络后刷新页面",
      en: "The robot check didn’t load. Check your connection and refresh the page.",
    }),
    timeout: t({
      zh: "人机验证还没完成，请稍后再试一次",
      en: "The robot check isn’t done yet. Please try again in a moment.",
    }),
  },
} satisfies Dictionary;

export default turnstileContent;
