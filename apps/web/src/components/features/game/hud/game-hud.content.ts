import { type Dictionary, plural, t } from "intlayer";

/**
 * In-game HUD shared by rooms and 人机对战 (hud/): player cards, move
 * list, chat, sticky notes, mobile dock.
 */
const gameHudContent = {
  key: "game-hud",
  content: {
    player: {
      youTitle: t({ zh: "这是你", en: "That’s you", ja: "あなたです" }),
      you: t({ zh: "我", en: "Me", ja: "自分" }),
      captured: t({ zh: "吃子", en: "Took", ja: "取った駒" }),
    },
    moves: {
      title: t({ zh: "棋谱", en: "Moves", ja: "棋譜" }),
      empty: t({
        zh: "还没有落子",
        en: "No moves yet",
        ja: "まだ指し手がありません",
      }),
    },
    chat: {
      title: t({ zh: "聊天", en: "Chat", ja: "チャット" }),
      empty: t({
        zh: "打个招呼吧～",
        en: "Say hi~",
        ja: "あいさつしてみましょう〜",
      }),
      spectatorTag: t({ zh: " · 观战", en: " · watching", ja: " · 観戦" }),
      /** The two channels of a room (docs/方案-观战.md §5.4). */
      tabGame: t({ zh: "对局", en: "Players", ja: "対局" }),
      tabAudience: t({ zh: "观众席", en: "Audience", ja: "観戦席" }),
      emptyAudience: t({
        zh: "观众们还没说话～",
        en: "The audience is quiet~",
        ja: "観戦席はまだ静かです〜",
      }),
      fold: t({ zh: "收起", en: "Fold", ja: "しまう" }),
      label: t({ zh: "聊天内容", en: "Chat message", ja: "チャット入力" }),
      send: t({ zh: "发送", en: "Send", ja: "送信" }),
      placeholder: t({
        zh: "说点什么… ✎",
        en: "Say something… ✎",
        ja: "メッセージを入力… ✎",
      }),
      /** 内容安全 M1: a masked word (screen readers), 只看快捷语's fold. */
      masked: t({ zh: "（已屏蔽）", en: "(hidden word)", ja: "（非表示）" }),
      hiddenLines: t({
        zh: plural({
          one: "{{count}} 条消息已隐藏",
          other: "{{count}} 条消息已隐藏",
        }),
        en: plural({
          one: "{{count}} message hidden",
          other: "{{count}} messages hidden",
        }),
        ja: plural({
          one: "{{count}} 件のメッセージを非表示",
          other: "{{count}} 件のメッセージを非表示",
        }),
      }),
      showHidden: t({ zh: "点开看", en: "Show", ja: "表示する" }),
      /** 快捷聊天 (QUICK_CHAT_IDS in @papergenerals/game). */
      quick: {
        hello: t({ zh: "你好！", en: "Hi!", ja: "こんにちは！" }),
        nice_move: t({ zh: "好棋！", en: "Nice move!", ja: "いい手ですね！" }),
        hurry: t({ zh: "快点吧～", en: "Hurry up~", ja: "そろそろかな〜" }),
        rematch: t({
          zh: "再来一局？",
          en: "Rematch?",
          ja: "もう一局どうですか？",
        }),
        haha: t({ zh: "哈哈", en: "Haha", ja: "あはは" }),
      },
    },
    check: t({ zh: "将军!", en: "Check!", ja: "王手！" }),
    checkHint: {
      line1: t({
        zh: "被将军时",
        en: "When you’re in check,",
        ja: "王手されたときは",
      }),
      line2: t({
        zh: "只有能解将的",
        en: "only moves that",
        ja: "王手を防げる",
      }),
      line3: t({
        zh: "走法会亮起哦",
        en: "save your General light up",
        ja: "指し手だけ光ります",
      }),
      line3Chess: t({
        zh: "走法会亮起哦",
        en: "save your King light up",
        ja: "指し手だけ光ります",
      }),
    },
    drawOffer: {
      title: t({
        zh: "对方提议和棋",
        en: "Your opponent offers a draw",
        ja: "相手が引き分けを提案しています",
      }),
      hint: t({
        zh: "同意的话这局就算和棋",
        en: "If you agree, the game ends in a draw",
        ja: "承諾するとこの対局は引き分けになります",
      }),
      accept: t({ zh: "同意", en: "Accept", ja: "承諾" }),
      decline: t({ zh: "拒绝", en: "Decline", ja: "断る" }),
    },
    dock: {
      moves: t({ zh: "棋谱", en: "Moves", ja: "棋譜" }),
      chat: t({ zh: "聊天", en: "Chat", ja: "チャット" }),
      close: t({ zh: "收起", en: "Close", ja: "閉じる" }),
      more: t({ zh: "更多", en: "More", ja: "その他" }),
    },
  },
} satisfies Dictionary;

export default gameHudContent;
