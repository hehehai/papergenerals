import { type Dictionary, t } from "intlayer";

/**
 * /tactics/chess/skewer 串击 (fourth batch, project threads/50.md;
 * docs/内容页开发.md §7b). `sections` in the order of
 * LINE_PAGES.skewer.sections, `figures` and `puzzles` in the order of its
 * figures and puzzles (src/content/tactics/lines.ts; tests). Terms
 * (absolute / relative skewer, the kebab): en.wikipedia 「Skewer (chess)」.
 * Claims about the pictures and puzzles checked with Stockfish:
 * threads/50-files/engine/. Draft, to be reviewed.
 */
const tacticsSkewerPage = {
  key: "tactics-skewer-page",
  content: {
    meta: {
      title: t({
        zh: "国际象棋串击是什么？和牵制的区别",
        en: "Skewer in Chess: How It Differs from a Pin",
      }),
      description: t({
        zh: "国际象棋（西洋棋）的串击是什么意思？攻击前面更值钱的子，它躲开后吃掉后面的子。讲串击和牵制的区别、王和后被串击的样子、怎么避免，附 5 道练习。",
        en: "What is a skewer in chess? Attack a valuable piece; when it moves, take the one behind it. See how a skewer differs from a pin, then solve 5 skewer puzzles.",
      }),
      ogAlt: t({
        zh: "串击：手绘棋盘上的白车将军黑王，王身后是黑车",
        en: "A skewer: a white rook checks the king, with a rook behind it, on a hand-drawn board",
      }),
    },
    title: t({
      zh: "国际象棋的串击：赶走大子，吃掉后面的子",
      en: "The Skewer in Chess: Move the Big Piece, Take the One Behind",
    }),
    lead: t({
      zh: "**串击**（英文 skewer）是国际象棋（台湾叫西洋棋）里的一种战术：你的象、车或后攻击对方一个**更值钱的子**（常常是王或后），它身后同一条线上还站着另一个子；前面的大子只好躲开，你就吃掉后面那个。它像倒过来的[牵制](/tactics/chess/pin)：牵制是前面便宜、后面值钱，串击是**前面值钱、后面便宜**。下面讲串击和牵制怎么分、王和后被串击是什么样子、怎么不被串击，最后做 5 道真实对局里的题。",
      en: "A **skewer** is a chess tactic where your bishop, rook or queen attacks a **valuable enemy piece** — often the king or queen — that has another piece behind it on the same line. The valuable piece has to get out of the way, and you capture the piece behind. It's a [pin](/tactics/chess/pin) turned around: in a pin the cheaper piece is in front; in a skewer the **more valuable piece is in front**. Below: how to tell the two apart, skewers of the king and of the queen, how to avoid them, and five puzzles from real games.",
    }),
    sections: [
      {
        id: "what",
        heading: t({ zh: "串击是什么意思？", en: "What is a skewer?" }),
        paragraphs: [
          t({
            zh: "英文 skewer 是烤串的签子：一根签子穿过两块肉。串击也是这样，你的一条攻击线穿过对方两个子。前面那个子更值钱，被攻击了只能躲开，一躲开，后面那个子就露出来了。",
            en: "A skewer is the stick of a kebab: one stick through two pieces of food. In chess, one line of attack runs through two enemy pieces. The front one is worth more, so when it's attacked it has to move — and that leaves the one behind it exposed.",
          }),
          t({
            zh: "图里白车从 h6 沿着横排将军 e6 的黑王，王身后是 a6 的黑车。王必须躲开将军，黑车也来不及过来挡；王一走，白车就一路吃到 a6。",
            en: "In the diagram the white rook on h6 checks the king on e6 along the row, and the black rook stands behind the king on a6. The king must step out of check — the black rook can't block in time — and then the white rook slides all the way to a6 and takes it.",
          }),
          t({
            zh: "被串击的大子是**王**时，对方必须应将，没有别的选择；是**后**时，对方也几乎一定要把后挪开。所以串击最常见的样子就是：将军，然后吃掉王后面的子。",
            en: "When the front piece is the **king**, your opponent must deal with the check and has no choice. When it's the **queen**, they almost always have to move her too. So the most common skewer is: check, then take whatever stood behind the king.",
          }),
        ],
      },
      {
        id: "vs-pin",
        heading: t({
          zh: "串击和牵制有什么区别？",
          en: "Skewer vs pin: what's the difference?",
        }),
        paragraphs: [
          t({
            zh: "两种战术都要**三个子排成一条线**，用的都是能走长线的**象、车、后**。区别只在于前后两个子谁更值钱：",
            en: "Both tactics need **three pieces on one line**, and both use the long-range pieces — **bishops, rooks and queens**. The only difference is which of the two enemy pieces is worth more:",
          }),
          t({
            zh: "**牵制**：前面的子便宜，后面的值钱。前面的子**动不了**（或者不敢动），你可以慢慢再去攻击它。",
            en: "**Pin**: the cheaper piece is in front, the valuable one behind. The front piece **can't move** (or shouldn't), so you can take your time and attack it again.",
          }),
          t({
            zh: "**串击**：前面的子值钱，后面的便宜。前面的子**非走不可**，后面的子马上就被吃掉。",
            en: "**Skewer**: the valuable piece is in front, the cheaper one behind. The front piece **has to move**, and the one behind is taken right away.",
          }),
          t({
            zh: "好记的说法：牵制让前面的子「走不了」，串击逼前面的子「不得不走」。",
            en: "An easy way to remember it: a pin says “you can't move”; a skewer says “you must move”.",
          }),
        ],
      },
      {
        id: "kinds",
        heading: t({
          zh: "王被串击和后被串击是什么样子？",
          en: "What do king and queen skewers look like?",
        }),
        paragraphs: [
          t({
            zh: "**前面是王**（英文有时叫 absolute skewer）：用将军来串击，对方一定要动王。图里白象从 c3 沿长斜线将军 e5 的黑王，王身后是 g7 的黑后。王不管躲到哪里，都保护不了 g7，白象就吃掉黑后。",
            en: "**The king in front** (sometimes called an absolute skewer): the skewer comes with check, so the king must move. In the diagram the white bishop on c3 checks the king on e5 along the long diagonal, and the black queen waits behind it on g7. Wherever the king goes, it can't protect g7, and the bishop takes the queen.",
          }),
          t({
            zh: "注意王不能顺着将军的线往后退：它还在同一条线上，仍然被将军。所以王只能往旁边躲。",
            en: "Note that the king can't escape by backing up along the line of the check: it would still be on that line, still in check. It has to step off to the side.",
          }),
          t({
            zh: "**前面是后**（有时叫 relative skewer）：不用将军，攻击后就行。图里白象在 c3 攻击 e5 的黑后，后身后是 h8 的黑车。后必须躲开；就算它躲到能保护车的地方，白方用象换车也赚了。",
            en: "**The queen in front** (a relative skewer): no check needed — just attack the queen. In the diagram the white bishop on c3 attacks the queen on e5, with the black rook behind her on h8. The queen must move; even if she goes somewhere that protects the rook, trading a bishop for a rook still gains White material.",
          }),
          t({
            zh: "后面被吃的子要么**没人保护**，要么**比你攻击的子值钱**，串击才赚。按通常的算法：兵 1，马和象 3，车 5，后 9。",
            en: "A skewer only pays if the piece behind is **unguarded** or **worth more than your attacking piece**. The usual count: pawn 1, knight and bishop 3, rook 5, queen 9.",
          }),
        ],
      },
      {
        id: "avoid",
        heading: t({ zh: "怎么不被串击？", en: "How do you avoid a skewer?" }),
        paragraphs: [
          t({
            zh: "**别让王和后、车排在一条线上**，特别是残局里王走到棋盘中间的时候。下面的题大多是残局，王一走到对方车或后能将军的线上，身后的子就丢了。",
            en: "**Don't line up your king with your queen or rooks**, especially in the endgame when the king walks into the middle. Most of the puzzles below are endgames where a king stepped onto a line the enemy rook or queen could check along, and lost the piece behind it.",
          }),
          t({
            zh: "**被将军时，先想想往哪躲。**能躲到还能保护后面那个子的格子最好；也可以在中间垫一个**有保护**的子挡住将军。",
            en: "**When you're checked, think about where to go.** A square from which the king still guards the piece behind is best; blocking the check with a **protected** piece also works.",
          }),
          t({
            zh: "**车放在有保护的地方。**残局里没人保护的车最容易被串击吃掉。",
            en: "**Keep your rooks protected.** In the endgame an unguarded rook is the favourite victim of a skewer.",
          }),
        ],
      },
    ],
    figures: [
      {
        id: "tactic-skewer",
        caption: t({
          zh: "串击：车将军，王身后的车要丢",
          en: "Skewer: the rook checks, and the rook behind the king is lost",
        }),
        alt: t({
          zh: "串击：白车在 h6 将军 e6 的黑王，黑王身后的 a6 有一个黑车",
          en: "Skewer: a white rook on h6 checks the black king on e6, with a black rook behind the king on a6",
        }),
      },
      {
        id: "skewer-bishop",
        caption: t({
          zh: "前面是王：象将军，王身后的后要丢",
          en: "King in front: the bishop checks, and the queen behind is lost",
        }),
        alt: t({
          zh: "白象在 c3 沿长斜线将军 e5 的黑王，黑王身后的 g7 有黑后",
          en: "A white bishop on c3 checks the black king on e5 along the long diagonal, with the black queen behind it on g7",
        }),
      },
      {
        id: "skewer-relative",
        caption: t({
          zh: "前面是后：象攻击后，后身后的车要丢",
          en: "Queen in front: the bishop attacks the queen, and the rook behind her is lost",
        }),
        alt: t({
          zh: "白象在 c3 攻击 e5 的黑后，同一条斜线上黑后身后的 h8 有黑车",
          en: "A white bishop on c3 attacks the black queen on e5, with a black rook behind her on h8 on the same diagonal",
        }),
      },
    ],
    puzzlesHeading: t({ zh: "5 道串击题", en: "Five skewer puzzles" }),
    puzzlesIntro: t({
      zh: "题目都来自 lichess 谜题库里的真实对局，都是**白方先走，赢一个子**。在棋盘上点一个子，再点它要去的格子；走对了，电脑会替黑方应一步，你再把后面的子吃掉。",
      en: "These come from real games in the lichess puzzle database. In each, **White moves first and wins material**. Tap a piece, then its square; if you're right, the computer answers for Black and you take the piece behind.",
    }),
    puzzles: [
      {
        id: "skewer-try-rook",
        title: t({ zh: "车串击", en: "Rook skewer" }),
        alt: t({
          zh: "试一试：白王、白车对黑王、黑车，黑车在 f1",
          en: "Puzzle: White's king and rook against Black's king and rook, the black rook on f1",
        }),
        hint: t({
          zh: "黑王和黑车都在 f 线上。",
          en: "The black king and rook are both on the f-file.",
        }),
      },
      {
        id: "skewer-try-capture",
        title: t({ zh: "先吃一个兵", en: "Take a pawn first" }),
        alt: t({
          zh: "试一试：白王、白车对黑王、黑车和两个黑兵，黑王和黑车在第 5 横排",
          en: "Puzzle: White's king and rook against Black's king, rook and two pawns, the black king and rook on the 5th rank",
        }),
        hint: t({
          zh: "h5 的兵、黑王、黑车都在第 5 横排上。吃兵的同时将军。",
          en: "The h5 pawn, the black king and the black rook all stand on the 5th rank. Take the pawn with check.",
        }),
      },
      {
        id: "skewer-try-bishop",
        title: t({ zh: "象串击", en: "Bishop skewer" }),
        alt: t({
          zh: "试一试：白王、白象和白兵对黑王、黑车，黑车在 a2",
          en: "Puzzle: White's king, bishop and pawn against Black's king and rook, the black rook on a2",
        }),
        hint: t({
          zh: "找一条斜线，一头是黑王，另一头通到 a2。",
          en: "Find a diagonal with the black king on it that runs on to a2.",
        }),
      },
      {
        id: "skewer-try-queen",
        title: t({ zh: "后串击后", en: "Queen skewers queen" }),
        alt: t({
          zh: "试一试：白王、白后对黑王、黑后，黑后在 h1 角上",
          en: "Puzzle: White's king and queen against Black's king and queen, the black queen in the h1 corner",
        }),
        hint: t({
          zh: "黑王和 h1 的黑后能不能被一条斜线穿起来？",
          en: "Can one diagonal run through both the black king and the queen on h1?",
        }),
      },
      {
        id: "skewer-try-relative",
        title: t({ zh: "不将军的串击", en: "A skewer without check" }),
        alt: t({
          zh: "试一试：子比较多的残局，白方有后、两个象，黑后在 g5，黑车在 d8",
          en: "Puzzle: a busier endgame; White has a queen and two bishops, the black queen is on g5 and a black rook on d8",
        }),
        hint: t({
          zh: "g5 的黑后和 d8 的黑车在同一条斜线上。用象攻击后。",
          en: "The queen on g5 and the rook on d8 share a diagonal. Attack the queen with a bishop.",
        }),
      },
    ],
    promptPiece: t({
      zh: "白方先走，赢一个子",
      en: "White to move and win material",
    }),
    promptMate: t({
      zh: "白方先走，两步将死",
      en: "White to move and mate in two",
    }),
    hintLabel: t({ zh: "提示", en: "Hint" }),
    answerLabel: t({ zh: "答案", en: "Answer" }),
    sourceLabel: t({ zh: "题目来自 lichess 谜题", en: "Puzzle from lichess" }),
    quick: [
      {
        q: t({
          zh: "串击是什么意思？",
          en: "What does skewer mean in chess?",
        }),
        a: t({
          zh: "用象、车或后攻击对方一个值钱的子，它躲开以后，吃掉它身后同一条线上的子。",
          en: "You attack a valuable piece with a bishop, rook or queen; when it moves away, you capture the piece behind it on the same line.",
        }),
      },
      {
        q: t({
          zh: "串击和牵制有什么区别？",
          en: "Is a skewer the same as a pin?",
        }),
        a: t({
          zh: "不一样，正好相反。串击是前面的子更值钱、必须躲开；[牵制](/tactics/chess/pin)是前面的子便宜、不能走或不敢走。",
          en: "No — it's the reverse. In a skewer the front piece is worth more and must move; in a [pin](/tactics/chess/pin) the front piece is worth less and can't or shouldn't move.",
        }),
      },
      {
        q: t({
          zh: "哪些棋子能串击？",
          en: "Which pieces can skewer?",
        }),
        a: t({
          zh: "象、车、后，因为它们沿着长线攻击，一条线才能同时穿过对方两个子。",
          en: "Bishops, rooks and queens: only a long-range piece can attack along a line that passes through two enemy pieces.",
        }),
      },
      {
        q: t({
          zh: "为什么用将军串击最好用？",
          en: "Why are skewers with check the strongest?",
        }),
        a: t({
          zh: "因为对方必须先应将，不能先反击，也来不及走别的子去保护后面的子；除非王躲开时正好能挨着它。",
          en: "Because your opponent must answer the check first: no counter-attack, and no time to bring another piece over to protect the one behind — unless the king itself can step next to it.",
        }),
      },
      {
        q: t({
          zh: "王能顺着将军的线往后退吗？",
          en: "Can the king back away along the line of the check?",
        }),
        a: t({
          zh: "不能。王退到同一条线上还是被将军，所以只能往旁边躲，后面的子就露出来了。",
          en: "No. Further along the same line it would still be in check, so it has to step to the side — and that uncovers the piece behind.",
        }),
      },
      {
        q: t({
          zh: "怎么避免被串击？",
          en: "How do you avoid being skewered?",
        }),
        a: t({
          zh: "别让王和后、车排在对方能将军的线上；车放在有保护的地方；被将军时，躲到还能保护后面那个子的格子。",
          en: "Don't line up your king with your queen or rooks where the enemy can check along that line, keep rooks protected, and when checked, step to a square that still guards the piece behind.",
        }),
      },
    ],
    next: {
      heading: t({ zh: "接下来", en: "What next" }),
      paragraphs: [
        t({
          zh: "串击倒过来就是[牵制](/tactics/chess/pin)，两页一起看最容易记住。一步出两个威胁的还有[双攻](/tactics/chess/fork)和[闪击](/tactics/chess/discovered-attack)，七种常见战术的总览在[国际象棋战术入门](/tactics/chess)。",
          en: "A skewer is a [pin](/tactics/chess/pin) in reverse — read the two pages together and they stick. Other ways to make two threats at once are the [fork](/tactics/chess/fork) and the [discovered attack](/tactics/chess/discovered-attack); all seven common tactics are on [chess tactics for beginners](/tactics/chess).",
        }),
        t({
          zh: "串击常常出现在只剩几个子的残局里。想把残局下好，先学[车王杀单王](/endgames/chess/king-and-rook)和[王后杀单王](/endgames/chess/king-and-queen)；车怎么走还不熟，就回到课程的[车这一步](/learn/chess?step=rook)。练够了，去[和电脑下一盘](/ai)，或者做一道[每日一题](/puzzles#chess)。",
          en: "Skewers turn up most in endgames with few pieces left. To play those well, learn the [king and rook checkmate](/endgames/chess/king-and-rook) and the [king and queen checkmate](/endgames/chess/king-and-queen); still unsure how the rook moves? Revisit [the rook lesson](/learn/chess?step=rook). Then [play the computer](/ai) or try the [daily puzzle](/puzzles#chess).",
        }),
      ],
    },
  },
} satisfies Dictionary;

export default tacticsSkewerPage;
