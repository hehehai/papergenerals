import { type Dictionary, t } from "intlayer";

/** Route meta, loading line, saved set name; the workshop: components/features/game/workshop.content.ts. */
const workshopPageContent = {
  key: "workshop-page",
  content: {
    meta: {
      title: t({ zh: "棋子工坊", en: "Piece Workshop" }),
      description: t({
        zh: "亲手画一套自己的象棋棋子，贴上贴纸，再用 AI 润色成彩铅插画。",
        en: "Draw your own set of chess pieces, add stickers, and let AI turn them into colored-pencil pictures.",
      }),
    },
    loading: t({ zh: "翻出你的套装…", en: "Digging out your set…" }),
    /** Name the set is saved under (account). */
    setName: t({ zh: "我的套装", en: "My set" }),
  },
} satisfies Dictionary;

export default workshopPageContent;
