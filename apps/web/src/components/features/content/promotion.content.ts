import { type Dictionary, t } from "intlayer";

/**
 * /rules/chess/promotion 兵的升变 (规则小题, threads/49.md). Positions:
 * src/content/rules/promotion.ts. Rule: FIDE Laws of Chess 3.7.3.3–3.7.3.5
 * and 4.6; history: en.wikipedia 「Promotion (chess)」 and 「Rules of
 * chess」; the Saavedra position: Edward Winter, Chess Notes 5796 and the
 * feature article 「Underpromotion in Chess」 (chesshistory.com), plus
 * en.wikipedia 「Saavedra position」. Which promotion wins was checked with
 * Stockfish (threads/49-files/engine-checks.md). Draft, to be reviewed.
 */
const promotionPage = {
  key: "promotion-page",
  content: {
    meta: {
      title: t({
        zh: "兵的升变：兵走到底能变成什么？",
        en: "Pawn Promotion in Chess: Rules & Examples",
      }),
      description: t({
        zh: "国际象棋兵的升变：兵走到对方底线，马上变成后、车、象或马，不能变王。能变几个后、什么时候该变马或车（低升变），配图、练习和萨维德拉名局。",
        en: "Pawn promotion: a pawn reaching the last row becomes a queen, rook, bishop or knight. How many queens you can have and when to underpromote, with puzzles.",
      }),
      ogAlt: t({
        zh: "兵的升变：白兵从 e7 走到 e8 升变",
        en: "Pawn promotion: a white pawn steps from e7 to e8 and promotes",
      }),
    },
    title: t({ zh: "兵的升变", en: "Pawn Promotion" }),
    lead: t({
      zh: "**兵的升变**：国际象棋（台湾叫西洋棋）里，兵一路走到对方的最后一行（白兵到第 8 行，黑兵到第 1 行），**在同一步里马上变成后、车、象或马中的一个，由你来选；不能变成王，也不能继续当兵。**大多数时候大家选最强的后，所以也叫「兵升后」。可有时候选马或车反而更好——这叫**低升变**。下面讲清规则，再做两道「低升变」的「试一试」，最后看一局一百多年前的名题。",
      en: "**Pawn promotion**: when a pawn reaches the far row (the 8th rank for White, the 1st for Black), **in the same move it must become a queen, rook, bishop or knight of your choice — never a king, and it can't stay a pawn.** Most of the time players pick the queen (“queening”), but now and then a knight or rook is better — that's called **underpromotion**. Below: the rules, two underpromotion **Try it** boards, and a famous puzzle more than a hundred years old.",
    }),
    sections: [
      {
        id: "what",
        heading: t({
          zh: "兵的升变是什么？",
          en: "What is pawn promotion?",
        }),
        paragraphs: [
          t({
            zh: "兵只能往前走，走到最后一行就再也走不动了。规则让它在那一刻**换成一个更强的子**：把兵拿走，在同一格放上你选的后、车、象或马。这一步就算走完了，轮到对方。",
            en: "A pawn only moves forward, so on the last row it could never move again. Instead, the rules let it **turn into a stronger piece** at that moment: the pawn is removed and the piece you choose — queen, rook, bishop or knight — is put on the same square. That completes your move; then it's the other side's turn.",
          }),
          t({
            zh: "兵可以**直着走**到底线升变，也可以**斜着吃子**落到底线时升变。下面右图里，b7 的兵可以吃 a8 的车或 c8 的马，吃完同时升变；b8 空着的话，直走也行。",
            en: "A pawn can promote by **stepping straight** onto the last row, or by **capturing diagonally** onto it. In the right-hand diagram, the pawn on b7 may capture the rook on a8 or the knight on c8 and promote at the same time — or step to b8, which is empty.",
          }),
        ],
        after: [
          t({
            zh: "升变出来的子**马上就有用**（国际棋联规则第 3.7.3.5 条）：它一落下就能将军，但你不能接着再走一步。记谱时在后面写上变成了什么：**e8=Q**（变后）、**e8=N**（变马）；吃子升变写成 **bxa8=Q**。",
            en: "The new piece **works immediately** (FIDE Article 3.7.3.5): it can give check the moment it lands, but you don't get an extra move. Notation adds the new piece: **e8=Q** (queen), **e8=N** (knight); with a capture, **bxa8=Q**.",
          }),
        ],
      },
      {
        id: "choices",
        heading: t({
          zh: "兵能升变成什么？能有两个后吗？",
          en: "What can a pawn promote to? Can you have two queens?",
        }),
        paragraphs: [
          t({
            zh: "**能选的只有四种：后、车、象、马。**不能变成王（一方永远只有一个王），也不能不变、留着当兵（国际棋联规则第 3.7.3.3 条）。颜色和兵一样：白兵变白子，黑兵变黑子。",
            en: "**There are exactly four choices: queen, rook, bishop or knight.** Not a king (each side always has exactly one king), and it can't stay a pawn (FIDE Article 3.7.3.3). The new piece is the pawn's colour: a white pawn becomes a white piece.",
          }),
          t({
            zh: "**不用管哪些子被吃掉过**（第 3.7.3.4 条）。你的后还在棋盘上，照样可以再变一个后，所以一方可以同时有两个、三个后。每方有 8 个兵，理论上最多可以有 9 个后，只是实际对局里几乎不会发生。",
            en: "**It doesn't matter which pieces have been captured** (Article 3.7.3.4). Your queen can still be on the board and you may make another, so a side can have two or three queens at once. With eight pawns, a side could in theory have nine queens — though it practically never happens.",
          }),
          t({
            zh: "以前可不是这样：按维基百科「升变」和「国际象棋规则」两个条目，18 世纪的一些规则（比如 1749 年菲利多尔写的）只许升变成已经被吃掉的子，所以不会有两个后；到了 19 世纪，这个限制才取消。",
            en: "It wasn't always so: according to Wikipedia's “Promotion (chess)” and “Rules of chess” articles, some 18th-century rules (Philidor's of 1749, for example) only allowed promotion to a piece that had already been captured, so nobody could have two queens; the restriction was dropped in the 19th century.",
          }),
        ],
      },
      {
        id: "queen",
        heading: t({
          zh: "为什么几乎总是升变成后？",
          en: "Why is it almost always a queen?",
        }),
        paragraphs: [
          t({
            zh: "后能走车和象的所有路，是最强的子（大约值 9 个兵，见[棋子价值](/chess-piece-values)）。所以兵快走到底时，双方都会拼命：一边想护送它，一边想挡住它。只剩王和一个兵的残局里，谁能把兵送到底变成后，常常就赢了。",
            en: "The queen moves like a rook and a bishop together and is the strongest piece (worth about nine pawns — see [chess piece values](/chess-piece-values)). That's why a pawn close to the end becomes the centre of the fight: one side escorts it, the other tries to stop it. In many endgames, whoever gets a pawn through to a new queen wins.",
          }),
          t({
            zh: "车和象能走的路，后都能走；只有马的跳法后走不出来。另外，后有时候**太**厉害，一下子把对方闷得一步也走不了，成了[逼和](/rules/chess/stalemate)。下面两道题，一题要马，一题要车。",
            en: "A queen can go wherever a rook or bishop can — but not where a knight jumps. And sometimes a queen is *too* strong: she leaves the opponent with no move at all — [stalemate](/rules/chess/stalemate). The two puzzles below need a knight and a rook.",
          }),
        ],
      },
      {
        id: "knight",
        heading: t({
          zh: "什么时候升变成马？",
          en: "When should you promote to a knight?",
        }),
        paragraphs: [
          t({
            zh: "当升变出来的马**一落下就能将军，同时攻击对方的后**，这就是一个[双攻](/tactics/chess/fork)：对方先得救王，你再吃后。变成后反而做不到。",
            en: "When the new knight **gives check as it lands and attacks the enemy queen at the same time** — a [fork](/tactics/chess/fork): the opponent must save the king, then you take the queen. A new queen couldn't do that.",
          }),
        ],
      },
      {
        id: "rook",
        heading: t({
          zh: "什么时候升变成车？",
          en: "When should you promote to a rook?",
        }),
        paragraphs: [
          t({
            zh: "当变成后会**逼和**的时候。后能看住的格子比车多，多出来的那几个格子，可能正好是对方的王最后能去的地方；把那几格都封死，对方又没被将军，就是和棋。车少看几格，王还有地方走，你就能接着将死它。",
            en: "When a queen would **stalemate**. A queen covers more squares than a rook, and those extra squares may be exactly the last ones the enemy king could go to. Close them all without giving check and it's a draw. A rook covers fewer, so the king still has a move and you can go on to checkmate.",
          }),
        ],
      },
      {
        id: "saavedra",
        heading: t({
          zh: "名题：萨维德拉的车",
          en: "A famous puzzle: the Saavedra position",
        }),
        paragraphs: [
          t({
            zh: "这是最有名的低升变。1895 年，英国格拉斯哥一家报纸的棋栏登出一道题，说黑方能和棋。西班牙神父**萨维德拉**发现白方其实能赢——秘诀就是升变成车。今天大家看到的是后来稍微改过的样子：白方先走，要赢。（据爱德华·温特的《Chess Notes》和维基百科的「萨维德拉局面」条目。）",
            en: "This is the most famous underpromotion of all. In 1895 a chess column in a Glasgow newspaper printed a puzzle claiming Black could draw. **Fernando Saavedra**, a Spanish priest, found that White actually wins — by promoting to a rook. The version everyone knows today was adjusted slightly later: White to play and win. (Sources: Edward Winter's *Chess Notes* and Wikipedia's article on the Saavedra position.)",
          }),
          t({
            zh: "按「下一步」看一遍：黑车不停将军，白王一步步往上躲，最后躲到 c2。黑车走 Rd4，等着白方升变成后：那样黑车就去 c4 将军送给后吃，**白后吃车以后黑方一步也走不了，逼和**。白方偏偏变成车（c8=R），威胁 Ra8+ 将死；黑车只好挡在 a4，白王再走到 b3，同时威胁吃车和 Rc1 将死，黑方顾不过来。",
            en: "Step through it with the arrows: the black rook keeps checking, the white king climbs up step by step and finally hides on c2. Black plays Rd4 and waits for c8=Q: then Rc4+ offers the rook, and **after Qxc4 Black has no move — stalemate**. So White promotes to a rook instead (c8=R), threatening Ra8+ and mate. Black blocks with Ra4, and Kb3 then threatens both to take the rook and to mate with Rc1 — Black can't stop both.",
          }),
        ],
        after: [
          t({
            zh: "Stockfish 也确认了：第 6 步变成后只能和棋，变成车就能赢，几步之内将死。",
            en: "Stockfish agrees: promoting to a queen on move 6 only draws, while the rook wins, with mate a few moves later.",
          }),
        ],
      },
      {
        id: "on-site",
        heading: t({
          zh: "在纸上谈兵上怎么选升变的子？",
          en: "How do you choose the piece on Paper Generals?",
        }),
        paragraphs: [
          t({
            zh: "把兵走到最后一行（先点兵，再点底线上的格子），棋盘上会弹出一张卡片：「兵到底线啦！变成…」，上面有**后、车、象、马**四个选项，后排在第一个。点一个就升变好了；点「再想想」或者卡片外面，兵会留在原来的格子，你可以换一步棋。",
            en: "Move a pawn to the last row (tap the pawn, then the square) and a card pops up over the board: “Your pawn made it! Turn it into…” with four choices — **queen, rook, bishop, knight**, the queen first. Tap one and the pawn promotes; tap “Not yet” or outside the card and the pawn stays where it was, so you can play something else.",
          }),
          t({
            zh: "这一页的两道「试一试」也是这样选。也可以在[入门课的升变这一步](/learn/chess?step=promotion)先练一次，再去[和电脑下一盘](/ai)，看看你能不能把一个兵送到底。",
            en: "The two Try it boards on this page work the same way. You can also practise in [the promotion step of our lesson](/learn/chess?step=promotion), then [play the computer](/ai) and see if you can walk a pawn all the way.",
          }),
        ],
      },
      {
        id: "next",
        heading: t({ zh: "接下来", en: "What next" }),
        paragraphs: [
          t({
            zh: "兵的另一条特别规则是[吃过路兵](/rules/chess/en-passant)；王和车有[王车易位](/rules/chess/castling)。升变出了后以后，别忘了怎么将死对方，又不[逼和](/rules/chess/stalemate)——[王车杀单王](/endgames/chess/king-and-rook)一页教你一步一步赶王。全部规则见[国际象棋规则](/rules/chess)。",
            en: "The pawn's other special rule is [en passant](/rules/chess/en-passant); the king and rook have [castling](/rules/chess/castling). Once you have a new queen, you still need to checkmate without [stalemating](/rules/chess/stalemate) — [king and rook checkmate](/endgames/chess/king-and-rook) shows how to herd a lone king step by step. All the rules are on [how to play chess](/rules/chess).",
          }),
        ],
      },
    ],
    figures: {
      "promotion-step": {
        alt: t({
          zh: "白兵在 e7，箭头指向 e8，e8 画了圈",
          en: "A white pawn on e7 with an arrow to e8, which is circled",
        }),
        caption: t({
          zh: "兵走到 e8，马上变成别的子",
          en: "The pawn reaches e8 and turns into another piece",
        }),
      },
      "promotion-capture": {
        alt: t({
          zh: "白兵在 b7，可以吃 a8 的黑车或 c8 的黑马，吃完同时升变",
          en: "A white pawn on b7 can capture the black rook on a8 or the knight on c8 and promote at the same time",
        }),
        caption: t({
          zh: "斜着吃子落到底线，也算升变",
          en: "Capturing onto the last row promotes too",
        }),
      },
    },
    tries: {
      "promotion-try-knight": {
        heading: t({
          zh: "试一试：变成马！",
          en: "Try it: make a knight!",
        }),
        intro: t({
          zh: "白方的 e 兵马上要升变。变成后的话，黑后会马上将军，再吃掉白方的兵，电脑认为最后是和棋；白王几乎没有保护，别的走法都会输。这一步就升变：**选对子，赢掉黑后。**第二步你还要自己吃后。",
          en: "White's e-pawn is about to promote. Make a queen and the black queen starts checking at once and starts picking off White's pawns — the computer calls it a draw; with the white king this exposed, everything else loses. Promote now and **pick the piece that wins the black queen.** You'll take the queen yourself on your next move.",
        }),
        alt: t({
          zh: "试一试：白兵在 e7，黑王在 g7，黑后在 c7，白王在 h1，白方还有 a2、b2 两个兵",
          en: "Puzzle: a white pawn on e7, black king g7, black queen c7, white king h1, and white pawns on a2 and b2",
        }),
        hint: t({
          zh: "从 e8 出发，马能跳到哪些格子？g7 和 c7 都在里面。",
          en: "Which squares can a knight on e8 jump to? Both g7 and c7.",
        }),
        praise: t({
          zh: "e8 的马同时将军、攻击黑后，这是一个双攻。黑王躲开以后，马吃掉黑后：黑方只剩一个王，白方还有马和两个兵，电脑认为白方必胜。",
          en: "The knight on e8 checks the king and attacks the queen at once — a fork. After the king steps away, the knight takes the queen: Black has a bare king against White's knight and two pawns, and the computer says White is winning.",
        }),
      },
      "promotion-try-rook": {
        heading: t({
          zh: "试一试：变后会逼和",
          en: "Try it: a queen would stalemate",
        }),
        intro: t({
          zh: "这一步就让 c 兵升变。变成后？黑方会一步也走不了——逼和！变成马或象？只剩一个马或象将不死对方。那就只剩一个选择了。升变算第一步，下一步就能将死黑王。",
          en: "Promote the c-pawn now. A queen? Black would have no move at all — stalemate! A knight or bishop? One minor piece can't checkmate. That leaves one choice — and after promoting, you mate on your very next move.",
        }),
        alt: t({
          zh: "试一试：白兵在 c7，白王在 c6，黑王在 a7",
          en: "Puzzle: a white pawn on c7, the white king on c6, the black king on a7",
        }),
        hint: t({
          zh: "车只看横竖：a8、b8 被封住，a6 还空着。",
          en: "A rook only covers its row and file: a8 and b8 are shut, but a6 is still free.",
        }),
        praise: t({
          zh: "车把底线封住，黑王只能走到 a6，车再到 a8 就将死了。电脑算出：这是最快的赢法，两步杀；变成后会逼和。",
          en: "The rook shuts the back row, the black king has to go to a6, and Ra8 is checkmate. The computer confirms it's the fastest win, mate in two — and that a queen would stalemate.",
        }),
      },
    },
    replays: {
      "promotion-saavedra": {
        alt: t({
          zh: "萨维德拉局面：白王 b6，白兵 c6，黑车 d5，黑王 a1",
          en: "The Saavedra position: white king b6, pawn c6; black rook d5, king a1",
        }),
        caption: t({
          zh: "萨维德拉局面（1895）：白先胜。关键在第 6 步：变后只能和，变车就赢",
          en: "The Saavedra position (1895): White to play and win. The key is move 6: a queen only draws, a rook wins",
        }),
      },
    },
    quick: [
      {
        q: t({
          zh: "兵升变算一步棋吗？",
          en: "Does promotion count as a move?",
        }),
        a: t({
          zh: "算，走到底线和换成新子是同一步。走完就轮到对方，新子要等下一步才能再走。",
          en: "Yes: reaching the last row and swapping in the new piece is one move. Then it's the other side's turn; the new piece moves next time.",
        }),
      },
      {
        q: t({
          zh: "兵能升变成王吗？",
          en: "Can a pawn promote to a king?",
        }),
        a: t({
          zh: "不能。只能变成后、车、象或马，也不能留着当兵。",
          en: "No. Only a queen, rook, bishop or knight — and it can't stay a pawn.",
        }),
      },
      {
        q: t({
          zh: "一方最多能有几个后？",
          en: "How many queens can you have?",
        }),
        a: t({
          zh: "升变不受被吃掉的子限制，所以理论上最多 9 个（原来 1 个，加 8 个兵都升变）。",
          en: "Promotion doesn't depend on captured pieces, so in theory up to nine: the original queen plus eight promoted pawns.",
        }),
      },
      {
        q: t({
          zh: "升变出来的后能往回走吗？",
          en: "Can the new queen move backward?",
        }),
        a: t({
          zh: "能。它从此就是一个真正的后，走法和别的后一模一样，横竖斜、前后都能走。",
          en: "Yes. From then on it is a real queen and moves like any queen, backward included.",
        }),
      },
      {
        q: t({
          zh: "升变出来的子能马上将军吗？",
          en: "Can a promoted piece give check right away?",
        }),
        a: t({
          zh: "能。新子落下就有用，可以直接将军，甚至将死；但这一步已经走完，你不能再多走一步。",
          en: "Yes. The new piece works as soon as it lands and can give check, even checkmate — but your move is over, so you don't get an extra one.",
        }),
      },
      {
        q: t({
          zh: "为什么要升变成马或车，而不是后？",
          en: "Why would you promote a pawn to a knight or rook instead of a queen?",
        }),
        a: t({
          zh: "这叫低升变，常见的原因有两个：变马能一下子将军加捉子，或者变后会逼和。",
          en: "This is called underpromotion — usually because a knight gives a check-and-fork, or because a queen would cause stalemate.",
        }),
      },
      {
        q: t({
          zh: "兵升变以后轮到谁走？",
          en: "After pawn promotion, whose turn is it?",
        }),
        a: t({
          zh: "轮到对方走。升变和兵走到底线合起来算你这一步，选好新子之后立刻换对方行棋。",
          en: "Your opponent's turn. Moving the pawn to the last row and choosing the new piece count together as one move, so play passes straight to the other side.",
        }),
      },
      {
        q: t({
          zh: "黑兵在哪里升变？",
          en: "Where do Black's pawns promote?",
        }),
        a: t({
          zh: "在第 1 行，也就是白方的底线。白兵在第 8 行升变。",
          en: "On the 1st rank — White's back row. White's pawns promote on the 8th rank.",
        }),
      },
    ],
  },
} satisfies Dictionary;

export default promotionPage;
