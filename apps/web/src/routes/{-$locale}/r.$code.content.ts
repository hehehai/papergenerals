import { type Dictionary, insert, t } from "intlayer";

/** Route meta only; the room itself is translated in phase 2. */
const roomPageContent = {
  key: "room-page",
  content: {
    meta: {
      title: insert(t({ zh: "房间 XQ-{{code}}", en: "Room XQ-{{code}}" })),
      ogTitle: insert(
        t({
          zh: "来纸上谈兵杀一盘 · XQ-{{code}}",
          en: "Come play on Paper Generals · XQ-{{code}}",
        })
      ),
      description: t({
        zh: "来纸上谈兵杀一盘！打开链接就能坐到对面。",
        en: "Come play a game on Paper Generals! Open the link and take the other seat.",
      }),
      ogAlt: t({
        zh: "纸上谈兵的邀请：来下一盘！打开链接就能坐到对面",
        en: "An invitation from Paper Generals: come play! Open the link to take a seat",
      }),
    },
  },
} satisfies Dictionary;

export default roomPageContent;
