import { type Dictionary, t } from "intlayer";

/**
 * What the server sends for the pages that draw on the client only
 * (人机对战, 棋子工坊, the two lessons): a heading and a short summary under
 * the loader, readable without JavaScript (search and AI crawlers), until
 * the page itself is up. Keep it true to the page (docs/SEO.md); also used
 * in /llms-full.txt.
 */
const pageIntroContent = {
  key: "page-intro",
  content: {
    links: {
      home: t({ zh: "首页", en: "Home" }),
      ai: t({ zh: "人机对战", en: "Play the computer" }),
      learn: t({ zh: "学下棋", en: "Learn" }),
      workshop: t({ zh: "棋子工坊", en: "Workshop" }),
      faq: t({ zh: "常见问题", en: "FAQ" }),
    },
    ai: {
      title: t({ zh: "人机对战", en: "Play the computer" }),
      lead: t({
        zh: "和纸上的小电脑下一盘中国象棋或国际象棋。",
        en: "Play xiangqi (Chinese chess) or chess against the little paper computer.",
      }),
      points: [
        t({
          zh: "选好下什么棋、难度、执子和计时，点「开局！」就开始。",
          en: "Pick the game, the level, your side and the clock, then tap “Let’s play!”.",
        }),
        t({
          zh: "四个难度：新手、普通、高手、大师。",
          en: "Four levels: Beginner, Normal, Expert and Master.",
        }),
        t({
          zh: "随时悔棋、要提示。",
          en: "Take back moves and ask for hints any time.",
        }),
        t({
          zh: "可以选先手、后手或随机，也可以计时。",
          en: "Move first, second or let it pick; play with or without a clock.",
        }),
        t({
          zh: "没下完的那一盘会自动保存，回来接着下。",
          en: "An unfinished game is saved — come back and carry on.",
        }),
        t({
          zh: "电脑在你的浏览器里思考；打开过一次以后，没网也能下。",
          en: "The computer thinks inside your browser; after your first visit it works offline too.",
        }),
      ],
    },
    workshop: {
      title: t({ zh: "棋子工坊", en: "Piece Workshop" }),
      lead: t({
        zh: "亲手画一套自己的棋子，下棋时它们就像纸片立牌一样站在 3D 棋盘上。",
        en: "Draw your own set of pieces — in games they stand on the 3D board like paper cut-outs.",
      }),
      points: [
        t({
          zh: "一笔一笔画出每一种棋子，中国象棋和国际象棋共用一套。",
          en: "Draw every piece stroke by stroke; one set works for both xiangqi and chess.",
        }),
        t({
          zh: "贴贴纸、换叫声，或者挑一套现成的角色套装。",
          en: "Add stickers and sounds, or pick a ready-made character set.",
        }),
        t({
          zh: "边画边看 3D 预览。",
          en: "See it in 3D while you draw.",
        }),
        t({
          zh: "登录后可以让 AI 把线稿润色成彩铅插画（每天有次数）。",
          en: "Logged in, AI can turn your sketch into a colored-pencil picture (a few a day).",
        }),
        t({
          zh: "不登录也能画，存在这台设备上；登录后保存到账号。",
          en: "No account needed: your set is kept on this device, or in your account once you log in.",
        }),
      ],
    },
    outlineTitle: t({ zh: "课程内容", en: "What’s inside" }),
    xiangqi: {
      title: t({ zh: "中国象棋新手教程", en: "Learn Xiangqi (Chinese chess)" }),
      lead: t({
        zh: "两位小老师豆豆和米粒一步一步教你下中国象棋：一共 19 步，每一步都有配音，有讲解、练习和小测验。",
        en: "Two little teachers, Doudou and Mili, teach you xiangqi step by step: 19 steps, every one voiced, with explanations, practice and quizzes.",
      }),
      outline: [
        t({
          zh: "认识棋盘：楚河汉界、九宫，红先黑后。",
          en: "The board: the river, the palaces, Red moves first.",
        }),
        t({
          zh: "认识棋子：帅、仕、相、马、车、炮、兵怎么走（马走日、相走田、炮隔子打）。",
          en: "The pieces: how the general, advisor, elephant, horse, chariot, cannon and soldier move.",
        }),
        t({
          zh: "规则：将军、应将、将帅不能见面、将死、困毙。",
          en: "The rules: check, getting out of check, the generals must not meet, checkmate, no moves left.",
        }),
        t({
          zh: "小练习：三道一步杀。",
          en: "Puzzles: three mates in one.",
        }),
        t({
          zh: "毕业实战：和教学电脑下一盘，赢了拿毕业证书。",
          en: "Graduation: win a game against the teaching computer for your certificate.",
        }),
      ],
    },
    chess: {
      title: t({ zh: "国际象棋新手教程", en: "Learn chess for beginners" }),
      lead: t({
        zh: "两位小老师豆豆和米粒一步一步教你下国际象棋：一共 20 步，每一步都有配音，有讲解、练习和小测验。",
        en: "Two little teachers, Doudou and Mili, teach you chess step by step: 20 steps, every one voiced, with explanations, practice and quizzes.",
      }),
      outline: [
        t({
          zh: "认识棋盘：摆好棋子，白方先走。",
          en: "The board: setting up, White moves first.",
        }),
        t({
          zh: "认识棋子：王、车、象、后、马、兵怎么走。",
          en: "The pieces: how the king, rook, bishop, queen, knight and pawn move.",
        }),
        t({
          zh: "规则：王车易位、吃过路兵、升变、将军、应将、将死、逼和。",
          en: "The rules: castling, en passant, promotion, check, getting out of check, checkmate, stalemate.",
        }),
        t({
          zh: "小练习：三道一步杀（底线杀、王后杀、闷杀）。",
          en: "Puzzles: three mates in one (back rank, king and queen, smothered mate).",
        }),
        t({
          zh: "毕业实战：和教学电脑下一盘，赢了拿毕业证书。",
          en: "Graduation: win a game against the teaching computer for your certificate.",
        }),
      ],
    },
  },
} satisfies Dictionary;

export default pageIntroContent;
