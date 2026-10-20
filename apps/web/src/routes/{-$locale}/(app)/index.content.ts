import { type Dictionary, t } from "intlayer";

/**
 * Home page meta and the 「纸上谈兵是什么？」 section at the bottom of the
 * home page (components/features/game/home/home-facts.tsx), which is also
 * the VideoGame structured data and part of /llms.txt. Its words drawn in
 * the handwriting fonts (title, links) are in the `home` dictionary, whose
 * characters are in the fonts' small "core" subset (docs/性能.md §3.1);
 * these are set in the reading font.
 */
const homePageContent = {
  key: "home-page",
  content: {
    meta: {
      title: t({
        zh: "纸上谈兵 · 手绘中国象棋和国际象棋，免费在线玩",
        en: "Paper Generals · Hand-drawn chess & xiangqi, free online",
      }),
      description: t({
        zh: "画在笔记本上的中国象棋和国际象棋，免费、打开浏览器就能玩：和电脑练、发个链接约朋友对弈、跟小老师一步一步学规则、亲手画棋子。",
        en: "Chess and xiangqi (Chinese chess) on notebook paper. Free in your browser: play the computer or a friend, learn step by step, draw your own pieces.",
      }),
      ogAlt: t({
        zh: "纸上谈兵：笔记本纸上的中国象棋和国际象棋棋盘，旁边贴着手绘的棋子小人",
        en: "Paper Generals: chess and xiangqi boards on notebook paper, with hand-drawn piece characters",
      }),
    },
    facts: {
      intro: t({
        zh: "一个画在笔记本纸上的下棋网站：中国象棋和国际象棋都能下，棋子是彩色铅笔涂出来的小人。",
        en: "A place to play chess and xiangqi (Chinese chess), drawn on notebook paper, with little colored-pencil characters as pieces.",
      }),
      items: [
        {
          title: t({ zh: "免费，不用下载", en: "Free, nothing to install" }),
          text: t({
            zh: "打开浏览器就能玩，手机、平板、电脑都行；不注册也能当游客下。",
            en: "Play in any browser on a phone, tablet or computer. No account needed — play as a guest.",
          }),
        },
        {
          title: t({
            zh: "和朋友，或者和电脑",
            en: "A friend or the computer",
          }),
          text: t({
            zh: "开个房间把链接发给朋友就能对弈；没人陪就和四个难度的电脑练练，能悔棋、要提示。",
            en: "Open a room and send the link to a friend. Or play the computer at four levels, with take-backs and hints.",
          }),
        },
        {
          title: t({ zh: "不会下也没关系", en: "Never played? No problem" }),
          text: t({
            zh: "两位小老师带配音一步一步教：象棋 19 步、国际象棋 20 步，最后下一盘拿毕业证书。",
            en: "Two little teachers explain every rule out loud: 19 steps for xiangqi, 20 for chess, then a game for your certificate.",
          }),
        },
        {
          title: t({
            zh: "装到桌面，没网也能玩",
            en: "Install it, play offline",
          }),
          text: t({
            zh: "可以像 App 一样装到手机桌面；打开过一次以后，人机对战和学过的课没网也能玩。",
            en: "Add it to your home screen like an app. After your first visit, computer games and lessons you’ve opened work offline.",
          }),
        },
      ],
    },
    /** VideoGame structured data (not shown as such). */
    game: {
      genre: t({
        zh: "棋类游戏, 中国象棋, 国际象棋, 益智游戏",
        en: "Board game, Xiangqi, Chess, Puzzle",
      }),
      audience: t({
        zh: "小朋友、家长和刚开始学下棋的人",
        en: "Kids, parents and beginners",
      }),
      features: [
        t({
          zh: "中国象棋和国际象棋",
          en: "Chess and xiangqi (Chinese chess)",
        }),
        t({
          zh: "发链接、房间号或二维码约朋友对弈，可以围观",
          en: "Play friends with a link, a room code or a QR code; spectators welcome",
        }),
        t({
          zh: "人机对战：四个难度，可以悔棋和提示，电脑在浏览器里运行",
          en: "Play the computer at four levels, with take-backs and hints; the engine runs in the browser",
        }),
        t({
          zh: "新手教程：象棋 19 步、国际象棋 20 步，每一步都有配音",
          en: "Beginner lessons with voice: 19 steps for xiangqi, 20 for chess",
        }),
        t({
          zh: "棋子工坊：亲手画棋子、贴贴纸，AI 润色成彩铅插画",
          en: "Workshop: draw your own pieces, add stickers, AI colored-pencil touch-up",
        }),
        t({
          zh: "手绘 3D 棋盘和纸片棋子",
          en: "Hand-drawn 3D board with paper cut-out pieces",
        }),
        t({
          zh: "可以安装（PWA），人机对战和教程能离线玩",
          en: "Installable (PWA); computer games and lessons work offline",
        }),
        t({ zh: "中文和英文", en: "English and Chinese" }),
        t({ zh: "免费，不注册也能玩", en: "Free, no account needed" }),
      ],
    },
  },
} satisfies Dictionary;

export default homePageContent;
