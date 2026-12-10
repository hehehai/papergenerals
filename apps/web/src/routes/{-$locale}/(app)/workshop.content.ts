import { type Dictionary, t } from "intlayer";

/** Route meta, loading line, saved set name; the workshop: components/features/game/workshop.content.ts. */
const workshopPageContent = {
  key: "workshop-page",
  content: {
    meta: {
      title: t({
        zh: "自己画象棋棋子 · 棋子工坊",
        en: "Draw your own chess pieces · Piece Workshop",
        ja: "駒を手描き · 駒アトリエ",
      }),
      description: t({
        zh: "在棋子工坊里亲手画一套自己的中国象棋和国际象棋棋子，贴上贴纸、一键装扮，还能用 AI 润色成彩铅插画；下棋时对手也能看到你画的棋子。",
        en: "Draw your own chess and xiangqi pieces, add stickers, and let AI turn them into colored-pencil pictures. Your opponent sees them on the board too.",
        ja: "駒アトリエでチェスやシャンチーのオリジナル駒を手描きしましょう。シールで飾ったりAIで色鉛筆風イラストに仕上げたりでき、対戦相手の盤面にも表示されます。",
      }),
    },
    loading: t({
      zh: "翻出你的套装…",
      en: "Digging out your set…",
      ja: "セットを取り出しています…",
    }),
    /** Name the set is saved under (account). */
    setName: t({ zh: "我的套装", en: "My set", ja: "マイセット" }),
  },
} satisfies Dictionary;

export default workshopPageContent;
