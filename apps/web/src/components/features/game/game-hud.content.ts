import { type Dictionary, insert, t } from "intlayer";

/**
 * In-game HUD shared by rooms and 人机对战 (game-hud.tsx): player cards,
 * move list, chat, sticky notes, mobile dock.
 */
const gameHudContent = {
  key: "game-hud",
  content: {
    player: {
      youTitle: t({ zh: "这是你", en: "That’s you" }),
      you: t({ zh: "我", en: "Me" }),
      captured: t({ zh: "吃子", en: "Took" }),
    },
    moves: {
      title: t({ zh: "棋谱", en: "Moves" }),
      empty: t({ zh: "还没有落子", en: "No moves yet" }),
    },
    chat: {
      title: t({ zh: "聊天", en: "Chat" }),
      spectators: insert(
        t({ zh: "观战 ({{count}})", en: "Watching ({{count}})" })
      ),
      empty: t({ zh: "打个招呼吧～", en: "Say hi~" }),
      spectatorTag: t({ zh: " · 观战", en: " · watching" }),
      label: t({ zh: "聊天内容", en: "Chat message" }),
      send: t({ zh: "发送", en: "Send" }),
      placeholder: t({ zh: "说点什么… ✎", en: "Say something… ✎" }),
      /** 快捷聊天 (QUICK_CHAT_IDS in @papergenerals/game). */
      quick: {
        hello: t({ zh: "你好！", en: "Hi!" }),
        nice_move: t({ zh: "好棋！", en: "Nice move!" }),
        hurry: t({ zh: "快点吧～", en: "Hurry up~" }),
        rematch: t({ zh: "再来一局？", en: "Rematch?" }),
        haha: t({ zh: "哈哈", en: "Haha" }),
      },
    },
    check: t({ zh: "将军!", en: "Check!" }),
    checkHint: {
      line1: t({ zh: "被将军时", en: "When you’re in check," }),
      line2: t({ zh: "只有能解将的", en: "only moves that" }),
      line3: t({ zh: "走法会亮起哦", en: "save your General light up" }),
      line3Chess: t({ zh: "走法会亮起哦", en: "save your King light up" }),
    },
    drawOffer: {
      title: t({ zh: "对方提议和棋", en: "Your opponent offers a draw" }),
      hint: t({
        zh: "同意的话这局就算和棋",
        en: "If you agree, the game ends in a draw",
      }),
      accept: t({ zh: "同意", en: "Accept" }),
      decline: t({ zh: "拒绝", en: "Decline" }),
    },
    dock: {
      moves: t({ zh: "棋谱", en: "Moves" }),
      chat: t({ zh: "聊天", en: "Chat" }),
      close: t({ zh: "收起", en: "Close" }),
      more: t({ zh: "更多", en: "More" }),
    },
  },
} satisfies Dictionary;

export default gameHudContent;
