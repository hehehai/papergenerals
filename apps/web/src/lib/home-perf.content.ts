import { type Dictionary, t } from "intlayer";

export default {
  key: "home-perf",
  content: {
    finish: t({ zh: "查看结果", en: "Show results", ja: "結果を見る" }),
    close: t({ zh: "关闭", en: "Close", ja: "閉じる" }),
    copy: t({ zh: "复制", en: "Copy", ja: "コピー" }),
    copied: t({ zh: "已复制", en: "Copied", ja: "コピーしました" }),
    manual: t({
      zh: "请手动复制",
      en: "Copy manually",
      ja: "手動でコピーしてください",
    }),
  },
} satisfies Dictionary;
