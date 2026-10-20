import { type Dictionary, insert, t } from "intlayer";

/**
 * 观战 W2 in a room (docs/方案-观战.md §3): the 专注设置 card, the folded
 * chat clip and its notes, looking back at earlier moves, 坐下来下一盘 /
 * 继续看下一局.
 */
const roomFocusContent = {
  key: "room-focus",
  content: {
    focus: {
      button: t({ zh: "专注设置", en: "Focus settings" }),
      title: t({ zh: "专注设置", en: "Focus" }),
      saved: t({
        zh: "存在这台设备上；登录后跟着账号走",
        en: "Kept on this device, and with your account when signed in",
      }),
      focus: t({ zh: "一键专注", en: "Focus mode" }),
      focusHint: t({
        zh: "只留棋盘、计时和棋谱",
        en: "Just the board, clocks and moves",
      }),
      chat: t({ zh: "聊天面板", en: "Chat panel" }),
      chatAuto: t({ zh: "自动", en: "Auto" }),
      chatAutoHint: t({
        zh: "自己下棋时收起，结束后展开",
        en: "Folded while I play, open after",
      }),
      chatClosed: t({ zh: "收起", en: "Folded" }),
      chatOpen: t({ zh: "展开", en: "Open" }),
      notify: t({ zh: "新消息提示", en: "New messages" }),
      notifyFull: t({ zh: "头像+内容", en: "Avatar + text" }),
      notifyDot: t({ zh: "只有红点", en: "Just a dot" }),
      notifyOff: t({ zh: "关", en: "Off" }),
      bench: t({ zh: "观众席", en: "Audience" }),
      emotes: t({ zh: "观众的贴图", en: "Audience stickers" }),
      show: t({ zh: "显示", en: "Show" }),
      hide: t({ zh: "隐藏", en: "Hide" }),
      quickOnly: t({ zh: "只看快捷语", en: "Quick phrases only" }),
      quickOnlyHint: t({
        zh: "隐藏别人打的字，只显示快捷语和贴图",
        en: "Hide what others type; show quick phrases and stickers",
      }),
      sound: t({ zh: "聊天提示音", en: "Chat sound" }),
      on: t({ zh: "开", en: "On" }),
      off: t({ zh: "关", en: "Off" }),
    },
    clip: {
      label: t({ zh: "聊天", en: "Chat" }),
      open: t({ zh: "展开聊天", en: "Open the chat" }),
      unread: insert(
        t({ zh: "{{count}} 条新消息", en: "{{count}} new messages" })
      ),
    },
    hints: {
      playersOnly: t({
        zh: "这里只有两位棋手能说话～去「观众席」聊吧",
        en: "Only the two players talk here — chat in “Audience”",
      }),
      audienceOnly: t({
        zh: "观众们在这里聊天，你在「对局」里说话",
        en: "The audience chats here; you talk in “Players”",
      }),
      hidden: t({
        zh: "对局中棋手看不到这里，结束后才能看",
        en: "The players can’t see this until their game ends",
      }),
    },
    replay: {
      back: t({ zh: "回到最新", en: "Back to live" }),
      newMoves: t({ zh: "有新棋步", en: "New moves" }),
      viewing: insert(
        t({ zh: "正在回看第 {{n}} 步", en: "Looking at move {{n}}" })
      ),
      start: t({ zh: "开局", en: "Start" }),
      prev: t({ zh: "上一步", en: "Previous move" }),
      next: t({ zh: "下一步", en: "Next move" }),
    },
    next: {
      sit: t({ zh: "坐下来下一盘", en: "Take the seat" }),
      sitNow: t({ zh: "坐下来下棋", en: "Sit down and play" }),
      watch: t({ zh: "继续看下一局", en: "Keep watching" }),
      waiting: t({
        zh: "等他们开始下一局…会自动接着看",
        en: "Waiting for the next game… you’ll watch it right here",
      }),
      seatFree: t({
        zh: "有人离开了座位，你可以坐下来下一盘",
        en: "A seat is free — you can play the next game",
      }),
      playToo: t({ zh: "我也要下 → 建房", en: "I want to play → new room" }),
    },
  },
} satisfies Dictionary;

export default roomFocusContent;
