import { type Dictionary, t } from "intlayer";

/** The frame of /privacy and /terms (their words: the pages' dictionaries). */
const legalContent = {
  key: "legal",
  content: {
    feedback: t({ zh: "意见反馈", en: "Send feedback", ja: "ご意見・ご要望" }),
    privacyLink: t({
      zh: "看隐私政策 →",
      en: "Read the privacy policy →",
      ja: "プライバシーポリシーを見る →",
    }),
    termsLink: t({ zh: "服务条款", en: "Terms of service", ja: "利用規約" }),
    privacy: t({
      zh: "隐私政策",
      en: "Privacy policy",
      ja: "プライバシーポリシー",
    }),
  },
} satisfies Dictionary;

export default legalContent;
