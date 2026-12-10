import { type Dictionary, insert, t } from "intlayer";

/**
 * 「一次只下一盘」 (G1 phase 2): the home page's note about my game in
 * progress, the result of a game that ended while I was away, and the room
 * page's 「你还有一局没下完」.
 */
const myGameContent = {
  key: "my-game",
  content: {
    playing: {
      title: t({
        zh: "你还有一局在下",
        en: "You have a game in progress",
        ja: "進行中の対局があります",
      }),
      line: insert(
        t({
          zh: "{{variant}} · {{round}} · 对手 {{name}}",
          en: "{{variant}} · {{round}} · vs {{name}}",
          ja: "{{variant}} · {{round}} · 対戦相手 {{name}}",
        })
      ),
      noFoe: t({ zh: "对手", en: "opponent", ja: "対戦相手" }),
      meAway: insert(
        t({
          zh: "你离开了 · {{time}} 内回去，不然判负",
          en: "You left · go back within {{time}} or you lose",
          ja: "席を離れています · {{time}} 以内に戻らないと負けになります",
        })
      ),
      foeAway: insert(
        t({
          zh: "{{name}} 离开了 · {{time}} 后结束对局",
          en: "{{name}} left · the game ends in {{time}}",
          ja: "{{name}} が離席中 · {{time}} 後に対局終了",
        })
      ),
      back: t({ zh: "回去下 →", en: "Back to the game →", ja: "対局に戻る →" }),
    },
    last: {
      title: insert(
        t({
          zh: "你在房间 XQ-{{code}} 的对局",
          en: "Your game in room XQ-{{code}}",
          ja: "ルーム XQ-{{code}} の対局結果",
        })
      ),
      abandonLoss: insert(
        t({
          zh: "离开超过 {{minutes}} 分钟",
          en: "away for more than {{minutes}} minutes",
          ja: "{{minutes}} 分以上離席",
        })
      ),
      moves: insert(
        t({ zh: "共 {{n}} 步", en: "{{n}} moves", ja: "全 {{n}} 手" })
      ),
      review: t({ zh: "看看棋谱", en: "See the moves", ja: "棋譜を見る" }),
      uncounted: t({
        zh: "这盘不计胜场",
        en: "the win doesn’t count",
        ja: "この対局は勝敗数にカウントされません",
      }),
      ok: t({ zh: "知道了", en: "Got it", ja: "わかりました" }),
    },
    rooms: {
      busy: t({
        zh: "你还有一局在下，先把这盘下完再来加入吧",
        en: "You have a game in progress — finish it before joining another",
        ja: "進行中の対局があります。終えてから別のルームに参加してください",
      }),
      joinBusy: t({
        zh: "先把这盘下完",
        en: "Finish your game first",
        ja: "今の対局を先に終えてください",
      }),
    },
    /** The room page: opened someone's invite while playing elsewhere. */
    elsewhere: {
      title: t({
        zh: "你还有一局没下完",
        en: "You’re still in another game",
        ja: "別の対局が進行中です",
      }),
      text: insert(
        t({
          zh: "你在房间 XQ-{{code}} 的对局还没结束。一次只能下一盘：可以在这里看，但要坐下来下，得先把那一盘下完。",
          en: "Your game in room XQ-{{code}} isn’t over. One game at a time: you can watch here, but to play you need to finish that one first.",
          ja: "ルーム XQ-{{code}} の対局がまだ終わっていません。同時に指せるのは 1 局までです。ここで観戦することはできますが、対局するには前の対局を終える必要があります。",
        })
      ),
      back: t({
        zh: "回去下那一盘",
        en: "Back to that game",
        ja: "前の対局に戻る",
      }),
      resign: t({
        zh: "认输那一盘，来这里",
        en: "Resign that one, play here",
        ja: "前の対局を投了してここで指す",
      }),
      watch: t({
        zh: "先在这里看看",
        en: "Just watch here",
        ja: "このまま観戦する",
      }),
      confirmTitle: t({
        zh: "认输那一盘？",
        en: "Resign that game?",
        ja: "前の対局を投了しますか？",
      }),
      confirmText: insert(
        t({
          zh: "房间 XQ-{{code}} 的那一盘就算对手赢啦，然后你就能在这里坐下。",
          en: "Your opponent in room XQ-{{code}} wins that game, then you can sit down here.",
          ja: "ルーム XQ-{{code}} の対局は相手の勝ちとなり、こちらのルームで対局できるようになります。",
        })
      ),
      confirmNo: t({ zh: "再想想", en: "Not yet", ja: "やめておく" }),
      failed: t({
        zh: "没认输成功，再试一次吧",
        en: "That didn’t work — try again",
        ja: "投了に失敗しました。もう一度お試しください",
      }),
    },
  },
} satisfies Dictionary;

export default myGameContent;
