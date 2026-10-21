import { type Dictionary, t } from "intlayer";

/**
 * The board and its helpers: board-view.tsx (loading, words drawn on the
 * paper), the 2D board's note (flat-board-note.tsx), board-nudge-hint.tsx,
 * connection-badge.tsx.
 */
const boardContent = {
  key: "board",
  content: {
    noWebgl: t({
      zh: "棋盘没加载出来，检查一下网络再刷新试试。",
      en: "The board didn’t load. Check your connection and refresh.",
    }),
    ariaBoard: t({
      zh: "棋盘（方向键可以挪动视角）",
      en: "Board (arrow keys move the view)",
    }),
    ariaBoard2d: t({
      zh: "棋盘（方向键选格子，回车键走棋）",
      en: "Board (arrow keys pick a square, Enter plays)",
    }),
    /** The 2D board's note when the page switched to it by itself. */
    flat: {
      slow: t({
        zh: "3D 画面有点卡，先换成了平面棋盘。",
        en: "The 3D board was struggling, so here’s the flat one.",
      }),
      noWebgl: t({
        zh: "这台设备画不了 3D，先用平面棋盘。",
        en: "This device can’t draw 3D, so here’s the flat board.",
      }),
      contextLost: t({
        zh: "3D 画面出了点小问题，先换成了平面棋盘。",
        en: "The 3D view hiccuped, so here’s the flat board.",
      }),
      back3d: t({ zh: "换回 3D", en: "Back to 3D" }),
      close: t({ zh: "知道了", en: "Got it" }),
    },
    /** Handwriting on the notebook page next to the board (canvas). */
    paper: {
      title: t({ zh: "纸上谈兵", en: "Paper Generals" }),
      motto: t({
        zh: "马走日，象走田",
        en: "Horses hop, elephants stroll",
      }),
      redFirst: t({ zh: "红方先行 →", en: "Red goes first →" }),
    },
    /** The same page on a chess board. */
    paperChess: {
      title: t({ zh: "纸上谈兵", en: "Paper Generals" }),
      motto: t({
        zh: "马走日，象走斜",
        en: "Knights hop, bishops slide",
      }),
      redFirst: t({ zh: "白方先行 →", en: "White goes first →" }),
    },
    nudge: {
      touch: t({
        zh: "两指拖动可以挪棋盘",
        en: "Drag with two fingers to move the board",
      }),
      mouse: t({
        zh: "右键拖动可以挪棋盘",
        en: "Right-drag to move the board",
      }),
      resetTouch: t({
        zh: "点「◎ 视角」放回原位",
        en: "Tap “◎ Reset view” to put it back",
      }),
      resetMouse: t({
        zh: "Shift + 拖动也行 · 双击空白处放回原位",
        en: "Shift + drag works too · double-click an empty spot to reset",
      }),
      gotIt: t({ zh: "知道了", en: "Got it" }),
    },
    compat: {
      label: t({ zh: "兼容模式", en: "Compatibility mode" }),
      title: t({
        zh: "这个网络连不上实时通道（WebSocket），已自动改用普通请求同步棋局。对局不受影响，只是会慢一两秒。",
        en: "This network blocks live connections (WebSocket), so the game syncs with regular requests instead. Everything works — just a second or two slower.",
      }),
    },
  },
} satisfies Dictionary;

export default boardContent;
