import { type Dictionary, insert, t } from "intlayer";

/** 意见反馈: list, edit / new dialogs, row actions, toasts. */
const feedbackContent = {
  key: "feedback",
  content: {
    status: {
      pending: t({ zh: "待处理", en: "Waiting" }),
      replied: t({ zh: "已回复 ✓", en: "Replied ✓" }),
    },
    loading: t({ zh: "加载中…", en: "Loading…" }),
    empty: t({ zh: "还没有反馈。", en: "No feedback yet." }),
    pagination: t({ zh: "翻页", en: "Pages" }),
    total: insert(t({ zh: "共 {{count}} 条", en: "{{count}} in total" })),
    prev: t({ zh: "← 上一页", en: "← Previous" }),
    next: t({ zh: "下一页 →", en: "Next →" }),
    pageOf: insert(
      t({ zh: "第 {{page}} / {{pages}} 页", en: "Page {{page}} of {{pages}}" })
    ),
    screenshotLink: insert(
      t({ zh: "截图 {{n}}（{{host}}）", en: "Screenshot {{n}} ({{host}})" })
    ),
    reply: t({ zh: "回复", en: "Reply" }),
    edit: t({ zh: "编辑", en: "Edit" }),
    delete: t({ zh: "删除", en: "Delete" }),
    deleteTitle: t({ zh: "删除反馈", en: "Delete feedback" }),
    deleteConfirm: insert(
      t({
        zh: "确定要删除「{{title}}」吗？删除后无法恢复。",
        en: "Delete “{{title}}”? This can’t be undone.",
      })
    ),
    updated: t({ zh: "反馈已更新", en: "Feedback updated" }),
    deleted: t({ zh: "反馈已删除", en: "Feedback deleted" }),
    submitted: t({
      zh: "反馈已提交，感谢你的建议！",
      en: "Thanks! Your feedback has been sent.",
    }),
    form: {
      newTitle: t({ zh: "意见反馈", en: "Send feedback" }),
      newDescription: t({
        zh: "遇到问题，或者有想要的新玩法？告诉我们吧。",
        en: "Found a problem, or want something new to play? Tell us!",
      }),
      editTitle: t({ zh: "编辑反馈", en: "Edit feedback" }),
      editPending: t({
        zh: "反馈还在处理中，可以随时修改。",
        en: "We haven’t answered yet, so you can still change it.",
      }),
      editReplied: t({
        zh: "这条反馈已有回复，修改后回复仍会保留。",
        en: "This one already has a reply; it stays after you edit.",
      }),
      title: t({ zh: "标题", en: "Title" }),
      titlePlaceholder: t({
        zh: "一句话概括你的想法",
        en: "Your idea in one line",
      }),
      content: t({ zh: "内容", en: "Details" }),
      contentPlaceholder: t({
        zh: "详细说说你遇到的问题或希望改进的地方…",
        en: "Tell us what happened or what you’d like to see…",
      }),
      screenshots: t({ zh: "截图（选填）", en: "Screenshots (optional)" }),
      add: t({ zh: "添加", en: "Add" }),
      addScreenshot: t({ zh: "添加截图", en: "Add screenshot" }),
      screenshotUrl: insert(
        t({ zh: "截图 {{n}} 链接", en: "Screenshot {{n}} link" })
      ),
      removeScreenshot: insert(
        t({ zh: "删除截图 {{n}}", en: "Remove screenshot {{n}}" })
      ),
      screenshotError: insert(
        t({ zh: "截图 {{n}}：{{error}}", en: "Screenshot {{n}}: {{error}}" })
      ),
      cancel: t({ zh: "取消", en: "Cancel" }),
      save: t({ zh: "保存修改", en: "Save changes" }),
      saving: t({ zh: "保存中…", en: "Saving…" }),
      submit: t({ zh: "提交反馈", en: "Send feedback" }),
      submitting: t({ zh: "提交中…", en: "Sending…" }),
    },
    errors: {
      titleRequired: t({ zh: "请填写标题", en: "Please add a title" }),
      titleTooLong: t({
        zh: "标题不能超过 200 个字符",
        en: "The title can be at most 200 characters",
      }),
      contentRequired: t({ zh: "请填写内容", en: "Please add some details" }),
      contentTooLong: t({
        zh: "内容不能超过 2000 个字符",
        en: "Details can be at most 2000 characters",
      }),
      tooManyScreenshots: t({
        zh: "最多只能添加 3 张截图",
        en: "You can add up to 3 screenshots",
      }),
      badUrl: t({ zh: "链接格式不正确", en: "That link doesn’t look right" }),
    },
  },
} satisfies Dictionary;

export default feedbackContent;
