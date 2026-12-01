import { type Dictionary, t } from "intlayer";

const aboutPageContent = {
  key: "about-page",
  content: {
    meta: {
      title: t({ zh: "关于我们：免费手绘象棋与国际象棋", en: "About" }),
      description: t({
        zh: "纸上谈兵（Paper Generals）是什么：免费的手绘中国象棋和国际象棋网站，可以约朋友对弈、和电脑练习、跟新手教程学规则、亲手画棋子，能装到桌面、离线玩。",
        en: "What Paper Generals (纸上谈兵) is and who makes it: a free, hand-drawn chess and xiangqi site. Play friends or the computer, learn, draw your pieces.",
      }),
      ogAlt: t({
        zh: "纸上谈兵：笔记本纸上的中国象棋和国际象棋棋盘，旁边贴着手绘的棋子小人",
        en: "Paper Generals: chess and xiangqi boards on notebook paper, with hand-drawn piece characters",
      }),
    },
    titlePrefix: t({ zh: "关于", en: "About" }),
    subtitle: t({
      zh: "Paper Generals · 画在笔记本上的中国象棋和国际象棋",
      en: "纸上谈兵 · Chinese chess and chess drawn on notebook paper",
    }),
    intro: t({
      zh: "纸上谈兵（英文名 Paper Generals）是一个免费的国际象棋和中国象棋网站，打开网页就能下棋、学棋，首先是做给小朋友和家人的。整个画面画在笔记本纸上：棋盘是铅笔描的格子，棋子是彩色铅笔涂出来的小人——你也可以亲手画一套自己的棋子，然后发一个链接，约朋友来下一盘。",
      en: "Paper Generals (纸上谈兵 in Chinese) is a free website for playing and learning chess and xiangqi (Chinese chess), made for kids and families first. Everything is drawn on a page of a notebook: the board is a grid traced in pencil and the pieces are little colored-pencil characters — you can even draw a whole set yourself, then send a friend a link and play a game.",
    }),
    howTitle: t({ zh: "怎么玩", en: "How to play" }),
    how: {
      friendsTitle: t({ zh: "约朋友下一盘", en: "Play a friend" }),
      friendsText: t({
        zh: "开个房间、把链接或房间号发给朋友，点开就能坐下对弈；也可以从房间列表里挑一个等人的房间。",
        en: "Open a room and send your friend the link or the room code — one tap and they’re sitting across the board. Or pick a waiting room from the room list.",
      }),
      drawTitle: t({ zh: "画自己的棋子", en: "Draw your own pieces" }),
      drawText: t({
        zh: "在棋子工坊里亲手画出帅、仕、相、马、车、炮、兵，还有国际象棋的后，下棋时它们就站在棋盘上。",
        en: "In the Workshop you can draw every piece — general, advisor, elephant, horse, chariot, cannon and soldier, plus the chess queen — and they stand on the board when you play.",
      }),
      computerTitle: t({ zh: "和电脑练练", en: "Practice with the computer" }),
      learnTitle: t({ zh: "跟小老师学", en: "Learn the rules" }),
      learnText: t({
        zh: "不会下也没关系：两位小老师带配音一步一步教，象棋 19 步、国际象棋 20 步，最后下一盘拿毕业证书。",
        en: "Never played? Two little teachers explain it all out loud — 19 steps for xiangqi, 20 for chess — then you win a game for your certificate.",
      }),
      computerText: t({
        zh: "没人陪的时候，就和电脑下一盘；登录后，每一盘的胜负都会记进战绩里。",
        en: "Nobody around? Play the computer. Log in and every win and loss goes into your record.",
      }),
    },
    facts: {
      title: t({ zh: "一眼看懂", en: "At a glance" }),
      rows: [
        {
          label: t({ zh: "名字", en: "Name" }),
          value: t({
            zh: "纸上谈兵，英文名 Paper Generals",
            en: "Paper Generals (纸上谈兵 in Chinese)",
          }),
        },
        {
          label: t({ zh: "能下什么", en: "Games" }),
          value: t({
            zh: "中国象棋、国际象棋",
            en: "Chess and xiangqi (Chinese chess)",
          }),
        },
        {
          label: t({ zh: "怎么玩", en: "Ways to play" }),
          value: t({
            zh: "发链接约朋友对弈；和电脑下（四个难度）；跟新手教程学规则；在工坊里画自己的棋子",
            en: "Play a friend with a link; play the computer (four levels); learn with beginner lessons; draw your own pieces in the Workshop",
          }),
        },
        {
          label: t({ zh: "价格", en: "Price" }),
          value: t({
            zh: "免费；只有 AI 润色需要登录，每天有次数限制",
            en: "Free; only AI touch-up needs an account and has a daily limit",
          }),
        },
        {
          label: t({ zh: "在哪儿玩", en: "Where" }),
          value: t({
            zh: "浏览器里（手机、平板、电脑），不用下载；可以装到桌面，打开过一次以后人机对战和学过的课能离线玩",
            en: "In the browser on phones, tablets and computers — nothing to download. Installable; after the first visit, computer games and lessons you’ve opened work offline",
          }),
        },
        {
          label: t({ zh: "语言", en: "Languages" }),
          value: t({ zh: "中文、英文", en: "English and Chinese" }),
        },
        {
          label: t({ zh: "账号", en: "Account" }),
          value: t({
            zh: "不注册也能当游客玩；登录后可以保存战绩和画的棋子",
            en: "Not needed — play as a guest; log in to keep your record and your pieces",
          }),
        },
        {
          label: t({ zh: "作者", en: "Made by" }),
          value: t({
            zh: "hehehai（GitHub：hehehai，X：@York_981，邮箱：york@papergenerals.com）",
            en: "hehehai (GitHub: hehehai, X: @York_981, email: york@papergenerals.com)",
          }),
        },
        {
          label: t({ zh: "上线", en: "Online since" }),
          value: t({ zh: "2026 年 10 月", en: "October 2026" }),
        },
        {
          label: t({ zh: "适合谁", en: "Who it’s for" }),
          value: t({
            zh: "小朋友和家长，想学下棋或者想轻松下一盘的大人",
            en: "Kids and parents, and grown-ups who want to learn or just enjoy a relaxed game",
          }),
        },
      ],
      faq: t({
        zh: "还有疑问？看看常见问题 →",
        en: "More questions? Read the FAQ →",
      }),
    },
    note: t({
      zh: "有问题或建议？欢迎写张小纸条告诉我们 ✎",
      en: "Questions or ideas? Pass us a little note ✎",
    }),
    feedback: t({ zh: "意见反馈", en: "Send feedback" }),
    /**
     * 「作者」 (/about#maker): the Person of the structured data and the
     * byline of the content pages link here. Only public facts (threads/45).
     */
    maker: {
      title: t({ zh: "作者", en: "The maker" }),
      who: t({
        zh: "纸上谈兵由独立开发者 hehehai 制作和维护，2026 年 10 月 20 日上线。在 GitHub（hehehai）和 X（@York_981）上可以找到作者，也可以在那里公开留言；想私下联系，写信到 york@papergenerals.com。",
        en: "Paper Generals is made and run by hehehai, an independent developer, and went online on October 20, 2026. You can find the maker on GitHub (hehehai) and X (@York_981), and say hello there in public; to write privately, email york@papergenerals.com.",
      }),
      why: t({
        zh: "为什么做：想法很简单，把中国象棋和国际象棋画在笔记本纸上，让学棋、下棋像和朋友在纸上涂涂画画一样轻松。它首先是做给小朋友和家长的，也欢迎想轻松下一盘的大人；所以免费、不用下载，不注册也能玩。发一个房间链接就能约人来下，爷爷奶奶和孙子孙女不在一个城市，也能下一盘。",
        en: "Why: the idea is simple — chess and xiangqi drawn on a page of a notebook, so that learning and playing feel as easy as doodling with a friend. It is made for kids and parents first, and for any grown-up who wants a relaxed game — so it is free, nothing to download, and no account needed. A room link is all a friend needs to join, so a grandparent and a grandchild can play from different cities.",
      }),
      how: t({
        zh: "怎么做的：棋子角色、贴纸和涂鸦都是用代码一笔一笔「画」出来的彩铅风格，没有用现成的图片；它们的造型和绘制代码都由 AI 编写，作者审定。两种棋的电脑对手是为本站写的引擎，小老师的配音用语音合成生成，音效来自免费的 CC0 素材，网站运行在 Cloudflare 上。网站的代码大多由 AI 编写，作者负责设计、审定和维护，并已在 GitHub（github.com/hehehai/papergenerals）以 Apache-2.0 协议开源。",
        en: "How it’s made: the piece characters, stickers and doodles are drawn in code, stroke by stroke, in colored pencil style, with no stock pictures; their designs and drawing code were written by AI and reviewed by the maker. The computer opponents for both games are engines written for the site, the teachers’ voices are made with text-to-speech, the sound effects are free CC0 recordings, and the site runs on Cloudflare. Most of the site's code was written by AI; the maker designs, reviews and runs it, and the code is open source on GitHub (github.com/hehehai/papergenerals) under Apache-2.0.",
      }),
      checks: t({
        zh: "棋理怎么核对：合不合规则，以网站下棋用的走法生成器为准，规则页、杀法、名局和每道题的每一步都用它检查过。页面上说一步棋「好」或「不好」的地方，国际象棋用 Stockfish 核对，中国象棋用 Pikafish 和象棋云库（chessdb.cn）核对，不用本站人机对战的引擎；历史事实至少对照两个来源。发现错误，请写信到 york@papergenerals.com。",
        en: "How the chess is checked: what is legal comes from the move generator our games run on, and every move on the rules, checkmate and famous-game pages and in every puzzle is checked with it. Wherever a page calls a move good or bad, chess is checked with Stockfish and xiangqi with Pikafish and the chessdb.cn cloud library, not with the engine behind the site's computer opponent. Historical facts are checked against at least two sources. Spotted a mistake? Write to york@papergenerals.com.",
      }),
      links: t({ zh: "作者的主页：", en: "The maker’s pages:" }),
      repo: t({ zh: "开源仓库", en: "GitHub repo" }),
      legal: t({
        zh: "隐私政策",
        en: "Privacy policy",
      }),
      terms: t({ zh: "服务条款", en: "Terms of service" }),
      press: t({
        zh: "媒体素材（简介、logo、截图）",
        en: "Press kit (descriptions, logo, screenshots)",
      }),
    },
  },
} satisfies Dictionary;

export default aboutPageContent;
