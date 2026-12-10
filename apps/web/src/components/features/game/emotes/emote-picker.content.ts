import { type Dictionary, insert, t } from "intlayer";

/** The emote (贴图表情) button and picker of rooms. */
const emotePickerContent = {
  key: "emote-picker",
  content: {
    button: t({ zh: "贴图", en: "Stickers", ja: "スタンプ" }),
    react: t({
      zh: "发个贴图",
      en: "React with a sticker",
      ja: "スタンプを送る",
    }),
    recent: t({ zh: "常用", en: "Recent", ja: "よく使う" }),
    all: t({ zh: "全部", en: "All", ja: "すべて" }),
    noRecent: t({
      zh: "还没发过贴图，去「全部」挑一个吧",
      en: "No stickers yet — pick one under “All”",
      ja: "まだ履歴がありません。「すべて」から選んでみましょう",
    }),
    wait: insert(
      t({ zh: "{{s}} 秒后再发", en: "Next in {{s}}s", ja: "あと {{s}} 秒" })
    ),
  },
} satisfies Dictionary;

export default emotePickerContent;
