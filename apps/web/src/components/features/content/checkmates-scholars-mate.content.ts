import { type Dictionary, t } from "intlayer";

/**
 * /checkmates/chess/scholars-mate 学者杀法（四步杀）、愚人杀法、几步能赢、怎么防
 * (docs/内容页开发.md). Positions and the defence puzzle's groups:
 * src/content/checkmates/scholars-mate.ts; `groups` has one text per group
 * key (tests). Every judgement (which defences hold, what the quick attack
 * costs) is Stockfish 19's, recorded in threads/33-files/engine/. History:
 * en.wikipedia 「Scholar's mate」 and 「Fool's mate」 (Francis Beale, The
 * Royall Game of Chesse-Play, 1656). Draft, to be reviewed (threads/33.md).
 */
const scholarsMatePage = {
  key: "checkmates-scholars-mate-page",
  content: {
    meta: {
      title: t({
        zh: "学者杀法和四步杀：怎么走、怎么防",
        en: "Scholar's Mate: 4-Move Checkmate & Defense",
      }),
      description: t({
        zh: "国际象棋的学者杀法（四步杀）和愚人杀法（两步杀）怎么走？几步能赢？黑方怎么防？回放加「试一试」，每一步都用国际象棋引擎检查过。",
        en: "How Scholar's Mate wins in 4 moves and Fool's Mate in 2, the fastest checkmates in chess — and how to stop them, with replays and a defend-it puzzle.",
      }),
      ogAlt: t({
        zh: "学者杀法：白后在 f7 将死黑王",
        en: "Scholar's Mate: the white queen checkmates on f7",
      }),
    },
    title: t({
      zh: "学者杀法（四步杀）：怎么走，怎么防",
      en: "Scholar's Mate: Win in 4 Moves, and How to Stop It",
    }),
    lead: t({
      zh: "**学者杀法**（也叫「**四步杀**」）是白方只走四步就将死黑方的杀法：1.e4 e5 2.Bc4 Nc6 3.Qh5 Nf6?? 4.Qxf7#。白后和白象一起攻 f7，而开局时 f7 只有黑王一个子保护。防它的办法是看住 f7：走 g6 赶后，或者用后、马保护 f7。刚学国际象棋（台湾叫西洋棋）的小朋友，常常第一次输棋就输给它；还有更快的**愚人杀法**，只要两步。这一页讲它们怎么走、为什么能成，最重要的是——**怎么防**。防住以后，想快杀的一方什么也得不到。",
      en: "**Scholar's Mate**, also called the **four-move checkmate**, is White mating in four moves: 1.e4 e5 2.Bc4 Nc6 3.Qh5 Nf6?? 4.Qxf7#. White's queen and bishop both aim at f7, a square only Black's king defends at the start. To stop it, guard f7: chase the queen with ...g6, or protect f7 with the queen or a knight. Many children lose their very first game to it, and **Fool's Mate** is even faster — two moves. This page shows how both work, why they work, and most importantly **how to stop them**. Once stopped, the quick attack gains the attacker nothing — the early queen just gets chased around.",
    }),
    facts: {
      title: t({ zh: "一眼看懂", en: "At a glance" }),
      rows: [
        {
          label: t({ zh: "学者杀法", en: "Scholar's Mate" }),
          value: t({
            zh: "白方 4 步将死：1.e4 e5 2.Bc4 Nc6 3.Qh5 Nf6?? 4.Qxf7#",
            en: "White mates in 4: 1.e4 e5 2.Bc4 Nc6 3.Qh5 Nf6?? 4.Qxf7#",
          }),
        },
        {
          label: t({ zh: "愚人杀法", en: "Fool's Mate" }),
          value: t({
            zh: "黑方 2 步将死：1.f3 e5 2.g4?? Qh4#，这是最快的将死",
            en: "Black mates in 2: 1.f3 e5 2.g4?? Qh4# — the fastest checkmate there is",
          }),
        },
        {
          label: t({ zh: "怎么防", en: "How to stop it" }),
          value: t({
            zh: "看住 f7：g6 赶后，或者用后、马保护 f7",
            en: "Guard f7: chase the queen with ...g6, or protect f7 with the queen or a knight",
          }),
        },
      ],
    },
    replayAlt: t({
      zh: "国际象棋开始的局面，可以一步一步回放",
      en: "The chess starting position, ready to replay move by move",
    }),
    sections: [
      {
        id: "what",
        heading: t({ zh: "学者杀法怎么走", en: "How Scholar's Mate works" }),
        paragraphs: [
          t({
            zh: "按下面的棋盘一步一步看：白方先把王前的兵走两格，打开后和象的路；然后象到 c4，后到 h5。两个子都瞄准同一个格子——**f7**。黑方没注意，走了一步看起来很自然的 3...Nf6（马出来还想赶后），白后就吃掉 f7 的兵，将死。",
            en: "Step through the board below. White moves the king's pawn two squares, opening lines for the queen and bishop; then the bishop goes to c4 and the queen to h5. Both aim at the same square — **f7**. Black doesn't notice and plays the natural-looking 3...Nf6 (a knight out, even threatening the queen), and the queen takes on f7: checkmate.",
          }),
          t({
            zh: "为什么偏偏是 f7？开局时，f7 的兵**只有黑王一个子在保护**。后吃 f7 时有象保护，王不能吃后；王往 e7 跑，也被后看住。（白方的 f2 也一样弱，所以黑方也能反过来用同样的招。）",
            en: "Why f7? At the start of the game, the pawn on f7 is **protected only by the black king**. When the queen takes on f7 the bishop protects her, so the king can't take back, and the escape square e7 is covered by the queen too. (White's f2 is just as weak, so Black can try the same trick in reverse.)",
          }),
          t({
            zh: "这些着法也可以换个顺序走，比如先 2.Qh5 再 3.Bc4，最后的样子一样。有人把后放在 f3 而不是 h5，想法也一样：后和象一起攻 f7。",
            en: "The moves can come in a different order — 2.Qh5 first and 3.Bc4 next ends the same way — and some players put the queen on f3 instead of h5. The idea never changes: queen and bishop together against f7.",
          }),
          t({
            zh: "「学者杀法」这个名字很老：1656 年英国人弗朗西斯·比尔出版的一本棋书里，就已经写了「学者杀」和「愚人杀」。",
            en: "The name is old: Francis Beale's book *The Royall Game of Chesse-Play*, printed in England in 1656, already describes “the Schollers Mate” and “the Fooles Mate”.",
          }),
        ],
      },
      {
        id: "fools-mate",
        heading: t({
          zh: "愚人杀法：两步就输",
          en: "Fool's Mate: lost in two moves",
        }),
        paragraphs: [
          t({
            zh: "**愚人杀法**是国际象棋里最快的将死：白方走 1.f3 和 2.g4，把王旁边的两个兵都推开，黑后从 h4 斜着将军，白王就被自己的子挡住，动不了。黑方只走了两步。",
            en: "**Fool's Mate** is the fastest possible checkmate in chess. White plays 1.f3 and 2.g4, pushing away both pawns beside the king; the black queen checks along the diagonal from h4, and the white king is boxed in by its own pieces. Black has made only two moves.",
          }),
          t({
            zh: "叫它「愚人」，是因为只有白方连走两步特别糟糕的棋，才会出现。真的对局里几乎见不到，但它教会我们一件事：**开局别乱动王前面的 f 兵和 g 兵**。",
            en: "It is called the fool's mate because it only happens if White makes two truly terrible moves in a row. You'll hardly ever see it in a real game, but it teaches one thing well: **don't push the f- and g-pawns in front of your king early on**.",
          }),
        ],
      },
      {
        id: "fastest",
        heading: t({
          zh: "最快几步能赢？2 步、3 步、4 步",
          en: "How to win chess in 2, 3 or 4 moves",
        }),
        paragraphs: [
          t({
            zh: "**2 步**：只有黑方能做到，就是上面的愚人杀法。白方先走，最快也要 3 步——我们用程序把白方前两步的所有走法（加上黑方所有的应法）都试过了，没有一种能将死。",
            en: "**2 moves**: only Black can do it — that's Fool's Mate above. White moves first and needs at least 3: we had a program try every possible pair of White moves (against every Black reply), and none of them mates.",
          }),
          t({
            zh: "**3 步**：白方的例子是 1.e4 g5 2.d4 f6?? 3.Qh5#。黑方自己推开了 f 兵和 g 兵，白后从 h5 一步将死，和愚人杀法是同一个样子，只是换了颜色。",
            en: "**3 moves**: for White, 1.e4 g5 2.d4 f6?? 3.Qh5#. Black has pushed away its own f- and g-pawns, and the queen mates from h5 — Fool's Mate with the colours swapped.",
          }),
          t({
            zh: "**4 步**：最常见的就是学者杀法。网上说的「4 步赢棋」「四步杀」，基本都是它。",
            en: "**4 moves**: the usual one is Scholar's Mate. When people talk about the “4-move checkmate”, this is almost always what they mean.",
          }),
          t({
            zh: "要记住：这几种快杀**全都要对方犯错**才能成。对方走对了，2 步、3 步、4 步都赢不了。所以真正有用的，是学会别让自己被这样将死。",
            en: "Remember: every one of these quick mates **needs the opponent to blunder**. Against good moves, nobody wins in 2, 3 or 4. What really helps you is learning not to get caught yourself.",
          }),
        ],
      },
      {
        id: "defend",
        heading: t({
          zh: "怎么防学者杀法",
          en: "How to defend against Scholar's Mate",
        }),
        paragraphs: [
          t({
            zh: "白方走到 3.Qh5，下一步就要 Qxf7# 了。这时黑方要做的只有一件事：**让 f7 安全**。办法有几种，我们用国际象棋引擎 Stockfish 把黑方每一种走法都算过：",
            en: "After 3.Qh5, White threatens Qxf7# next move. Black has one job: **make f7 safe**. There are several ways; we checked every one of Black's moves with the chess engine Stockfish:",
          }),
          t({
            zh: "**3...g6**：兵走一步，直接赶后。电脑最喜欢这一步。后退回 f3 以后还在瞄 f7，这时再走 4...Nf6 挡住，马也顺便出来了。",
            en: "**3...g6**: a pawn move that chases the queen away. This is the computer's favourite. If the queen drops back to f3 she still eyes f7, so Black answers 4...Nf6, blocking the line and developing a knight at the same time.",
          }),
          t({
            zh: "**3...Qe7** 或 **3...Qf6**：用后保护 f7。也能防住，电脑认为局面差不多。不过后挡住了马或象出来的路，以后要记得把它们也走出来。",
            en: "**3...Qe7** or **3...Qf6**: protect f7 with the queen. These also hold, and the computer rates the position as roughly equal — but the queen blocks a knight or bishop, so remember to get those pieces out later.",
          }),
          t({
            zh: "**3...Nh6**：马跳到 h6 也保护 f7，也能防住，只是马在边上不太好。",
            en: "**3...Nh6**: the knight on h6 also guards f7. It holds, though a knight on the edge isn't ideal.",
          }),
          t({
            zh: "其余的走法差不多全都输：只要不管 f7，就是 4.Qxf7#。下面这个棋盘轮到黑方走，你来试试：走对了会告诉你为什么对；走错了，会看到白方怎么惩罚。",
            en: "Almost every other move loses: ignore f7 and it's 4.Qxf7#. On the board below it's Black's move — try it yourself. A good move tells you why it works; a bad one shows you how White punishes it.",
          }),
          t({
            zh: "后放在 f3 时道理一样，最好的办法是 3...Nf6：马挡住后的路，自己也出来了。g6 在这里就不管用了，因为它赶不到 f3 的后。",
            en: "With the queen on f3 the idea is the same, and the best answer is 3...Nf6: the knight blocks the queen and develops. Here ...g6 doesn't help, because it doesn't attack a queen on f3.",
          }),
        ],
      },
      {
        id: "after",
        heading: t({
          zh: "快杀被防住以后",
          en: "When the quick attack fails",
        }),
        paragraphs: [
          t({
            zh: "学者杀法是不是一个好开局？电脑的回答是：**不是**。在 1.e4 e5 2.Bc4 Nc6 这个局面，电脑最喜欢 3.Nf3、3.d3 这样把子走出来的着法；换成 3.Qh5，只要黑方走 3...g6，白方原来那一点点先手就没有了，电脑认为局面差不多，黑方还更舒服一点。",
            en: "Is Scholar's Mate a good opening? The computer's answer is **no**. In the position after 1.e4 e5 2.Bc4 Nc6, it prefers quiet developing moves like 3.Nf3 or 3.d3. After 3.Qh5, if Black simply plays 3...g6, White's small opening edge is gone — the computer rates the game about level, if anything easier for Black.",
          }),
          t({
            zh: "原因很简单：后太早出来，会被对方的小子一次次赶来赶去。黑方每赶一次后，都顺便出了一个子（g6 以后走 Nf6、Bg7），白方却在忙着挪后。几步以后，黑方的子都出来了，白方的还在家里。",
            en: "The reason is simple: a queen that comes out too early gets chased by smaller pieces. Every time Black chases her, Black also develops a piece (...g6, ...Nf6, ...Bg7), while White spends moves shuffling the queen. A few moves later, Black's pieces are out and White's are still at home.",
          }),
          t({
            zh: "所以，对付学者杀法不用害怕：看住 f7，把子正常走出来，后来出子会更顺。",
            en: "So there's nothing to fear: guard f7, develop your pieces normally, and your development will go more smoothly than White's.",
          }),
        ],
      },
      {
        id: "dont-rush",
        heading: t({
          zh: "开局别只想着快杀",
          en: "Don't play for a quick mate",
        }),
        paragraphs: [
          t({
            zh: "学会了四步杀，很想每盘都试一试？对刚学棋的小伙伴可能有用，但遇到会防的人，就像上面那样，自己先吃亏。开局更好的想法是三条：**占中心**（中间的兵走出来）、**出子**（马和象先出来，后别太早出来）、**王车易位**（让王躲到安全的地方）。",
            en: "Learned the four-move mate and want to try it every game? It may work against other beginners, but against anyone who knows the defence it backfires, as you saw above. Three better ideas for the opening: **take the centre** (move your centre pawns), **develop** (knights and bishops first, the queen later), and **castle** (tuck your king away safely).",
          }),
          t({
            zh: "这三条原则怎么用、每个开局怎么走，看[国际象棋开局入门](/openings/chess)。先把子走出来，杀法的机会自己就会来；10 种常见的将死样子，在[国际象棋基本杀法](/checkmates/chess)里都有。",
            en: "How to use these three ideas, with a main line for each opening, is explained in [chess openings for beginners](/openings/chess). Develop first and mating chances will come by themselves; the ten most common mating shapes are in [how to checkmate: 10 patterns](/checkmates/chess).",
          }),
        ],
      },
      {
        id: "next",
        heading: t({ zh: "接着练", en: "Keep practising" }),
        paragraphs: [
          t({
            zh: "在棋盘下面点「从这个局面和电脑接着下」，就能从防住以后的局面和电脑下下去，看看你能不能把子都走出来。还想看一个「开局太贪」的例子？[勒加尔陷阱](/games/chess/legal-trap)里，黑方贪吃白后，七步就被将死。",
            en: "Under the board, press “Play on from here against the computer” to carry on from your defended position and see whether you can get all your pieces out. Want another example of greed in the opening? In [Légal's trap](/games/chess/legal-trap), Black grabs White's queen and is mated on move seven.",
          }),
          t({
            zh: "规则还不熟？看[国际象棋规则](/rules/chess)，或者上[国际象棋入门课](/learn/chess)。也可以每天做一道[每日一题](/puzzles)。",
            en: "Still learning the rules? Read [how to play chess](/rules/chess) or take the [chess lesson](/learn/chess). Or try one of the [daily puzzles](/puzzles) every day.",
          }),
        ],
      },
    ],
    replays: {
      scholars: {
        title: t({ zh: "回放：学者杀法", en: "Replay: Scholar's Mate" }),
        caption: t({
          zh: "学者杀法的最后一步：白后吃 f7 将死，象在 c4 保护它",
          en: "Scholar's Mate, the final move: the queen takes on f7 with mate, protected by the bishop on c4",
        }),
        alt: t({
          zh: "学者杀法：白后在 f7 将黑王，白象在 c4 保护白后",
          en: "Scholar's Mate: the white queen on f7 checks the black king, protected by the white bishop on c4",
        }),
      },
      fools: {
        title: t({ zh: "回放：愚人杀法", en: "Replay: Fool's Mate" }),
        caption: t({
          zh: "愚人杀法：黑后从 h4 将军，白王被自己的子挡住",
          en: "Fool's Mate: the black queen checks from h4; the white king is blocked by its own pieces",
        }),
        alt: t({
          zh: "愚人杀法：白方的 f 兵和 g 兵都推开了，黑后在 h4 将死白王",
          en: "Fool's Mate: White's f- and g-pawns pushed, the black queen on h4 checkmating the white king",
        }),
      },
      three: {
        title: t({
          zh: "回放：白方 3 步将死",
          en: "Replay: White mates in 3",
        }),
        caption: t({
          zh: "3 步杀：黑方推开了 f 兵和 g 兵，白后从 h5 将死",
          en: "Mate in 3: Black has pushed its f- and g-pawns, and the white queen mates from h5",
        }),
        alt: t({
          zh: "3 步杀：白后在 h5 斜着将死黑王",
          en: "Mate in 3: the white queen on h5 checkmates the black king along the diagonal",
        }),
      },
    },
    defend: {
      qh5: {
        title: t({
          zh: "试一试：后在 h5，黑方怎么防？",
          en: "Try it: queen on h5 — how does Black defend?",
        }),
        prompt: t({
          zh: "1.e4 e5 2.Bc4 Nc6 3.Qh5，白方要走 Qxf7# 了。轮到黑方，走一步能防住的棋。",
          en: "1.e4 e5 2.Bc4 Nc6 3.Qh5 — White threatens Qxf7#. Black to move: find a move that holds.",
        }),
        alt: t({
          zh: "试一试：白后在 h5、白象在 c4，都瞄着 f7，轮到黑方走（黑方在下面）",
          en: "Puzzle: the white queen on h5 and bishop on c4 both aim at f7; Black to move (Black at the bottom)",
        }),
        answer: t({
          zh: "3...g6（电脑最喜欢）、3...Qe7、3...Qf6、3...Nh6",
          en: "3...g6 (the computer's favourite), 3...Qe7, 3...Qf6, 3...Nh6",
        }),
      },
      qf3: {
        title: t({
          zh: "再试一次：后在 f3",
          en: "Try again: queen on f3",
        }),
        prompt: t({
          zh: "1.e4 e5 2.Bc4 Nc6 3.Qf3，白方又瞄着 f7。轮到黑方，这次怎么防？",
          en: "1.e4 e5 2.Bc4 Nc6 3.Qf3 — White aims at f7 again. Black to move: how do you defend this time?",
        }),
        alt: t({
          zh: "试一试：白后在 f3、白象在 c4，都瞄着 f7，轮到黑方走（黑方在下面）",
          en: "Puzzle: the white queen on f3 and bishop on c4 both aim at f7; Black to move (Black at the bottom)",
        }),
        answer: t({
          zh: "3...Nf6（电脑最喜欢）、3...Qf6、3...Qe7、3...f5、3...Nh6",
          en: "3...Nf6 (the computer's favourite), 3...Qf6, 3...Qe7, 3...f5, 3...Nh6",
        }),
      },
      answerLabel: t({
        zh: "能防住的走法",
        en: "Moves that hold",
      }),
    },
    /** Why each group of defences holds or fails (keys: scholars-mate.ts). */
    groups: {
      g6: t({
        zh: "g6 赶走了白后，f7 暂时安全。白后退回 f3 再瞄 f7 时，黑方用 Nf6 挡住，马也出来了。",
        en: "...g6 chases the queen away. If she goes back to f3 to aim at f7 again, Black blocks with ...Nf6 and develops a knight.",
      }),
      queenGuards: t({
        zh: "后保护着 f7，白后吃 f7 就会被吃掉。能防住，只是后挡住了别的子出来的路。",
        en: "The queen guards f7: if White takes there, the queen is lost. It holds — it just blocks another piece's way out.",
      }),
      nh6: t({
        zh: "h6 的马看住 f7，白后吃 f7 就会被马吃掉。能防住，不过马在边上不太灵活。",
        en: "The knight on h6 guards f7, so Qxf7 loses the queen. It holds, though a knight on the edge isn't very active.",
      }),
      d5: t({
        zh: "d5 挡住了象，但这个兵没有保护：白象吃掉 d5，又瞄着 f7，黑方白丢一个兵。",
        en: "...d5 blocks the bishop, but the pawn is unprotected: Bxd5 wins it and aims at f7 again. A free pawn for White.",
      }),
      qh4: t({
        zh: "黑后走到了白后嘴边，白后直接把它吃掉。",
        en: "The black queen steps right next to White's queen and simply gets taken.",
      }),
      f7Check: t({
        zh: "这步没管 f7：白后吃 f7 将军，黑王只能逃，很快就会丢更多的子或被将死。",
        en: "This ignores f7: Qxf7+ comes with check, the king has to run, and Black soon loses much more or gets mated.",
      }),
      mated: t({
        zh: "这步没有保护 f7：白后吃掉 f7，将死！",
        en: "This doesn't protect f7: Qxf7 is checkmate!",
      }),
      nf6: t({
        zh: "马跳到 f6，挡住了白后通往 f7 的路，自己也出了一个子。电脑最喜欢这一步。",
        en: "The knight on f6 blocks the queen's path to f7 and develops a piece. The computer's favourite.",
      }),
      f5: t({
        zh: "f 兵往前两格，挡在后和 f7 中间，还反过来顶住白方的 e4 兵。电脑认为能防住，局面差不多。",
        en: "The f-pawn steps between the queen and f7 and pushes back at White's e4 pawn. The computer says it holds and the game is about level.",
      }),
      f6: t({
        zh: "f6 也挡住了后，可是 g8 的马再也去不了 f6，王前的斜线也空了（c4 的象一直瞄着 g8），黑方很难安全地易位。电脑认为黑方吃亏不少，不算好办法。",
        en: "...f6 blocks the queen too, but now the g8 knight can't go to f6 and the king's diagonal is weak (the c4 bishop eyes g8), so Black struggles to castle safely. The computer rates Black clearly worse — not a good fix.",
      }),
      nh6Worse: t({
        zh: "h6 的马看住 f7，白后吃 f7 就会被马吃掉，能防住。不过马在边上不太灵活，电脑认为黑方稍差一点。",
        en: "The knight on h6 guards f7, so Qxf7 loses the queen — it holds. But a knight on the edge isn't very active, and the computer rates Black a little worse.",
      }),
      bishopMates: t({
        zh: "马退到 e7，把王的退路堵死了：白象吃 f7，有后保护，将死！",
        en: "The knight on e7 blocks the king's last escape square: Bxf7, protected by the queen, is checkmate!",
      }),
    },
  },
} satisfies Dictionary;

export default scholarsMatePage;
