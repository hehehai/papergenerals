import { type Dictionary, t } from "intlayer";

const notFoundContent = {
  key: "not-found-page",
  content: {
    pieceLabel: t({
      zh: "迷路的小兵",
      en: "A lost little soldier",
      ja: "迷子の小さな駒",
    }),
    whereAmI: t({ zh: "这是哪儿…", en: "Where am I…", ja: "ここはどこ…" }),
    title: t({
      zh: "这步棋走丢了",
      en: "This move got lost",
      ja: "このページは迷子になりました",
    }),
    body: t({
      zh: "小兵过了河就回不了头——你要找的页面也不在这儿，可能被移走了，或者链接写错了。",
      en: "Once a soldier crosses the river, there’s no going back — and the page you’re looking for isn’t here either. It may have moved, or the link has a typo.",
      ja: "お探しのページは見つかりませんでした。移動されたか、URL に誤りがあるかもしれません。",
    }),
    home: t({ zh: "回首页", en: "Back home", ja: "トップへ戻る" }),
    playComputer: t({
      zh: "和电脑下一盘",
      en: "Play the computer",
      ja: "AI と一局指す",
    }),
    meta: {
      title: t({
        zh: "页面不存在",
        en: "Page not found",
        ja: "ページが見つかりません",
      }),
      description: t({
        zh: "你要找的页面不存在。",
        en: "The page you’re looking for doesn’t exist.",
        ja: "お探しのページは見つかりませんでした。トップページや AI 対戦からお楽しみください。",
      }),
    },
  },
} satisfies Dictionary;

export default notFoundContent;
