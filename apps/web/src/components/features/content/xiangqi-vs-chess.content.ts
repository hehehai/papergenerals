import { type Dictionary, t } from "intlayer";

/**
 * /xiangqi-vs-chess 象棋和国际象棋的区别 (docs/内容页开发.md). Rules as
 * packages/game plays them; history only as the sources say it (Wikipedia
 * 「Xiangqi」 History, after Murray 1913 and Cazaux & Knowlton 2017).
 * Draft, to be reviewed (threads/6.md 人工审阅清单).
 */
const xiangqiVsChessPage = {
  key: "xiangqi-vs-chess-page",
  content: {
    meta: {
      title: t({
        zh: "中国象棋和国际象棋有什么区别？一张表看懂",
        en: "Xiangqi vs chess: the differences",
      }),
      description: t({
        zh: "中国象棋和国际象棋哪里不一样？棋盘、棋子、走法、困毙和逼和、和棋规则一张表对比，再讲讲先学哪个、会了一种怎么学另一种。适合孩子、家长和新手。",
        en: "How does xiangqi (Chinese chess) differ from chess? Board, pieces, moves, stalemate and draws side by side — and which one to learn first.",
      }),
      ogAlt: t({
        zh: "中国象棋和国际象棋的开局局面并排对比",
        en: "Xiangqi and chess starting positions side by side",
      }),
    },
    title: t({
      zh: "中国象棋和国际象棋有什么区别？",
      en: "Xiangqi vs Chess: What's the Difference?",
    }),
    lead: t({
      zh: "**简单说：**两种棋都是两个人对下、目标都是抓住对方的「王」，很多棋子也像亲戚。但象棋的棋子站在**线上**，有**河**和**九宫**，还有会「跳着打」的**炮**；国际象棋的棋子站在**格子里**，有最厉害的**后**，兵走到底还能**变身**。下面先看一张表，再一条一条讲。",
      en: "**In short:** both are two-player battles where you try to trap the other side's king, and many pieces are clearly relatives. But in xiangqi the pieces stand **on the lines**, there is a **river** and a **palace**, and the **Cannon** captures by jumping. In chess the pieces stand **in the squares**, the mighty **queen** rules the board, and pawns can **promote**. First a table, then the differences one by one.",
    }),
    tableTitle: t({ zh: "一张表看懂", en: "At a glance" }),
    columns: {
      xiangqi: t({ zh: "中国象棋", en: "Xiangqi" }),
      chess: t({ zh: "国际象棋", en: "Chess" }),
    },
    rows: [
      {
        topic: t({ zh: "棋盘", en: "Board" }),
        xiangqi: t({
          zh: "9 条竖线 × 10 条横线，棋子在交叉点上（90 个点）",
          en: "9 × 10 lines; pieces on the 90 points where lines cross",
        }),
        chess: t({
          zh: "8 × 8 = 64 个格子，棋子在格子里",
          en: "8 × 8 = 64 squares; pieces inside the squares",
        }),
      },
      {
        topic: t({ zh: "特别的地方", en: "Special areas" }),
        xiangqi: t({
          zh: "中间有「河」，两边各有一个「九宫」",
          en: "A river across the middle and a palace for each side",
        }),
        chess: t({ zh: "没有", en: "None" }),
      },
      {
        topic: t({ zh: "谁先走", en: "Who moves first" }),
        xiangqi: t({ zh: "红方", en: "Red" }),
        chess: t({ zh: "白方", en: "White" }),
      },
      {
        topic: t({ zh: "每方的子", en: "Pieces per side" }),
        xiangqi: t({
          zh: "16 个：帅、仕×2、相×2、马×2、车×2、炮×2、兵×5",
          en: "16: General, 2 Advisors, 2 Elephants, 2 Horses, 2 Chariots, 2 Cannons, 5 Soldiers",
        }),
        chess: t({
          zh: "16 个：王、后、车×2、象×2、马×2、兵×8",
          en: "16: king, queen, 2 rooks, 2 bishops, 2 knights, 8 pawns",
        }),
      },
      {
        topic: t({ zh: "只有它有", en: "Only here" }),
        xiangqi: t({
          zh: "炮（吃子要隔一个子跳过去）、仕",
          en: "The Cannon (captures by jumping one piece) and the Advisors",
        }),
        chess: t({
          zh: "后（横竖斜都能走很远）",
          en: "The queen (any distance in eight directions)",
        }),
      },
      {
        topic: t({ zh: "马", en: "Horse / knight" }),
        xiangqi: t({
          zh: "走「日」，会被「蹩马腿」挡住",
          en: "L-shaped, but can be blocked (the hobbled leg)",
        }),
        chess: t({
          zh: "走 L 形，能跳过任何棋子",
          en: "L-shaped and jumps over anything",
        }),
      },
      {
        topic: t({ zh: "象 / 相", en: "Elephant / bishop" }),
        xiangqi: t({
          zh: "相：斜走两格，不能过河，会被「塞象眼」",
          en: "Elephant: exactly two points diagonally, never across the river",
        }),
        chess: t({
          zh: "象：斜线走多远都行",
          en: "Bishop: any distance diagonally",
        }),
      },
      {
        topic: t({ zh: "王 / 帅", en: "King / General" }),
        xiangqi: t({
          zh: "只在九宫里走一格；两个将帅不能照面",
          en: "One point at a time, never leaves the palace; the two Generals may not face each other",
        }),
        chess: t({
          zh: "哪里都能去，一次一格；有「王车易位」",
          en: "Anywhere, one square at a time; can castle",
        }),
      },
      {
        topic: t({ zh: "兵 / 卒", en: "Soldier / pawn" }),
        xiangqi: t({
          zh: "走法和吃法一样：没过河只能向前，过河后也能横走、横吃；走到底不变",
          en: "Moves and captures the same way: forward, and sideways too after the river; never promotes",
        }),
        chess: t({
          zh: "直走斜吃；第一步可走两格；走到底升变；吃过路兵",
          en: "Moves straight, captures diagonally; two squares on its first move; promotes; en passant",
        }),
      },
      {
        topic: t({ zh: "一步也走不了", en: "No legal move" }),
        xiangqi: t({ zh: "**输**（困毙）", en: "**A loss**" }),
        chess: t({ zh: "**和棋**（逼和）", en: "**A draw** (stalemate)" }),
      },
      {
        topic: t({ zh: "反复走同样的棋", en: "Repeating moves" }),
        xiangqi: t({
          zh: "一直将军（长将）的一方判负",
          en: "A side that keeps checking (perpetual check) loses",
        }),
        chess: t({
          zh: "同一局面出现三次可以和棋，长将也算和",
          en: "Threefold repetition is a draw — perpetual check included",
        }),
      },
      {
        topic: t({ zh: "记谱", en: "Writing moves" }),
        xiangqi: t({ zh: "炮二平五、马8进7", en: "C2.5, H8+7 (WXF notation)" }),
        chess: t({ zh: "e4、Nf3、O-O", en: "e4, Nf3, O-O (algebraic)" }),
      },
    ],
    sections: [
      {
        id: "family",
        heading: t({ zh: "它们是亲戚吗？", en: "Are they related?" }),
        paragraphs: [
          t({
            zh: "很可能是。多数研究棋史的学者认为，象棋和国际象棋都和古印度一种叫「恰图兰卡」的棋有关系：车、马、象、兵这些子，两边都能找到。也有一些学者认为象棋是在中国自己发展起来的，这个问题到今天还有争论。",
            en: "Most likely. The view of most chess historians is that both games grew from chaturanga, an ancient Indian game — that is why chariots (rooks), horses, elephants and soldiers turn up on both sides. Some historians argue that xiangqi began in China instead; the question is still debated.",
          }),
          t({
            zh: "能确定的是：现在能找到的、讲到象棋走法的最早记载出自唐朝（牛僧孺《玄怪录》里的《岑顺》），那时的象棋和今天还不完全一样，到南宋才基本定型。棋盘中间的「楚河　汉界」，常被拿来讲秦末楚汉相争的故事。",
            en: "What is certain: the oldest surviving account of how the pieces moved comes from a Tang-dynasty story (“Cen Shun” in Niu Sengru's Xuanguai lu). The game then was not quite today's; it took its present form by the Southern Song dynasty. And the words in the river, 楚河 漢界 (“Chu River, Han Border”), recall the war between the states of Chu and Han over 2,000 years ago.",
          }),
          t({
            zh: "两种棋各自的故事——印度的恰图兰卡怎么变成国际象棋，唐朝的故事、宋朝的炮和河怎么变成象棋，还有「谁更早」的不同看法——写在[国际象棋的历史](/history-of-chess)和[中国象棋的历史](/history-of-xiangqi)里。",
            en: "Each game's own story — how India's chaturanga became chess, and how a Tang-dynasty tale, Song-era cannons and a river became xiangqi, with the different views on which came first — is told in [the history of chess](/history-of-chess) and [the history of xiangqi](/history-of-xiangqi).",
          }),
        ],
      },
      {
        id: "board",
        heading: t({
          zh: "棋盘：线上和格子里",
          en: "The board: on the lines or in the squares",
        }),
        paragraphs: [
          t({
            zh: "这是第一眼就能看出来的区别：**象棋的子站在线的交叉点上，国际象棋的子站在格子里**。象棋棋盘中间那条空白的河，管着相（不能过河）和兵（过了河才能横走）；两头的九宫，管着帅和仕（不能出宫）。国际象棋的棋盘上没有这些「地形」，每个子都能跑遍全盘。",
            en: "The first thing you notice: **xiangqi pieces stand where the lines cross, chess pieces stand inside the squares.** Xiangqi's board also has terrain: the river stops the Elephants and lets Soldiers turn sideways once across, and the palaces keep the General and Advisors at home. A chess board has no terrain; every piece can roam the whole board.",
          }),
        ],
      },
      {
        id: "pieces",
        heading: t({
          zh: "棋子：长得像，脾气不一样",
          en: "Pieces: similar faces, different habits",
        }),
        paragraphs: [
          t({
            zh: "**车**在两种棋里一模一样，都是直线走到底。**马**都走「日」字（L 形），可象棋的马会被「蹩腿」，国际象棋的马能跳过任何子。",
            en: "The **Chariot** and the **rook** move exactly the same way. The **Horse** and the **knight** both move in an L — but a xiangqi Horse can have its leg blocked, while a chess knight jumps over anything.",
          }),
          t({
            zh: "**象和相**差得最远：国际象棋的象斜线走多远都行，象棋的相只能走「田」字、守在自家。**王和帅**也不一样：国际象棋的王能走遍全盘，还能和车「易位」；象棋的帅一辈子待在九宫里。",
            en: "The **bishop** and the **Elephant** are the most different: a bishop sweeps the whole diagonal, an Elephant takes two diagonal points and never leaves home. The **king** may go anywhere and can castle; the **General** spends its whole life in the palace.",
          }),
          t({
            zh: "每种棋都有一个对方没有的「明星」：象棋的**炮**要隔着一个子才能吃子；国际象棋的**后**横竖斜都能走，是全盘最强的子。",
            en: "Each game has a star the other lacks: xiangqi's **Cannon**, which must jump over exactly one piece to capture, and chess's **queen**, the strongest piece in chess.",
          }),
        ],
      },
      {
        id: "pawns",
        heading: t({
          zh: "兵：一个会变身，一个会拐弯",
          en: "Pawns: one transforms, one turns sideways",
        }),
        paragraphs: [
          t({
            zh: "国际象棋的兵**直着走、斜着吃**，第一步能走两格，走到底能**升变**成后（还有「吃过路兵」这条特别的规则）。象棋的兵**怎么走就怎么吃**：没过河只能向前，过了河还可以横着走、横着吃，走到底**不会变**，只能横着走。",
            en: "A chess pawn **moves straight but captures diagonally**, may take two steps on its first move, **promotes** at the far end (and has the special en passant capture). A xiangqi Soldier **captures the same way it moves**: forward, and sideways too once across the river; it **never changes** — at the far end it can only walk sideways.",
          }),
        ],
      },
      {
        id: "ending",
        heading: t({
          zh: "怎么赢、怎么和：最容易搞混的地方",
          en: "Winning and drawing: the easy-to-mix-up part",
        }),
        paragraphs: [
          t({
            zh: "两种棋都是**将死**对方就赢。最容易弄错的是「**一步也走不了**」：象棋里这叫困毙，**算输**；国际象棋里这叫逼和，**算和**。所以会下象棋的人学国际象棋，很容易在快赢的时候把对方「逼和」了（怎么避免见[逼和](/rules/chess/stalemate)）。",
            en: "In both games **checkmate** wins. The classic mix-up is **having no legal move**: in xiangqi that **loses**, in chess it is stalemate, **a draw**. Xiangqi players learning chess can easily throw away a won game by stalemating the opponent! (Here is [how to avoid stalemate](/rules/chess/stalemate).)",
          }),
          t({
            zh: "和棋的规矩也不同：象棋**不许一直将军逼和**（单方长将判负）；国际象棋里同一局面反复出现就是和棋，一直将军（长将）是很常见的保和办法。我们网站的具体判法，见[中国象棋规则](/rules/xiangqi#draw)和[国际象棋规则](/rules/chess#draw)。",
            en: "Draw rules differ too. Xiangqi **forbids forcing a draw by endless checks** (a side that keeps checking loses); in chess a repeated position is simply a draw, and perpetual check is a common way to save a game. How our site rules exactly: see [xiangqi rules](/rules/xiangqi#draw) and [chess rules](/rules/chess#draw).",
          }),
        ],
      },
      {
        id: "first",
        heading: t({ zh: "先学哪一个？", en: "Which should I learn first?" }),
        paragraphs: [
          t({
            zh: "没有标准答案。**家里有人会下哪个，就先学哪个**——有人陪着下，学得最快。想参加学校的社团或比赛，就看那里下的是哪种。",
            en: "There's no single answer. **Start with the one someone at home already plays** — having a partner is what makes kids improve. If there is a school club or a tournament nearby, start with the game they play.",
          }),
          t({
            zh: "两种棋的基本道理是相通的：**先把子走出来、保护好自己的王、几个子一起进攻**。学会一种，另一种的规则很快就能上手，难的是改掉「习惯」（比如会下国际象棋的人，下象棋时总想让马跳过别的子）。",
            en: "The big ideas carry over: **get your pieces out, keep your king safe, attack with several pieces together.** Once you know one game, you can pick up the other's rules quickly; the hard part is unlearning habits (like expecting a Horse to jump over pieces).",
          }),
          t({
            zh: "带孩子入门的具体办法（几岁开始、先学什么、怎么陪练）见[少儿象棋入门](/xiangqi-for-kids)和[家长指南](/for-parents)。",
            en: "For getting a child started (what age, what first, how to practise together), see [xiangqi for kids](/xiangqi-for-kids) and our [parents' guide](/for-parents).",
          }),
        ],
      },
      {
        id: "try",
        heading: t({ zh: "两种都试试", en: "Try both" }),
        paragraphs: [
          t({
            zh: "纸上谈兵两种棋都能下，而且都有小老师带的入门课：[中国象棋入门](/learn/xiangqi)（19 步）和[国际象棋入门](/learn/chess)（20 步），每一步都要你亲手走。学完可以[和电脑下](/ai)，或者在[首页](/)开个房间，把链接发给朋友。",
            en: "Paper Generals has both games, each with a lesson led by two little teachers: [Learn xiangqi](/learn/xiangqi) (19 steps) and [Learn chess](/learn/chess) (20 steps), where you move every piece yourself. Then [play the computer](/ai) or open a room on the [home page](/) and send the link to a friend.",
          }),
          t({
            zh: "想看完整的规则：[中国象棋规则](/rules/xiangqi)、[国际象棋规则](/rules/chess)，以及同样好玩、吃子还能打回棋盘的[日本将棋规则](/rules/shogi)。想把三种世界象棋放在一起看区别，可以看[日本将棋 vs 国际象棋 vs 中国象棋](/shogi-vs-chess)。想看高手怎么下：[名局](/games)里两种棋都有，比如国际象棋的[歌剧院对局](/games/chess/opera-game)。",
            en: "Full rules: [how to play xiangqi](/rules/xiangqi), [how to play chess](/rules/chess), and [how to play shogi](/rules/shogi) (where captured pieces drop back onto the board!). For all three games side by side, see [Shogi vs Chess vs Xiangqi](/shogi-vs-chess). And to watch the masters: the [famous games](/games) page has both, starting with [the Opera Game](/games/chess/opera-game).",
          }),
        ],
      },
    ],
    figures: {
      "xiangqi-start": {
        alt: t({
          zh: "中国象棋开局：棋子在线的交叉点上，中间有河",
          en: "Xiangqi starting position: pieces on the points, a river across the middle",
        }),
        caption: t({ zh: "中国象棋：站在线上", en: "Xiangqi: on the lines" }),
      },
      "chess-start": {
        alt: t({
          zh: "国际象棋开局：棋子在 64 个格子里",
          en: "Chess starting position: pieces in the 64 squares",
        }),
        caption: t({ zh: "国际象棋：站在格子里", en: "Chess: in the squares" }),
      },
    },
  },
} satisfies Dictionary;

export default xiangqiVsChessPage;
