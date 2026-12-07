import { type Dictionary, t } from "intlayer";

/**
 * /checkmates/chess 国际象棋基本杀法 (docs/内容页开发.md §7). `patterns` are
 * in the order of src/content/checkmates/chess.ts (the test checks the ids).
 * Pictures are the puzzle's mate seen in a mirror; the puzzles are White to
 * move and mate in one, one answer each (tested). Names and definitions
 * follow en.wikipedia 「Checkmate pattern」, 「Smothered mate」, 「Boden's
 * Mate」, 「Légal Trap」. Draft, to be reviewed (threads/33.md).
 */
const checkmatesChessPage = {
  key: "checkmates-chess-page",
  content: {
    meta: {
      title: t({
        zh: "国际象棋基本杀法 10 招：闷杀、底线杀",
        en: "How to Checkmate: 10 Checkmate Patterns",
      }),
      description: t({
        zh: "国际象棋（西洋棋）新手必会的 10 种杀法：底线杀、梯子杀、闷杀、阿拉伯杀、勒加尔杀等，每招一张图、一道「试一试」，还讲清将死和逼和的区别。",
        en: "Ten checkmate patterns for beginners: back rank, ladder, smothered, Arabian, Anastasia's and Légal's mate, each with a puzzle, plus checkmate vs stalemate.",
      }),
      ogAlt: t({
        zh: "国际象棋基本杀法：手绘棋盘上的闷杀",
        en: "Chess checkmate patterns: a smothered mate on a hand-drawn board",
      }),
    },
    title: t({
      zh: "国际象棋基本杀法 10 招",
      en: "How to Checkmate: 10 Patterns",
    }),
    lead: t({
      zh: "国际象棋（台湾叫西洋棋）里，**将死**就是王被将军、而且怎么走都解不了围；将死对方的王，这盘棋就赢了。将死不是碰运气：几个子摆成固定的样子，王就逃不掉了。这些样子叫**杀法**。下面 10 招从最简单的讲起，每招一张图、几句话和一道「**试一试**」：白方走一步，就能将死黑方。最后还有一节讲**将死和逼和**的区别，那是新手最容易丢掉胜利的地方。",
      en: "**Checkmate** means the king is attacked and has no legal way out, and it wins the game. It isn't luck: when a few pieces stand in the right shape, the king has nowhere to go. These shapes are called **checkmate patterns**. Here are ten, from the easiest up, each with a diagram, a few sentences and a **Try it** puzzle: White to move and checkmate in one. At the end, a section on **checkmate vs stalemate** — the place where beginners most often throw a win away.",
    }),
    intro: {
      heading: t({ zh: "什么是将死？", en: "What is checkmate?" }),
      paragraphs: [
        t({
          zh: "**将死**：对方的王被将军，而且怎么走都解不了围——王走不开，中间挡不住，将军的子也吃不掉。将死了，这盘棋就赢了。还不熟悉规则？先看[国际象棋规则](/rules/chess#check)。",
          en: "**Checkmate** means the enemy king is in check and nothing helps: it can't step away, nothing can block, and the checking piece can't be captured. Checkmate wins the game. New to the rules? Read [how to play chess](/rules/chess#check) first.",
        }),
        t({
          zh: "每一招都是**几个子一起合作**：一个子将军，别的子把王的退路堵住。有时候堵路的竟然是对方**自己的子**。看图时，先找将军的那个子，再一格一格看王为什么跑不掉。",
          en: "Every pattern is **teamwork**: one piece gives check, the others close the king's escape squares. Sometimes the blockers are the defender's **own pieces**. When you look at a diagram, find the checking piece first, then go round the king square by square and ask why it can't run.",
        }),
        t({
          zh: "图里**橙色圈**是进攻的子，**红叉**是王想逃却逃不到的格子，**蓝色圈**是帮倒忙、挡住自家王的子。每张图都是下面那道题答案的「镜子里的样子」（左右翻过来），所以看了图还要自己想一想。",
          en: "In the diagrams, **orange rings** mark the attackers, **red crosses** the squares the king can't escape to, and **blue rings** the defender's own pieces that get in its way. Each diagram is the puzzle's answer seen in a mirror (left and right swapped) — so you still have to think!",
        }),
      ],
    },
    patterns: [
      {
        id: "queen-kiss-mate",
        name: t({ zh: "王后贴脸杀", en: "The Queen Kiss" }),
        other: t({
          zh: "后贴着王，自己的王在后面撑腰",
          en: "also called the kiss of death",
        }),
        paragraphs: [
          t({
            zh: "**后走到对方王的正前方，紧贴着它；自己的王站在后的后面保护后。**后一下子看住王身边所有的格子，王又不能吃后，因为后有保护。",
            en: "**The queen moves right up against the enemy king, and your own king stands behind the queen to protect it.** The queen covers every square around the king, and the king can't take her because she is protected.",
          }),
          t({
            zh: "这是孩子们最先学会的杀法：只要对方的王被赶到边上，你的王又走得过来，后贴上去就赢了。[王后杀单王](/endgames/chess/king-and-queen)讲的就是怎么用后把王一步步赶到边上。",
            en: "This is usually the first mate children learn: once the enemy king is pushed to the edge and your king can come close, the queen steps in and it's over. Our [king and queen checkmate](/endgames/chess/king-and-queen) guide shows how to drive the king to the edge with a queen, step by step.",
          }),
        ],
        mistake: t({
          zh: "后贴上去以前，先看看有没有保护。没有保护的后贴到王脸上，王会直接把后吃掉。",
          en: "Before the queen steps in, check that she is protected. An unprotected queen next to the king simply gets captured.",
        }),
        figureAlt: t({
          zh: "王后贴脸杀：白后贴在黑王前面，白王在白后后面保护它，黑王身边的格子都打了叉",
          en: "The Queen Kiss: the white queen right in front of the black king, protected by the white king behind her; the king's escape squares are crossed out",
        }),
        tryAlt: t({
          zh: "试一试：黑王在底线，白王站在黑王对面隔一格，白后在远处",
          en: "Puzzle: the black king on the back row, the white king two squares in front of it, the white queen far away",
        }),
        tryHint: t({
          zh: "让后斜着走过来，停在两个王的中间。",
          en: "Bring the queen diagonally to the square between the two kings.",
        }),
      },
      {
        id: "back-rank-mate",
        name: t({ zh: "底线杀", en: "Back-Rank Mate" }),
        other: t({
          zh: "王被自己的兵关在最后一排",
          en: "the king locked in behind its own pawns",
        }),
        paragraphs: [
          t({
            zh: "**车（或者后）冲到对方的最后一排（底线）将军，对方的王被自己前面的三个兵挡住，往前走不了。**底线上左右两边的格子也被车看住，王哪里都去不了。",
            en: "**A rook (or queen) reaches the enemy's back row — the back rank — and gives check, while the king is shut in by its own three pawns in front of it.** The rook also covers the squares to the left and right along that row, so the king has nowhere at all to go.",
          }),
          t({
            zh: "高手的对局里也常常出现底线杀。防它的办法很简单：没事的时候，把王前面的一个兵往前推一格（比如 h 兵），给王留一个「透气孔」。[歌剧院对局](/games/chess/opera-game)的最后一步，也是车在底线将死对方。",
            en: "Back-rank mates happen even in strong players' games. The cure is simple: when you have a quiet moment, push one of the pawns in front of your king one square (the h-pawn, for example) to give the king a little window — a *luft*. [The Opera Game](/games/chess/opera-game) also ends with a rook mate on the back row.",
          }),
        ],
        mistake: t({
          zh: "对方要是有一个子能挡在车和王中间，或者能吃掉这个车，就不是底线杀。下棋前先数一数：对方的底线有谁在守？",
          en: "If the defender can put a piece between the rook and the king, or capture the rook, it isn't mate. Before you go for it, count who is guarding the back row.",
        }),
        figureAlt: t({
          zh: "底线杀：白车在黑方底线将军，黑王前面是自己的三个兵，左右两格打了叉",
          en: "Back-rank mate: a white rook checks on Black's back row; the black king is boxed in by its three pawns, the squares beside it crossed out",
        }),
        tryAlt: t({
          zh: "试一试：黑王在王翼，前面三个兵没动过，白车在自己的底线",
          en: "Puzzle: the black king castled behind three unmoved pawns, a white rook on White's back row",
        }),
        tryHint: t({
          zh: "看看哪一条竖线一路通到黑方底线。",
          en: "Find a file that runs all the way to Black's back row.",
        }),
      },
      {
        id: "ladder-mate",
        name: t({ zh: "梯子杀", en: "Ladder Mate" }),
        other: t({
          zh: "两个车轮流，一排一排往上爬",
          en: "two rooks taking turns, one row at a time",
        }),
        paragraphs: [
          t({
            zh: "**一个车看住一整排，另一个车在它前面一排将军。**王不能往后退（那一排被第一个车看住），往前已经是边线，左右又都在将军的那一排上，只能认输。",
            en: "**One rook guards a whole row while the other gives check on the row in front of it.** The king can't step back (that row is guarded by the first rook), there is no row beyond the edge, and sideways is still on the checking row — so it's mate.",
          }),
          t({
            zh: "王还在棋盘中间的时候也能用：两个车轮流往前将军，一个守住一排，另一个再往前一排，像爬梯子一样把王赶到边上，所以英文叫它 ladder mate（梯子杀）。",
            en: "It also works when the king starts in the middle: the two rooks take turns, one guarding a row while the other checks one row further on, climbing the board like a ladder until the king reaches the edge. Some people call it the lawnmower mate.",
          }),
        ],
        mistake: t({
          zh: "两个车要离王远一点。车要是走到王旁边，又没有别的子保护，王会把它吃掉。",
          en: "Keep both rooks away from the king. A rook that lands next to the king with nothing protecting it gets captured.",
        }),
        figureAlt: t({
          zh: "梯子杀：一个白车看住第七排，另一个白车在第八排将军，黑王在底线中间",
          en: "Ladder mate: one white rook guards the seventh row, the other checks on the eighth; the black king is in the middle of the back row",
        }),
        tryAlt: t({
          zh: "试一试：一个白车已经在第七排，另一个在白方的角上",
          en: "Puzzle: one white rook already on the seventh row, the other in White's corner",
        }),
        tryHint: t({
          zh: "第七排已经守住了，把另一个车送到第八排。",
          en: "The seventh row is already guarded; send the other rook to the eighth.",
        }),
      },
      {
        id: "king-and-rook-mate",
        name: t({ zh: "王车杀王", en: "King and Rook Mate" }),
        other: t({
          zh: "只剩一个车，也能将死",
          en: "one rook is enough",
        }),
        paragraphs: [
          t({
            zh: "**对方的王在边线上，你的王在它正对面隔一格；车沿着边线将军。**王往前的三个格子被你的王看住，边线上左右两格被车看住。",
            en: "**The enemy king is on the edge, your king stands right opposite it with one square between them, and the rook checks along the edge.** Your king covers the three squares in front of the enemy king; the rook covers the edge itself.",
          }),
          t({
            zh: "只剩王和一个车的时候，一定能赢，可要先把对方的王赶到边上。怎么赶？我们专门写了一页[王车杀王：盒子法](/endgames/chess/king-and-rook)，一步一步教，还能直接和电脑练。",
            en: "With only a king and a rook left you can always win — but first you have to drive the enemy king to the edge. How? Our [king and rook checkmate](/endgames/chess/king-and-rook) guide teaches the “box” method step by step, and you can practise it against the computer.",
          }),
        ],
        mistake: t({
          zh: "两个王要正对着。王要是斜着错开一格，对方的王就能从旁边溜出去，车将军也没用。",
          en: "The kings must face each other squarely. If yours is one file off, the enemy king slips out to the side and the check does nothing.",
        }),
        figureAlt: t({
          zh: "王车杀王：黑王在底线，白王在它正对面隔一格，白车沿底线将军",
          en: "King and rook mate: the black king on the back row, the white king right opposite with a square between, the white rook checking along the back row",
        }),
        tryAlt: t({
          zh: "试一试：两个王正对着，白车在另一边的角上",
          en: "Puzzle: the two kings face each other; the white rook waits in the far corner",
        }),
        tryHint: t({
          zh: "车沿着竖线一路走到底。",
          en: "Run the rook straight up its file to the back row.",
        }),
      },
      {
        id: "smothered-mate",
        name: t({ zh: "闷杀", en: "Smothered Mate" }),
        other: t({
          zh: "马跳进来，王被自己人闷住",
          en: "a knight, and a king buried by its own pieces",
        }),
        paragraphs: [
          t({
            zh: "**王在角上，身边的格子全被自己的子占满；马跳过去将军。**马会跳，挡不住；王动不了，跑不掉。只要马没人能吃，就将死了。",
            en: "**The king sits in the corner with every square around it filled by its own pieces, and a knight jumps in with check.** A knight's check can't be blocked, and the king can't move. If nobody can take the knight, it's mate.",
          }),
          t({
            zh: "闷杀最常出现在角上，因为角上只要三个子就能把王围住。早在 1497 年西班牙人卢塞纳写的棋书里，就已经有这种杀法。",
            en: "It is most often seen in the corner, because there only three pieces are needed to surround the king. The idea appears as early as Lucena's chess book, printed in Spain in 1497.",
          }),
        ],
        mistake: t({
          zh: "王身边只要还留着一个空格，或者有子能吃掉马，就不是闷杀。",
          en: "One free square next to the king, or a piece that can take the knight, and it isn't a smothered mate.",
        }),
        figureAlt: t({
          zh: "闷杀：黑王在角上，被自己的车和两个兵围住，白马跳到旁边将军",
          en: "Smothered mate: the black king in the corner, surrounded by its own rook and two pawns, checked by a white knight",
        }),
        tryAlt: t({
          zh: "试一试：黑王在角上，身边是自己的车和兵，白马在不远处",
          en: "Puzzle: the black king in the corner next to its own rook and pawns, a white knight nearby",
        }),
        tryHint: t({
          zh: "找一个马能跳到、又能将军的格子。",
          en: "Find a square the knight can reach that also gives check.",
        }),
      },
      {
        id: "arabian-mate",
        name: t({ zh: "阿拉伯杀", en: "Arabian Mate" }),
        other: t({
          zh: "车和马在角上配合",
          en: "rook and knight in the corner",
        }),
        paragraphs: [
          t({
            zh: "**王在角上；车贴着王将军，马站在离王斜着两格的地方，一边保护车，一边看住王的另一个退路。**",
            en: "**The king is in the corner; the rook gives check right next to it, and the knight stands two squares away diagonally, protecting the rook and covering the king's last escape square.**",
          }),
          t({
            zh: "它是最古老的杀法之一：古代阿拉伯人的棋书里就写过它。那时候的棋没有今天的后和象，车和马是最强的子，所以车马配合特别重要。",
            en: "It is one of the oldest patterns of all: it is already described in ancient Arabic chess manuscripts. Back then the game had no modern queen or bishop, so the rook and the knight were the strongest pieces and their teamwork mattered most.",
          }),
        ],
        mistake: t({
          zh: "马的位置差一格都不行：马必须同时保护车，又看住王旁边的那个格子。",
          en: "The knight has to be on exactly the right square: it must protect the rook and cover the square beside the king at the same time.",
        }),
        figureAlt: t({
          zh: "阿拉伯杀：黑王在角上，白车贴着它将军，白马在斜着两格的地方保护白车",
          en: "Arabian mate: the black king in the corner, a white rook checking next to it, a white knight two squares away diagonally protecting the rook",
        }),
        tryAlt: t({
          zh: "试一试：黑王在角上，白马已经就位，白车在第七排的另一头",
          en: "Puzzle: the black king in the corner, the white knight already in place, a white rook at the other end of the seventh row",
        }),
        tryHint: t({
          zh: "车沿着第七排一路走过去，贴到王身边。",
          en: "Slide the rook along the seventh row right up to the king.",
        }),
      },
      {
        id: "anastasias-mate",
        name: t({ zh: "阿纳斯塔西娅杀", en: "Anastasia's Mate" }),
        other: t({
          zh: "马把王关在边上，车来将军",
          en: "a knight pins the king to the edge, a rook finishes",
        }),
        paragraphs: [
          t({
            zh: "**王在棋盘边上，旁边是自己的一个兵；马在不远处看住王往外逃的两个格子；车从边线那一竖排将军。**",
            en: "**The king is on the edge of the board next to one of its own pawns; a knight a little way off covers the two squares it could flee to; a rook gives check down the edge file.**",
          }),
          t({
            zh: "这个名字来自一本 1803 年的德国小说《阿纳斯塔西娅与国际象棋》。实战里，常常先送掉一个后或车，把边线打开，再用车将死。",
            en: "The name comes from a German novel of 1803, *Anastasia und das Schachspiel*. In real games the edge file is often opened first by sacrificing a queen or rook there.",
          }),
        ],
        mistake: t({
          zh: "马要看住的是王斜对角上、离开边线的那两个格子。马站错了，王就从那里溜走。",
          en: "The knight must cover the two diagonal squares that lead away from the edge. Put it elsewhere and the king walks out there.",
        }),
        figureAlt: t({
          zh: "阿纳斯塔西娅杀：黑王在边线上，旁边是自己的兵，白马看住它的退路，白车沿边线将军",
          en: "Anastasia's mate: the black king on the edge beside its own pawn, a white knight covering its escape, a white rook checking down the edge file",
        }),
        tryAlt: t({
          zh: "试一试：黑王在边线上，白马已经就位，白车在棋盘中间",
          en: "Puzzle: the black king on the edge, the white knight already in place, a white rook in the middle of the board",
        }),
        tryHint: t({
          zh: "车横着走到王所在的那条边线上。",
          en: "Move the rook sideways onto the king's edge file.",
        }),
      },
      {
        id: "opera-mate",
        name: t({ zh: "歌剧院杀", en: "Opera Mate" }),
        other: t({
          zh: "车在底线将军，远处的象撑腰",
          en: "a rook on the back row, backed by a bishop from afar",
        }),
        paragraphs: [
          t({
            zh: "**车冲到底线、贴着王将军；远处的象斜着保护这个车，同时看住王正前方的格子。**王的另一边被自己的子挡住。",
            en: "**A rook lands on the back row right next to the king with check, and a bishop far away protects it along a diagonal while covering the square in front of the king.** The king's other side is blocked by its own pieces.",
          }),
          t({
            zh: "名字来自 1858 年莫菲在巴黎歌剧院包厢里下的那盘[歌剧院对局](/games/chess/opera-game)：最后一步就是这个样子。它和底线杀很像，只是车靠的不是对方的兵，而是自己的象。",
            en: "It takes its name from [the Opera Game](/games/chess/opera-game), played by Paul Morphy in a box at the Paris opera in 1858, which ends exactly like this. It is a cousin of the back-rank mate, but the rook is held up by a bishop instead.",
          }),
        ],
        mistake: t({
          zh: "车在王身边，没有象保护就会被王吃掉。先确认象的斜线是通的。",
          en: "Next to the king, the rook gets captured unless the bishop protects it. Make sure the bishop's diagonal is open first.",
        }),
        figureAlt: t({
          zh: "歌剧院杀：白车在黑方底线贴着黑王将军，远处的白象斜着保护它",
          en: "Opera mate: a white rook checks next to the black king on its back row, protected by a distant white bishop",
        }),
        tryAlt: t({
          zh: "试一试：白象已经在斜线上，白车在白方底线",
          en: "Puzzle: the white bishop already on its diagonal, the white rook on White's back row",
        }),
        tryHint: t({
          zh: "象已经守着那个格子了，让车冲上去。",
          en: "The bishop already guards the square — send the rook up.",
        }),
      },
      {
        id: "bodens-mate",
        name: t({ zh: "博登杀", en: "Boden's Mate" }),
        other: t({
          zh: "两个象交叉将死",
          en: "two bishops on crossing diagonals",
        }),
        paragraphs: [
          t({
            zh: "**两个象从两条交叉的斜线上一起围住王：一个将军，另一个看住王的退路。**王身边剩下的格子，被它自己的车和马占着。",
            en: "**Two bishops on crossing diagonals trap the king together: one gives check, the other covers its escape.** The remaining squares around the king are taken by its own rook and knight.",
          }),
          t({
            zh: "常见于向后翼易位（长易位）以后的王。名字来自英国棋手博登：1853 年他在伦敦用这招赢了一盘，不过更早的 1844 年就有人这样将死过。",
            en: "It usually catches a king that has castled queenside. It is named after the English player Samuel Boden, who won with it in London in 1853 — though it had already appeared in a game in 1844.",
          }),
        ],
        mistake: t({
          zh: "两个象的斜线中间不能有子挡着。还要看看将军的象会不会被吃掉。",
          en: "Nothing may stand on either bishop's diagonal. And check that the checking bishop can't simply be captured.",
        }),
        figureAlt: t({
          zh: "博登杀：黑王在后翼，两个白象从交叉的斜线上围住它，黑车和黑马挡住了它的退路",
          en: "Boden's mate: the black king on the queenside, two white bishops on crossing diagonals, the black rook and knight blocking its escape",
        }),
        tryAlt: t({
          zh: "试一试：黑王长易位到了后翼，一个白象已经看住斜线，另一个白象在棋盘中间",
          en: "Puzzle: the black king castled queenside, one white bishop already on its diagonal, the other in the middle of the board",
        }),
        tryHint: t({
          zh: "另一个象斜着冲到棋盘边上去将军。",
          en: "Send the other bishop diagonally to the edge of the board to check.",
        }),
      },
      {
        id: "legals-mate",
        name: t({ zh: "勒加尔杀", en: "Légal's Mate" }),
        other: t({
          zh: "送掉后，用三个小子将死",
          en: "give up the queen, mate with three minor pieces",
        }),
        paragraphs: [
          t({
            zh: "**一个象将军把王赶出来，两个马跟上：一个将军，另一个守住剩下的退路。**这时候对方虽然多一个后，却已经输了。",
            en: "**A bishop's check drives the king out, then two knights finish: one gives check, the other covers the last escape squares.** The defender is a whole queen up — and lost.",
          }),
          t({
            zh: "它来自一个有名的开局陷阱：白方故意让黑方吃掉自己的后，黑方一贪吃，就被这三个子将死。这是 18 世纪巴黎的一位高手勒加尔的故事，详细的过程见[勒加尔陷阱](/games/chess/legal-trap)。",
            en: "It comes from a famous opening trap: White lets Black capture the queen, and if Black grabs it, these three pieces mate. The story belongs to Légal, a strong player in 18th-century Paris; see [Légal's trap](/games/chess/legal-trap) for the whole thing.",
          }),
        ],
        mistake: t({
          zh: "这招只在对方吃了后、又让王走出来的时候才成立。别在真实对局里随便送后，先算清楚。",
          en: "It only works if the defender takes the queen and the king walks out. Don't throw your queen away in a real game without counting first.",
        }),
        figureAlt: t({
          zh: "勒加尔杀：黑王被赶到第七排，白象和两个白马把它围住，黑方的后和象挡住了自己的王",
          en: "Légal's mate: the black king driven up to the seventh row, surrounded by a white bishop and two white knights; Black's own queen and bishop block it in",
        }),
        tryAlt: t({
          zh: "试一试：黑方刚吃掉白后，黑王被象将军后走了出来",
          en: "Puzzle: Black has just taken White's queen, and the black king has stepped out of a bishop's check",
        }),
        tryHint: t({
          zh: "c3 的马跳到中间去将军。",
          en: "The knight on c3 jumps to the centre with check.",
        }),
      },
    ],
    stalemate: {
      heading: t({
        zh: "将死和逼和有什么区别？",
        en: "What's the difference between checkmate and stalemate?",
      }),
      paragraphs: [
        t({
          zh: "两张图里，黑王都一步也走不了。区别只有一个：**有没有被将军**。",
          en: "In both diagrams the black king can't move at all. There is only one difference: **is it in check?**",
        }),
        t({
          zh: "**将死**：王被将军，又解不了，下棋的人输了。**逼和**：王没有被将军，可是轮到他走时，一步合法的棋都没有。这在国际象棋里是**和棋**，谁也不赢。（中国象棋正好相反：一步也走不了就算输，叫「困毙」。）",
          en: "**Checkmate**: the king is in check and can't escape — that side loses. **Stalemate**: the king is *not* in check, but its side has no legal move when it's their turn. In chess that is a **draw**: nobody wins. (Xiangqi is the opposite: having no move loses.)",
        }),
        t({
          zh: "逼和最常在什么时候发生？**你的子越多、越快赢的时候。**对方只剩一个王，你有一个后，王被赶到角上；这时你一心想「再围紧一点」，走了一步不将军的棋，就把对方的王闷死了，却不是将死。",
          en: "When does stalemate happen? **When you are far ahead.** The enemy has only a king left, you have a queen, the king is in the corner — and you play one more quiet move to “tighten the net”. Now the king can't move, but it isn't in check.",
        }),
        t({
          zh: "防逼和的办法：每走一步以前问一句——**「我走完以后，对方还有棋可走吗？」**如果没有，就一定要走一步将军的棋，而且是将死。更多陷阱和练习见[逼和](/rules/chess/stalemate)。",
          en: "The habit that prevents it: before every move, ask **“After my move, will my opponent have any move at all?”** If not, your move had better be a check — and a checkmate. More traps and puzzles: [stalemate in chess](/rules/chess/stalemate).",
        }),
      ],
      mateCaption: t({
        zh: "将死：白后将军，有白王保护，黑王跑不掉。白方赢。",
        en: "Checkmate: the white queen gives check, protected by the white king. White wins.",
      }),
      mateAlt: t({
        zh: "将死：黑王在角上，白后贴着它将军，白王在后面保护白后",
        en: "Checkmate: the black king in the corner, the white queen next to it giving check, protected by the white king",
      }),
      stalemateCaption: t({
        zh: "逼和：轮到黑方走，黑王没被将军，可三个格子都被白后看住。和棋！",
        en: "Stalemate: Black to move, the king isn't in check, but the queen covers all three squares. A draw!",
      }),
      stalemateAlt: t({
        zh: "逼和：黑王在角上，白后在离它一个马步的地方，没有将军，黑王身边的格子都被看住",
        en: "Stalemate: the black king in the corner, the white queen a knight's jump away, not giving check but covering every square around the king",
      }),
      tryHeading: t({
        zh: "试一试：将死它，别逼和",
        en: "Try it: checkmate, don't stalemate",
      }),
      tryIntro: t({
        zh: "黑王已经一步都走不了。白方有 7 步棋会逼和，只有 1 步能将死。找出这一步。",
        en: "The black king already has no move. Seven of White's moves stalemate and only one checkmates — find it.",
      }),
      tryAlt: t({
        zh: "试一试：黑王在角上，白后和白王就在旁边",
        en: "Puzzle: the black king in the corner, the white queen and king right next to it",
      }),
      tryHint: t({
        zh: "后贴到王身边，让自己的王保护它。",
        en: "Put the queen right next to the king, where your own king protects her.",
      }),
    },
    spot: {
      heading: t({
        zh: "在真实对局里认出它们",
        en: "Spotting them in real games",
      }),
      paragraphs: [
        t({
          zh: "真实的对局里，杀法很少一下子就摆好。常见的样子是：先将军把对方的王赶到某个格子，或者先送掉一个子把路打开，然后才出现上面的图形。所以下棋时可以问自己：**「再走一两步，能不能摆出其中一个样子？」**",
          en: "In a real game these shapes rarely appear all at once. Usually one side first drives the king to a certain square with checks, or gives up a piece to open a line, and only then does the pattern appear. So ask yourself during a game: **“Could I reach one of these shapes in one or two moves?”**",
        }),
        t({
          zh: "反过来也一样：看看自己的王，是不是也快被摆成某个杀法了。底线杀和闷杀，常常抓住的就是「没注意自己王」的人。最快的例子是只走四步的[学者杀法](/checkmates/chess/scholars-mate)，那一页也教你怎么防。",
          en: "And the other way round: check whether your own king is about to be caught. Back-rank and smothered mates usually catch players who forgot about their own king. The quickest example is the four-move [Scholar's Mate](/checkmates/chess/scholars-mate) — that page also shows how to stop it.",
        }),
      ],
    },
    next: {
      heading: t({ zh: "接着练", en: "Keep practising" }),
      paragraphs: [
        t({
          zh: "[国际象棋入门课](/learn/chess?step=drill-1)的最后有三道「一步杀」，接着做做看；然后[和电脑下一盘](/ai)，试着用上今天学的杀法。想先赢子再将死？看[国际象棋战术入门](/tactics/chess)。规则还有不清楚的地方，回到[国际象棋规则](/rules/chess)查一查。",
          en: "The [chess lesson](/learn/chess?step=drill-1) ends with three mate-in-one drills — try them next. Then [play the computer](/ai) and use today's patterns for real. Want to win material first? See [chess tactics for beginners](/tactics/chess). Unsure about a rule? Look it up in [how to play chess](/rules/chess).",
        }),
        t({
          zh: "想每天练一练？[每日一题](/puzzles)每天有一道国际象棋题、一道中国象棋题，一步杀、两步杀都有。想看「里加魔术师」怎样靠弃子打开杀王大门，去读[米哈伊尔·塔尔](/players/mikhail-tal)。也下中国象棋？[象棋基本杀法](/checkmates/xiangqi)里有马后炮、重炮、闷宫等 10 招，「闷宫」和这里的「闷杀」是同一个道理。",
          en: "Want a little practice every day? [Daily puzzles](/puzzles) has a new chess and xiangqi puzzle each day, with mates in one and two. To see how the Magician from Riga opened the door to checkmate with fearless sacrifices, read [Mikhail Tal](/players/mikhail-tal). Play Chinese chess too? [Basic xiangqi checkmates](/checkmates/xiangqi) has ten patterns of its own; its “smothered cannon” works just like the smothered mate here.",
        }),
      ],
    },
    tryLabel: t({ zh: "试一试", en: "Try it" }),
    answerLabel: t({ zh: "答案", en: "Answer" }),
    mistakeLabel: t({ zh: "常见误区", en: "Watch out" }),
    hintLabel: t({ zh: "提示", en: "Hint" }),
    prompt: t({
      zh: "白方先走，一步将死黑方。",
      en: "White to move and checkmate in one.",
    }),
    /** 快问快答 (quick-answers.tsx): only facts this page already states. */
    quick: [
      {
        q: t({
          zh: "最快几步能将死？",
          en: "What is the fastest checkmate?",
        }),
        a: t({
          zh: "两步：**愚人杀法** 1.f3 e5 2.g4?? Qh4#，黑方第二步就将死白方。白方最快要三步。详见[学者杀法和愚人杀法](/checkmates/chess/scholars-mate)。",
          en: "Two moves: **Fool's Mate**, 1.f3 e5 2.g4?? Qh4#, where Black mates on the second move. White needs at least three. See [Scholar's Mate and Fool's Mate](/checkmates/chess/scholars-mate).",
        }),
      },
      {
        q: t({
          zh: "只剩一个王能将死对方吗？",
          en: "Can a lone king checkmate?",
        }),
        a: t({
          zh: "不能。王不能走到对方王旁边，所以王自己永远将不了军；双方都只剩王就是和棋。想逼着将死只剩一个王的对方，最少要一个后或一个车，或者两个象、一象一马，再配合自己的王；只有一个象或一个马是将不死的。",
          en: "No. A king can never step next to the other king, so it can never give check on its own, and two bare kings are a draw. To force mate against a lone king you need at least a queen or a rook — or two bishops, or a bishop and a knight — working with your king; a single bishop or knight can't do it.",
        }),
      },
      {
        q: t({
          zh: "王加一个车一定能将死单王吗？",
          en: "Can king and rook always checkmate a lone king?",
        }),
        a: t({
          zh: "能，只要车不被白白吃掉、也别走成逼和。双方都走最好的着法时最多 16 步；办法见[王车杀单王](/endgames/chess/king-and-rook)。",
          en: "Yes, as long as the rook isn't lost and you don't stalemate. With best play it takes at most 16 moves; [king and rook checkmate](/endgames/chess/king-and-rook) shows how.",
        }),
      },
      {
        q: t({
          zh: "新手最常遇到哪种将死？",
          en: "Which checkmate do beginners run into most?",
        }),
        a: t({
          zh: "[底线杀](/checkmates/chess#back-rank-mate)：车或后冲到最后一排将军，王被自己的兵挡住出不来。没事的时候把王前面的一个兵推一格，给王留个「透气孔」，就能防住。",
          en: "The [back-rank mate](/checkmates/chess#back-rank-mate): a rook or queen checks on the last row while the king is shut in by its own pawns. Pushing one pawn in front of your king when you have a quiet moment gives it an escape square.",
        }),
      },
      {
        q: t({
          zh: "什么是闷杀？",
          en: "What is a smothered mate?",
        }),
        a: t({
          zh: "王在角上，身边的格子全被自己的子占满，对方的马跳过来将军。马的将军挡不住，王又动不了，只要没人能吃掉马，就是将死。",
          en: "The king sits in a corner with every square around it filled by its own pieces, and a knight jumps in with check. A knight's check can't be blocked, so if nobody can take the knight, it's mate.",
        }),
      },
      {
        q: t({
          zh: "在棋盘中间能将死王吗？",
          en: "Can you checkmate a king in the middle of the board?",
        }),
        a: t({
          zh: "能，只要王正被将军，身边的八个格子又都被看住或者被它自己的子占着。只有一个车或一个后加自己的王时，必须先把王赶到边上。",
          en: "Yes, if the king is in check and all eight squares around it are covered or blocked by its own pieces. With only a rook or a queen and your king, you have to drive the enemy king to the edge first.",
        }),
      },
    ],
  },
} satisfies Dictionary;

export default checkmatesChessPage;
