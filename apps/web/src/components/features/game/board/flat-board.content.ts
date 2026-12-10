import { type Dictionary, t } from "intlayer";

/**
 * The 2D board (画质 2D) and the board's loading failure: board-view.tsx,
 * flat-board-note.tsx. Its own dictionary so these words stay out of the
 * first screen's font subset (scripts/fonts.mjs CORE_DICTIONARIES).
 */
const flatBoardContent = {
  key: "flat-board",
  content: {
    aria: t({
      zh: "棋盘（方向键选格子，回车键走棋）",
      en: "Board (arrow keys pick a square, Enter plays)",
      ja: "盤面（矢印キーでマスを選び、Enterキーで指します）",
    }),
    loadFailed: t({
      zh: "棋盘没加载出来，检查一下网络再刷新试试。",
      en: "The board didn’t load. Check your connection and refresh.",
      ja: "盤面を読み込めませんでした。通信環境を確認して再読み込みしてください。",
    }),
    /** The note when the page switched to the 2D board by itself. */
    note: {
      title: t({
        zh: "换成了平面棋盘",
        en: "Switched to the flat board",
        ja: "2D盤面に切り替えました",
      }),
      slow: t({
        zh: "3D 有点卡",
        en: "3D was stuttering",
        ja: "3D表示が重かったため",
      }),
      noWebgl: t({
        zh: "这台设备画不了 3D",
        en: "This device can’t draw 3D",
        ja: "この端末は3D表示に対応していません",
      }),
      contextLost: t({
        zh: "3D 画面出了点问题",
        en: "The 3D view hiccuped",
        ja: "3D表示でエラーが起きました",
      }),
      back3d: t({ zh: "换回 3D", en: "Back to 3D", ja: "3Dに戻す" }),
      close: t({ zh: "知道了", en: "Got it", ja: "OK" }),
    },
  },
} satisfies Dictionary;

export default flatBoardContent;
