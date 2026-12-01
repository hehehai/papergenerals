import { type Dictionary, t } from "intlayer";

/**
 * /openings/chess/italian-game 意大利开局 (第五批, project threads/63.md;
 * docs/内容页开发.md). Lines, pictures, the defence boards and the puzzle:
 * src/content/openings/italian-game.ts. Every 「好 / 不好 / 占优 / 差不多」
 * was checked with Stockfish (threads/63-files/engine.md); the page never
 * prints engine numbers, only what they mean. Names and move orders: the
 * English and Chinese Wikipedia articles and the Lichess opening names
 * (github.com/lichess-org/chess-openings); sources in threads/63.md.
 * Draft, to be reviewed.
 */
const italianGamePage = {
  key: "italian-game-page",
  content: {
    meta: {
      title: t({
        zh: "意大利开局走法：新手怎么下，怎么防煎肝攻击",
        en: "Italian Game Chess Opening for Beginners",
      }),
      description: t({
        zh: "意大利开局走法：1.e4 e5 2.Nf3 Nc6 3.Bc4，出子快、瞄准 f7，适合新手。讲黑方两种应法、怎么躲开煎肝攻击，附三道练习。",
        en: "The Italian Game (1.e4 e5 2.Nf3 Nc6 3.Bc4) for beginners: the ideas after 3…Bc5 and 3…Nf6, how to avoid the Fried Liver Attack, and puzzles to try.",
      }),
      ogAlt: t({
        zh: "意大利开局：白象从 c4 瞄准黑方的 f7 兵",
        en: "The Italian Game: White's bishop on c4 aims at Black's f7 pawn",
      }),
    },
    title: t({ zh: "意大利开局", en: "The Italian Game" }),
    crumb: t({ zh: "国际象棋开局", en: "Chess openings" }),
    lead: t({
      zh: "**意大利开局**的走法是 **1.e4 e5 2.Nf3 Nc6 3.Bc4**：白象出到 c4，瞄准黑方最弱的 **f7** 兵。它出子快、每一步的道理都简单，第四步就能王车易位，所以常常拿来教刚学国际象棋（台湾叫西洋棋）的人。黑方最常见的应法有两种：**3…Bc5** 和 **3…Nf6**。这一页讲这两种应法各自的思路，黑方怎么躲开有名的**煎肝攻击**，还有新手最容易掉进去的几个坑。不用背长长的变化，记住每一步「为什么」就够了。每一句「好棋」「坏棋」都用国际象棋引擎 Stockfish 核对过。",
      en: "The **Italian Game** starts **1.e4 e5 2.Nf3 Nc6 3.Bc4**: White's bishop comes out to c4 and aims at **f7**, the weakest pawn in Black's camp. The pieces come out fast, every move has a simple reason, and White can castle on move four — which is why it is so often the first opening beginners learn. Black has two main answers, **3…Bc5** and **3…Nf6**. This page explains the plan behind each one, how Black avoids the famous **Fried Liver Attack**, and the traps beginners fall into most. There are no long lines to memorise: knowing why each move is played is enough. Every “good move” and “mistake” here was checked with the chess engine Stockfish.",
    }),
    facts: {
      title: t({ zh: "一眼看懂", en: "At a glance" }),
      items: [
        t({
          zh: "**走法**：1.e4 e5 2.Nf3 Nc6 3.Bc4",
          en: "**Moves**: 1.e4 e5 2.Nf3 Nc6 3.Bc4",
        }),
        t({
          zh: "**白方的想法**：占中心、快出子、早易位，象对准 f7",
          en: "**White's idea**: take the centre, develop fast, castle early, aim the bishop at f7",
        }),
        t({
          zh: "**黑方的两种主要应法**：3…Bc5（Giuoco Piano）和 3…Nf6（双马防御）",
          en: "**Black's two main answers**: 3…Bc5 (the Giuoco Piano) and 3…Nf6 (the Two Knights Defence)",
        }),
        t({
          zh: "**最有名的陷阱**：煎肝攻击——双马防御里黑方走了 5…Nxd5? 以后",
          en: "**Most famous trap**: the Fried Liver Attack, after Black's 5…Nxd5? in the Two Knights",
        }),
        t({
          zh: "**电脑怎么看**：3.Bc4 是好棋，双方机会差不多，白方只是稍稍好一点",
          en: "**What the computer says**: 3.Bc4 is a good move; the chances are about even, with White a tiny bit better",
        }),
      ],
    },
    sections: [
      {
        id: "what",
        heading: t({
          zh: "意大利开局是什么？",
          en: "What is the Italian Game?",
        }),
        paragraphs: [
          t({
            zh: "意大利开局就是这三步：**1.e4 e5 2.Nf3 Nc6 3.Bc4**。白方先用 e 兵占住中心，再出马攻击黑方的 e5 兵；黑方也出马，保护 e5。第三步白方把象走到 c4，这个象沿着斜线一直看到黑方的 f7 兵。",
            en: "The Italian Game is these three moves: **1.e4 e5 2.Nf3 Nc6 3.Bc4**. White puts the e-pawn in the centre, then brings out a knight that attacks Black's e5 pawn; Black brings out a knight too and guards it. On move three White develops the bishop to c4, where it looks all the way down the diagonal to Black's f7 pawn.",
          }),
          t({
            zh: "它是有记录的最古老的开局之一。16 世纪就有棋手研究它，比如意大利的波莱里奥（Polerio）；意大利人格雷科（Greco）在 1620 年前后整理的对局里，它也是最常见的开局之一。",
            en: "It is one of the oldest recorded openings. Players such as the Italian Giulio Cesare Polerio were already studying it in the 1500s, and it is one of the most common openings in the games the Italian Gioachino Greco collected around 1620.",
          }),
        ],
      },
      {
        id: "why",
        heading: t({
          zh: "为什么意大利开局适合新手？",
          en: "Why is the Italian Game good for beginners?",
        }),
        paragraphs: [
          t({
            zh: "因为它正好练开局最重要的三条原则：占中心、快出子、早易位（[开局入门](/openings/chess#principles)讲过这三条）。具体来说：",
            en: "Because it practises the three big opening principles — take the centre, develop your pieces, castle early (see [chess openings for beginners](/openings/chess#principles)). In detail:",
          }),
          t({
            zh: "**每一步都在干活。**1.e4 占中心，2.Nf3 出马还顺便攻击 e5 兵，3.Bc4 出象。三步棋，两个子已经出来了。",
            en: "**Every move does a job.** 1.e4 takes the centre, 2.Nf3 develops a knight and attacks e5, 3.Bc4 develops a bishop. Three moves, two pieces out.",
          }),
          t({
            zh: "**象对准 f7。**开局时 f7 兵只有黑王一个子保护，是黑方最弱的地方（白方的 f2 也一样）。黑方一不留神，白方就有机会，下面的煎肝攻击就是在打 f7。",
            en: "**The bishop aims at f7.** At the start, the f7 pawn is guarded only by Black's king, which makes it Black's weakest point (White's f2 is the same). If Black gets careless, White has chances — the Fried Liver Attack below is all about f7.",
          }),
          t({
            zh: "**第四步就能易位。**王和车之间的马和象都走开了，4.O-O 就能把王藏到角上的兵后面。",
            en: "**You can castle on move four.** The knight and bishop between the king and the rook are already gone, so 4.O-O tucks the king away behind its pawns.",
          }),
          t({
            zh: "**电脑也认可。**在 1.e4 e5 2.Nf3 Nc6 这个局面，电脑认为 3.Bc4 和高手更常走的西班牙开局 3.Bb5 差不多好。",
            en: "**The computer approves.** After 1.e4 e5 2.Nf3 Nc6, the computer rates 3.Bc4 about as good as 3.Bb5, the Ruy Lopez that strong players choose more often.",
          }),
          t({
            zh: "那它是不是「白方最好的开局」？其实没有唯一最好的开局：电脑给几种好的第一步打的分都差不多（见[开局入门](/openings/chess#white)）。意大利开局的好处是，新手容易懂，也容易下好。",
            en: "So is it “the best chess opening for White”? There isn't a single best one: the computer rates the good first moves almost the same (see [the openings page](/openings/chess#white)). What the Italian Game gives a beginner is a plan that is easy to understand and easy to play well.",
          }),
        ],
      },
      {
        id: "replies",
        heading: t({
          zh: "黑方第三步怎么应？",
          en: "How does Black answer 3.Bc4?",
        }),
        paragraphs: [
          t({
            zh: "黑方最常见、也最好的两种应法是 **3…Bc5** 和 **3…Nf6**，电脑给这两步的评价几乎一样。",
            en: "Black's two most common answers are also the best ones: **3…Bc5** and **3…Nf6**. The computer rates them almost exactly the same.",
          }),
          t({
            zh: "**3…Bc5** 叫 **Giuoco Piano**（意大利语，意思是「安静的棋」）：黑方也把象出到最活跃的斜线上，对准白方的 f2。局面比较平稳，适合刚学的人。",
            en: "**3…Bc5** is the **Giuoco Piano** (Italian for “quiet game”): Black's bishop also takes its most active diagonal and aims at White's f2. The game stays calm, which suits beginners.",
          }),
          t({
            zh: "**3…Nf6** 叫**双马防御**（也叫两马防御）：黑方先出第二个马，马上攻击白方的 e4 兵。它比 3…Bc5 尖锐，因为白方可以走 4.Ng5 去打 f7。",
            en: "**3…Nf6** is the **Two Knights Defence**: Black brings out the second knight and attacks White's e4 pawn straight away. It is sharper than 3…Bc5, because White can answer 4.Ng5 and go after f7.",
          }),
          t({
            zh: "别的应法，比如 3…Be7、3…d6，也能下，只是有点被动，电脑认为黑方会稍差一点。要小心的是 3…Nd4：它看上去像白送一个兵，其实是个陷阱，[后面](/openings/chess/italian-game#shilling)会讲。",
            en: "Other moves such as 3…Be7 or 3…d6 are playable but a bit passive, and the computer gives White a little more. Watch out for 3…Nd4: it looks like a free pawn for White, but it is a trap — more on that [below](/openings/chess/italian-game#shilling).",
          }),
        ],
      },
      {
        id: "giuoco-piano",
        heading: t({
          zh: "3…Bc5（Giuoco Piano）怎么下？",
          en: "How do you play the Giuoco Piano (3…Bc5)?",
        }),
        paragraphs: [
          t({
            zh: "白方最常见的计划是 **4.c3**，为走 d4 做准备。整个思路可以分四步记：",
            en: "White's most common plan is **4.c3**, getting ready for d4. You can remember the whole idea in four steps:",
          }),
          t({
            zh: "**第一步：4.c3。**这个兵不是随便走的：它看住 d4 格，下一步白方就能走 d4，用两个兵占住中心。",
            en: "**Step 1: 4.c3.** This pawn move has a purpose: it covers the d4 square, so White can play d4 next and hold the centre with two pawns.",
          }),
          t({
            zh: "**第二步：4…Nf6。**黑方出马，同时攻击白方的 e4 兵，逼白方先管好中心。",
            en: "**Step 2: 4…Nf6.** Black develops and attacks the e4 pawn at the same time, so White has to look after the centre first.",
          }),
          t({
            zh: "**第三步：白方选快的还是慢的。**快的是 **5.d4**，马上把兵冲到中心，这是格雷科四百年前就下过的老主线；慢的是 **5.d3**，先保护 e4，再易位、慢慢摆子，[开局入门](/openings/chess#white)里那条走到第 10 步的主线就是这种下法。电脑认为两种一样好。",
            en: "**Step 3: White chooses fast or slow.** Fast is **5.d4**, pushing into the centre at once — the old main line Greco was already playing four hundred years ago. Slow is **5.d3**, guarding e4 first, then castling and placing the pieces calmly; the ten-move main line on [the openings page](/openings/chess#white) goes this way. The computer likes both equally.",
          }),
          t({
            zh: "**第四步：白兵冲到中心，黑方就用兵去顶。**5.d4 exd4 6.cxd4 以后，黑方先用象将军、再把象换掉（6…Bb4+ 7.Bd2 Bxd2+ 8.Nbxd2），然后走 **8…d5！** 这个兵同时打 c4 的象和 e4 的兵，白方两个兵并排占中心的局面就维持不住了。电脑认为这样双方差不多。",
            en: "**Step 4: when White's pawns charge the centre, Black hits back with a pawn.** After 5.d4 exd4 6.cxd4, Black checks and trades bishops (6…Bb4+ 7.Bd2 Bxd2+ 8.Nbxd2), then plays **8…d5!** — the pawn attacks both the bishop on c4 and the pawn on e4, and White can't keep two pawns side by side in the centre. The computer calls it about equal.",
          }),
          t({
            zh: "下面的棋盘把这条线走到第 11 步：e 兵都换掉了，双方都易位了，开局就快结束了。",
            en: "The board below plays this line to move 11: the e-pawns have been traded, both kings have castled, and the opening is nearly over.",
          }),
        ],
      },
      {
        id: "two-knights",
        heading: t({
          zh: "3…Nf6（双马防御）怎么下？",
          en: "How do you play the Two Knights Defence (3…Nf6)?",
        }),
        paragraphs: [
          t({
            zh: "双马防御里，黑马马上攻击 e4 兵。白方有两种常见的下法。",
            en: "In the Two Knights, Black's knight attacks e4 at once. White has two usual answers.",
          }),
          t({
            zh: "**稳的：4.d3。**用兵保护 e4，然后出子、易位。电脑最喜欢这一步，下出来的局面和 Giuoco Piano 很像。",
            en: "**The calm one: 4.d3.** Guard e4 with a pawn, then develop and castle. This is the computer's favourite, and the game soon looks a lot like the Giuoco Piano.",
          }),
          t({
            zh: "**攻的：4.Ng5。**马跳到 g5，和 c4 的象一起攻击 f7。f7 只有王保护，白方下一步就要吃掉 f7 兵，同时打黑后和 h8 的车（这叫[双攻](/tactics/chess/fork)）。电脑认为 4.Ng5 也是好棋，和 4.d3 差不多。",
            en: "**The attacking one: 4.Ng5.** The knight jumps to g5 and, together with the bishop on c4, attacks f7. Only the king guards f7, so White threatens to take the pawn next move and hit Black's queen and the rook on h8 at once (a [fork](/tactics/chess/fork)). The computer rates 4.Ng5 as a good move too, about as good as 4.d3.",
          }),
          t({
            zh: "这时黑方只有一步真正的好棋：**4…d5！**兵冲到 d5，挡住白象看向 f7 的斜线，c8 的象也能出来了。电脑认为别的走法都会让黑方明显吃亏。你来试试：",
            en: "Now Black has only one really good move: **4…d5!** The pawn blocks the bishop's diagonal to f7 and opens the way for the bishop on c8. The computer says every other move leaves Black clearly worse. Try it yourself:",
          }),
          t({
            zh: "4…d5 5.exd5 以后，黑方别急着把兵吃回来，而是走 **5…Na5！**，用马去赶 c4 的象，让它离开对准 f7 的斜线。黑方暂时少一个兵，但子出得快，白方的子还要退回去。电脑认为这样双方差不多。",
            en: "After 4…d5 5.exd5, Black shouldn't rush to take the pawn back. Instead **5…Na5!** chases the bishop off its diagonal to f7. Black is a pawn down for now, but develops quickly while White's pieces have to step back. The computer calls it roughly equal.",
          }),
          t({
            zh: "接下来常见的走法是 6.Bb5+ c6 7.dxc6 bxc6：黑方用一个兵换来了出子快，白方的象和马却要一次次往回退。",
            en: "A common way on is 6.Bb5+ c6 7.dxc6 bxc6: Black has given a pawn for fast development, while White's bishop and knight keep having to step back.",
          }),
        ],
      },
      {
        id: "fried-liver",
        heading: t({
          zh: "煎肝攻击是什么？黑方怎么躲开？",
          en: "What is the Fried Liver Attack, and how does Black avoid it?",
        }),
        paragraphs: [
          t({
            zh: "**煎肝攻击**（英文 Fried Liver Attack）发生在双马防御里：黑方在第 5 步没走 5…Na5，而是顺手吃回兵 **5…Nxd5?**，白方马上弃马 **6.Nxf7!**。完整的走法是 1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6 4.Ng5 d5 5.exd5 Nxd5? 6.Nxf7!",
            en: "The **Fried Liver Attack** happens in the Two Knights when Black, instead of 5…Na5, takes the pawn back with **5…Nxd5?** and White at once sacrifices a knight with **6.Nxf7!** In full: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6 4.Ng5 d5 5.exd5 Nxd5? 6.Nxf7!",
          }),
          t({
            zh: "名字来自一道意大利菜 fegatello：把猪肝裹上一层薄薄的猪油网，下锅煎。它也很古老：已知最早的一盘是意大利棋手波莱里奥（Polerio）在 1606 年以前下的。",
            en: "The name comes from an Italian dish, fegatello: pieces of pork liver wrapped in a thin net of fat and fried in a pan. It is very old too: the earliest known game was played by the Italian Giulio Cesare Polerio before 1606.",
          }),
          t({
            zh: "6.Nxf7 马吃掉 f7 兵，同时攻击黑后和 h8 的车。黑方只好 6…Kxf7 吃掉马，白方 **7.Qf3+** 将军，同时攻击 d5 的马。轮到黑方，王该走到哪里？",
            en: "6.Nxf7 takes the f7 pawn and attacks both the queen and the h8 rook. Black takes the knight, 6…Kxf7, and White checks with **7.Qf3+**, also attacking the knight on d5. Black to move: where should the king go?",
          }),
          t({
            zh: "只有 **7…Ke6** 能保住 d5 的马：王自己走过去保护它（这匹马被 c4 的象[牵制](/tactics/chess/pin)在王前面，不能走开）。其他走法都会丢马；7…Kg8?? 更糟，白方三步就能将死。",
            en: "Only **7…Ke6** keeps the d5 knight: the king walks over to guard it (the knight is [pinned](/tactics/chess/pin) to the king by the bishop on c4, so it can't move away). Every other move loses the knight, and 7…Kg8?? is even worse — White mates in three.",
          }),
          t({
            zh: "8.Nc3 以后，黑王站在棋盘中间，白方的子一个接一个冲过来。电脑认为白方占优，但还没有赢定；只是黑方得连续找到很多步唯一的好棋，人下起来非常难守。第 6 步白方也可以不弃马，走 6.d4（叫洛里攻击，Lolli Attack），电脑认为白方同样更好。",
            en: "After 8.Nc3, Black's king stands in the middle of the board and White's pieces pour in one after another. The computer says White is better but not winning yet — the trouble is that Black has to find one only-move after another, which is very hard over the board. On move 6 White can also skip the sacrifice and play 6.d4 (the Lolli Attack); the computer prefers White there as well.",
          }),
          t({
            zh: "**黑方怎么躲开？**很简单：第 5 步走 **5…Na5**，不走 5…Nxd5；或者第 3 步就走 **3…Bc5**，那样白方 4.Ng5 会直接丢马（下一节会讲为什么），煎肝攻击就根本不会出现。",
            en: "**How does Black avoid it?** Easily: play **5…Na5** on move five instead of 5…Nxd5, or choose **3…Bc5** on move three. Then 4.Ng5 simply loses the knight (the next section shows why), and the Fried Liver never happens.",
          }),
        ],
      },
      {
        id: "pitfalls",
        heading: t({
          zh: "新手最容易掉进哪些坑？",
          en: "What mistakes do beginners make in the Italian Game?",
        }),
        paragraphs: [
          t({
            zh: "下面几种错，在刚学棋的小朋友的对局里最常见。每一种都和 f7（或白方的 f2）有关。还有一个是白方贪吃掉进去的，放在下一节。",
            en: "These mistakes turn up again and again in beginners' games, and every one of them has to do with f7 (or White's f2). One more — a trap for greedy White — gets its own section below.",
          }),
          t({
            zh: "**一、看见 f7 就急着冲。**f7 是弱点，可只用一两个子去打，常常打不下来，还会丢子。比如 3…Bc5 以后走 4.Ng5??，g5 的马没有子保护，黑后从 d8 斜着走过去就吃掉了。双马防御里能走 4.Ng5，是因为 f6 的黑马正好挡住了这条斜线。",
            en: "**1. Rushing at f7.** f7 is weak, but attacking it with one or two pieces usually fails and can cost you material. After 3…Bc5, for example, 4.Ng5?? just loses the knight: nothing guards g5, and Black's queen takes it along the diagonal from d8. In the Two Knights 4.Ng5 works only because the knight on f6 blocks that diagonal.",
          }),
          t({
            zh: "**二、后出来太早。**白方用 Qh5 或 Qf3 配合 c4 的象打 f7，就是[学者杀法](/checkmates/chess/scholars-mate)。只要黑方看住 f7，白后反而会被追着跑，白白浪费几步（详见[开局入门](/openings/chess#mistakes)）。",
            en: "**2. Bringing the queen out too early.** Teaming up the queen (Qh5 or Qf3) with the c4 bishop against f7 is [Scholar's Mate](/checkmates/chess/scholars-mate). If Black simply guards f7, the queen gets chased around and White loses time (more on [the openings page](/openings/chess#mistakes)).",
          }),
          t({
            zh: "**三、忘了自己的 f7。**c4 的象一直盯着 f7，白后再走到 b3，两个子就对准了同一个点。这时黑方要是只顾着别处，就可能一下子被将死。下面这道题来自一盘真实的意大利开局：",
            en: "**3. Forgetting about your own f7.** The bishop on c4 keeps staring at f7, and once White's queen reaches b3, two pieces are aimed at the same square. If Black looks elsewhere at that moment, mate can come out of nowhere. This puzzle comes from a real Italian Game:",
          }),
        ],
      },
      {
        id: "shilling",
        heading: t({
          zh: "白方贪吃会怎样？布莱克本先令陷阱",
          en: "What happens if White gets greedy? The Blackburne Shilling trap",
        }),
        paragraphs: [
          t({
            zh: "**白方要是贪吃黑方送上门的 e5 兵，可能第 7 步就被将死**——这就是布莱克本先令陷阱（先令是英国旧时的一种硬币）。黑方第三步走 **3…Nd4**，叫布莱克本先令弃兵（Blackburne Shilling Gambit）。它其实是步坏棋：白方只要不去吃 e5 兵，比如走 4.Nxd4 把这个马换掉，或者 4.O-O 先易位，电脑认为白方占优。",
            en: "**If White grabs the e5 pawn Black seems to give away, White can be checkmated by move 7** — that's the Blackburne Shilling trap (a shilling is an old British coin). Black's **3…Nd4** is called the Blackburne Shilling Gambit. It is actually a bad move: as long as White leaves the e5 pawn alone — trading the knight off with 4.Nxd4, say, or castling with 4.O-O — the computer says White is better.",
          }),
          t({
            zh: "可是很多人看见 e5 兵没人保护，就走 **4.Nxe5?** 吃兵。黑后 **4…Qg5!** 同时攻击 e5 的马和 g2 兵，电脑认为这时已经是黑方稍好，白方最好赶紧 5.O-O 易位，还能接着下。白方要是再贪，**5.Nxf7??** 去打后和车，就会 5…Qxg2 6.Rf1 Qxe4+ 7.Be2 Nf3#：白王被自己的子围住，被马「闷杀」（就算 7.Qe2 挡将，也要丢后）。",
            en: "But many players see the unguarded e5 pawn and take it with **4.Nxe5?** Then **4…Qg5!** attacks both the knight on e5 and the g2 pawn, and the computer already prefers Black; White's best now is to castle, 5.O-O, and play on. If White stays greedy with **5.Nxf7??**, forking queen and rook, it goes 5…Qxg2 6.Rf1 Qxe4+ 7.Be2 Nf3#: White's king is smothered by its own pieces and mated by the knight (blocking with 7.Qe2 instead just loses the queen).",
          }),
          t({
            zh: "传说英国大师布莱克本（Blackburne）在咖啡馆里用这个陷阱，每盘赢别人一先令，名字就是这么来的；不过也有人指出，找不到他真下过这个开局的棋谱。",
            en: "The story goes that the English master Joseph Blackburne used this trap to win a shilling a game from coffee-house visitors — hence the name — though some point out that no recorded game shows him playing it.",
          }),
          t({
            zh: "这个陷阱和煎肝攻击正好反过来：这一次是贪吃的**白方**，王被困在中间。所以记住一句话：**对方送子的时候，先问问为什么。**",
            en: "It's the Fried Liver in reverse: this time it is greedy **White** whose king gets stuck in the middle. So remember: **when your opponent offers you something, first ask why.**",
          }),
        ],
      },
      {
        id: "next",
        heading: t({ zh: "接下来", en: "What next" }),
        paragraphs: [
          t({
            zh: "开局里藏着很多战术：煎肝攻击用的是[双攻](/tactics/chess/fork)，d5 的马被[牵制](/tactics/chess/pin)。去[国际象棋战术入门](/tactics/chess)把这些招数都学一遍；开局走完不知道下一步怎么想，可以看[国际象棋怎么赢：新手 10 个好习惯](/chess-strategy-for-beginners)。另一个有名的开局陷阱是[勒加尔陷阱](/games/chess/legal-trap)。拿不准一个子值多少，就看[子力价值](/chess-piece-values)。",
            en: "Openings are full of tactics: the Fried Liver uses a [fork](/tactics/chess/fork), and the knight on d5 is [pinned](/tactics/chess/pin). Learn them all on [chess tactics for beginners](/tactics/chess), or read [how to win at chess: 10 beginner strategies](/chess-strategy-for-beginners) for what to do after the opening. Another famous opening trap is [Légal's trap](/games/chess/legal-trap). Not sure what a piece is worth? See [chess piece values](/chess-piece-values).",
          }),
          t({
            zh: "想马上试试意大利开局？去[和电脑下一盘](/ai)，执白照着 1.e4、2.Nf3、3.Bc4 走；或者在上面任何一个棋盘下面点「从这个局面和电脑接着下」。每天还可以做一道[每日一题](/puzzles)。刚学走棋的，先上[国际象棋入门课](/learn/chess)，[王车易位](/rules/chess/castling)还不熟的，也可以先看看。",
            en: "Want to try the Italian Game now? [Play the computer](/ai) as White and start 1.e4, 2.Nf3, 3.Bc4 — or tap “Play on from here” under any board above. There's also a [daily puzzle](/puzzles) every day. Just learned the moves? Take the [chess lessons](/learn/chess) first, and if [castling](/rules/chess/castling) still feels tricky, read up on it too.",
          }),
        ],
      },
    ],
    replays: {
      giuoco: {
        title: t({
          zh: "回放：Giuoco Piano 的中心下法",
          en: "Replay: the Giuoco Piano with 5.d4",
        }),
        alt: t({
          zh: "Giuoco Piano 的回放棋盘：4.c3 Nf6 5.d4，黑方用 8…d5 反击中心，双方易位",
          en: "Replay board of the Giuoco Piano: 4.c3 Nf6 5.d4, Black hits back with 8…d5 and both sides castle",
        }),
        caption: t({
          zh: "1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.c3 Nf6 5.d4 exd4 6.cxd4 Bb4+ 7.Bd2 Bxd2+ 8.Nbxd2 d5 9.exd5 Nxd5 10.Qb3 Nce7 11.O-O O-O",
          en: "1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.c3 Nf6 5.d4 exd4 6.cxd4 Bb4+ 7.Bd2 Bxd2+ 8.Nbxd2 d5 9.exd5 Nxd5 10.Qb3 Nce7 11.O-O O-O",
        }),
      },
      "two-knights": {
        title: t({
          zh: "回放：双马防御 4.Ng5 d5 5.exd5 Na5",
          en: "Replay: the Two Knights, 4.Ng5 d5 5.exd5 Na5",
        }),
        alt: t({
          zh: "双马防御的回放棋盘：4.Ng5 d5 5.exd5 Na5，黑方少一个兵但出子快",
          en: "Replay board of the Two Knights: 4.Ng5 d5 5.exd5 Na5, Black a pawn down but developing fast",
        }),
        caption: t({
          zh: "1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6 4.Ng5 d5 5.exd5 Na5 6.Bb5+ c6 7.dxc6 bxc6 8.Be2 h6 9.Nf3 e4 10.Ne5：白方的象和马被黑兵一次次赶着走，黑方的子越来越活跃",
          en: "1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6 4.Ng5 d5 5.exd5 Na5 6.Bb5+ c6 7.dxc6 bxc6 8.Be2 h6 9.Nf3 e4 10.Ne5 — Black's pawns keep chasing White's bishop and knight while Black's pieces get more active",
        }),
      },
      "fried-liver": {
        title: t({
          zh: "回放：煎肝攻击",
          en: "Replay: the Fried Liver Attack",
        }),
        alt: t({
          zh: "煎肝攻击的回放棋盘：黑方 5…Nxd5，白方 6.Nxf7 弃马，黑王被赶到 e6",
          en: "Replay board of the Fried Liver Attack: Black plays 5…Nxd5, White sacrifices with 6.Nxf7 and the black king is driven to e6",
        }),
        caption: t({
          zh: "1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6 4.Ng5 d5 5.exd5 Nxd5? 6.Nxf7! Kxf7 7.Qf3+ Ke6 8.Nc3",
          en: "1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6 4.Ng5 d5 5.exd5 Nxd5? 6.Nxf7! Kxf7 7.Qf3+ Ke6 8.Nc3",
        }),
      },
      shilling: {
        title: t({
          zh: "回放：布莱克本先令陷阱",
          en: "Replay: the Blackburne Shilling trap",
        }),
        alt: t({
          zh: "布莱克本先令陷阱的回放棋盘：白方贪吃两次，最后被黑马在 f3 闷杀",
          en: "Replay board of the Blackburne Shilling trap: White grabs twice and is smothered by the knight on f3",
        }),
        caption: t({
          zh: "1.e4 e5 2.Nf3 Nc6 3.Bc4 Nd4 4.Nxe5? Qg5! 5.Nxf7?? Qxg2 6.Rf1 Qxe4+ 7.Be2 Nf3#",
          en: "1.e4 e5 2.Nf3 Nc6 3.Bc4 Nd4 4.Nxe5? Qg5! 5.Nxf7?? Qxg2 6.Rf1 Qxe4+ 7.Be2 Nf3#",
        }),
      },
    },
    defends: {
      "italian-game-defend-ng5": {
        title: t({
          zh: "试一试：4.Ng5 以后，黑方怎么保住 f7？",
          en: "Try it: after 4.Ng5, how does Black save f7?",
        }),
        prompt: t({
          zh: "1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6 4.Ng5：白马和白象都在打 f7。轮到黑方，走一步好棋。走对了会告诉你为什么；走错了，会看到白方怎么惩罚。",
          en: "1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6 4.Ng5: White's knight and bishop both attack f7. Black to move — find the good move. A right move tells you why it works; a wrong one shows you how White punishes it.",
        }),
        alt: t({
          zh: "双马防御 4.Ng5 以后的局面，从黑方这边看：白马在 g5、白象在 c4，都对着 f7",
          en: "The Two Knights after 4.Ng5, seen from Black's side: the white knight on g5 and bishop on c4 both aim at f7",
        }),
        answer: t({
          zh: "**4…d5！**兵挡住白象看向 f7 的斜线，c8 的象也能出来了。电脑认为这是黑方唯一的好棋。",
          en: "**4…d5!** The pawn blocks the bishop's diagonal to f7 and frees the bishop on c8. The computer says it is Black's only good move.",
        }),
        groups: {
          d5: t({
            zh: "d5 兵挡住了白象看向 f7 的斜线，c8 的象也能出来了。电脑认为这是唯一的好棋。",
            en: "The d5 pawn blocks the bishop's line to f7 and lets the c8 bishop out. The computer says this is the only good move.",
          }),
          traxler: t({
            zh: "这叫特拉克斯勒反击（Traxler）：不管 f7，反过来打白方的 f2。这是很冒险的下法，连高手都很少下，电脑认为白方占优，比如 5.Bxf7+ 先吃兵将军。",
            en: "This is the Traxler Counterattack: ignore f7 and hit back at f2. It's a wild gamble even strong players rarely try, and the computer prefers White — for example 5.Bxf7+, taking the pawn with check.",
          }),
          bishop: t({
            zh: "白象吃掉 f7 兵还将军！黑王被赶出来，以后再也不能易位，白方的攻击才刚刚开始。",
            en: "The bishop takes on f7 with check! Black's king is driven out, can never castle now, and White's attack is only starting.",
          }),
          knight: t({
            zh: "白马吃掉 f7 兵，同时打黑后和 h8 的车（双攻），黑方总要丢掉其中一个，多半是车。",
            en: "The knight takes on f7 and attacks the queen and the h8 rook at once — a fork. Black will lose one of them, usually the rook.",
          }),
          nd5: t({
            zh: "这个马挡住了白象，可它自己没人保护。白马吃掉 f7 兵：黑王吃回马以后，白象吃掉 d5 的马还将军，黑王被拖了出来，白方多一个兵，攻击很猛。",
            en: "The knight blocks the bishop, but nothing guards it. White's knight takes on f7; if the king takes back, the bishop grabs the d5 knight with check. Black's king is dragged out, and White is a pawn up with a strong attack.",
          }),
          mated: t({
            zh: "e7 的马把王的退路堵上了：Bxf7# 直接将死！",
            en: "The knight on e7 blocks the king's only escape square: Bxf7# is checkmate!",
          }),
        },
      },
      "italian-game-defend-qf3": {
        title: t({
          zh: "试一试：7.Qf3+，黑王走哪儿？",
          en: "Try it: 7.Qf3+ — where does the king go?",
        }),
        prompt: t({
          zh: "煎肝攻击走到 7.Qf3+：白后将军，还在打 d5 的马。轮到黑方，走一步，看看哪一步最顽强。",
          en: "The Fried Liver after 7.Qf3+: White's queen gives check and also attacks the knight on d5. Black to move — which move holds out best?",
        }),
        alt: t({
          zh: "煎肝攻击 7.Qf3+ 以后的局面，从黑方这边看：黑王在 f7 被将军，d5 的黑马被白后和白象攻击",
          en: "The Fried Liver after 7.Qf3+, seen from Black's side: the black king on f7 is in check and the knight on d5 is attacked by the queen and the bishop",
        }),
        answer: t({
          zh: "**7…Ke6**：王走过去保护 d5 的马，这是唯一不丢子的走法。不过王站在中间，电脑认为白方还是占优。",
          en: "**7…Ke6**: the king steps up to guard the d5 knight — the only move that doesn't lose a piece. With the king in the middle, though, the computer still prefers White.",
        }),
        groups: {
          ke6: t({
            zh: "王走到 e6 保护 d5 的马，这是唯一不丢子的走法。不过王站在棋盘中间，接下来还要非常小心。",
            en: "The king guards the d5 knight from e6 — the only move that keeps the piece. But the king is in the middle of the board, so Black must stay very careful.",
          }),
          kg8: t({
            zh: "王躲到 g8 反而更糟：白方 8.Bxd5+ 吃马还将军，黑后吃回来也没用，白方三步就能将死！",
            en: "Hiding on g8 is even worse: 8.Bxd5+ takes the knight with check, and even if the queen takes back, White mates in three!",
          }),
          lose: t({
            zh: "d5 的马被白象和白后一起攻击，这步棋保不住它：白象把它吃掉，白方不但把弃掉的马赚了回来，还多一个兵，黑王也还露在外面。",
            en: "The d5 knight is attacked by both the bishop and the queen, and this move doesn't save it: the bishop takes it, so White wins back the sacrificed knight with a pawn to spare — and Black's king is still out in the open.",
          }),
        },
      },
    },
    puzzle: {
      title: t({
        zh: "试一试：利用 f7，两步将死",
        en: "Try it: use f7 to mate in two",
      }),
      intro: t({
        zh: "黑方刚用象吃掉了 f3 的白马，以为白方会吃回来。可是白后在 b3、白象在 c4，都对准了 f7。轮到白方，两步将死黑王！",
        en: "Black has just taken White's knight on f3, expecting White to take back. But White's queen on b3 and bishop on c4 both aim at f7. White to move and mate in two!",
      }),
      alt: t({
        zh: "白先两步杀：白后在 b3、白象在 c4，都对准 f7；黑象刚吃掉 f3 的白马",
        en: "White to mate in two: the queen on b3 and the bishop on c4 both aim at f7; Black's bishop has just taken the knight on f3",
      }),
      hint: t({
        zh: "先吃 f7 兵将军。黑王走开以后，白后能去哪个格子？",
        en: "Take on f7 with check first. Once the king steps aside, which square can the queen reach?",
      }),
    },
    labels: {
      hint: t({ zh: "提示", en: "Hint" }),
      answer: t({ zh: "答案", en: "Answer" }),
      source: t({ zh: "题目来自 lichess 谜题", en: "Puzzle from lichess" }),
      answerLabel: t({ zh: "看答案", en: "Show the answer" }),
    },
    figures: {
      "italian-game-bc4": {
        alt: t({
          zh: "意大利开局 1.e4 e5 2.Nf3 Nc6 3.Bc4 以后：白象从 c4 沿斜线对准 f7，f7 只有黑王保护",
          en: "The Italian Game after 1.e4 e5 2.Nf3 Nc6 3.Bc4: the bishop on c4 aims down the diagonal at f7, which only Black's king guards",
        }),
        caption: t({
          zh: "3.Bc4：象对准 f7，那里只有黑王保护",
          en: "3.Bc4: the bishop aims at f7, guarded only by the king",
        }),
      },
      "opening-italian": {
        alt: t({
          zh: "3…Bc5 以后：白象对准 f7，黑象对准 f2",
          en: "After 3…Bc5: White's bishop aims at f7, Black's at f2",
        }),
        caption: t({
          zh: "3…Bc5（Giuoco Piano）：两个象各瞄对方的 f 兵",
          en: "3…Bc5, the Giuoco Piano: each bishop eyes the other side's f-pawn",
        }),
      },
      "italian-game-two-knights": {
        alt: t({
          zh: "3…Nf6 以后：黑马从 f6 攻击白方的 e4 兵",
          en: "After 3…Nf6: Black's knight on f6 attacks White's e4 pawn",
        }),
        caption: t({
          zh: "3…Nf6（双马防御）：黑马马上打 e4",
          en: "3…Nf6, the Two Knights: the knight hits e4 at once",
        }),
      },
      "italian-game-giuoco-d5": {
        alt: t({
          zh: "Giuoco Piano 8…d5 以后：黑方 d5 兵同时攻击 c4 的白象和 e4 的白兵",
          en: "The Giuoco Piano after 8…d5: Black's d5 pawn attacks both the bishop on c4 and the pawn on e4",
        }),
        caption: t({
          zh: "8…d5！一个兵同时打象和兵",
          en: "8…d5! One pawn hits the bishop and the pawn",
        }),
      },
      "italian-game-na5": {
        alt: t({
          zh: "双马防御 5…Na5 以后：黑马从 a5 攻击 c4 的白象",
          en: "The Two Knights after 5…Na5: the knight on a5 attacks the bishop on c4",
        }),
        caption: t({
          zh: "5…Na5！不吃兵，先赶走对准 f7 的象",
          en: "5…Na5! Chase the bishop off f7 instead of taking the pawn",
        }),
      },
      "opening-fried-liver": {
        alt: t({
          zh: "6.Nxf7 以后：白马在 f7，同时攻击 d8 的黑后和 h8 的黑车",
          en: "After 6.Nxf7: the white knight on f7 attacks the black queen on d8 and the rook on h8",
        }),
        caption: t({
          zh: "6.Nxf7！弃马，同时打后和车",
          en: "6.Nxf7! A sacrifice that hits the queen and the rook",
        }),
      },
      "italian-game-ng5-blunder": {
        alt: t({
          zh: "3…Bc5 4.Ng5 以后：g5 的白马没有保护，黑后可以从 d8 斜着吃掉它",
          en: "After 3…Bc5 4.Ng5: the knight on g5 is unguarded and Black's queen can take it along the diagonal from d8",
        }),
        caption: t({
          zh: "4.Ng5??：黑后一步就吃掉马",
          en: "4.Ng5?? The queen just takes the knight",
        }),
      },
      "italian-game-shilling-qg5": {
        alt: t({
          zh: "3…Nd4 4.Nxe5 Qg5 以后：黑后同时攻击 e5 的白马和 g2 兵",
          en: "After 3…Nd4 4.Nxe5 Qg5: Black's queen attacks both the knight on e5 and the g2 pawn",
        }),
        caption: t({
          zh: "4…Qg5！同时打马和 g2",
          en: "4…Qg5! Hitting the knight and g2",
        }),
      },
      "italian-game-shilling-mate": {
        alt: t({
          zh: "7…Nf3# 以后：白王在 e1，四周都是自己的子，被 f3 的黑马将死",
          en: "After 7…Nf3#: White's king on e1 is boxed in by its own pieces and mated by the knight on f3",
        }),
        caption: t({
          zh: "7…Nf3#：白王被自己的子堵死",
          en: "7…Nf3#: smothered by its own pieces",
        }),
      },
    },
    quick: [
      {
        q: t({
          zh: "意大利开局适合新手吗？",
          en: "Is the Italian Game good for beginners?",
        }),
        a: t({
          zh: "适合。它每一步的道理都简单：占中心、出子、早易位，象还瞄准黑方最弱的 f7。电脑也认为它是好开局。",
          en: "Yes. Every move has a simple reason — take the centre, develop, castle — and the bishop aims at Black's weakest point, f7. The computer rates it as a good opening too.",
        }),
      },
      {
        q: t({
          zh: "意大利开局的走法是什么？",
          en: "What are the moves of the Italian Game?",
        }),
        a: t({
          zh: "1.e4 e5 2.Nf3 Nc6 3.Bc4。白方第三步把象出到 c4，对准 f7。",
          en: "1.e4 e5 2.Nf3 Nc6 3.Bc4. On move three White's bishop goes to c4 and aims at f7.",
        }),
      },
      {
        q: t({
          zh: "Giuoco Piano 是什么意思？",
          en: "Is the Giuoco Piano good for beginners?",
        }),
        a: t({
          zh: "Giuoco Piano 是意大利语「安静的棋」，指黑方第三步走 3…Bc5 的下法。它比双马防御平稳，很适合新手。",
          en: "Yes. Giuoco Piano (“quiet game” in Italian) is the line where Black answers 3…Bc5. It is calmer than the Two Knights, so it suits beginners well.",
        }),
      },
      {
        q: t({
          zh: "煎肝攻击为什么叫这个名字？",
          en: "Why is it called the Fried Liver Attack?",
        }),
        a: t({
          zh: "名字来自一道意大利菜 fegatello：猪肝裹上一层薄薄的猪油网，下锅煎。",
          en: "It's named after an Italian dish, fegatello: pork liver wrapped in a thin net of fat and fried.",
        }),
      },
      {
        q: t({
          zh: "执黑怎么不中煎肝攻击？",
          en: "How does Black avoid the Fried Liver Attack?",
        }),
        a: t({
          zh: "双马防御里，4.Ng5 d5 5.exd5 以后走 5…Na5，别走 5…Nxd5。也可以第三步就走 3…Bc5，不进双马防御。",
          en: "In the Two Knights, answer 4.Ng5 d5 5.exd5 with 5…Na5, not 5…Nxd5 — or play 3…Bc5 on move three and avoid the Two Knights altogether.",
        }),
      },
      {
        q: t({
          zh: "意大利开局和西班牙开局有什么不同？",
          en: "What's the difference between the Italian Game and the Ruy Lopez?",
        }),
        a: t({
          zh: "两个都从 1.e4 e5 2.Nf3 Nc6 开始。意大利开局第三步象走 c4，对准 f7；西班牙开局象走 b5，去打保护 e5 的 c6 马。电脑认为这两步差不多好。",
          en: "Both start 1.e4 e5 2.Nf3 Nc6. In the Italian the bishop goes to c4 and aims at f7; in the Ruy Lopez it goes to b5 and hits the c6 knight that guards e5. The computer rates the two moves about the same.",
        }),
      },
      {
        q: t({
          zh: "执黑能下意大利开局吗？",
          en: "Can I play the Italian Game as Black?",
        }),
        a: t({
          zh: "意大利开局是白方的开局。执黑时对方走出它，就用 3…Bc5 或 3…Nf6 应对；执黑怎么应对 1.e4，见[开局入门](/openings/chess#black)。",
          en: "The Italian Game is White's opening. As Black you meet it with 3…Bc5 or 3…Nf6; for how to answer 1.e4 in general, see [the openings page](/openings/chess#black).",
        }),
      },
    ],
  },
} satisfies Dictionary;

export default italianGamePage;
