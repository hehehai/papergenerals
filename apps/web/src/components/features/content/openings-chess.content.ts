import { type Dictionary, t } from "intlayer";

/**
 * /openings/chess 国际象棋开局入门 (docs/内容页开发.md). Lines and pictures:
 * src/content/openings/chess.ts. Every 「好 / 不好 / 更好」 was checked with
 * Stockfish 19 (each move of each line, 10–30 s a position): project
 * threads/34-files/engine/ and the table in threads/34.md. The page never
 * prints engine numbers, only what they mean. History of the Italian
 * Game: en.wikipedia 「Italian Game」 and 「Two Knights Defense」 (the
 * Fried Liver), checked against a second source (threads/34.md).
 * `italian.moves` follow ITALIAN_LINE two plies at a time.
 * Draft, to be reviewed.
 */
const openingsChessPage = {
  key: "openings-chess-page",
  content: {
    meta: {
      title: t({
        zh: "国际象棋开局入门：三条原则和意大利开局",
        en: "Chess Openings for Beginners: 3 Principles",
      }),
      description: t({
        zh: "国际象棋开局怎么下？记住三条原则：占中心、快出子、早易位。再看新手常犯的错、白方意大利开局每一步为什么这样走、黑方怎么应对 1.e4，和一个开局陷阱。",
        en: "How to start a chess game: three opening principles, common beginner mistakes, the Italian Game for White move by move, Black's answer to 1.e4 and a trap.",
      }),
      ogAlt: t({
        zh: "国际象棋开局：手绘棋盘上的意大利开局",
        en: "Chess openings: the Italian Game on a hand-drawn board",
      }),
    },
    title: t({ zh: "国际象棋开局入门", en: "Chess Openings for Beginners" }),
    lead: t({
      zh: "**开局**就是一盘棋最开始的十来步。国际象棋（台湾叫西洋棋）的开局有几百种名字，可新手不用背：记住**三条原则**，再学会**一条主线**，就能把棋下得有模有样。这一页先讲原则和常见错误，再一步一步讲白方的**意大利开局**、黑方怎么应对 1.e4，最后看一个很多人中过招的陷阱。",
      en: "The **opening** is the first ten or so moves of a game. Chess openings have hundreds of names, but beginners don't need to memorise them: learn **three principles** and **one main line**, and your games will start well. This page covers the principles and the usual mistakes, then the **Italian Game** for White move by move, Black's answer to 1.e4, and a famous trap.",
    }),
    sections: [
      {
        id: "principles",
        heading: t({ zh: "开局三条原则", en: "Three opening principles" }),
        paragraphs: [
          t({
            zh: "**一、占中心。**棋盘正中间的四个格子 d4、e4、d5、e5 叫**中心**。棋子站在中心附近，能去的地方最多；用兵占住中心，对方的子就不好往前站。所以第一步常常是把 e 兵或 d 兵往前走两格。",
            en: "**1. Take the centre.** The four squares in the middle — d4, e4, d5 and e5 — are the **centre**. Pieces near the centre reach the most squares, and pawns in the centre keep enemy pieces out. That's why most games start by moving the e-pawn or d-pawn two squares.",
          }),
          t({
            zh: "**二、快出子。**把马和象从底线请出来，让它们对着中心。出子的意思是让每个子都开始干活。一个好习惯：**开局时一个子尽量只走一次**，先把别的子都叫出来；后最值钱，别太早出来，免得被对方的小子追着跑。",
            en: "**2. Develop your pieces.** Bring the knights and bishops off the back row and point them at the centre — every piece should get to work. A good habit: **move each piece once in the opening** until the others are out, and keep the queen at home for now, so the enemy's smaller pieces can't chase her around.",
          }),
          t({
            zh: "**三、早易位。**王留在中间很危险：中间的兵一换掉，对方的车和后就能直冲过来。马和象出来以后，尽早[王车易位](/rules/chess#castling)，把王藏到边上的兵后面，车也顺便来到中间。",
            en: "**3. Castle early.** A king left in the middle is in danger: once the central pawns are traded, enemy rooks and the queen can charge straight at it. When your knights and bishops are out, [castle](/rules/chess#castling) soon, tucking the king behind the pawns on the side and bringing a rook towards the middle.",
          }),
          t({
            zh: "这三条不是规则，是经验：高手有时故意不照着走，但新手照着走，十盘棋里大多数开局都不会吃亏。",
            en: "These aren't rules of the game, they're experience. Strong players break them on purpose sometimes, but a beginner who follows them will come out of most openings in good shape.",
          }),
        ],
      },
      {
        id: "mistakes",
        heading: t({
          zh: "新手最常犯的开局错误",
          en: "Common beginner mistakes",
        }),
        paragraphs: [
          t({
            zh: "**后出来太早。**很多人第二步就把后跳出去，想几步杀王（比如 1.e4 e5 2.Qh5）。对方只要正常防守，就能一边出子一边赶你的后：2…Nc6 3.Bc4 g6 4.Qf3 Nf6，黑方出了两个子，白后却已经走了两步。电脑认为 2.Qh5 比 2.Nf3 差，走完以后白方先走的那点优势就没了，黑方反而稍好。这种快杀最常见的是[学者杀法](/checkmates/chess/scholars-mate)，学会怎么防，就不怕了。",
            en: "**Bringing the queen out too early.** Plenty of players jump out with the queen on move two, hoping for a quick checkmate (1.e4 e5 2.Qh5). If the other side simply defends, it develops while chasing your queen: 2…Nc6 3.Bc4 g6 4.Qf3 Nf6 — Black has two pieces out, and White's queen has already moved twice. The computer rates 2.Qh5 worse than 2.Nf3: White's small first-move edge is gone and Black is a little better. The best-known quick mate of this kind is [Scholar's Mate](/checkmates/chess/scholars-mate) — easy to stop once you know how.",
          }),
          t({
            zh: "**同一个子走好几次。**比如 1.e4 e5 2.Nf3 Nc6 3.Ng1?，马又跳回了老家：白方白白花了两步，黑方却已经出了一个马，还轮到它走。电脑认为这样一来黑方反而占优。开局时每一步都很宝贵，先把别的子叫出来。",
            en: "**Moving the same piece again and again.** After 1.e4 e5 2.Nf3 Nc6, the silly-looking 3.Ng1? sends the knight back home: White has spent two moves for nothing, while Black has a knight out and is to move. The computer now prefers Black. Every opening move counts — bring out a new piece instead.",
          }),
          t({
            zh: "**只走边上的兵。**1.a4、1.h4 这样的第一步不占中心，也不帮马和象出来。电脑认为它们比 1.e4 差；1.f3 更糟，它还把王旁边的斜线打开了：最快的将死「[愚人杀法](/checkmates/chess/scholars-mate#fools-mate)」（比如 1.f3 e5 2.g4 Qh4#）就是这样来的。",
            en: "**Pushing the edge pawns.** First moves like 1.a4 or 1.h4 don't fight for the centre and don't help any piece come out; the computer rates them worse than 1.e4. 1.f3 is worse still: it opens a diagonal next to your own king — that's how the fastest checkmate in chess, [Fool's Mate](/checkmates/chess/scholars-mate#fools-mate) (for example 1.f3 e5 2.g4 Qh4#), happens.",
          }),
          t({
            zh: "**贪吃，不看对方想干什么。**看到能吃的子先别急，问一句：对方为什么让我吃？著名的[勒加尔陷阱](/games/chess/legal-trap)就是黑方贪吃白后，结果几步之内被将死。",
            en: "**Grabbing material without asking why.** When something looks free, first ask why your opponent is offering it. In the famous [Légal Trap](/games/chess/legal-trap), Black takes White's queen and is checkmated a few moves later.",
          }),
        ],
      },
      {
        id: "white",
        heading: t({
          zh: "白方怎么开局：意大利开局",
          en: "Playing White: the Italian Game",
        }),
        paragraphs: [
          t({
            zh: "「白方最好的开局是哪个？」没有唯一的答案。电脑给 1.e4、1.d4、1.Nf3、1.c4 的评价几乎一样，都只让白方稍稍好一点。新手我们推荐 **1.e4 开头的意大利开局**：子出得快，每一步的道理都简单，正好练前面三条原则。",
            en: "“What's the best opening for White?” There's no single answer: the computer rates 1.e4, 1.d4, 1.Nf3 and 1.c4 almost the same, each giving White only a tiny edge. For beginners we recommend the **Italian Game, starting with 1.e4**: the pieces come out quickly, every move has a simple reason, and it practises all three principles.",
          }),
          t({
            zh: "**意大利开局**是 1.e4 e5 2.Nf3 Nc6 3.Bc4。它是有记录的最古老的开局之一：四百多年前，意大利的波莱里奥（Polerio）、格雷科（Greco）这些棋手就下过、写过它。黑方接着走 3…Bc5，叫做 **Giuoco Piano**，意大利语的意思是「安静的棋」。黑方另外几种应法和每种的思路，详见[意大利开局](/openings/chess/italian-game)。",
            en: "The **Italian Game** is 1.e4 e5 2.Nf3 Nc6 3.Bc4. It is one of the oldest recorded openings: Italian masters such as Polerio and Greco were already playing it and writing about it more than 400 years ago. When Black answers 3…Bc5, it's called the **Giuoco Piano**, Italian for “the quiet game”. For Black's other answers and the plan behind each, see [the Italian Game](/openings/chess/italian-game).",
          }),
          t({
            zh: "下面这条主线走到第 10 步，双方都照着原则下：先出马和象，再易位，然后把子摆到好位置。每一步电脑都认为是好棋（和它自己选的最好着法差不多）。先用棋盘看一遍，再看每一步为什么这样走。",
            en: "The main line below runs to move 10, with both sides following the principles: knights and bishops first, then castling, then putting pieces on good squares. The computer agrees every move is a good one (about as good as its own top choice). Replay it on the board first, then read why each move is played.",
          }),
        ],
      },
      {
        id: "black",
        heading: t({
          zh: "黑方怎么应对 1.e4",
          en: "Playing Black against 1.e4",
        }),
        paragraphs: [
          t({
            zh: "最简单的办法：**照着白方的样子走**。1.e4 e5，黑方也用一个兵占住中心。白方 2.Nf3 攻击 e5 兵，黑方 2…Nc6 一边出马，一边保护它。",
            en: "The simplest plan: **mirror White**. On 1.e4, play 1…e5 and claim the centre with a pawn too. When White attacks that pawn with 2.Nf3, defend it with 2…Nc6, developing a knight at the same time.",
          }),
          t({
            zh: "白方走 3.Bc4 时，3…Bc5 最省心：象也出到好位置，对准白方的 f2。接下来同样是 Nf6、d6、易位，和上面的主线一样。电脑认为 1…e5 是对付 1.e4 最好的几步棋之一；1…c5（西西里防御）、1…e6（法兰西防御）、1…c6（卡罗－康防御）也都不错，等你下熟了再学。",
            en: "If White plays 3.Bc4, then 3…Bc5 is the calmest answer: the bishop comes out to a good square and eyes White's f2. Then Nf6, d6 and castling, just like the main line above. The computer counts 1…e5 among the very best answers to 1.e4; 1…c5 (the Sicilian), 1…e6 (the French) and 1…c6 (the Caro-Kann) are good too — try them once the basics feel easy.",
          }),
          t({
            zh: "白方要是第二、三步就把后跳出来（2.Qh5 或 3.Qf3），想打 f7，就先保护 f7、再出子赶后，上面「后出来太早」那一段就是这样下的。",
            en: "If White brings the queen out on move two or three (2.Qh5 or 3.Qf3) to hit f7, guard f7 first and then develop while chasing the queen — just like in “bringing the queen out too early” above.",
          }),
        ],
      },
      {
        id: "trap",
        heading: t({
          zh: "一个开局陷阱：煎肝攻击",
          en: "A trap to know: the Fried Liver Attack",
        }),
        paragraphs: [
          t({
            zh: "黑方第三步也可以走 3…Nf6（双马防御，也叫两马防御），这是好棋。可白方接着 4.Ng5，马和象一起打 f7，这时黑方要小心了。正确的应法是 4…d5！5.exd5，然后 **5…Na5**，用马去赶白象。",
            en: "On move three Black can also play 3…Nf6, the Two Knights Defence — a good move. But after 4.Ng5 the knight and the bishop both hit f7, and Black has to be careful. The right reply is 4…d5! 5.exd5, and then **5…Na5**, chasing the white bishop.",
          }),
          t({
            zh: "很多人顺手走 **5…Nxd5?**，把兵吃回来。这就中了圈套：**6.Nxf7!** 马吃掉 f7 兵，同时攻击黑后和 h8 的车。6…Kxf7 7.Qf3+ Ke6 8.Nc3，黑王被拖到棋盘中间，白方的子一个个冲过来。这就是有名的**煎肝攻击**（英文 Fried Liver Attack）。",
            en: "Many players recapture automatically with **5…Nxd5?** — and walk into it: **6.Nxf7!** The knight takes the f7 pawn and attacks the queen and the rook on h8. After 6…Kxf7 7.Qf3+ Ke6 8.Nc3, Black's king has been dragged into the middle of the board and White's pieces pour in. This is the famous **Fried Liver Attack**.",
          }),
          t({
            zh: "电脑认为 5…Nxd5 以后白方占优，而 5…Na5 双方差不多。黑王在中间的局面人下起来非常难守，所以常见的说法是：黑方别走 5…Nxd5。想更省心，第三步就走 3…Bc5，根本不给白方这个机会。煎肝攻击的来历、黑王该怎么走，详见[意大利开局](/openings/chess/italian-game#fried-liver)。",
            en: "The computer says White is better after 5…Nxd5, while after 5…Na5 the game is about level. With the king stuck in the middle, Black's position is very hard to defend over the board, which is why the usual advice is simply: don't play 5…Nxd5. For a quieter life, play 3…Bc5 on move three and the trap never comes up. To see where the name comes from and where Black's king should go, read [the Italian Game](/openings/chess/italian-game#fried-liver).",
          }),
          t({
            zh: "这个陷阱也说明：开局里**王的安全最要紧**。黑王一被拖到中间，白方哪怕弃掉一个马、让后早早出来，也很划算。",
            en: "The trap also shows what matters most in the opening: king safety. Once Black's king is dragged into the middle, giving up a knight and bringing the queen out early is worth it for White.",
          }),
        ],
      },
      {
        id: "next",
        heading: t({ zh: "接下来", en: "What next" }),
        paragraphs: [
          t({
            zh: "开局下得好，中局就会出现战术机会：去[国际象棋战术入门](/tactics/chess)学双攻、牵制这些招数；开局走完不知道中局怎么想，可以看[国际象棋怎么赢：新手 10 个好习惯](/chess-strategy-for-beginners)。想看高手怎么快速出子、惩罚对方的慢棋？看[歌剧院对局](/games/chess/opera-game)和[保罗·莫菲：现代开局法则之父](/players/paul-morphy)。也下中国象棋？看看[象棋开局入门](/openings/xiangqi)。",
            en: "A good opening leads to chances in the middlegame: learn forks, pins and the rest on [chess tactics for beginners](/tactics/chess), or read [how to win at chess: 10 beginner strategies](/chess-strategy-for-beginners) for what to do once the opening is over. Want to see fast development punish slow play? Replay [the Opera Game](/games/chess/opera-game) and read [Paul Morphy: father of modern chess openings](/players/paul-morphy). Play Chinese chess too? See [xiangqi openings for beginners](/openings/xiangqi).",
          }),
          t({
            zh: "刚学会走棋？先把[国际象棋新手教程](/learn/chess)走一遍。想马上试试意大利开局？去[和电脑下一盘](/ai)，执白照着主线走；或者把上面的主线放到最后一步，再点「从这个局面和电脑接着下」，从第 10 步以后接着下（这时轮到黑方，你执黑）。",
            en: "Just learned the moves? Take the [chess lessons](/learn/chess) first. Ready to try the Italian Game? [Play the computer](/ai) as White and follow the main line, or step the main-line board above to the end and tap “Play on from here” to continue after move 10 (it's Black's move, so you'll play Black).",
          }),
        ],
      },
    ],
    italian: {
      replayAlt: t({
        zh: "意大利开局主线的回放棋盘，从开始局面走到白方第 10 步",
        en: "Replay board of the Italian Game main line, from the start to White's 10th move",
      }),
      movesTitle: t({ zh: "每一步为什么这样走", en: "Why each move" }),
      moves: [
        t({
          zh: "**1.e4 e5** 双方都用兵占中心，同时给后和象让开了路。",
          en: "**1.e4 e5** Both sides take the centre with a pawn and open lines for the queen and a bishop.",
        }),
        t({
          zh: "**2.Nf3 Nc6** 白马出来攻击 e5 兵；黑马出来保护它。两边都是一边出子一边办事。",
          en: "**2.Nf3 Nc6** White's knight comes out and attacks the e5 pawn; Black's knight comes out and guards it. Both develop with a purpose.",
        }),
        t({
          zh: "**3.Bc4 Bc5** 象出到最活跃的斜线上。白象对准 f7，黑象对准 f2：开局时这两个兵只有王保护，是最弱的地方。",
          en: "**3.Bc4 Bc5** The bishops go to their most active diagonals. White's aims at f7, Black's at f2 — at the start those pawns are guarded only by the king, so they are the weak spots.",
        }),
        t({
          zh: "**4.c3 Nf6** c3 是为以后走 d4、建立大中心做准备；黑方再出一个马，攻击 e4 兵。",
          en: "**4.c3 Nf6** c3 prepares d4 later, for a big centre; Black brings out the other knight and attacks the e4 pawn.",
        }),
        t({
          zh: "**5.d3 d6** 用兵稳稳地保护中心的兵，也给 c1 和 c8 的象打开了路。",
          en: "**5.d3 d6** Each side calmly guards its centre pawn and opens the way for the bishop on c1 or c8.",
        }),
        t({
          zh: "**6.O-O O-O** 双方都易位：王躲到安全的角上，车也离开了角落。接下来把还没出来的子也请出来。",
          en: "**6.O-O O-O** Both sides castle: the king hides in the corner and the rook leaves it. Next, the pieces still at home come out.",
        }),
        t({
          zh: "**7.Re1 a6** 白车来到 e 线，帮忙保护 e4。黑方走 a6，给象留一个退路（a7），免得以后被白方的兵（b4、d4）追着跑。",
          en: "**7.Re1 a6** White's rook comes to the e-file to help guard e4. Black's a6 makes a retreat square (a7) for the bishop, so White's pawns (b4, d4) can't chase it around later.",
        }),
        t({
          zh: "**8.Bb3 Ba7** 两个象都先退一步，躲到安全的地方。以后对方用兵来赶（黑方的 b5、d5，白方的 b4、d4），就赚不到时间了。",
          en: "**8.Bb3 Ba7** Both bishops step back to safe squares in advance, so the other side's pawns (…b5 or …d5 for Black, b4 or d4 for White) can't gain time by chasing them later.",
        }),
        t({
          zh: "**9.h3 h6** 白方的 h3 不让黑象走到 g4 去牵制（也叫钉住）f3 的马（马身后是白后）；黑方的 h6 也一样，不让白象到 g5。顺便还给王留了一个透气的格子。",
          en: "**9.h3 h6** White's h3 stops Black's bishop from going to g4 to pin the f3 knight against the queen; Black's h6 does the same against a white bishop on g5. Both moves also give the king a little breathing room.",
        }),
        t({
          zh: "**10.Nbd2** 第二个马也出来了（c1 的象等一等再出）。这个马接下来常常走到 f1、再到 g3，以后白方还可以找机会走 d4。双方的王都安全了，大部分子也出来了，开局差不多结束，中局就要开始。",
          en: "**10.Nbd2** The second knight comes out (the c1 bishop will follow later). This knight often travels on to f1 and g3, and later White may look for the right moment to push d4. Both kings are safe and most pieces are out: the opening is nearly over and the middlegame is about to begin.",
        }),
      ],
    },
    trapReplayAlt: t({
      zh: "煎肝攻击的回放棋盘：双马防御里黑方走 5…Nxd5，白方 6.Nxf7 弃马",
      en: "Replay board of the Fried Liver Attack: Black plays 5…Nxd5 in the Two Knights and White sacrifices with 6.Nxf7",
    }),
    figures: {
      "opening-center": {
        alt: t({
          zh: "开始局面，中间 d4、e4、d5、e5 四个格子涂成绿色，e 兵和 d 兵各有一个往前两格的箭头",
          en: "The starting position with the four centre squares d4, e4, d5 and e5 shaded green and arrows for the e-pawn and d-pawn moving two squares",
        }),
        caption: t({
          zh: "中心：d4、e4、d5、e5",
          en: "The centre: d4, e4, d5, e5",
        }),
      },
      "opening-black-e5": {
        alt: t({
          zh: "1.e4 e5 2.Nf3 Nc6 以后：白马攻击 e5 兵，黑马保护它",
          en: "After 1.e4 e5 2.Nf3 Nc6: the white knight attacks the e5 pawn and the black knight guards it",
        }),
        caption: t({
          zh: "2.Nf3 攻击，2…Nc6 保护",
          en: "2.Nf3 attacks, 2…Nc6 defends",
        }),
      },
      "opening-italian": {
        alt: t({
          zh: "意大利开局 3.Bc4 Bc5 以后：白象对准 f7，黑象对准 f2",
          en: "The Italian Game after 3.Bc4 Bc5: White's bishop aims at f7, Black's at f2",
        }),
        caption: t({
          zh: "意大利开局：两个象都瞄着对方的 f 兵",
          en: "The Italian Game: both bishops eye the f-pawn",
        }),
      },
      "opening-castled": {
        alt: t({
          zh: "主线第 6 步以后：双方都已经王车易位，王都躲到了 g 线的角上",
          en: "The main line after move 6: both kings have castled and sit safely on the g-file",
        }),
        caption: t({
          zh: "第 6 步：双方都王车易位",
          en: "Move 6: both sides have castled",
        }),
      },
      "opening-early-queen": {
        alt: t({
          zh: "1.e4 e5 2.Qh5 Nc6 3.Bc4 g6 以后：黑兵攻击 h5 的白后，也挡住了白后打 f7 的路",
          en: "After 1.e4 e5 2.Qh5 Nc6 3.Bc4 g6: a black pawn attacks the white queen on h5 and blocks her path to f7",
        }),
        caption: t({
          zh: "3…g6：赶走白后，f7 也安全了",
          en: "3…g6 chases the queen and keeps f7 safe",
        }),
      },
      "opening-two-knights": {
        alt: t({
          zh: "双马防御 4.Ng5 以后：白马和白象都在攻击 f7",
          en: "The Two Knights after 4.Ng5: the white knight and bishop both attack f7",
        }),
        caption: t({
          zh: "4.Ng5：马和象一起打 f7",
          en: "4.Ng5: knight and bishop gang up on f7",
        }),
      },
      "opening-fried-liver": {
        alt: t({
          zh: "6.Nxf7 以后：白马在 f7，同时攻击 d8 的黑后和 h8 的黑车",
          en: "After 6.Nxf7: the white knight on f7 attacks the black queen on d8 and the rook on h8",
        }),
        caption: t({
          zh: "6.Nxf7！马同时打后和车",
          en: "6.Nxf7! The knight hits the queen and the rook",
        }),
      },
    },
  },
} satisfies Dictionary;

export default openingsChessPage;
