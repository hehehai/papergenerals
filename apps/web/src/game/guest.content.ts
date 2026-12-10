import { type Dictionary, t } from "intlayer";

/**
 * Guest nicknames (stationery + two digits), picked once in the language of
 * the page a guest first plays on (guest.ts).
 */
const guestContent = {
  key: "guest-names",
  content: {
    names: t({
      zh: [
        "纸飞机",
        "小铅笔",
        "橡皮擦",
        "墨水瓶",
        "蜡笔头",
        "便利贴",
        "回形针",
        "卷笔刀",
      ],
      en: [
        "PaperPlane",
        "Pencil",
        "Eraser",
        "InkPot",
        "Crayon",
        "StickyNote",
        "PaperClip",
        "Sharpener",
      ],
      ja: [
        "紙ひこうき",
        "えんぴつ",
        "けしゴム",
        "インクびん",
        "クレヨン",
        "ふせん",
        "クリップ",
        "えんぴつ削り",
      ],
    }),
  },
} satisfies Dictionary;

export default guestContent;
