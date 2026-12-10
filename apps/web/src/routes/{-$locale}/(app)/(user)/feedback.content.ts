import { type Dictionary, t } from "intlayer";

const feedbackPageContent = {
  key: "feedback-page",
  content: {
    meta: {
      title: t({
        zh: "我的反馈",
        en: "My feedback",
        ja: "フィードバック一覧",
      }),
      description: t({
        zh: "查看和管理你提交过的反馈。",
        en: "See and manage the feedback you’ve sent.",
        ja: "Paper Generalsへ送信したフィードバックの確認や編集、返信内容のチェックができます。",
      }),
    },
    eyebrow: t({ zh: "意见反馈", en: "Feedback", ja: "フィードバック" }),
    title: t({
      zh: "我的反馈",
      en: "My feedback",
      ja: "自分のフィードバック",
    }),
    description: t({
      zh: "遇到问题，或者有想要的新玩法？写下来，我们会尽快回复。",
      en: "Found a problem, or want something new to play? Write it down and we’ll get back to you soon.",
      ja: "不具合やご要望、遊んでみたいアイデアがあればお書きください。できるだけ早くお返事します。",
    }),
    submit: t({
      zh: "提交反馈",
      en: "Send feedback",
      ja: "フィードバックを送る",
    }),
    filter: t({
      zh: "按状态筛选",
      en: "Filter by status",
      ja: "ステータスで絞り込み",
    }),
    tabs: {
      all: t({ zh: "全部", en: "All", ja: "すべて" }),
      pending: t({ zh: "待处理", en: "Waiting", ja: "対応待ち" }),
      replied: t({ zh: "已回复", en: "Replied", ja: "返信済み" }),
    },
  },
} satisfies Dictionary;

export default feedbackPageContent;
