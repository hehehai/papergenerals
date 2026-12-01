import { type Dictionary, t } from "intlayer";

/**
 * /rules/xiangqi 中国象棋规则 (docs/内容页开发.md). What 「纸上谈兵怎么判」
 * says must match packages/game (xiangqi/game.ts: repetition, perpetual
 * check, 60 moves without a capture, no legal move = loss). Draft, to be
 * reviewed (threads/6.md 人工审阅清单).
 */
const rulesXiangqiPage = {
  key: "rules-xiangqi-page",
  content: {
    meta: {
      title: t({
        zh: "中国象棋规则：棋盘、七种棋子怎么走、怎么算赢",
        en: "How to Play Xiangqi (Chinese Chess): Rules",
      }),
      description: t({
        zh: "给孩子和新手的中国象棋规则：棋盘和九宫、帅仕相马车炮兵怎么走、蹩马腿和塞象眼、将帅不照面、将死和困毙，以及长将、60 回合不吃子怎么判。配图，一页看懂。",
        en: "Xiangqi (Chinese chess) rules for kids and beginners: the board, how each of the 7 pieces moves, blocked horses, facing generals, checkmate and stalemate.",
      }),
      ogAlt: t({
        zh: "中国象棋规则：手绘棋盘上的棋子走法图",
        en: "Xiangqi rules: diagrams of how the pieces move on a hand-drawn board",
      }),
    },
    title: t({ zh: "中国象棋规则", en: "How to Play Xiangqi (Chinese Chess)" }),
    lead: t({
      zh: "**一句话：**象棋是两个人下的棋，红方先走，两人轮流走一步。谁先把对方的「将」（红方叫「帅」）**将死**，或者让对方**一步棋也走不了**，谁就赢。下面每节讲一件事，都配了图。",
      en: "**In one sentence:** xiangqi is a game for two players. Red moves first, then the players take turns, one move each. You win by **checkmating** the other side's General — or by leaving them **with no legal move at all**. Each part below covers one idea and comes with a diagram.",
    }),
    sections: [
      {
        id: "board",
        heading: t({
          zh: "棋盘：棋子站在线上",
          en: "The board: pieces stand on the lines",
        }),
        paragraphs: [
          t({
            zh: "象棋的棋盘有 **9 条竖线、10 条横线**。棋子放在线和线的交叉点上，不放在格子里——这一点和国际象棋最不一样。",
            en: "A xiangqi board has **9 lines going up and 10 lines going across**. The pieces stand on the points where the lines cross, not inside the squares. That is the first big difference from chess.",
          }),
          t({
            zh: "棋盘中间有一条空白的「**河**」，常写着「楚河　汉界」。上下两边各有一个画着斜线的小方框，叫「**九宫**」，是将帅的家。",
            en: "Across the middle runs an empty band called the **river** (it often says 楚河 漢界, “Chu River, Han Border”). At each end there is a small box with an X drawn in it: the **palace**, home of the General.",
          }),
          t({
            zh: "竖线从每个人自己的右手边数起：红方从右到左是一到九，黑方从右到左是 1 到 9。记棋谱（比如「炮二平五」）就用这些数字。",
            en: "The up-and-down lines are numbered 1 to 9 from each player's own right-hand side. Move notation uses these numbers: on English pages we write moves like C2.5 (the cannon on line 2 moves across to line 5).",
          }),
        ],
      },
      {
        id: "setup",
        heading: t({ zh: "开局怎么摆", en: "Setting up" }),
        paragraphs: [
          t({
            zh: "每方 16 个子：**1 个帅（将）、2 个仕（士）、2 个相（象）、2 个马、2 个车、2 个炮、5 个兵（卒）**。红方在下，黑方在上。",
            en: "Each side has 16 pieces: **1 General, 2 Advisors, 2 Elephants, 2 Horses, 2 Chariots, 2 Cannons and 5 Soldiers**. Red sits at the bottom, Black at the top.",
          }),
          t({
            zh: "红方和黑方有几个棋子名字不一样（帅和将、仕和士、相和象、兵和卒），**走法完全一样**，只是用来分清是谁的。",
            en: "Some pieces have different Chinese characters on the two sides (帅 / 将 for the General, 仕 / 士, 相 / 象, 兵 / 卒) — they **move exactly the same**; the characters just tell you whose piece it is. Our site keeps the characters on English pages too.",
          }),
          t({
            zh: "最底下一排从边到中间是：车、马、相、仕、帅；炮在第三排；兵站在河前面的第四排，隔一个点站一个。",
            en: "The back row, from the edge to the middle, is Chariot, Horse, Elephant, Advisor and General in the centre. The Cannons stand two rows up; the five Soldiers wait on the fourth row, on every other point, just before the river.",
          }),
        ],
      },
      {
        id: "general",
        heading: t({
          zh: "帅（将）和仕（士）：只在九宫里",
          en: "General and Advisors: they stay in the palace",
        }),
        paragraphs: [
          t({
            zh: "**帅**每次沿着线走一格（上下左右），**不能走出九宫**。",
            en: "The **General** moves one point at a time along a line — up, down, left or right — and **never leaves the palace**.",
          }),
          t({
            zh: "**仕**每次沿着九宫里的斜线走一格，也不能出九宫。所以仕一共只有 5 个点可以去。",
            en: "An **Advisor** moves one point along the palace's diagonal lines, and it can't leave the palace either. That gives it only 5 points in the whole game.",
          }),
        ],
      },
      {
        id: "elephant",
        heading: t({
          zh: "相（象）：走「田」字，不过河",
          en: "Elephant: two points diagonally, never across the river",
        }),
        paragraphs: [
          t({
            zh: "**相**每次斜着走两格，像在「田」字里从一角走到对角，所以叫「相走田」。",
            en: "The **Elephant** moves exactly two points diagonally — corner to corner across a 2×2 box.",
          }),
          t({
            zh: "**相不能过河**，只能守在自己这一边。",
            en: "**It can't cross the river**, so it always stays home and defends.",
          }),
          t({
            zh: "如果「田」字中间那个点有棋子（不管是谁的），相就过不去，这叫「**塞象眼**」。图里红相右上方的点有个马，相就去不了那边。",
            en: "If the point in the middle of that box is taken by any piece, the Elephant is blocked (players call it “blocking the elephant's eye”). In the diagram a Horse sits on the middle point to the upper right, so the Elephant can't go that way.",
          }),
        ],
      },
      {
        id: "horse",
        heading: t({
          zh: "马：走「日」字，小心蹩马腿",
          en: "Horse: one straight, one diagonal — watch its leg",
        }),
        paragraphs: [
          t({
            zh: "**马**先直着走一格，再斜着走一格，合起来像个「日」字，所以叫「马走日」。马最多有 8 个地方可以去。",
            en: "The **Horse** moves one point straight, then one point diagonally outward — an L shape, a bit like a knight in chess. A Horse in the open has 8 points to go to.",
          }),
          t({
            zh: "**和国际象棋的马不一样**：如果第一步要走的那个点上有棋子，马就过不去，这叫「**蹩马腿**」。图里黑卒挡住了马的「腿」，马就不能往上跳了（打叉的两个点）。",
            en: "**Unlike a chess knight, it can't jump.** If the point right next to it, in the direction it wants to go, is taken, that way is blocked — the Horse has a “hobbled leg”. In the diagram a black Soldier blocks the Horse's first step upward, so the two crossed points are out of reach.",
          }),
        ],
      },
      {
        id: "chariot",
        heading: t({
          zh: "车：横着竖着，想走多远走多远",
          en: "Chariot: as far as it likes along a line",
        }),
        paragraphs: [
          t({
            zh: "**车**沿着横线或竖线走，几格都行，只是不能跳过别的棋子。车是象棋里最厉害的子，俗话说「一车十子寒」。",
            en: "The **Chariot** moves any distance along a line, up, down, left or right, as long as nothing is in the way. It works like a rook in chess and it is the strongest piece in xiangqi.",
          }),
          t({
            zh: "车走到对方棋子上，就把它吃掉。",
            en: "It captures by moving onto an enemy piece in its path.",
          }),
        ],
      },
      {
        id: "cannon",
        heading: t({
          zh: "炮：平时像车，吃子要「隔一个」",
          en: "Cannon: moves like a Chariot, captures by jumping",
        }),
        paragraphs: [
          t({
            zh: "**炮**不吃子的时候，走法和车一样：横竖直走，不能跳。",
            en: "When it is not capturing, the **Cannon** moves just like a Chariot: any distance along a line, no jumping.",
          }),
          t({
            zh: "炮**吃子的时候必须跳过一个棋子**（谁的都行），这个被跳过的子叫「**炮架**」。中间没有子，或者有两个子，都打不到。图里红炮隔着自己的马，打黑车。",
            en: "To capture, the Cannon **must jump over exactly one piece** — any piece, its own or the enemy's — and land on the piece it takes. With nothing in between, or with two pieces in between, it can't capture. In the diagram the Cannon jumps over its own Horse to take the black Chariot.",
          }),
        ],
      },
      {
        id: "soldier",
        heading: t({
          zh: "兵（卒）：过河以后才能横走",
          en: "Soldier: sideways only after the river",
        }),
        paragraphs: [
          t({
            zh: "**兵**每次只走一格，**永远不能后退**。",
            en: "A **Soldier** moves one point at a time and **never moves backward**.",
          }),
          t({
            zh: "没过河的时候只能往前走；**过了河**以后，可以往前，也可以往左、往右走一格。兵走到底线也不会变成别的棋子。",
            en: "Before it crosses the river it can only go forward. **Once across**, it may also step left or right. A Soldier that reaches the far edge stays a Soldier — there is no promotion in xiangqi.",
          }),
        ],
      },
      {
        id: "flying-general",
        heading: t({
          zh: "将帅不能照面",
          en: "The two Generals must not face each other",
        }),
        paragraphs: [
          t({
            zh: "帅和将如果站在**同一条竖线上，中间一个子都没有**，就叫「照面」。这是不允许的：**谁都不能走出让两个将帅照面的一步**。",
            en: "The two Generals may never stand on **the same line with nothing between them**. **No move may leave them facing each other** — players call this the “flying general” rule.",
          }),
          t({
            zh: "图里两个将帅中间只有一匹黑马，所以这匹马不能走开。高手常常利用这一条，用自己的帅帮忙将死对方，这种杀法叫「[白脸将](/checkmates/xiangqi#bai-lian-jiang)」。",
            en: "In the diagram only a black Horse stands between them, so that Horse is stuck where it is. Good players use this: their own General helps to trap the other one — see the [white-faced general mate](/checkmates/xiangqi#bai-lian-jiang).",
          }),
        ],
      },
      {
        id: "check",
        heading: t({ zh: "将军和应将", en: "Check, and getting out of it" }),
        paragraphs: [
          t({
            zh: "走一步以后，如果下一步就能吃掉对方的将，这就叫「**将军**」。",
            en: "When a move threatens to capture the other side's General next turn, that is **check**.",
          }),
          t({
            zh: "被将军的一方必须马上解围，办法有三个：**把将走开、挡住、或者把将军的子吃掉**（对付炮，还可以把炮架走开，或者再塞一个子进去）。",
            en: "The side in check must deal with it at once, in one of three ways: **move the General away, block the attack, or capture the attacking piece**. Against a Cannon there is a fourth way: move its screen away, or put a second piece in between.",
          }),
          t({
            zh: "任何时候都**不能走一步让自己的将被吃**。在我们的网站上，这样的走法根本走不出来，棋盘会摇摇头。",
            en: "You may **never make a move that leaves your own General open to capture**. On our site such a move simply isn't allowed — the board shakes its head.",
          }),
        ],
      },
      {
        id: "win",
        heading: t({ zh: "怎么算赢", en: "How you win" }),
        paragraphs: [
          t({
            zh: "**将死**：对方被将军，而且怎么走都解不了围。[象棋基本杀法](/checkmates/xiangqi)一页有 10 种常见的将死方法，每种都有一道题。",
            en: "**Checkmate**: the other side is in check and no move gets them out of it. Our page of [basic xiangqi checkmates](/checkmates/xiangqi) shows 10 common ones, each with a puzzle.",
          }),
          t({
            zh: "**困毙**：轮到对方走，但是对方**一步合法的棋都没有**，即使没有被将军，也算输。**这一点和国际象棋相反**：国际象棋里这种情况叫「逼和」，算和棋。",
            en: "**No legal move**: if it is the other side's turn and they have no legal move at all, they lose — even when they are not in check. **This is the opposite of chess**, where the same thing (stalemate) is a draw.",
          }),
          t({
            zh: "另外，对方**认输**，或者限时对局里对方**时间用完**，你也赢了。",
            en: "You also win when the other player **resigns**, or when their **clock runs out** in a timed game.",
          }),
        ],
      },
      {
        id: "draw",
        heading: t({ zh: "怎么算和棋", en: "How a game is drawn" }),
        paragraphs: [
          t({
            zh: "双方都同意，就是和棋。",
            en: "A game is drawn when both players agree to it.",
          }),
          t({
            zh: "同一个局面一次又一次地出现，谁都不肯变，比赛就要裁判来判：通常是和棋。但如果有一方一直在「长将」（每一步都将军），这一方判负；一直「长捉」（每一步都追着对方**没有保护**的子要吃）的一方要改走别的，不改也判负。",
            en: "When the same position keeps coming back because neither player will change, the result depends on why. Usually it is a draw — but a player who keeps checking (perpetual check) loses; a player who keeps chasing an unprotected piece (perpetual chase) must change, or lose. In tournaments the referee decides.",
          }),
          t({
            zh: "很长时间双方都没有吃子，也会判和（下面写了我们网站的具体算法）。",
            en: "A very long stretch without any capture also ends in a draw — how we count it on our site is below.",
          }),
        ],
      },
      {
        id: "official",
        heading: t({ zh: "正式比赛的规则", en: "Tournament rules" }),
        paragraphs: [
          t({
            zh: "正式比赛对「长将、长捉、一将一捉」等情况有很细的规定，这里只讲原则：**不能用同一招一直将军或一直追捉对方的子，逼对方接受和棋**。具体怎么判，以原文和裁判为准：",
            en: "Tournaments have detailed rules for long series of checks and chases. The principle is simple: **you may not keep repeating checks or chases to force a draw.** For the exact wording, read the rulebooks (in Chinese) and follow the referee:",
          }),
          t({
            zh: "中国象棋协会《[中国象棋竞赛规则（2011 年试行版）](https://www.xqbase.com/protocol/rule2011.pdf)》（PDF，象棋巫师网站存档）；亚洲象棋联合会《[亚洲象棋比赛规例](https://www.xqbase.com/protocol/rule_asian.htm)》。",
            en: "the Chinese Xiangqi Association's [Xiangqi Competition Rules (2011 trial edition)](https://www.xqbase.com/protocol/rule2011.pdf) (PDF, kept by xqbase.com) and the Asian Xiangqi Federation's [Asian Xiangqi Rules](https://www.xqbase.com/protocol/rule_asian.htm).",
          }),
        ],
      },
      {
        id: "next",
        heading: t({ zh: "接下来做什么", en: "What to do next" }),
        paragraphs: [
          t({
            zh: "想把棋子的名字和棋盘再看一遍，有一页[象棋棋子一览](/rules/xiangqi/pieces)。规则看完了，最快的学法是**动手走**：跟着小老师上一遍 19 步的[象棋入门课](/learn/xiangqi)，每个棋子都会让你亲手走一走；再去试试[10 种基本杀法](/checkmates/xiangqi)。想看高手怎么下，[名局](/games)里有古谱《橘中秘》的[弃马局](/games/xiangqi/juzhongmi-horse-sacrifice)，13 个回合就分出胜负。",
            en: "For all the pieces' names and the board on one page, see [xiangqi pieces](/rules/xiangqi/pieces). The fastest way to learn the rules is to **move the pieces yourself**: our 19-step [xiangqi lesson](/learn/xiangqi) lets you try every piece with two little teachers. Then have a go at the [10 basic checkmates](/checkmates/xiangqi). To watch strong players, the [famous games](/games) page starts with [a 13-move win from a 1632 book](/games/xiangqi/juzhongmi-horse-sacrifice).",
          }),
          t({
            zh: "准备好了，就[和电脑下一盘](/ai)（有四档难度，可以悔棋），或者回[首页](/)开个房间，把链接发给朋友。会下国际象棋？看看[象棋和国际象棋有什么不一样](/xiangqi-vs-chess)。想知道象棋是怎么来的，读读[中国象棋的历史](/history-of-xiangqi)。开局头几步怎么走，看[象棋开局入门](/openings/xiangqi)。",
            en: "When you feel ready, [play the computer](/ai) (four levels, undo allowed) or open a room on the [home page](/) and send the link to a friend. Already know chess? Read [how xiangqi and chess differ](/xiangqi-vs-chess). Curious where the game came from? Read [the history of xiangqi](/history-of-xiangqi). How to play the first few moves is on [xiangqi openings](/openings/xiangqi).",
          }),
          t({
            zh: "带孩子学？看看[少儿象棋入门](/xiangqi-for-kids)，还可以打印一套[纸棋盘和棋子](/printables)在桌上下，或者打印一张[一页纸速查表](/printables/chess-cheat-sheet)放在棋盘旁边；每个子值几分，看[棋子价值](/chess-piece-values)。",
            en: "Teaching a child? Read [xiangqi for kids](/xiangqi-for-kids), or print a [paper board and pieces](/printables) to play on the table and a [one-page cheat sheet](/printables/chess-cheat-sheet) to keep beside it; what each piece is worth is on [piece values](/chess-piece-values).",
          }),
        ],
      },
    ],
    verdict: {
      title: t({ zh: "纸上谈兵怎么判", en: "How our site decides" }),
      items: [
        t({
          zh: "将死对方，或者对方一步合法的棋都没有（困毙）：赢。",
          en: "Checkmate, or the other side has no legal move: you win.",
        }),
        t({
          zh: "同一个局面出现第三次时：如果这一轮重复里，**只有一方**每一步都在将军（长将），这一方判负；否则判和。",
          en: "When a position appears for the third time: if **only one side** gave check with every one of its moves in that repeating cycle (perpetual check), that side loses; otherwise it is a draw.",
        }),
        t({
          zh: "我们**只判长将，不判长捉**（一直追着对方的子要吃）。长捉在正式比赛里也要判，但规则太细，电脑还判不好。",
          en: "We judge **only perpetual check, not perpetual chase** (repeatedly threatening a piece). Tournaments rule on chases too, but those rules are too subtle to judge automatically.",
        }),
        t({
          zh: "双方连续 **60 个回合**（各走 60 步）都没有吃子：和棋。",
          en: "**60 moves by each side** in a row without any capture: a draw.",
        }),
        t({
          zh: "限时对局里时间用完：输。双方同意：和棋。",
          en: "Running out of time in a timed game: a loss. Both players agree: a draw.",
        }),
      ],
    },
    figures: {
      "xiangqi-start": {
        alt: t({
          zh: "中国象棋开局局面：红方在下、黑方在上，每方 16 个子",
          en: "Xiangqi starting position: Red at the bottom, Black at the top, 16 pieces each",
        }),
        caption: t({ zh: "开局的样子", en: "The starting position" }),
      },
      "xiangqi-palace": {
        alt: t({
          zh: "九宫图：绿框是九宫，蓝点是帅能走的点，橙点是仕能走的点",
          en: "The palace (green box): blue dots where the General can go, an orange dot where the Advisor can go",
        }),
        caption: t({
          zh: "帅和仕都不能出九宫（绿框）",
          en: "General and Advisor never leave the palace (green box)",
        }),
      },
      "xiangqi-elephant": {
        alt: t({
          zh: "相走田：三个橙点可以去，右上方被马塞住象眼，打叉",
          en: "Elephant moves: three orange dots it can reach; the upper-right one is crossed out because a Horse blocks the middle point",
        }),
        caption: t({
          zh: "塞象眼：中间有子就过不去",
          en: "A piece in the middle blocks the Elephant",
        }),
      },
      "xiangqi-horse": {
        alt: t({
          zh: "马走日：橙点是能去的地方，上方两个点因为蹩马腿打叉",
          en: "Horse moves: orange dots it can reach; the two upper points are crossed out because a Soldier blocks its leg",
        }),
        caption: t({
          zh: "蹩马腿：挡住第一步，就跳不过去",
          en: "Block the first step and the Horse can't go there",
        }),
      },
      "xiangqi-rook": {
        alt: t({
          zh: "车走直线：四个箭头一直画到棋盘边",
          en: "Chariot moves: four arrows along the lines to the edges of the board",
        }),
        caption: t({
          zh: "车：直线走到底",
          en: "The Chariot: any distance along a line",
        }),
      },
      "xiangqi-cannon": {
        alt: t({
          zh: "炮隔着自己的马打黑车：蓝圈是炮架，红箭头是吃子",
          en: "The Cannon jumps over its own Horse (blue ring) to capture the black Chariot (red arrow)",
        }),
        caption: t({
          zh: "炮吃子要隔一个「炮架」",
          en: "The Cannon captures by jumping over one piece",
        }),
      },
      "xiangqi-soldier": {
        alt: t({
          zh: "兵：没过河的兵只能向前一格；过河的兵可以向前、向左、向右",
          en: "Soldiers: before the river only one step forward; across the river forward, left or right",
        }),
        caption: t({
          zh: "过了河才能横着走",
          en: "Sideways only after crossing the river",
        }),
      },
      "xiangqi-flying-general": {
        alt: t({
          zh: "将帅在同一条竖线上，中间只有一匹黑马，这匹马不能走开",
          en: "The two Generals on one line with only a black Horse between them: the Horse can't move away",
        }),
        caption: t({
          zh: "马一走开，将帅就照面了",
          en: "If the Horse moves, the Generals would face each other",
        }),
      },
    },
    /** 棋子一览 (rules-page.tsx PieceTable), before the first piece's section. */
    pieces: {
      heading: t({
        zh: "棋子一览",
        en: "The pieces at a glance",
      }),
      intro: t({
        zh: "七种棋子先看一张表，下面每节再一个一个配图讲。棋子的读音、英文叫法、红黑两方的字和繁体写法，见[象棋棋子名称和走法](/rules/xiangqi/pieces)。",
        en: "All seven pieces in one table first; the sections below take them one at a time, with a diagram each. For the pieces' Chinese names, pinyin, other English names and traditional characters, see [xiangqi pieces](/rules/xiangqi/pieces).",
      }),
      caption: t({
        zh: "中国象棋的七种棋子（每方 16 个）",
        en: "The seven xiangqi pieces (16 per side)",
      }),
      columns: {
        piece: t({
          zh: "棋子",
          en: "Piece",
        }),
        count: t({
          zh: "每方几个",
          en: "Per side",
        }),
        move: t({
          zh: "怎么走",
          en: "How it moves",
        }),
        capture: t({
          zh: "限制",
          en: "Limits",
        }),
      },
      rows: [
        {
          type: "K",
          count: "1",
          name: t({
            zh: "帅 / 将",
            en: "General (帅 / 将)",
          }),
          move: t({
            zh: "沿着线走一格（上下左右）",
            en: "One point along a line",
          }),
          capture: t({
            zh: "不能出九宫；两个将帅不能照面",
            en: "Never leaves the palace; must not face the other General",
          }),
        },
        {
          type: "A",
          count: "2",
          name: t({
            zh: "仕 / 士",
            en: "Advisor (仕 / 士)",
          }),
          move: t({
            zh: "沿着九宫的斜线走一格",
            en: "One point along the palace diagonals",
          }),
          capture: t({
            zh: "不能出九宫",
            en: "Never leaves the palace",
          }),
        },
        {
          type: "B",
          count: "2",
          name: t({
            zh: "相 / 象",
            en: "Elephant (相 / 象)",
          }),
          move: t({
            zh: "斜着走两格（相走田）",
            en: "Two points diagonally",
          }),
          capture: t({
            zh: "不能过河；「田」字中间有子就过不去（塞象眼）",
            en: "Can't cross the river; blocked if the point in between is taken",
          }),
        },
        {
          type: "N",
          count: "2",
          name: t({
            zh: "马",
            en: "Horse (马)",
          }),
          move: t({
            zh: "先直走一格，再斜走一格（马走日）",
            en: "One point straight, then one diagonally outward",
          }),
          capture: t({
            zh: "第一步的点上有子就过不去（蹩马腿）",
            en: "Blocked if the first point is taken (a hobbled leg)",
          }),
        },
        {
          type: "R",
          count: "2",
          name: t({
            zh: "车",
            en: "Chariot (车)",
          }),
          move: t({
            zh: "横竖直走，几格都行",
            en: "Any distance along a line",
          }),
          capture: t({
            zh: "吃法和走法一样；不能跳过棋子",
            en: "Captures the way it moves; can't jump",
          }),
        },
        {
          type: "C",
          count: "2",
          name: t({
            zh: "炮",
            en: "Cannon (炮)",
          }),
          move: t({
            zh: "不吃子时和车一样走",
            en: "Like a Chariot when not capturing",
          }),
          capture: t({
            zh: "吃子时必须正好隔一个子（炮架）",
            en: "Captures only by jumping exactly one piece (the screen)",
          }),
        },
        {
          type: "P",
          count: "5",
          name: t({
            zh: "兵 / 卒",
            en: "Soldier (兵 / 卒)",
          }),
          move: t({
            zh: "往前走一格",
            en: "One point forward",
          }),
          capture: t({
            zh: "过河以后也能横走一格；不能后退；走到底也不升变",
            en: "Sideways too after the river; never backward; never promotes",
          }),
        },
      ],
    },
    /** 快问快答 (quick-answers.tsx): only facts this page already states. */
    quick: [
      {
        q: t({
          zh: "中国象棋英文叫什么？",
          en: "What is Chinese chess called?",
        }),
        a: t({
          zh: "英文通常叫 **Xiangqi**（读音接近 shahng-chee），也常写作 **Chinese chess**。",
          en: "It is called **Xiangqi** (pronounced roughly “shahng-chee”), or **Chinese chess** in English.",
        }),
      },
      {
        q: t({
          zh: "象棋谁先走？",
          en: "Who moves first in xiangqi?",
        }),
        a: t({
          zh: "红方先走，然后两人轮流，每次走一步。",
          en: "Red moves first; then the players take turns, one move each.",
        }),
      },
      {
        q: t({
          zh: "象棋里哪个子最厉害？",
          en: "What is the strongest piece in xiangqi?",
        }),
        a: t({
          zh: "车。它横竖直走、想走多远走多远，俗话说「一车十子寒」。按常用的[分值](/chess-piece-values#xiangqi)，车值 9 分，比一马一炮加起来还多。",
          en: "The Chariot (车). It moves any distance along a line, like a rook in chess. On the usual [point scale](/chess-piece-values#xiangqi) it is worth 9 — more than a Horse and a Cannon together.",
        }),
      },
      {
        q: t({
          zh: "相能过河吗？",
          en: "Can the Elephant cross the river?",
        }),
        a: t({
          zh: "不能。相（象）只在自己这一边，每次斜着走两格；「田」字中间有子就过不去。",
          en: "No. The Elephant (相 / 象) always stays on its own side, moving exactly two points diagonally — and not at all if the point in between is taken.",
        }),
      },
      {
        q: t({
          zh: "帅能走出九宫吗？",
          en: "Can the General leave the palace?",
        }),
        a: t({
          zh: "不能。帅（将）每次沿着线走一格，始终在九宫里；两个仕（士）也出不了九宫。",
          en: "No. The General moves one point at a time along a line and never leaves the palace; its two Advisors can't leave it either.",
        }),
      },
      {
        q: t({
          zh: "兵走到底线会变成别的子吗？",
          en: "Do Soldiers promote in xiangqi?",
        }),
        a: t({
          zh: "不会，兵走到底还是兵。过河以后可以横着走一格，但永远不能后退。",
          en: "No. A Soldier that reaches the far edge stays a Soldier. Once across the river it may also step sideways, but it never moves backward.",
        }),
      },
      {
        q: t({
          zh: "一步棋都走不了算什么？",
          en: "What if you have no legal move?",
        }),
        a: t({
          zh: "算输，哪怕没有被将军，这叫「困毙」。国际象棋相反，这种情况叫逼和，是和棋。",
          en: "You lose, even when you are not in check. Chess is the opposite: there the same thing, stalemate, is a draw.",
        }),
      },
      {
        q: t({
          zh: "能一直将军逼成和棋吗？",
          en: "Can you keep checking to force a draw?",
        }),
        a: t({
          zh: "不能。一直将军（长将）的一方判负。在纸上谈兵上，同一局面出现第三次时，如果这一轮只有一方每步都将军，这一方输，否则和棋。",
          en: "No — a player who keeps checking (perpetual check) loses. On Paper Generals, when a position comes up for the third time and only one side gave check with every move in that cycle, that side loses; otherwise it is a draw.",
        }),
      },
      {
        q: t({
          zh: "象棋比国际象棋难吗？",
          en: "Is xiangqi harder than chess?",
        }),
        a: t({
          zh: "两种棋不一样，很难简单排高低。象棋的棋盘更大（90 个点，国际象棋 64 格），有蹩马腿，炮要隔一个子才能吃；国际象棋有后，还有王车易位、吃过路兵、升变三条特别规则。觉得哪个难，因人而异；两种棋的区别逐条见[象棋和国际象棋有什么不同](/xiangqi-vs-chess)。",
          en: "They are different rather than easy to rank. Xiangqi has a bigger board (90 points against chess's 64 squares), a Horse that can be blocked and a Cannon that captures by jumping; chess has the queen and three special rules — castling, en passant and promotion. Which feels harder depends on the player; [xiangqi vs chess](/xiangqi-vs-chess) goes through the differences one by one.",
        }),
      },
    ],
  },
} satisfies Dictionary;

export default rulesXiangqiPage;
