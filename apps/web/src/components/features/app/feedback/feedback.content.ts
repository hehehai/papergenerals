import { type Dictionary, insert, t } from "intlayer";

/** 意见反馈: list, edit / new dialogs, row actions, toasts. */
const feedbackContent = {
  key: "feedback",
  content: {
    status: {
      pending: t({ zh: "待处理", en: "Waiting", ja: "対応待ち" }),
      replied: t({ zh: "已回复 ✓", en: "Replied ✓", ja: "返信済み ✓" }),
    },
    loading: t({ zh: "加载中…", en: "Loading…", ja: "読み込み中…" }),
    empty: t({
      zh: "还没有反馈。",
      en: "No feedback yet.",
      ja: "まだフィードバックはありません。",
    }),
    pagination: t({ zh: "翻页", en: "Pages", ja: "ページ移動" }),
    total: insert(
      t({
        zh: "共 {{count}} 条",
        en: "{{count}} in total",
        ja: "全{{count}}件",
      })
    ),
    prev: t({ zh: "← 上一页", en: "← Previous", ja: "← 前へ" }),
    next: t({ zh: "下一页 →", en: "Next →", ja: "次へ →" }),
    pageOf: insert(
      t({
        zh: "第 {{page}} / {{pages}} 页",
        en: "Page {{page}} of {{pages}}",
        ja: "{{page}} / {{pages}} ページ",
      })
    ),
    screenshotLink: insert(
      t({
        zh: "截图 {{n}}（{{host}}）",
        en: "Screenshot {{n}} ({{host}})",
        ja: "スクリーンショット {{n}}（{{host}}）",
      })
    ),
    reply: t({ zh: "回复", en: "Reply", ja: "返信" }),
    edit: t({ zh: "编辑", en: "Edit", ja: "編集" }),
    delete: t({ zh: "删除", en: "Delete", ja: "削除" }),
    deleteTitle: t({
      zh: "删除反馈",
      en: "Delete feedback",
      ja: "フィードバックを削除",
    }),
    deleteConfirm: insert(
      t({
        zh: "确定要删除「{{title}}」吗？删除后无法恢复。",
        en: "Delete “{{title}}”? This can’t be undone.",
        ja: "「{{title}}」を削除してもよろしいですか？削除後は元に戻せません。",
      })
    ),
    updated: t({
      zh: "反馈已更新",
      en: "Feedback updated",
      ja: "フィードバックを更新しました",
    }),
    deleted: t({
      zh: "反馈已删除",
      en: "Feedback deleted",
      ja: "フィードバックを削除しました",
    }),
    submitted: t({
      zh: "反馈已提交，感谢你的建议！",
      en: "Thanks! Your feedback has been sent.",
      ja: "フィードバックを送信しました。ご意見ありがとうございます！",
    }),
    form: {
      newTitle: t({
        zh: "意见反馈",
        en: "Send feedback",
        ja: "フィードバックを送る",
      }),
      newDescription: t({
        zh: "遇到问题，或者有想要的新玩法？告诉我们吧。",
        en: "Found a problem, or want something new to play? Tell us!",
        ja: "不具合やご要望、遊んでみたいアイデアがあればぜひお聞かせください。",
      }),
      editTitle: t({
        zh: "编辑反馈",
        en: "Edit feedback",
        ja: "フィードバックを編集",
      }),
      editPending: t({
        zh: "反馈还在处理中，可以随时修改。",
        en: "We haven’t answered yet, so you can still change it.",
        ja: "対応待ちのため、いつでも内容を編集できます。",
      }),
      editReplied: t({
        zh: "这条反馈已有回复，修改后回复仍会保留。",
        en: "This one already has a reply; it stays after you edit.",
        ja: "このフィードバックには返信があります。編集後も返信は残ります。",
      }),
      title: t({ zh: "标题", en: "Title", ja: "件名" }),
      titlePlaceholder: t({
        zh: "一句话概括你的想法",
        en: "Your idea in one line",
        ja: "内容をひとことで入力",
      }),
      content: t({ zh: "内容", en: "Details", ja: "詳細" }),
      contentPlaceholder: t({
        zh: "详细说说你遇到的问题或希望改进的地方…",
        en: "Tell us what happened or what you’d like to see…",
        ja: "お気づきの点や改善してほしいことを詳しくお書きください…",
      }),
      screenshots: t({
        zh: "截图（选填）",
        en: "Screenshots (optional)",
        ja: "スクリーンショット（任意）",
      }),
      add: t({ zh: "添加", en: "Add", ja: "追加" }),
      addScreenshot: t({
        zh: "添加截图",
        en: "Add screenshot",
        ja: "スクリーンショットを追加",
      }),
      screenshotUrl: insert(
        t({
          zh: "截图 {{n}} 链接",
          en: "Screenshot {{n}} link",
          ja: "スクリーンショット {{n}} のURL",
        })
      ),
      removeScreenshot: insert(
        t({
          zh: "删除截图 {{n}}",
          en: "Remove screenshot {{n}}",
          ja: "スクリーンショット {{n}} を削除",
        })
      ),
      screenshotError: insert(
        t({
          zh: "截图 {{n}}：{{error}}",
          en: "Screenshot {{n}}: {{error}}",
          ja: "スクリーンショット {{n}}：{{error}}",
        })
      ),
      cancel: t({ zh: "取消", en: "Cancel", ja: "キャンセル" }),
      save: t({ zh: "保存修改", en: "Save changes", ja: "変更を保存" }),
      saving: t({ zh: "保存中…", en: "Saving…", ja: "保存中…" }),
      submit: t({
        zh: "提交反馈",
        en: "Send feedback",
        ja: "フィードバックを送信",
      }),
      submitting: t({ zh: "提交中…", en: "Sending…", ja: "送信中…" }),
    },
    errors: {
      titleRequired: t({
        zh: "请填写标题",
        en: "Please add a title",
        ja: "件名を入力してください",
      }),
      titleTooLong: t({
        zh: "标题不能超过 200 个字符",
        en: "The title can be at most 200 characters",
        ja: "件名は200文字以内で入力してください",
      }),
      contentRequired: t({
        zh: "请填写内容",
        en: "Please add some details",
        ja: "詳細を入力してください",
      }),
      contentTooLong: t({
        zh: "内容不能超过 2000 个字符",
        en: "Details can be at most 2000 characters",
        ja: "詳細は2000文字以内で入力してください",
      }),
      tooManyScreenshots: t({
        zh: "最多只能添加 3 张截图",
        en: "You can add up to 3 screenshots",
        ja: "スクリーンショットは最大3枚まで追加できます",
      }),
      badUrl: t({
        zh: "链接格式不正确",
        en: "That link doesn’t look right",
        ja: "URLの形式が正しくありません",
      }),
    },
  },
} satisfies Dictionary;

export default feedbackContent;
