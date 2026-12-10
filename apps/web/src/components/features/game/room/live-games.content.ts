import { type Dictionary, insert, t } from "intlayer";

/**
 * 「正在对局」 list on the home page (观战 W3, room/live-games-list.tsx).
 * Its own dictionary: only the lazy list uses it, so its characters stay
 * out of the home page's core font subset (scripts/fonts.mjs).
 */
const liveGamesContent = {
  key: "live-games",
  content: {
    justStarted: t({ zh: "刚开局", en: "Just started", ja: "開始したばかり" }),
    watchers: insert(
      t({
        zh: "{{n}} 人在看（最多 {{limit}}）",
        en: "{{n}} watching (up to {{limit}})",
        ja: "{{n}}人が観戦中（最大{{limit}}人）",
      })
    ),
    full: t({ zh: "观众已满", en: "Audience full", ja: "観戦席満員" }),
    vacant: t({
      zh: "有空座，可以坐下来",
      en: "A seat is free — sit down",
      ja: "空席あり・対局できます",
    }),
    ended: t({ zh: "这盘下完了", en: "Game over", ja: "対局終了" }),
    toMove: t({ zh: "轮到他走", en: "to move", ja: "手番" }),
    watch: t({ zh: "去观战", en: "Watch", ja: "観戦する" }),
    sit: t({ zh: "去坐下", en: "Sit down", ja: "対局する" }),
    thumb: insert(
      t({
        zh: "{{red}} 对 {{black}}：现在的棋盘",
        en: "{{red}} vs {{black}}: the board now",
        ja: "{{red}} 対 {{black}}：現在の盤面",
      })
    ),
    empty: t({
      zh: "现在没有公开的对局。开一局，让大家来看吧！",
      en: "No public games right now. Start one and let people watch!",
      ja: "現在公開中の対局はありません。ルームを作って始めてみましょう！",
    }),
    emptyVariant: t({
      zh: "这个棋种暂时没有正在下的对局",
      en: "No live games of this kind right now",
      ja: "このゲームの公開対局は現在ありません",
    }),
    createRoom: t({ zh: "开个房间", en: "Open a room", ja: "ルームを作る" }),
    playAi: t({
      zh: "和电脑下一盘",
      en: "Play the computer",
      ja: "AI対戦をする",
    }),
    error: t({
      zh: "列表暂时打不开，过一会儿再试试",
      en: "Couldn't load the list — try again in a moment",
      ja: "一覧を読み込めませんでした。しばらくしてからお試しください",
    }),
    retry: t({ zh: "再试一次", en: "Try again", ja: "もう一度試す" }),
  },
} satisfies Dictionary;

export default liveGamesContent;
