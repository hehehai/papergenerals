import { type Dictionary, t } from "intlayer";

/**
 * The 3D board and its helpers: board-view.tsx (loading, words drawn on the
 * paper), board-nudge-hint.tsx, connection-badge.tsx.
 */
const boardContent = {
  key: "board",
  content: {
    loading: t({ zh: "正在削铅笔…", en: "Sharpening pencils…" }),
    noWebgl: t({
      zh: "这台设备画不出 3D 棋盘（需要 WebGL）。",
      en: "This device can’t draw the 3D board (it needs WebGL).",
    }),
    ariaBoard: t({
      zh: "棋盘（方向键可以挪动视角）",
      en: "Board (arrow keys move the view)",
    }),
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
