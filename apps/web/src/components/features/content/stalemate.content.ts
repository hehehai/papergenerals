import { type Dictionary, t } from "intlayer";

/**
 * /rules/chess/stalemate 逼和 (规则小题, threads/49.md). Positions:
 * src/content/rules/stalemate.ts. Rule: FIDE Laws of Chess 5.2.1; history:
 * en.wikipedia 「Stalemate」 (History of the stalemate rule) and 「Rules of
 * chess」. 「纸上谈兵怎么判」 matches packages/game chess/game.ts
 * (evaluateEnd: stalemate ends the game at once as a draw). Not the same
 * questions as /rules/chess and /checkmates/chess (快问快答). Draft, to be
 * reviewed.
 */
const stalematePage = {
  key: "stalemate-page",
  content: {
    meta: {
      title: t({
        zh: "逼和是什么？和将死的区别和陷阱",
        en: "What Is Stalemate in Chess? Rules & Traps",
      }),
      description: t({
        zh: "国际象棋逼和：轮到一方走，他没被将军却一步棋也走不了，就是和棋。图解逼和和将死的区别、快赢时的逼和陷阱、输棋时用逼和救命，还有练习。",
        en: "Stalemate: the player to move isn't in check but has no legal move, so it's a draw. Stalemate vs checkmate, common traps, and how it can save a lost game.",
      }),
      ogAlt: t({
        zh: "逼和：黑王在角上没被将军，可一步也走不了",
        en: "Stalemate: the black king in the corner is not in check but has no move",
      }),
    },
    title: t({ zh: "逼和", en: "Stalemate in Chess" }),
    lead: t({
      zh: "**逼和**：轮到一方走棋，他的王**没有被将军**，可是他**一步合法的棋也走不了**——这盘棋马上结束，算**和棋**。国际象棋（台湾叫西洋棋）里，逼和最常发生在一方快赢的时候：只差一步就能将死，却走了一步不将军的棋，把对方「闷」得动不了。下面用图讲清逼和和将死的区别、几个常见陷阱，还有输棋的一方怎么用逼和救命，每节都有题可以做。",
      en: "**Stalemate** happens when the player whose turn it is is **not in check** but has **no legal move**. The game ends at once as a **draw**. It usually happens when one side is about to win: one move from checkmate, the winning side plays a quiet move instead and leaves the other king with nowhere to go. Below, with diagrams and puzzles: stalemate vs checkmate, the common traps, and how a losing player can use stalemate to save the game.",
    }),
    sections: [
      {
        id: "what",
        heading: t({
          zh: "逼和是什么意思？",
          en: "What does stalemate mean?",
        }),
        paragraphs: [
          t({
            zh: "国际象棋里，**每次轮到你，你都必须走一步**，不能「跳过」。可如果你的王没被将军，你的每一个子却都走不了——王往哪儿走都会走进将军，别的子被挡住了，或者一动就会让自己的王被将——那就没有棋可走了。规则（国际棋联规则第 5.2.1 条）说：**这时候棋局马上结束，算和棋。**",
            en: "In chess **you must make a move every turn** — you can't pass. But suppose your king isn't in check, and yet none of your pieces can move: every king step walks into check, your other pieces are blocked, or moving them would expose your king. Then there is no move to make. The rule (FIDE Article 5.2.1) says: **the game ends immediately, and it is a draw.**",
          }),
          t({
            zh: "「逼和」的意思就是：把对方逼得一步也走不了，结果却是和棋。赢棋的一方白白丢掉了胜利，输棋的一方捡回了半分。",
            en: "The name says it: the other side is stuck fast — and the result is only a draw. The winning side throws the win away, and the losing side escapes with half a point.",
          }),
        ],
      },
      {
        id: "difference",
        heading: t({
          zh: "逼和和将死有什么区别？",
          en: "What's the difference between stalemate and checkmate?",
        }),
        paragraphs: [
          t({
            zh: "两种情况里，被困的一方都一步也走不了。**区别只有一个：王现在有没有被将军。**",
            en: "In both, the trapped side has no legal move. **The only difference is whether the king is in check right now.**",
          }),
          t({
            zh: "**将死**：王被将军，又没法解围——输棋。**逼和**：王没被将军，但无路可走——和棋。下面两张图只差一格：左图白后在 b7，贴着黑王将军，有白王保护，是将死；右图白后在 c7，没有将军，可黑王能去的 a7、b7、b8 都被看住了，是逼和。",
            en: "**Checkmate**: the king is in check and can't escape — a loss. **Stalemate**: the king is not in check but has nowhere to go — a draw. The two diagrams below differ by one square. On the left the white queen on b7 checks the king, protected by the white king: checkmate. On the right the queen is on c7: no check, but a7, b7 and b8 are all covered — stalemate.",
          }),
        ],
        after: [
          t({
            zh: "要分清楚，每次先问两个问题：**① 对方的王现在被将军了吗？② 对方还有没有一步合法的棋？**被将军又没棋走，是将死；没被将军又没棋走，是逼和。更多将死的样子见[国际象棋基本杀法](/checkmates/chess)。",
            en: "To tell them apart, ask two questions: **(1) Is the king in check right now? (2) Does that side have any legal move?** In check with no move: checkmate. Not in check with no move: stalemate. For more mating patterns, see [how to checkmate](/checkmates/chess).",
          }),
        ],
      },
      {
        id: "quiz",
        heading: t({
          zh: "练一练：是将死、逼和，还是都不是？",
          en: "Quiz: checkmate, stalemate, or neither?",
        }),
        paragraphs: [
          t({
            zh: "下面三张图都**轮到黑方走**。用上面两个问题想一想，再打开答案。",
            en: "In each of the three diagrams below it is **Black's turn**. Ask the two questions, then open the answer.",
          }),
        ],
        after: [
          t({
            zh: "再来一题：这次轮到白方走，白方只剩王和后。**Qc7、Qh8、Qd2 这三步里，哪一步会逼和？**",
            en: "One more: now it is White's turn, with just a king and queen. **Of Qc7, Qh8 and Qd2, which move stalemates?**",
          }),
        ],
      },
      {
        id: "traps",
        heading: t({
          zh: "快赢的时候怎么会逼和？三个常见陷阱",
          en: "How do you stalemate by accident? Three common traps",
        }),
        paragraphs: [
          t({
            zh: "**陷阱一：后贴得太近。**对方只剩一个王，你有后，王被赶到了角上。这时候一心想「再围紧一点」，走一步不将军的后，就像上面的 Qc7，把王身边最后几格全封住了——逼和。只剩王和后时，**对方的王一被赶到边上，后就别再追了**：让它留在原来那条线上看住王，给王留一两个格子来回走，先把自己的王走过来帮忙，再将死。用后「隔一个马步」赶王的办法，只适合把王从中间赶到边上；王到了角上还这样走，正好就是逼和（Qc7 离 a8 就是一个马步）。王后杀单王从头到尾怎么走，见[王后杀单王](/endgames/chess/king-and-queen)。",
            en: "**Trap 1: the queen gets too close.** The enemy has only a king, you have a queen, and the king is in a corner. Wanting to “tighten the net”, you play a quiet queen move like Qc7 above and seal the last squares around the king: stalemate. With king and queen against king, **stop chasing with the queen once the enemy king reaches the edge**: leave her on the line that holds the king in, leave the king a square or two to shuffle between, bring your own king over to help, and only then checkmate. The “knight's jump away” trick is for herding the king from the middle to the edge; play it in the corner and you get exactly this stalemate (Qc7 is a knight's jump from a8). For the whole king and queen checkmate, step by step, see [king and queen checkmate](/endgames/chess/king-and-queen).",
          }),
          t({
            zh: "**陷阱二：王兵残局。**只剩王和一个兵的时候，兵走到第 7 行、你的王站在兵后面，对方的王堵在兵前面——如果这时轮到对方走，他一步也走不了，又是逼和（左下图）。王兵残局里，王站在哪、轮到谁走，决定是赢还是和。",
            en: "**Trap 2: king and pawn endings.** With only a king and a pawn left, the pawn reaches the 7th row with your king behind it and the enemy king blocking in front. If it is now the defender's turn, they have no move: stalemate again (left diagram below). In king-and-pawn endings, where the kings stand and whose turn it is decide win or draw.",
          }),
          t({
            zh: "**陷阱三：对方还有子，可是都走不了。**别以为对方还有兵就不会逼和。右下图里黑方有两个兵，可都被白兵挡住了，黑王身边的格子又都被看住——轮到黑方，还是一步也走不了。所以每走一步前要数一数：**对方所有的子，还有没有能动的？**",
            en: "**Trap 3: the defender still has pieces — that can't move.** Don't assume pawns on the board mean no stalemate. In the right diagram Black has two pawns, both blocked by white pawns, and every square around the black king is covered: Black to move, and there's still no legal move. So before each move, count: **can any of the opponent's pieces still move?**",
          }),
        ],
        after: [
          t({
            zh: "一个好习惯：快赢的时候，每走一步前问一句**「我走完以后，对方还有棋可走吗？」**如果没有，那你这一步必须是将军，而且最好是将死。只剩王和车时怎么一步步赶王、又不逼和，[王车杀单王](/endgames/chess/king-and-rook)一页讲得很细。",
            en: "A good habit: when you are winning, ask before every move, **“After my move, will my opponent have any legal move?”** If not, your move must be a check — ideally checkmate. To see how to herd a lone king without stalemating, step by step, read [king and rook checkmate](/endgames/chess/king-and-rook).",
          }),
        ],
      },
      {
        id: "practice",
        heading: t({
          zh: "试一试：将死它，别逼和",
          en: "Try it: checkmate, don't stalemate",
        }),
        paragraphs: [
          t({
            zh: "白方只差一步就赢了，可是 **6 步棋都会逼和**——连白王随便走一步都会！只有一步能将死。找出来。走错了棋盘会告诉你是不是逼和了。",
            en: "White is one move from winning, but **six moves stalemate** — even some king moves do! Only one move checkmates. Find it. If you stalemate, the board will tell you.",
          }),
        ],
      },
      {
        id: "rescue",
        heading: t({
          zh: "快输的时候，逼和能救命",
          en: "When you're losing, stalemate can save you",
        }),
        paragraphs: [
          t({
            zh: "反过来想：如果你快输了，**逼和就是你的救命稻草**。常见的办法是「送子」：把自己最后一个能动的子送到对方嘴边，而且要**将着军**送——对方不得不吃，吃完你就一步也走不了了。",
            en: "Now turn it around: if you are losing, **stalemate is your lifeline**. The usual trick is to give away your last piece that can move — **with check**, so your opponent has to take it — and once it's gone you have no move left.",
          }),
          t({
            zh: "高手对局里也出现过这样的事。1963–64 年的美国冠军赛上，执白的埃文斯快输给列舍夫斯基了，他先送后、再送车：黑方吃车就是逼和；不吃，白车就在第 7 行一直将军。这盘棋最后是和棋，后来被叫做「世纪骗局」。（出处：维基百科「逼和」条目；美国杂志《国际象棋评论》（Chess Review）1964 年 3 月号上克莫赫的评注，他管这个结尾叫「滑稽的结尾」。）",
            en: "It happens in master games too. In the 1963–64 US Championship, Larry Evans (White) was losing to Samuel Reshevsky, so he gave away his queen and then offered his rook: taking the rook would be stalemate, and if Black left it alone, the rook would keep giving check along the seventh row. The game was drawn, and it later became known as “the Swindle of the Century”. (Sources: Wikipedia's “Stalemate” article, and Hans Kmoch's notes in the American magazine Chess Review, March 1964, where he called it “A Hilarious Finish”.)",
          }),
        ],
        after: [
          t({
            zh: "电脑也确认：这里黑方要是不将军，白方下一步就能将死；有几步将军（比如 Qb6+，接着不停将军）也能求和，但 Qg5+ 是一步就逼和的办法。",
            en: "The computer confirms it: if Black doesn't give check here, White mates next move. Some other checks (such as Qb6+, then checking again and again) also draw, but Qg5+ forces stalemate at once.",
          }),
        ],
      },
      {
        id: "xiangqi",
        heading: t({
          zh: "中国象棋里一步也走不了算什么？",
          en: "What about xiangqi?",
        }),
        paragraphs: [
          t({
            zh: "**中国象棋正好相反：一步也走不了就算输，叫「困毙」。**所以会下象棋的人学国际象棋，最容易在快赢的时候把对方逼和了，还以为自己赢了。两种棋的不同，见[中国象棋和国际象棋的区别](/xiangqi-vs-chess)；象棋的判法见[中国象棋规则](/rules/xiangqi#win)。",
            en: "**Xiangqi (Chinese chess) is the opposite: having no move loses.** So xiangqi players learning chess often stalemate their opponent while winning and think they've won. See [how xiangqi and chess differ](/xiangqi-vs-chess), and [xiangqi rules](/rules/xiangqi#win) for how that game ends.",
          }),
          t({
            zh: "国际象棋自己的历史上，逼和也不是一直算和棋。按维基百科「逼和」和「国际象棋规则」两个条目：早年有的地方算逼和的一方赢，大约 1600 到 1800 年间的英国反而算逼和的一方输；到 19 世纪，各地才统一成今天的「和棋」。",
            en: "Even in chess, stalemate hasn't always been a draw. According to Wikipedia's “Stalemate” and “Rules of chess” articles, in early times some places counted it as a win for the player who delivered it, while in England from about 1600 to 1800 it was a loss for that player; only in the 19th century did everyone settle on today's draw.",
          }),
        ],
      },
      {
        id: "on-site",
        heading: t({
          zh: "在纸上谈兵上逼和会怎样？",
          en: "What happens on Paper Generals?",
        }),
        paragraphs: [
          t({
            zh: "和正式规则一样：一出现逼和，**棋局马上结束，判和**，不用谁提出。另外几种和棋，比如同一局面出现三次、双方各走 50 步不吃子也不动兵，本站也是**自动判和**；正式比赛里这两种要由棋手向裁判提出才算。",
            en: "Just like the official rules: as soon as stalemate appears **the game ends as a draw** — nobody has to claim it. Our site also draws **automatically** when the same position appears three times, or after 50 moves by each side without a capture or a pawn move; in tournaments those two must be claimed by a player.",
          }),
          t({
            zh: "这一页的「试一试」里，如果你走成了逼和，棋盘会告诉你「逼和了」。[入门课的逼和这一步](/learn/chess?step=stalemate)可以再看一次。",
            en: "On this page's Try it boards, if you stalemate, the board tells you so. You can see it once more in [the stalemate step of our lesson](/learn/chess?step=stalemate).",
          }),
        ],
      },
      {
        id: "next",
        heading: t({ zh: "接下来", en: "What next" }),
        paragraphs: [
          t({
            zh: "全部规则在[国际象棋规则](/rules/chess)。另外三条特别规则：[王车易位](/rules/chess/castling)、[吃过路兵](/rules/chess/en-passant)、[兵的升变](/rules/chess/promotion)——升变那一页有一道题，就是为了不逼和而选车。",
            en: "All the rules are on [how to play chess](/rules/chess). The other special rules: [castling](/rules/chess/castling), [en passant](/rules/chess/en-passant) and [pawn promotion](/rules/chess/promotion) — where one puzzle picks a rook precisely to avoid stalemate.",
          }),
          t({
            zh: "然后[和电脑下一盘](/ai)，快赢的时候记得问那一句。想天天练一练，做[每日一题](/puzzles)。",
            en: "Then [play the computer](/ai) and remember the question when you are winning. For a little practice every day, try the [daily puzzles](/puzzles).",
          }),
        ],
      },
    ],
    figures: {
      "stalemate-pair-mate": {
        alt: t({
          zh: "将死：黑王在 a8，白后在 b7 将军，白王在 b6 保护白后",
          en: "Checkmate: the black king on a8, the white queen on b7 giving check, protected by the white king on b6",
        }),
        caption: t({
          zh: "将死：后在 b7 将军。白方赢",
          en: "Checkmate: the queen checks from b7. White wins",
        }),
      },
      "stalemate-pair-stalemate": {
        alt: t({
          zh: "逼和：黑王在 a8，白后在 c7 没有将军，a7、b7、b8 都被看住",
          en: "Stalemate: the black king on a8, the white queen on c7 not giving check; a7, b7 and b8 are covered",
        }),
        caption: t({
          zh: "逼和：后在 c7，没将军。和棋",
          en: "Stalemate: the queen on c7, no check. A draw",
        }),
      },
      "stalemate-quiz-a": {
        alt: t({
          zh: "黑王在 a1，白后在 b3，白王在 c2，轮到黑方",
          en: "Black king a1, white queen b3, white king c2; Black to move",
        }),
        caption: t({
          zh: "A：黑王在角上，白后在 b3",
          en: "A: the black king in the corner, the queen on b3",
        }),
      },
      "stalemate-quiz-b": {
        alt: t({
          zh: "黑王在 h8，白王在 g6，白后在 a1，轮到黑方",
          en: "Black king h8, white king g6, white queen a1; Black to move",
        }),
        caption: t({
          zh: "B：白后远在 a1",
          en: "B: the queen far away on a1",
        }),
      },
      "stalemate-quiz-c": {
        alt: t({
          zh: "黑王在 h8，白后在 h7，白王在 g6，轮到黑方",
          en: "Black king h8, white queen h7, white king g6; Black to move",
        }),
        caption: t({
          zh: "C：白后贴在 h7",
          en: "C: the queen right next to it on h7",
        }),
      },
      "stalemate-which-move": {
        alt: t({
          zh: "白王 a6，白后 h2，黑王 a8，轮到白方",
          en: "White king a6, white queen h2, black king a8; White to move",
        }),
        caption: t({
          zh: "白方走：Qc7、Qh8 还是 Qd2？",
          en: "White to move: Qc7, Qh8 or Qd2?",
        }),
      },
      "stalemate-pawn-trap": {
        alt: t({
          zh: "王兵残局：白兵 e7，白王 e6，黑王 e8，轮到黑方，黑王无路可走",
          en: "King and pawn: white pawn e7, white king e6, black king e8; Black to move and the king has no square",
        }),
        caption: t({
          zh: "陷阱二：轮到黑方，逼和",
          en: "Trap 2: Black to move — stalemate",
        }),
      },
      "stalemate-blocked-pawns": {
        alt: t({
          zh: "黑王在 h8，两个黑兵被白兵挡住，白王在 f7，轮到黑方",
          en: "Black king h8, two black pawns blocked by white pawns, white king f7; Black to move",
        }),
        caption: t({
          zh: "陷阱三：黑兵都被挡住，黑王的 g8、g7 又被白王看住，逼和",
          en: "Trap 3: Black's pawns are blocked and the white king covers g8 and g7 — stalemate",
        }),
      },
      "stalemate-rescue-after": {
        alt: t({
          zh: "白王吃掉黑后以后：黑王在 h8，g8、g7、h7 都被白后看住，黑方没有被将军",
          en: "After the king takes the queen: the black king on h8, with g8, g7 and h7 covered by the white queen, not in check",
        }),
        caption: t({
          zh: "白王只能吃后，吃完黑方一步也走不了：逼和",
          en: "The king had to take, and now Black has no move: stalemate",
        }),
      },
    },
    quiz: {
      "stalemate-quiz-a": {
        answer: t({
          zh: "**逼和。**黑王没被将军，可 a2、b2、b1 都被白后和白王看住，黑方又没有别的子。",
          en: "**Stalemate.** The king isn't in check, but a2, b2 and b1 are all covered by the queen and king, and Black has nothing else to move.",
        }),
      },
      "stalemate-quiz-b": {
        answer: t({
          zh: "**都不是。**白后从 a1 沿斜线将军，可黑王还能走到 g8，所以只是将军，不是将死。",
          en: "**Neither.** The queen on a1 gives check along the long diagonal, but the king can step to g8 — check, not checkmate.",
        }),
      },
      "stalemate-quiz-c": {
        answer: t({
          zh: "**将死。**白后贴着黑王将军，白王在 g6 保护它，黑王吃不掉后，也没处可逃。",
          en: "**Checkmate.** The queen checks right next to the king and the white king on g6 protects her, so the king can't take her and has nowhere to go.",
        }),
      },
      "stalemate-which-move": {
        answer: t({
          zh: "**Qc7 会逼和**：没有将军，可 a7、b7、b8 全被看住。**Qh8 是将死**（沿第 8 行将军，a7、b7 被白王看住，b8 被后看住）。**Qd2** 既不将军也不逼和，黑王还能走到 b8。",
          en: "**Qc7 is stalemate**: no check, but a7, b7 and b8 are all covered. **Qh8 is checkmate** (check along the back row; the white king covers a7 and b7, the queen b8). **Qd2** is neither: the king can still go to b8.",
        }),
      },
    },
    tries: {
      "stalemate-try-mate": {
        heading: t({
          zh: "白方先走，一步将死，别逼和",
          en: "White to move: checkmate in one, no stalemate",
        }),
        intro: t({
          zh: "黑方只剩一个王，躲在 h8 的角上。白后、白兵和白王就在旁边。",
          en: "Black has only a king, hiding in the h8 corner, with White's queen, pawn and king close by.",
        }),
        alt: t({
          zh: "试一试：黑王在 h8，白后在 f7，白兵在 f6，白王在 h5",
          en: "Puzzle: black king h8, white queen f7, white pawn f6, white king h5",
        }),
        hint: t({
          zh: "后要将军，还得有人保护它。f6 的兵在保护哪一格？",
          en: "The queen must give check and be protected. Which square does the f6 pawn guard?",
        }),
        praise: t({
          zh: "后到 g7 将军，f6 的兵保护它，黑王吃不了也逃不掉。Qg6、Kg6 这些不将军的棋都会逼和。",
          en: "The queen checks on g7, protected by the f6 pawn: the king can't take her and can't escape. Quiet moves like Qg6 or Kg6 would all stalemate.",
        }),
      },
      "stalemate-try-rescue": {
        heading: t({
          zh: "试一试：黑方用逼和救命",
          en: "Try it: Black saves the game with stalemate",
        }),
        intro: t({
          zh: "轮到黑方。黑王一步也动不了，白方下一步就要将死它。黑方只剩一个后能动——**走一步棋，让白方吃了它以后就是逼和。**（棋盘是从黑方这边看的。）",
          en: "Black to move. The black king can't move, and White threatens mate next move. Only the black queen can move — **play a move that forces stalemate once White takes her.** (The board is turned to Black's side.)",
        }),
        alt: t({
          zh: "试一试：黑王 h8，黑后 a5；白后 f7，白王 g6",
          en: "Puzzle: black king h8, black queen a5; white queen f7, white king g6",
        }),
        hint: t({
          zh: "把后送到白王身边将军，让白王只能吃它。",
          en: "Put the queen next to the white king with check, so the king has to take her.",
        }),
        praise: t({
          zh: "黑后到 g5 将军，白王除了吃后没有别的走法。吃完以后黑王没被将军，却一步也走不了：逼和，黑方救回了半盘。",
          en: "The queen checks from g5 and the white king's only move is to take her. Then the black king isn't in check but has no move: stalemate, and Black saves half a point.",
        }),
      },
    },
    quick: [
      {
        q: t({
          zh: "什么时候最容易逼和？",
          en: "When does stalemate happen most?",
        }),
        a: t({
          zh: "对方只剩一个王（或者只剩被挡住的兵），被赶到角上或边上，你又有后的时候。这时候每一步都要问一句：对方还有棋可走吗？",
          en: "When the other side has only a king (or only blocked pawns), it has been driven to a corner or an edge, and you have a queen. That's when to ask before every move: will they still have a move?",
        }),
      },
      {
        q: t({
          zh: "逼和和将死怎么分？",
          en: "How do you tell stalemate from checkmate?",
        }),
        a: t({
          zh: "都是没有棋可走。王正在被将军，是将死（输）；王没被将军，是逼和（和）。",
          en: "In both the side to move has no legal move. If the king is in check, it's checkmate (a loss); if not, it's stalemate (a draw).",
        }),
      },
      {
        q: t({
          zh: "对方还有兵，也会逼和吗？",
          en: "Can it be stalemate if the opponent still has pawns?",
        }),
        a: t({
          zh: "会，只要那些兵都被挡住走不了，王又无路可走。所以要看对方所有的子，不只是王。",
          en: "Yes, if those pawns are all blocked and the king has no square. Check every enemy piece, not just the king.",
        }),
      },
      {
        q: t({
          zh: "后杀王时怎样避免逼和？",
          en: "How do you avoid stalemate with a queen?",
        }),
        a: t({
          zh: "对方的王一被赶到边上，后就别再追了，给王留一两个格子；先把自己的王走过来，再用后将死。每走一步前问：对方还有棋可走吗？",
          en: "Once the enemy king is on the edge, stop chasing it with the queen and leave it a square or two; bring your own king over, then mate. Before each move, ask whether the opponent will still have a move.",
        }),
      },
      {
        q: t({
          zh: "快输的一方能故意逼和吗？",
          en: "Can the losing side aim for stalemate?",
        }),
        a: t({
          zh: "能。常见的办法是把最后一个能动的子将着军送给对方吃，吃完就没有棋可走了。",
          en: "Yes. The usual trick is to give away the last piece that can move, with check, so that after it's taken there are no moves left.",
        }),
      },
      {
        q: t({
          zh: "逼和一直都算和棋吗？",
          en: "Has stalemate always been a draw?",
        }),
        a: t({
          zh: "不是。早年有的地方算逼和的一方赢，大约 1600 到 1800 年间的英国算逼和的一方输，到 19 世纪才统一成和棋。",
          en: "No. Some places once counted it as a win for the player who caused it, England from about 1600 to 1800 as a loss for that player; the draw became the rule everywhere in the 19th century.",
        }),
      },
      {
        q: t({
          zh: "在纸上谈兵上逼和要自己提出吗？",
          en: "Do I have to claim stalemate on Paper Generals?",
        }),
        a: t({
          zh: "不用。逼和一出现，棋局就自动结束、判和。",
          en: "No. The moment stalemate appears, the game ends as a draw by itself.",
        }),
      },
    ],
  },
} satisfies Dictionary;

export default stalematePage;
