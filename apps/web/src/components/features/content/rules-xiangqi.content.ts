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
        ja: "シャンチー（中国将棋）のルール入門",
      }),
      description: t({
        zh: "给孩子和新手的中国象棋规则：棋盘和九宫、帅仕相马车炮兵怎么走、蹩马腿和塞象眼、将帅不照面、将死和困毙，以及长将、60 回合不吃子怎么判。配图，一页看懂。",
        en: "Xiangqi (Chinese chess) rules for kids and beginners: the board, how each of the 7 pieces moves, blocked horses, facing generals, checkmate and stalemate.",
        ja: "初心者と子ども向けのシャンチー（中国将棋）ルール入門。盤と九宮、7種類の駒の動き、馬の脚や象の目の制限、見合い禁止、詰みと困斃まで図解で解説します。",
      }),
      ogAlt: t({
        zh: "中国象棋规则：手绘棋盘上的棋子走法图",
        en: "Xiangqi rules: diagrams of how the pieces move on a hand-drawn board",
        ja: "シャンチー（中国将棋）のルール：手描き盤での駒の動き図解",
      }),
    },
    title: t({
      zh: "中国象棋规则",
      en: "How to Play Xiangqi (Chinese Chess)",
      ja: "シャンチー（中国将棋）のルール",
    }),
    lead: t({
      zh: "**一句话：**象棋是两个人下的棋，红方先走，两人轮流走一步。谁先把对方的「将」（红方叫「帅」）**将死**，或者让对方**一步棋也走不了**，谁就赢。下面每节讲一件事，都配了图。",
      en: "**In one sentence:** xiangqi is a game for two players. Red moves first, then the players take turns, one move each. You win by **checkmating** the other side's General — or by leaving them **with no legal move at all**. Each part below covers one idea and comes with a diagram.",
      ja: "**ひとことで言うと：**シャンチー（中国将棋）は紅が先手で交互に1手ずつ指し、相手の「将」（紅は「帥」）を**詰ませる**か、相手に**合法手をなくす**と勝ちです。以下、図解つきで一つずつ解説します。",
    }),
    sections: [
      {
        id: "board",
        heading: t({
          zh: "棋盘：棋子站在线上",
          en: "The board: pieces stand on the lines",
          ja: "盤面：駒は線の交点に置く",
        }),
        paragraphs: [
          t({
            zh: "象棋的棋盘有 **9 条竖线、10 条横线**。棋子放在线和线的交叉点上，不放在格子里——这一点和国际象棋最不一样。",
            en: "A xiangqi board has **9 lines going up and 10 lines going across**. The pieces stand on the points where the lines cross, not inside the squares. That is the first big difference from chess.",
            ja: "シャンチーの盤は**縦9本・横10本の線**でできており、駒はマスの中ではなく**線の交点**に置きます。ここがチェスや日本の将棋との最初の大きな違いです。",
          }),
          t({
            zh: "棋盘中间有一条空白的「**河**」，常写着「楚河　汉界」。上下两边各有一个画着斜线的小方框，叫「**九宫**」，是将帅的家。",
            en: "Across the middle runs an empty band called the **river** (it often says 楚河 漢界, “Chu River, Han Border”). At each end there is a small box with an X drawn in it: the **palace**, home of the General.",
            ja: "盤の中央には「**河**（楚河・漢界）」と呼ばれる空白の帯があり、上下それぞれに斜め線が入った小さな枠「**九宮（きゅうきゅう）**」があります。ここが帥・将の居場所です。",
          }),
          t({
            zh: "竖线从每个人自己的右手边数起：红方从右到左是一到九，黑方从右到左是 1 到 9。记棋谱（比如「炮二平五」）就用这些数字。",
            en: "The up-and-down lines are numbered 1 to 9 from each player's own right-hand side. Move notation uses these numbers: on English pages we write moves like C2.5 (the cannon on line 2 moves across to line 5).",
            ja: "縦の線は各自の右側から1〜9と数えます。日本語ページでは国際棋譜（WXF表記）を用い、たとえば `C2=5`（2筋の炮を5筋へ横移動）のように書きます。",
          }),
        ],
      },
      {
        id: "setup",
        heading: t({
          zh: "开局怎么摆",
          en: "Setting up",
          ja: "初期配置の並べ方",
        }),
        paragraphs: [
          t({
            zh: "每方 16 个子：**1 个帅（将）、2 个仕（士）、2 个相（象）、2 个马、2 个车、2 个炮、5 个兵（卒）**。红方在下，黑方在上。",
            en: "Each side has 16 pieces: **1 General, 2 Advisors, 2 Elephants, 2 Horses, 2 Chariots, 2 Cannons and 5 Soldiers**. Red sits at the bottom, Black at the top.",
            ja: "各自16枚：**帥（将）1、仕（士）2、相（象）2、馬2、車2、炮2、兵（卒）5**。紅が手前（下）、黒が奥（上）です。",
          }),
          t({
            zh: "红方和黑方有几个棋子名字不一样（帅和将、仕和士、相和象、兵和卒），**走法完全一样**，只是用来分清是谁的。",
            en: "Some pieces have different Chinese characters on the two sides (帅 / 将 for the General, 仕 / 士, 相 / 象, 兵 / 卒) — they **move exactly the same**; the characters just tell you whose piece it is. Our site keeps the characters on English pages too.",
            ja: "紅と黒で漢字が異なる駒（帥/将・仕/士・相/象・兵/卒）がありますが、**動きはまったく同じ**で敵味方の区別用です。",
          }),
          t({
            zh: "最底下一排从边到中间是：车、马、相、仕、帅；炮在第三排；兵站在河前面的第四排，隔一个点站一个。",
            en: "The back row, from the edge to the middle, is Chariot, Horse, Elephant, Advisor and General in the centre. The Cannons stand two rows up; the five Soldiers wait on the fourth row, on every other point, just before the river.",
            ja: "最下段は端から車・馬・相・仕・帥、3段目に炮を2枚、河の手前の4段目に兵を1つ飛ばしで5枚並べます。",
          }),
        ],
      },
      {
        id: "general",
        heading: t({
          zh: "帅（将）和仕（士）：只在九宫里",
          en: "General and Advisors: they stay in the palace",
          ja: "帥（将）と仕（士）：九宮の外へは出られない",
        }),
        paragraphs: [
          t({
            zh: "**帅**每次沿着线走一格（上下左右），**不能走出九宫**。",
            en: "The **General** moves one point at a time along a line — up, down, left or right — and **never leaves the palace**.",
            ja: "**帥（将）**は線に沿って前後左右に1歩だけ進み、**九宮から外へ出られません**。",
          }),
          t({
            zh: "**仕**每次沿着九宫里的斜线走一格，也不能出九宫。所以仕一共只有 5 个点可以去。",
            en: "An **Advisor** moves one point along the palace's diagonal lines, and it can't leave the palace either. That gives it only 5 points in the whole game.",
            ja: "**仕（士）**は九宮の斜め線に沿って1歩進み、やはり九宮から出られません。動ける交点は5つだけです。",
          }),
        ],
      },
      {
        id: "elephant",
        heading: t({
          zh: "相（象）：走「田」字，不过河",
          en: "Elephant: two points diagonally, never across the river",
          ja: "相（象）：斜めに2歩、河は渡れない",
        }),
        paragraphs: [
          t({
            zh: "**相**每次斜着走两格，像在「田」字里从一角走到对角，所以叫「相走田」。",
            en: "The **Elephant** moves exactly two points diagonally — corner to corner across a 2×2 box.",
            ja: "**相（象）**は2×2の対角線（「田」の字）のように、斜めへちょうど2歩進みます。",
          }),
          t({
            zh: "**相不能过河**，只能守在自己这一边。",
            en: "**It can't cross the river**, so it always stays home and defends.",
            ja: "**河を渡ることはできず**、自陣の守備専用です。",
          }),
          t({
            zh: "如果「田」字中间那个点有棋子（不管是谁的），相就过不去，这叫「**塞象眼**」。图里红相右上方的点有个马，相就去不了那边。",
            en: "If the point in the middle of that box is taken by any piece, the Elephant is blocked (players call it “blocking the elephant's eye”). In the diagram a Horse sits on the middle point to the upper right, so the Elephant can't go that way.",
            ja: "途中の交点に敵味方どちらかの駒があると進めません（**塞象眼**）。図では右上に馬がいるため、その方向へは行けません。",
          }),
        ],
      },
      {
        id: "horse",
        heading: t({
          zh: "马：走「日」字，小心蹩马腿",
          en: "Horse: one straight, one diagonal — watch its leg",
          ja: "馬：直進1歩＋斜め1歩、脚を塞がれると跳べない",
        }),
        paragraphs: [
          t({
            zh: "**马**先直着走一格，再斜着走一格，合起来像个「日」字，所以叫「马走日」。马最多有 8 个地方可以去。",
            en: "The **Horse** moves one point straight, then one point diagonally outward — an L shape, a bit like a knight in chess. A Horse in the open has 8 points to go to.",
            ja: "**馬**は縦横に1歩進んでから斜め外側に1歩進むL字（「日」の字）で、最大8か所へ動けます。",
          }),
          t({
            zh: "**和国际象棋的马不一样**：如果第一步要走的那个点上有棋子，马就过不去，这叫「**蹩马腿**」。图里黑卒挡住了马的「腿」，马就不能往上跳了（打叉的两个点）。",
            en: "**Unlike a chess knight, it can't jump.** If the point right next to it, in the direction it wants to go, is taken, that way is blocked — the Horse has a “hobbled leg”. In the diagram a black Soldier blocks the Horse's first step upward, so the two crossed points are out of reach.",
            ja: "**チェスのナイトと違い飛び越せません。**最初の1歩目に駒があると進めなくなります（**蹩馬腿**）。図では黒の卒が上にいるため、上方向の2点（×印）へ跳べません。",
          }),
        ],
      },
      {
        id: "chariot",
        heading: t({
          zh: "车：横着竖着，想走多远走多远",
          en: "Chariot: as far as it likes along a line",
          ja: "車：縦横にどこまでも進める最強の駒",
        }),
        paragraphs: [
          t({
            zh: "**车**沿着横线或竖线走，几格都行，只是不能跳过别的棋子。车是象棋里最厉害的子，俗话说「一车十子寒」。",
            en: "The **Chariot** moves any distance along a line, up, down, left or right, as long as nothing is in the way. It works like a rook in chess and it is the strongest piece in xiangqi.",
            ja: "**車**は遮る駒がない限り縦横に何歩でも進めます。チェスのルークや将棋の飛車と同じ動きで、シャンチー最強の駒です。",
          }),
          t({
            zh: "车走到对方棋子上，就把它吃掉。",
            en: "It captures by moving onto an enemy piece in its path.",
            ja: "進路上の相手の駒に重なることで取ります。",
          }),
        ],
      },
      {
        id: "cannon",
        heading: t({
          zh: "炮：平时像车，吃子要「隔一个」",
          en: "Cannon: moves like a Chariot, captures by jumping",
          ja: "炮：移動は車と同じ、取るときは1枚飛び越す",
        }),
        paragraphs: [
          t({
            zh: "**炮**不吃子的时候，走法和车一样：横竖直走，不能跳。",
            en: "When it is not capturing, the **Cannon** moves just like a Chariot: any distance along a line, no jumping.",
            ja: "**炮**は駒を取らないときは車と同じく、縦横にまっすぐ進みます（飛び越し不可）。",
          }),
          t({
            zh: "炮**吃子的时候必须跳过一个棋子**（谁的都行），这个被跳过的子叫「**炮架**」。中间没有子，或者有两个子，都打不到。图里红炮隔着自己的马，打黑车。",
            en: "To capture, the Cannon **must jump over exactly one piece** — any piece, its own or the enemy's — and land on the piece it takes. With nothing in between, or with two pieces in between, it can't capture. In the diagram the Cannon jumps over its own Horse to take the black Chariot.",
            ja: "**駒を取るときだけ、敵味方を問わずちょうど1枚の駒（炮架）を飛び越す**必要があります。間に0枚でも2枚以上でも取れません。図では紅の炮が味方の馬を飛び越して黒の車を取ります。",
          }),
        ],
      },
      {
        id: "soldier",
        heading: t({
          zh: "兵（卒）：过河以后才能横走",
          en: "Soldier: sideways only after the river",
          ja: "兵（卒）：河を渡ると横にも動ける",
        }),
        paragraphs: [
          t({
            zh: "**兵**每次只走一格，**永远不能后退**。",
            en: "A **Soldier** moves one point at a time and **never moves backward**.",
            ja: "**兵（卒）**は1歩ずつ進み、**後退できません**。",
          }),
          t({
            zh: "没过河的时候只能往前走；**过了河**以后，可以往前，也可以往左、往右走一格。兵走到底线也不会变成别的棋子。",
            en: "Before it crosses the river it can only go forward. **Once across**, it may also step left or right. A Soldier that reaches the far edge stays a Soldier — there is no promotion in xiangqi.",
            ja: "河を渡る前は前進のみですが、**河を渡ると**左右にも1歩動けます。奥の端に届いても成る（昇格する）ことはありません。",
          }),
        ],
      },
      {
        id: "flying-general",
        heading: t({
          zh: "将帅不能照面",
          en: "The two Generals must not face each other",
          ja: "帥と将は見合い禁止",
        }),
        paragraphs: [
          t({
            zh: "帅和将如果站在**同一条竖线上，中间一个子都没有**，就叫「照面」。这是不允许的：**谁都不能走出让两个将帅照面的一步**。",
            en: "The two Generals may never stand on **the same line with nothing between them**. **No move may leave them facing each other** — players call this the “flying general” rule.",
            ja: "帥と将が**同じ縦の線上で間に1枚も駒がない状態**（見合い）になる手は反則です。",
          }),
          t({
            zh: "图里两个将帅中间只有一匹黑马，所以这匹马不能走开。高手常常利用这一条，用自己的帅帮忙将死对方，这种杀法叫「[白脸将](/checkmates/xiangqi#bai-lian-jiang)」。",
            en: "In the diagram only a black Horse stands between them, so that Horse is stuck where it is. Good players use this: their own General helps to trap the other one — see the [white-faced general mate](/checkmates/xiangqi#bai-lian-jiang).",
            ja: "図では間に黒の馬1枚しかないため、この馬は動かせません。実戦ではこのルールを利用し、自分の帥で相手の将の逃げ道を塞ぐ「[白臉将](/checkmates/xiangqi#bai-lian-jiang)」という詰み筋がよく出ます。",
          }),
        ],
      },
      {
        id: "check",
        heading: t({
          zh: "将军和应将",
          en: "Check, and getting out of it",
          ja: "王手と受け方",
        }),
        paragraphs: [
          t({
            zh: "走一步以后，如果下一步就能吃掉对方的将，这就叫「**将军**」。",
            en: "When a move threatens to capture the other side's General next turn, that is **check**.",
            ja: "次に相手の将（帥）を取れる状態にすることを**王手（チェック）**といいます。",
          }),
          t({
            zh: "被将军的一方必须马上解围，办法有三个：**把将走开、挡住、或者把将军的子吃掉**（对付炮，还可以把炮架走开，或者再塞一个子进去）。",
            en: "The side in check must deal with it at once, in one of three ways: **move the General away, block the attack, or capture the attacking piece**. Against a Cannon there is a fourth way: move its screen away, or put a second piece in between.",
            ja: "王手をかけられたら、**将を逃がす・合駒で防ぐ・王手した駒を取る**のいずれかで必ず受けます（炮の王手には炮架をどかす・間に2枚目を入れる受けもあります）。",
          }),
          t({
            zh: "任何时候都**不能走一步让自己的将被吃**。在我们的网站上，这样的走法根本走不出来，棋盘会摇摇头。",
            en: "You may **never make a move that leaves your own General open to capture**. On our site such a move simply isn't allowed — the board shakes its head.",
            ja: "自分の将が取られる状態になる手は**一切指せません**。紙の上の将軍の盤面では反則手を自動で防ぎます。",
          }),
        ],
      },
      {
        id: "win",
        heading: t({ zh: "怎么算赢", en: "How you win", ja: "勝ちの条件" }),
        paragraphs: [
          t({
            zh: "**将死**：对方被将军，而且怎么走都解不了围。[象棋基本杀法](/checkmates/xiangqi)一页有 10 种常见的将死方法，每种都有一道题。",
            en: "**Checkmate**: the other side is in check and no move gets them out of it. Our page of [basic xiangqi checkmates](/checkmates/xiangqi) shows 10 common ones, each with a puzzle.",
            ja: "**詰み（チェックメイト）**：王手をどう指しても防げない状態です。[シャンチーの基本詰み筋](/checkmates/xiangqi)で代表的な10種類を問題つきで紹介しています。",
          }),
          t({
            zh: "**困毙**：轮到对方走，但是对方**一步合法的棋都没有**，即使没有被将军，也算输。**这一点和国际象棋相反**：国际象棋里这种情况叫「逼和」，算和棋。",
            en: "**No legal move**: if it is the other side's turn and they have no legal move at all, they lose — even when they are not in check. **This is the opposite of chess**, where the same thing (stalemate) is a draw.",
            ja: "**困斃（こんぺい）**：王手されていなくても、手番側が**合法手を1つも指せない**場合は負けです。**チェスのステイルメイト（引き分け）とは逆**なので注意しましょう。",
          }),
          t({
            zh: "另外，对方**认输**，或者限时对局里对方**时间用完**，你也赢了。",
            en: "You also win when the other player **resigns**, or when their **clock runs out** in a timed game.",
            ja: "そのほか、相手の**投了**や持ち時間の**時間切れ**でも勝ちになります。",
          }),
        ],
      },
      {
        id: "draw",
        heading: t({
          zh: "怎么算和棋",
          en: "How a game is drawn",
          ja: "引き分けの条件",
        }),
        paragraphs: [
          t({
            zh: "双方都同意，就是和棋。",
            en: "A game is drawn when both players agree to it.",
            ja: "双方が合意すれば引き分けです。",
          }),
          t({
            zh: "同一个局面一次又一次地出现，谁都不肯变，比赛就要裁判来判：通常是和棋。但如果有一方一直在「长将」（每一步都将军），这一方判负；一直「长捉」（每一步都追着对方**没有保护**的子要吃）的一方要改走别的，不改也判负。",
            en: "When the same position keeps coming back because neither player will change, the result depends on why. Usually it is a draw — but a player who keeps checking (perpetual check) loses; a player who keeps chasing an unprotected piece (perpetual chase) must change, or lose. In tournaments the referee decides.",
            ja: "同一局面が繰り返される場合、通常は引き分けですが、**連続王手（長将）**を続ける側は負け、無防備な駒を追い続ける**長捉**も手を変えなければ負けになります。",
          }),
          t({
            zh: "很长时间双方都没有吃子，也会判和（下面写了我们网站的具体算法）。",
            en: "A very long stretch without any capture also ends in a draw — how we count it on our site is below.",
            ja: "長いあいだ互いに駒を取らない場合も引き分けになります（当サイトの判定基準は下記参照）。",
          }),
        ],
      },
      {
        id: "official",
        heading: t({
          zh: "正式比赛的规则",
          en: "Tournament rules",
          ja: "公式戦のルール",
        }),
        paragraphs: [
          t({
            zh: "正式比赛对「长将、长捉、一将一捉」等情况有很细的规定，这里只讲原则：**不能用同一招一直将军或一直追捉对方的子，逼对方接受和棋**。具体怎么判，以原文和裁判为准：",
            en: "Tournaments have detailed rules for long series of checks and chases. The principle is simple: **you may not keep repeating checks or chases to force a draw.** For the exact wording, read the rulebooks (in Chinese) and follow the referee:",
            ja: "公式戦では長将・長捉などの細かい規定がありますが、原則は**同じ王手や駒追いだけで引き分けを強制できない**という点です。詳細は公式規程（中国語原文）をご確認ください：",
          }),
          t({
            zh: "中国象棋协会《[中国象棋竞赛规则（2011 年试行版）](https://www.xqbase.com/protocol/rule2011.pdf)》（PDF，象棋巫师网站存档）；亚洲象棋联合会《[亚洲象棋比赛规例](https://www.xqbase.com/protocol/rule_asian.htm)》。",
            en: "the Chinese Xiangqi Association's [Xiangqi Competition Rules (2011 trial edition)](https://www.xqbase.com/protocol/rule2011.pdf) (PDF, kept by xqbase.com) and the Asian Xiangqi Federation's [Asian Xiangqi Rules](https://www.xqbase.com/protocol/rule_asian.htm).",
            ja: "中国象棋協会『[中国象棋競賽規則（2011年試行版）](https://www.xqbase.com/protocol/rule2011.pdf)』（PDF・xqbase.comアーカイブ）、アジア象棋連合会『[アジア象棋競技規例](https://www.xqbase.com/protocol/rule_asian.htm)』。",
          }),
        ],
      },
      {
        id: "next",
        heading: t({
          zh: "接下来做什么",
          en: "What to do next",
          ja: "次のステップ",
        }),
        paragraphs: [
          t({
            zh: "想把棋子的名字和棋盘再看一遍，有一页[象棋棋子一览](/rules/xiangqi/pieces)。规则看完了，最快的学法是**动手走**：跟着小老师上一遍 19 步的[象棋入门课](/learn/xiangqi)，每个棋子都会让你亲手走一走；再去试试[10 种基本杀法](/checkmates/xiangqi)。想看高手怎么下，[名局](/games)里有古谱《橘中秘》的[弃马局](/games/xiangqi/juzhongmi-horse-sacrifice)，13 个回合就分出胜负。",
            en: "For all the pieces' names and the board on one page, see [xiangqi pieces](/rules/xiangqi/pieces). The fastest way to learn the rules is to **move the pieces yourself**: our 19-step [xiangqi lesson](/learn/xiangqi) lets you try every piece with two little teachers. Then have a go at the [10 basic checkmates](/checkmates/xiangqi). To watch strong players, the [famous games](/games) page starts with [a 13-move win from a 1632 book](/games/xiangqi/juzhongmi-horse-sacrifice).",
            ja: "駒の名前と動きをまとめて見たい場合は[シャンチー駒一覧](/rules/xiangqi/pieces)へ。覚える一番の近道は**実際に動かすこと**です。19ステップの[シャンチー入門レッスン](/learn/xiangqi)で動かしたら、[10の基本詰み筋](/checkmates/xiangqi)や古譜『橘中秘』の[棄馬局](/games/xiangqi/juzhongmi-horse-sacrifice)（[名局選](/games)）も試してみてください。",
          }),
          t({
            zh: "准备好了，就[和电脑下一盘](/ai)（有四档难度，可以悔棋），或者回[首页](/)开个房间，把链接发给朋友。会下国际象棋？看看[象棋和国际象棋有什么不一样](/xiangqi-vs-chess)。想知道象棋是怎么来的，读读[中国象棋的历史](/history-of-xiangqi)。开局头几步怎么走，看[象棋开局入门](/openings/xiangqi)。",
            en: "When you feel ready, [play the computer](/ai) (four levels, undo allowed) or open a room on the [home page](/) and send the link to a friend. Already know chess? Read [how xiangqi and chess differ](/xiangqi-vs-chess). Curious where the game came from? Read [the history of xiangqi](/history-of-xiangqi). How to play the first few moves is on [xiangqi openings](/openings/xiangqi).",
            ja: "慣れたら[AIと対局](/ai)（4段階・待った可）や[トップページ](/)からの友達対戦へ。チェス経験者なら[シャンチーとチェスの違い](/xiangqi-vs-chess)、歴史や序盤が気になる方は[シャンチーの歴史](/history-of-xiangqi)・[シャンチー序盤入門](/openings/xiangqi)もどうぞ。",
          }),
          t({
            zh: "带孩子学？看看[少儿象棋入门](/xiangqi-for-kids)，还可以打印一套[纸棋盘和棋子](/printables)在桌上下，或者打印一张[一页纸速查表](/printables/chess-cheat-sheet)放在棋盘旁边；每个子值几分，看[棋子价值](/chess-piece-values)。",
            en: "Teaching a child? Read [xiangqi for kids](/xiangqi-for-kids), or print a [paper board and pieces](/printables) to play on the table and a [one-page cheat sheet](/printables/chess-cheat-sheet) to keep beside it; what each piece is worth is on [piece values](/chess-piece-values).",
            ja: "お子さんと遊ぶなら[子ども向けシャンチー入門](/xiangqi-for-kids)や、印刷して遊べる[紙の盤と駒](/printables)・[1枚早見表](/printables/chess-cheat-sheet)、各駒の点数がわかる[駒の価値](/chess-piece-values)も便利です。",
          }),
        ],
      },
    ],
    verdict: {
      title: t({
        zh: "纸上谈兵怎么判",
        en: "How our site decides",
        ja: "紙の上の将軍の判定ルール",
      }),
      items: [
        t({
          zh: "将死对方，或者对方一步合法的棋都没有（困毙）：赢。",
          en: "Checkmate, or the other side has no legal move: you win.",
          ja: "詰み、または相手に合法手がない状態（困斃）：勝ち。",
        }),
        t({
          zh: "同一个局面出现第三次时：如果这一轮重复里，**只有一方**每一步都在将军（长将），这一方判负；否则判和。",
          en: "When a position appears for the third time: if **only one side** gave check with every one of its moves in that repeating cycle (perpetual check), that side loses; otherwise it is a draw.",
          ja: "同一局面が3回現れたとき、その繰り返しの中で**片方だけ**が毎手王手（長将）を続けていた場合はその側の負け、それ以外は引き分け。",
        }),
        t({
          zh: "我们**只判长将，不判长捉**（一直追着对方的子要吃）。长捉在正式比赛里也要判，但规则太细，电脑还判不好。",
          en: "We judge **only perpetual check, not perpetual chase** (repeatedly threatening a piece). Tournaments rule on chases too, but those rules are too subtle to judge automatically.",
          ja: "当サイトでは**長将のみ判定し、長捉（駒を追い続ける手）は自動判定しません**（公式戦の規定が複雑なため）。",
        }),
        t({
          zh: "双方连续 **60 个回合**（各走 60 步）都没有吃子：和棋。",
          en: "**60 moves by each side** in a row without any capture: a draw.",
          ja: "双方連続**60手ずつ**駒取りがない場合：引き分け。",
        }),
        t({
          zh: "限时对局里时间用完：输。双方同意：和棋。",
          en: "Running out of time in a timed game: a loss. Both players agree: a draw.",
          ja: "持ち時間切れ：負け。双方の合意：引き分け。",
        }),
      ],
    },
    figures: {
      "xiangqi-start": {
        alt: t({
          zh: "中国象棋开局局面：红方在下、黑方在上，每方 16 个子",
          en: "Xiangqi starting position: Red at the bottom, Black at the top, 16 pieces each",
          ja: "シャンチーの初期配置：下に紅、上に黒、各16枚",
        }),
        caption: t({
          zh: "开局的样子",
          en: "The starting position",
          ja: "初期配置",
        }),
      },
      "xiangqi-palace": {
        alt: t({
          zh: "九宫图：绿框是九宫，蓝点是帅能走的点，橙点是仕能走的点",
          en: "The palace (green box): blue dots where the General can go, an orange dot where the Advisor can go",
          ja: "九宮の図：緑の枠が九宮、青点が帥、橙点が仕の移動先",
        }),
        caption: t({
          zh: "帅和仕都不能出九宫（绿框）",
          en: "General and Advisor never leave the palace (green box)",
          ja: "帥と仕は九宮（緑枠）から出られない",
        }),
      },
      "xiangqi-elephant": {
        alt: t({
          zh: "相走田：三个橙点可以去，右上方被马塞住象眼，打叉",
          en: "Elephant moves: three orange dots it can reach; the upper-right one is crossed out because a Horse blocks the middle point",
          ja: "相の動き：橙点3か所へ移動可、右上は馬に塞がれ×印",
        }),
        caption: t({
          zh: "塞象眼：中间有子就过不去",
          en: "A piece in the middle blocks the Elephant",
          ja: "塞象眼：途中に駒があると進めない",
        }),
      },
      "xiangqi-horse": {
        alt: t({
          zh: "马走日：橙点是能去的地方，上方两个点因为蹩马腿打叉",
          en: "Horse moves: orange dots it can reach; the two upper points are crossed out because a Soldier blocks its leg",
          ja: "馬の動き：橙点が移動先、上2点は卒に脚を塞がれ×印",
        }),
        caption: t({
          zh: "蹩马腿：挡住第一步，就跳不过去",
          en: "Block the first step and the Horse can't go there",
          ja: "蹩馬腿：1歩目が塞がれると跳べない",
        }),
      },
      "xiangqi-rook": {
        alt: t({
          zh: "车走直线：四个箭头一直画到棋盘边",
          en: "Chariot moves: four arrows along the lines to the edges of the board",
          ja: "車の動き：上下左右へ盤端まで伸びる4本の矢印",
        }),
        caption: t({
          zh: "车：直线走到底",
          en: "The Chariot: any distance along a line",
          ja: "車：縦横にまっすぐどこまでも",
        }),
      },
      "xiangqi-cannon": {
        alt: t({
          zh: "炮隔着自己的马打黑车：蓝圈是炮架，红箭头是吃子",
          en: "The Cannon jumps over its own Horse (blue ring) to capture the black Chariot (red arrow)",
          ja: "味方の馬（青丸）を炮架にして黒の車を取る紅の炮（赤矢印）",
        }),
        caption: t({
          zh: "炮吃子要隔一个「炮架」",
          en: "The Cannon captures by jumping over one piece",
          ja: "炮は「炮架」1枚を飛び越して取る",
        }),
      },
      "xiangqi-soldier": {
        alt: t({
          zh: "兵：没过河的兵只能向前一格；过河的兵可以向前、向左、向右",
          en: "Soldiers: before the river only one step forward; across the river forward, left or right",
          ja: "兵の動き：河の手前は前進のみ、河を渡ると左右も1歩可",
        }),
        caption: t({
          zh: "过了河才能横着走",
          en: "Sideways only after crossing the river",
          ja: "河を渡ってから横移動が可能に",
        }),
      },
      "xiangqi-flying-general": {
        alt: t({
          zh: "将帅在同一条竖线上，中间只有一匹黑马，这匹马不能走开",
          en: "The two Generals on one line with only a black Horse between them: the Horse can't move away",
          ja: "帥と将の間に黒馬1枚だけがある状態：この馬は動けない",
        }),
        caption: t({
          zh: "马一走开，将帅就照面了",
          en: "If the Horse moves, the Generals would face each other",
          ja: "馬がどくと帥と将が見合ってしまう",
        }),
      },
    },
    /** 棋子一览 (rules-page.tsx PieceTable), before the first piece's section. */
    pieces: {
      heading: t({
        zh: "棋子一览",
        en: "The pieces at a glance",
        ja: "駒の一覧",
      }),
      intro: t({
        zh: "七种棋子先看一张表，下面每节再一个一个配图讲。棋子的读音、英文叫法、红黑两方的字和繁体写法，见[象棋棋子名称和走法](/rules/xiangqi/pieces)。",
        en: "All seven pieces in one table first; the sections below take them one at a time, with a diagram each. For the pieces' Chinese names, pinyin, other English names and traditional characters, see [xiangqi pieces](/rules/xiangqi/pieces).",
        ja: "まず7種類の駒を表でまとめました。詳しくは下の各節で図解します。漢字の読み方や英語名の一覧は[シャンチー駒一覧](/rules/xiangqi/pieces)をご覧ください。",
      }),
      caption: t({
        zh: "中国象棋的七种棋子（每方 16 个）",
        en: "The seven xiangqi pieces (16 per side)",
        ja: "シャンチーの7種類の駒（各自16枚）",
      }),
      columns: {
        piece: t({
          zh: "棋子",
          en: "Piece",
          ja: "駒",
        }),
        count: t({
          zh: "每方几个",
          en: "Per side",
          ja: "枚数",
        }),
        move: t({
          zh: "怎么走",
          en: "How it moves",
          ja: "動き方",
        }),
        capture: t({
          zh: "限制",
          en: "Limits",
          ja: "制限",
        }),
      },
      rows: [
        {
          type: "K",
          count: "1",
          name: t({
            zh: "帅 / 将",
            en: "General (帅 / 将)",
            ja: "帥 / 将",
          }),
          move: t({
            zh: "沿着线走一格（上下左右）",
            en: "One point along a line",
            ja: "線に沿って前後左右に1歩",
          }),
          capture: t({
            zh: "不能出九宫；两个将帅不能照面",
            en: "Never leaves the palace; must not face the other General",
            ja: "九宮から出られない・見合い禁止",
          }),
        },
        {
          type: "A",
          count: "2",
          name: t({
            zh: "仕 / 士",
            en: "Advisor (仕 / 士)",
            ja: "仕 / 士",
          }),
          move: t({
            zh: "沿着九宫的斜线走一格",
            en: "One point along the palace diagonals",
            ja: "九宮の斜め線に沿って1歩",
          }),
          capture: t({
            zh: "不能出九宫",
            en: "Never leaves the palace",
            ja: "九宮から出られない",
          }),
        },
        {
          type: "B",
          count: "2",
          name: t({
            zh: "相 / 象",
            en: "Elephant (相 / 象)",
            ja: "相 / 象",
          }),
          move: t({
            zh: "斜着走两格（相走田）",
            en: "Two points diagonally",
            ja: "斜めに2歩（田の字）",
          }),
          capture: t({
            zh: "不能过河；「田」字中间有子就过不去（塞象眼）",
            en: "Can't cross the river; blocked if the point in between is taken",
            ja: "河を渡れない・途中に駒があると不可（塞象眼）",
          }),
        },
        {
          type: "N",
          count: "2",
          name: t({
            zh: "马",
            en: "Horse (马)",
            ja: "馬",
          }),
          move: t({
            zh: "先直走一格，再斜走一格（马走日）",
            en: "One point straight, then one diagonally outward",
            ja: "直進1歩＋斜め外に1歩（日の字）",
          }),
          capture: t({
            zh: "第一步的点上有子就过不去（蹩马腿）",
            en: "Blocked if the first point is taken (a hobbled leg)",
            ja: "1歩目に駒があると跳べない（蹩馬腿）",
          }),
        },
        {
          type: "R",
          count: "2",
          name: t({
            zh: "车",
            en: "Chariot (车)",
            ja: "車",
          }),
          move: t({
            zh: "横竖直走，几格都行",
            en: "Any distance along a line",
            ja: "縦横に何歩でも直進",
          }),
          capture: t({
            zh: "吃法和走法一样；不能跳过棋子",
            en: "Captures the way it moves; can't jump",
            ja: "取り方も同じ・飛び越し不可",
          }),
        },
        {
          type: "C",
          count: "2",
          name: t({
            zh: "炮",
            en: "Cannon (炮)",
            ja: "炮",
          }),
          move: t({
            zh: "不吃子时和车一样走",
            en: "Like a Chariot when not capturing",
            ja: "移動は車と同じ",
          }),
          capture: t({
            zh: "吃子时必须正好隔一个子（炮架）",
            en: "Captures only by jumping exactly one piece (the screen)",
            ja: "取るときは必ず1枚飛び越す（炮架）",
          }),
        },
        {
          type: "P",
          count: "5",
          name: t({
            zh: "兵 / 卒",
            en: "Soldier (兵 / 卒)",
            ja: "兵 / 卒",
          }),
          move: t({
            zh: "往前走一格",
            en: "One point forward",
            ja: "前に1歩",
          }),
          capture: t({
            zh: "过河以后也能横走一格；不能后退；走到底也不升变",
            en: "Sideways too after the river; never backward; never promotes",
            ja: "河を渡ると左右も1歩可・後退不可・成りなし",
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
          ja: "シャンチーは英語で何と言いますか？",
        }),
        a: t({
          zh: "英文通常叫 **Xiangqi**（读音接近 shahng-chee），也常写作 **Chinese chess**。",
          en: "It is called **Xiangqi** (pronounced roughly “shahng-chee”), or **Chinese chess** in English.",
          ja: "英語では **Xiangqi** または **Chinese chess** と呼ばれます。日本ではシャンチー（中国将棋）と表記します。",
        }),
      },
      {
        q: t({
          zh: "象棋谁先走？",
          en: "Who moves first in xiangqi?",
          ja: "先手は紅と黒のどちらですか？",
        }),
        a: t({
          zh: "红方先走，然后两人轮流，每次走一步。",
          en: "Red moves first; then the players take turns, one move each.",
          ja: "紅が先手です。以降、交互に1手ずつ指します。",
        }),
      },
      {
        q: t({
          zh: "象棋里哪个子最厉害？",
          en: "What is the strongest piece in xiangqi?",
          ja: "シャンチーで一番強い駒は？",
        }),
        a: t({
          zh: "车。它横竖直走、想走多远走多远，俗话说「一车十子寒」。按常用的[分值](/chess-piece-values#xiangqi)，车值 9 分，比一马一炮加起来还多。",
          en: "The Chariot (车). It moves any distance along a line, like a rook in chess. On the usual [point scale](/chess-piece-values#xiangqi) it is worth 9 — more than a Horse and a Cannon together.",
          ja: "車です。縦横にどこまでも進み、一般的な[駒の価値](/chess-piece-values#xiangqi)では9点と、馬と炮の合計をも上回ります。",
        }),
      },
      {
        q: t({
          zh: "相能过河吗？",
          en: "Can the Elephant cross the river?",
          ja: "相（象）は河を渡れますか？",
        }),
        a: t({
          zh: "不能。相（象）只在自己这一边，每次斜着走两格；「田」字中间有子就过不去。",
          en: "No. The Elephant (相 / 象) always stays on its own side, moving exactly two points diagonally — and not at all if the point in between is taken.",
          ja: "渡れません。自陣のみで斜めに2歩ずつ動き、途中に駒があると進めません。",
        }),
      },
      {
        q: t({
          zh: "帅能走出九宫吗？",
          en: "Can the General leave the palace?",
          ja: "帥（将）は九宮から出られますか？",
        }),
        a: t({
          zh: "不能。帅（将）每次沿着线走一格，始终在九宫里；两个仕（士）也出不了九宫。",
          en: "No. The General moves one point at a time along a line and never leaves the palace; its two Advisors can't leave it either.",
          ja: "出られません。帥（将）も2枚の仕（士）も九宮の中だけで動きます。",
        }),
      },
      {
        q: t({
          zh: "兵走到底线会变成别的子吗？",
          en: "Do Soldiers promote in xiangqi?",
          ja: "兵（卒）は奥まで進むと成りますか？",
        }),
        a: t({
          zh: "不会，兵走到底还是兵。过河以后可以横着走一格，但永远不能后退。",
          en: "No. A Soldier that reaches the far edge stays a Soldier. Once across the river it may also step sideways, but it never moves backward.",
          ja: "成りません。河を渡ると左右に動けるようになりますが、奥の端に届いても昇格せず、後退もできません。",
        }),
      },
      {
        q: t({
          zh: "一步棋都走不了算什么？",
          en: "What if you have no legal move?",
          ja: "合法手が1つもない場合は？",
        }),
        a: t({
          zh: "算输，哪怕没有被将军，这叫「困毙」。国际象棋相反，这种情况叫逼和，是和棋。",
          en: "You lose, even when you are not in check. Chess is the opposite: there the same thing, stalemate, is a draw.",
          ja: "王手されていなくても負け（困斃）です。引き分けになるチェスのステイルメイトとは逆です。",
        }),
      },
      {
        q: t({
          zh: "能一直将军逼成和棋吗？",
          en: "Can you keep checking to force a draw?",
          ja: "連続王手で引き分けにできますか？",
        }),
        a: t({
          zh: "不能。一直将军（长将）的一方判负。在纸上谈兵上，同一局面出现第三次时，如果这一轮只有一方每步都将军，这一方输，否则和棋。",
          en: "No — a player who keeps checking (perpetual check) loses. On Paper Generals, when a position comes up for the third time and only one side gave check with every move in that cycle, that side loses; otherwise it is a draw.",
          ja: "できません。連続王手（長将）を続ける側は負けになります。当サイトでも3回同一局面で片方のみ連続王手なら負け、それ以外は引き分けです。",
        }),
      },
      {
        q: t({
          zh: "象棋比国际象棋难吗？",
          en: "Is xiangqi harder than chess?",
          ja: "シャンチーはチェスより難しいですか？",
        }),
        a: t({
          zh: "两种棋不一样，很难简单排高低。象棋的棋盘更大（90 个点，国际象棋 64 格），有蹩马腿，炮要隔一个子才能吃；国际象棋有后，还有王车易位、吃过路兵、升变三条特别规则。觉得哪个难，因人而异；两种棋的区别逐条见[象棋和国际象棋有什么不同](/xiangqi-vs-chess)。",
          en: "They are different rather than easy to rank. Xiangqi has a bigger board (90 points against chess's 64 squares), a Horse that can be blocked and a Cannon that captures by jumping; chess has the queen and three special rules — castling, en passant and promotion. Which feels harder depends on the player; [xiangqi vs chess](/xiangqi-vs-chess) goes through the differences one by one.",
          ja: "性質が違うため一概には言えません。シャンチーは90交点の盤と馬の脚・炮が特徴、チェスはクイーンとキャスリング・アンパッサン・プロモーションが特徴です。詳しくは[シャンチーとチェスの違い](/xiangqi-vs-chess)をご覧ください。",
        }),
      },
    ],
  },
} satisfies Dictionary;

export default rulesXiangqiPage;
