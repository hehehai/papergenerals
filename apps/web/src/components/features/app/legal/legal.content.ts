import { type Dictionary, t } from "intlayer";

/** The frame of /privacy and /terms (their words: the pages' dictionaries). */
const legalContent = {
  key: "legal",
  content: {
    feedback: t({ zh: "意见反馈", en: "Send feedback" }),
    privacyLink: t({ zh: "看隐私政策 →", en: "Read the privacy policy →" }),
    termsLink: t({ zh: "服务条款", en: "Terms of service" }),
    privacy: t({ zh: "隐私政策", en: "Privacy policy" }),
  },
} satisfies Dictionary;

export default legalContent;
