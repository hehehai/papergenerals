import { type Dictionary, t } from "intlayer";

/**
 * The board and its helpers: board-view.tsx (loading, words drawn on the
 * paper), board-nudge-hint.tsx, connection-badge.tsx. (The 2D board's
 * words: flat-board.content.ts — not in the first screen's font subset.)
 */
const boardContent = {
  key: "board",
  content: {
    ariaBoard: t({
      zh: "棋盘（方向键可以挪动视角）",
      en: "Board (arrow keys move the view)",
      ja: "盤面（矢印キーで視点を動かせます）",
    }),
    /** Handwriting on the notebook page next to the board (canvas). */
    paper: {
      title: t({
        zh: "纸上谈兵",
        en: "Paper Generals",
        ja: "Paper Generals",
      }),
      motto: t({
        zh: "马走日，象走田",
        en: "Horses hop, elephants stroll",
        ja: "馬は跳ね、象は歩む",
      }),
      redFirst: t({
        zh: "红方先行 →",
        en: "Red goes first →",
        ja: "紅の先手 →",
      }),
    },
    /** The same page on a chess board. */
    paperChess: {
      title: t({
        zh: "纸上谈兵",
        en: "Paper Generals",
        ja: "Paper Generals",
      }),
      motto: t({
        zh: "马走日，象走斜",
        en: "Knights hop, bishops slide",
        ja: "ナイトは跳ね、ビショップは斜め",
      }),
      redFirst: t({
        zh: "白方先行 →",
        en: "White goes first →",
        ja: "白の先手 →",
      }),
    },
    /** The same page on a shogi board. */
    paperShogi: {
      title: t({
        zh: "纸上谈兵",
        en: "Paper Generals",
        ja: "Paper Generals",
      }),
      motto: t({
        zh: "吃子能打入，进阵可升变",
        en: "Captured pieces join your hand",
        ja: "取った駒を打ち、敵陣で成る",
      }),
      redFirst: t({
        zh: "先手先行 →",
        en: "Sente goes first →",
        ja: "先手から →",
      }),
    },
    nudge: {
      touch: t({
        zh: "两指拖动可以挪棋盘",
        en: "Drag with two fingers to move the board",
        ja: "2本指ドラッグで盤面を動かせます",
      }),
      mouse: t({
        zh: "右键拖动可以挪棋盘",
        en: "Right-drag to move the board",
        ja: "右ドラッグで盤面を動かせます",
      }),
      resetTouch: t({
        zh: "点「◎ 视角」放回原位",
        en: "Tap “◎ Reset view” to put it back",
        ja: "「◎ 視点」で元に戻せます",
      }),
      resetMouse: t({
        zh: "Shift + 拖动也行 · 双击空白处放回原位",
        en: "Shift + drag works too · double-click an empty spot to reset",
        ja: "Shift + ドラッグもOK · 空白をダブルクリックで元に戻ります",
      }),
      gotIt: t({ zh: "知道了", en: "Got it", ja: "OK" }),
    },
    compat: {
      label: t({ zh: "兼容模式", en: "Compatibility mode", ja: "互換モード" }),
      title: t({
        zh: "这个网络连不上实时通道（WebSocket），已自动改用普通请求同步棋局。对局不受影响，只是会慢一两秒。",
        en: "This network blocks live connections (WebSocket), so the game syncs with regular requests instead. Everything works — just a second or two slower.",
        ja: "このネットワークではリアルタイム接続（WebSocket）が使えないため、通常通信で同期しています。対局は問題なく続けられますが、1〜2秒ほど遅れることがあります。",
      }),
    },
  },
} satisfies Dictionary;

export default boardContent;
