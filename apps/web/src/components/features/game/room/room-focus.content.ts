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
      button: t({ zh: "专注设置", en: "Focus settings", ja: "集中設定" }),
      title: t({ zh: "专注设置", en: "Focus", ja: "集中設定" }),
      saved: t({
        zh: "存在这台设备上；登录后跟着账号走",
        en: "Kept on this device, and with your account when signed in",
        ja: "この端末に保存されます（ログインするとアカウントに同期）",
      }),
      focus: t({ zh: "一键专注", en: "Focus mode", ja: "集中モード" }),
      focusHint: t({
        zh: "只留棋盘、计时和棋谱",
        en: "Just the board, clocks and moves",
        ja: "盤面・持ち時間・棋譜だけを表示",
      }),
      chat: t({ zh: "聊天面板", en: "Chat panel", ja: "チャット欄" }),
      chatAuto: t({ zh: "自动", en: "Auto", ja: "自動" }),
      chatAutoHint: t({
        zh: "自己下棋时收起，结束后展开",
        en: "Folded while I play, open after",
        ja: "対局中はしまい、終局後に開きます",
      }),
      chatClosed: t({ zh: "收起", en: "Folded", ja: "しまう" }),
      chatOpen: t({ zh: "展开", en: "Open", ja: "開く" }),
      notify: t({ zh: "新消息提示", en: "New messages", ja: "新着通知" }),
      notifyFull: t({
        zh: "头像+内容",
        en: "Avatar + text",
        ja: "アイコン＋本文",
      }),
      notifyDot: t({ zh: "只有红点", en: "Just a dot", ja: "ドットのみ" }),
      notifyOff: t({ zh: "关", en: "Off", ja: "オフ" }),
      bench: t({ zh: "观众席", en: "Audience", ja: "観戦席" }),
      emotes: t({
        zh: "观众的贴图",
        en: "Audience stickers",
        ja: "観戦者のスタンプ",
      }),
      show: t({ zh: "显示", en: "Show", ja: "表示" }),
      hide: t({ zh: "隐藏", en: "Hide", ja: "非表示" }),
      quickOnly: t({
        zh: "只看快捷语",
        en: "Quick phrases only",
        ja: "定型文のみ表示",
      }),
      quickOnlyHint: t({
        zh: "隐藏别人打的字，只显示快捷语和贴图",
        en: "Hide what others type; show quick phrases and stickers",
        ja: "自由入力のメッセージを隠し、定型文とスタンプだけ表示します",
      }),
      sound: t({ zh: "聊天提示音", en: "Chat sound", ja: "チャット通知音" }),
      on: t({ zh: "开", en: "On", ja: "オン" }),
      off: t({ zh: "关", en: "Off", ja: "オフ" }),
    },
    clip: {
      label: t({ zh: "聊天", en: "Chat", ja: "チャット" }),
      open: t({ zh: "展开聊天", en: "Open the chat", ja: "チャットを開く" }),
      unread: insert(
        t({
          zh: "{{count}} 条新消息",
          en: "{{count}} new messages",
          ja: "新着 {{count}} 件",
        })
      ),
    },
    hints: {
      playersOnly: t({
        zh: "这里只有两位棋手能说话～去「观众席」聊吧",
        en: "Only the two players talk here — chat in “Audience”",
        ja: "ここは対局者専用です。「観戦席」でお話しください〜",
      }),
      audienceOnly: t({
        zh: "观众们在这里聊天，你在「对局」里说话",
        en: "The audience chats here; you talk in “Players”",
        ja: "ここは観戦者用です。対局者は「対局」タブでお話しください",
      }),
      hidden: t({
        zh: "对局中棋手看不到这里，结束后才能看",
        en: "The players can’t see this until their game ends",
        ja: "対局中、対局者にはここは見えません（終局後に見られます）",
      }),
    },
    replay: {
      back: t({ zh: "回到最新", en: "Back to live", ja: "最新に戻る" }),
      newMoves: t({ zh: "有新棋步", en: "New moves", ja: "新しい手あり" }),
      viewing: insert(
        t({
          zh: "正在回看第 {{n}} 步",
          en: "Looking at move {{n}}",
          ja: "{{n}} 手目を確認中",
        })
      ),
      start: t({ zh: "开局", en: "Start", ja: "初手" }),
      prev: t({ zh: "上一步", en: "Previous move", ja: "前の手" }),
      next: t({ zh: "下一步", en: "Next move", ja: "次の手" }),
    },
    next: {
      sit: t({ zh: "坐下来下一盘", en: "Take the seat", ja: "席に着いて対局" }),
      sitNow: t({
        zh: "坐下来下棋",
        en: "Sit down and play",
        ja: "対局に参加",
      }),
      watch: t({
        zh: "继续看下一局",
        en: "Keep watching",
        ja: "次の対局も観戦",
      }),
      waiting: t({
        zh: "等他们开始下一局…会自动接着看",
        en: "Waiting for the next game… you’ll watch it right here",
        ja: "次の対局を待っています…始まると自動で切り替わります",
      }),
      seatFree: t({
        zh: "有人离开了座位，你可以坐下来下一盘",
        en: "A seat is free — you can play the next game",
        ja: "席が空きました。次の対局に参加できます",
      }),
      playToo: t({
        zh: "我也要下 → 建房",
        en: "I want to play → new room",
        ja: "自分も対局 → ルーム作成",
      }),
    },
  },
} satisfies Dictionary;

export default roomFocusContent;
