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
    }),
    loadFailed: t({
      zh: "棋盘没加载出来，检查一下网络再刷新试试。",
      en: "The board didn’t load. Check your connection and refresh.",
    }),
    /** The note when the page switched to the 2D board by itself. */
    note: {
      title: t({ zh: "换成了平面棋盘", en: "Switched to the flat board" }),
      slow: t({ zh: "3D 有点卡", en: "3D was stuttering" }),
      noWebgl: t({
        zh: "这台设备画不了 3D",
        en: "This device can’t draw 3D",
      }),
      contextLost: t({
        zh: "3D 画面出了点问题",
        en: "The 3D view hiccuped",
      }),
      back3d: t({ zh: "换回 3D", en: "Back to 3D" }),
      close: t({ zh: "知道了", en: "Got it" }),
    },
  },
} satisfies Dictionary;

export default flatBoardContent;
