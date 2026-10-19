import { type Dictionary, t } from "intlayer";

const feedbackPageContent = {
  key: "feedback-page",
  content: {
    meta: {
      title: t({ zh: "我的反馈", en: "My feedback" }),
      description: t({
        zh: "查看和管理你提交过的反馈。",
        en: "See and manage the feedback you’ve sent.",
      }),
    },
    eyebrow: t({ zh: "意见反馈", en: "Feedback" }),
    title: t({ zh: "我的反馈", en: "My feedback" }),
    description: t({
      zh: "遇到问题，或者有想要的新玩法？写下来，我们会尽快回复。",
      en: "Found a problem, or want something new to play? Write it down and we’ll get back to you soon.",
    }),
    submit: t({ zh: "提交反馈", en: "Send feedback" }),
    filter: t({ zh: "按状态筛选", en: "Filter by status" }),
    tabs: {
      all: t({ zh: "全部", en: "All" }),
      pending: t({ zh: "待处理", en: "Waiting" }),
      replied: t({ zh: "已回复", en: "Replied" }),
    },
  },
} satisfies Dictionary;

export default feedbackPageContent;
