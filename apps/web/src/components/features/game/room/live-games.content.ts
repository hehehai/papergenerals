import { type Dictionary, insert, t } from "intlayer";

/**
 * 「正在对局」 list on the home page (观战 W3, room/live-games-list.tsx).
 * Its own dictionary: only the lazy list uses it, so its characters stay
 * out of the home page's core font subset (scripts/fonts.mjs).
 */
const liveGamesContent = {
  key: "live-games",
  content: {
    justStarted: t({ zh: "刚开局", en: "Just started" }),
    watchers: insert(
      t({
        zh: "{{n}} 人在看（最多 {{limit}}）",
        en: "{{n}} watching (up to {{limit}})",
      })
    ),
    full: t({ zh: "观众已满", en: "Audience full" }),
    vacant: t({ zh: "有空座，可以坐下来", en: "A seat is free — sit down" }),
    ended: t({ zh: "这盘下完了", en: "Game over" }),
    toMove: t({ zh: "轮到他走", en: "to move" }),
    watch: t({ zh: "去观战", en: "Watch" }),
    sit: t({ zh: "去坐下", en: "Sit down" }),
    thumb: insert(
      t({
        zh: "{{red}} 对 {{black}}：现在的棋盘",
        en: "{{red}} vs {{black}}: the board now",
      })
    ),
    empty: t({
      zh: "现在没有公开的对局。开一局，让大家来看吧！",
      en: "No public games right now. Start one and let people watch!",
    }),
    emptyVariant: t({
      zh: "这个棋种暂时没有正在下的对局",
      en: "No live games of this kind right now",
    }),
    createRoom: t({ zh: "开个房间", en: "Open a room" }),
    playAi: t({ zh: "和电脑下一盘", en: "Play the computer" }),
    error: t({
      zh: "列表暂时打不开，过一会儿再试试",
      en: "Couldn't load the list — try again in a moment",
    }),
    retry: t({ zh: "再试一次", en: "Try again" }),
  },
} satisfies Dictionary;

export default liveGamesContent;
