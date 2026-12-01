import { type Dictionary, t } from "intlayer";

/**
 * /tactics/chess/pin 牵制（也叫钉住） (fourth batch, project threads/50.md;
 * docs/内容页开发.md §7b). `sections` in the order of LINE_PAGES.pin.sections,
 * `figures` and `puzzles` in the order of its figures and puzzles
 * (src/content/tactics/lines.ts; the tests check the ids). Terms (absolute /
 * relative pin): en.wikipedia 「Pin (chess)」; the Steinitz Defence
 * (3...d6 4.d4 Bd7): en.wikipedia 「Ruy Lopez」. Claims about the pictures
 * and puzzles checked with Stockfish: threads/50-files/engine/. Draft, to
 * be reviewed.
 */
const tacticsPinPage = {
  key: "tactics-pin-page",
  content: {
    meta: {
      title: t({
        zh: "国际象棋牵制（Pin/钉住）是什么意思？附练习",
        en: "Pin in Chess: Absolute & Relative Pins",
      }),
      description: t({
        zh: "国际象棋（西洋棋）的牵制是什么意思？象、车、后隔着一个子对准后面更值钱的子，前面的子就不能走。讲绝对牵制和相对牵制、怎么利用、怎么解除，附 5 道练习。",
        en: "What is a pin in chess? A piece can't move because a bigger one stands behind it. Learn absolute and relative pins, how to use and break them, plus 5 puzzles.",
      }),
      ogAlt: t({
        zh: "牵制：手绘棋盘上的白象隔着黑马对准黑王",
        en: "A pin: a white bishop aims through a knight at the king on a hand-drawn board",
      }),
    },
    title: t({
      zh: "国际象棋的牵制（钉住）：让对方的子动不了",
      en: "The Pin in Chess: Freeze an Enemy Piece",
    }),
    lead: t({
      zh: "**牵制**（也叫钉住，英文 pin）是国际象棋（台湾叫西洋棋）里的一种战术：你的象、车或后攻击对方一个子，而它身后同一条线上站着**更值钱的子**（常常是王），所以前面这个子**不能走，或者不敢走**。它被钉在原地，你就可以再派一个子去攻击它，把它吃掉。这一页讲绝对牵制和相对牵制、怎么利用牵制、自己被牵制了怎么解开，最后做 5 道真实对局里的题。",
      en: "A **pin** is a chess tactic where your bishop, rook or queen attacks an enemy piece that **can't move — or shouldn't — because a more valuable piece stands behind it** on the same line, often the king. The pinned piece is frozen in place, so you can attack it again and win it. This page explains absolute and relative pins, how to use a pin, how to get out of one, and ends with five puzzles from real games.",
    }),
    sections: [
      {
        id: "what",
        heading: t({ zh: "牵制是什么意思？", en: "What is a pin?" }),
        paragraphs: [
          t({
            zh: "牵制里有三个子排在**同一条线**上（横线、竖线或斜线）：一头是你的**牵制的子**，中间是对方**被牵制的子**，后面是对方**更值钱的子**。中间那个子就像被一颗钉子钉住了，所以也叫「钉住」。",
            en: "A pin needs three pieces on **one line** — a row, a column or a diagonal: your **pinning piece** at one end, the enemy's **pinned piece** in the middle, and a **more valuable enemy piece** behind it. The piece in the middle is stuck, as if pinned to the board.",
          }),
          t({
            zh: "图里白象在 b5，隔着 c6 的黑马对准 e8 的黑王。黑马要是走开，黑王就被白象将军了。规则不允许走完以后自己的王被将军，所以这匹马一步也不能走。",
            en: "In the diagram the white bishop on b5 aims through the black knight on c6 at the black king on e8. If the knight moved, the bishop would be giving check — and you're never allowed to leave your own king in check — so the knight can't move at all.",
          }),
          t({
            zh: "只有**象、车、后**能牵制，因为它们能沿着一条长线攻击；马是跳着走的，兵和王一次只走一格，后面没有一条长线可以「穿过去」。",
            en: "Only **bishops, rooks and queens** can pin, because they attack along long lines. A knight jumps, and pawns and kings move one square at a time, so there's no line for them to pin along.",
          }),
        ],
      },
      {
        id: "kinds",
        heading: t({
          zh: "绝对牵制和相对牵制有什么区别？",
          en: "What's the difference between absolute and relative pins?",
        }),
        paragraphs: [
          t({
            zh: "**绝对牵制**：后面是**王**。被牵制的子不能离开这条线，这是规则管着的。注意它还可以**顺着这条线**走：比如后被车钉在一条竖线上，它可以在这条竖线上走，甚至去吃那个车（第 4 道题就是这样）。",
            en: "**Absolute pin**: the piece behind is the **king**. The rules forbid the pinned piece to leave the line. It may still move **along** the line, though: a queen pinned by a rook on a column can slide up and down that column, or even take the rook (puzzle 4 is like that).",
          }),
          t({
            zh: "**相对牵制**：后面是**后、车**或别的值钱的子。前面的子按规则可以走，可它一走，后面的大子就被吃掉，所以一般**不敢**走。",
            en: "**Relative pin**: the piece behind is a **queen, a rook** or another valuable piece. The front piece is allowed to move, but then the bigger piece behind it is lost, so it usually **shouldn't**.",
          }),
          t({
            zh: "图里白象在 g5，隔着 f6 的黑马对准 d8 的黑后。黑马可以走，但它一走开，白象就吃掉黑后。轮到黑方，可以先把后挪开，牵制就没有了。",
            en: "In the diagram the white bishop on g5 aims through the knight on f6 at the black queen on d8. The knight may move, but if it does, the bishop takes the queen. With Black to move, the queen can simply step off the line, and the pin is gone.",
          }),
          t({
            zh: "所以相对牵制要算一算：如果前面的子走开时能将军、能吃掉更大的子，丢掉后面的子也可能划算。绝对牵制不用算，规则已经替你把它钉住了。",
            en: "So a relative pin needs a little counting: if the front piece can give check or win something bigger when it moves, losing the piece behind may be worth it. An absolute pin needs no counting — the rules hold the piece for you.",
          }),
        ],
      },
      {
        id: "use",
        heading: t({ zh: "怎么利用牵制？", en: "How do you use a pin?" }),
        paragraphs: [
          t({
            zh: "**再攻击它一次。**被牵制的子跑不掉，你再派一个子去打它，最好是便宜的子，比如兵。",
            en: "**Attack it again.** A pinned piece can't run away, so hit it with another piece — ideally a cheap one, like a pawn.",
          }),
          t({
            zh: "图里白象在 b5 钉住了 c6 的黑马，白兵又从 d4 走到 d5 攻击它。马不能走，下一步就要被兵吃掉；b7 的黑兵最多吃回这个兵。白方用一个兵换到了一匹马。",
            en: "In the diagram the bishop on b5 pins the knight on c6, and the pawn steps from d4 to d5 to attack it as well. The knight can't move and will be taken by the pawn; Black's b7 pawn can at most take that pawn back. White trades a pawn for a knight.",
          }),
          t({
            zh: "**被钉住的子保护不了别人。**绝对牵制时，被牵制的子不能离开那条线，所以它看起来在保护的格子，其实保护不了。第 5 道题就是这样：黑象好像能吃回你的车，可它被钉在王前面。",
            en: "**A pinned piece can't defend.** In an absolute pin, the pinned piece may not leave its line, so the squares it seems to guard aren't really guarded. Puzzle 5 is built on this: the black bishop looks as if it can take your rook back, but it's pinned to its king.",
          }),
          t({
            zh: "**被钉住的子也躲不开。**如果它没有保护，或者比你攻击它的子更值钱，直接吃掉它就赚了。第 1 到第 3 道题都是先钉住，下一步就吃。",
            en: "**And a pinned piece can't dodge.** If it's unguarded, or worth more than the piece attacking it, just take it. Puzzles 1–3 all pin first and capture on the next move.",
          }),
        ],
      },
      {
        id: "escape",
        heading: t({
          zh: "被牵制了怎么解开？",
          en: "How do you get out of a pin?",
        }),
        paragraphs: [
          t({
            zh: "有四个办法：**把后面的子挪开**（相对牵制时挪后或车；绝对牵制时王走开一步）；**在中间再放一个子**，把线挡住；**赶走牵制的子**，比如用兵去攻击那只象；或者干脆**吃掉牵制的子**。",
            en: "There are four ways out: **move the piece behind** (the queen or rook in a relative pin, the king in an absolute one); **put another piece in between** to block the line; **chase the pinning piece away**, for example by attacking the bishop with a pawn; or simply **capture the pinning piece**.",
          }),
          t({
            zh: "这是西班牙开局里的一种走法：1.e4 e5 2.Nf3 Nc6 3.Bb5 d6 4.d4。c6 的黑马被 b5 的白象钉在王前面，白方又用 d4 兵攻击 e5。黑方可以走 **4…Bd7**，把象放在马和王中间，马又能走了。这是斯坦尼茨防御（3…d6）的主要走法。这种开局现在高手很少下，但拿来看怎么解开牵制正合适。",
            en: "Here is a line of the Ruy Lopez (Spanish Opening): 1.e4 e5 2.Nf3 Nc6 3.Bb5 d6 4.d4. The black knight on c6 is pinned to the king by the bishop on b5, and White's d4 pawn hits e5. Black can play **4…Bd7**, putting the bishop between the knight and the king, and the knight is free again. This is the main line of the Steinitz Defence (3…d6) — an old opening that strong players rarely choose today, but a perfect example of breaking a pin.",
          }),
          t({
            zh: "最好的办法是**早点防**：别让王、后和别的子随便排在一条线上，特别是对方的象、车、后能走到这条线另一头的时候。",
            en: "Best of all, **see it coming**: don't line up your king or queen with another piece on a line that an enemy bishop, rook or queen can reach.",
          }),
        ],
      },
      {
        id: "spot",
        heading: t({
          zh: "怎么发现牵制的机会？",
          en: "How do you spot a pin?",
        }),
        paragraphs: [
          t({
            zh: "每走一步前看看对方的**王和后**：它们和别的子在同一条横线、竖线或斜线上吗？中间是不是只隔了一个子？你的象、车、后能走到这条线的另一头吗？三个问题都答「是」，就可能有牵制。",
            en: "Before each move, look at the enemy **king and queen**. Are they on the same row, column or diagonal as another enemy piece, with just that one piece in between? Can your bishop, rook or queen reach the other end of that line? Three yeses, and there may be a pin.",
          }),
          t({
            zh: "反过来也看看自己的王和后，别让对方先钉住你。",
            en: "Then ask the same questions about your own king and queen, so your opponent doesn't pin you first.",
          }),
        ],
      },
    ],
    figures: [
      {
        id: "tactic-pin",
        caption: t({
          zh: "绝对牵制：马身后是王，一步也不能走",
          en: "Absolute pin: the king is behind the knight, so it can't move",
        }),
        alt: t({
          zh: "牵制：白象在 b5，隔着 c6 的黑马对准 e8 的黑王，黑马不能动",
          en: "Pin: a white bishop on b5 aims through the black knight on c6 at the black king on e8, so the knight can't move",
        }),
      },
      {
        id: "pin-relative",
        caption: t({
          zh: "相对牵制：马身后是后，马走开就丢后",
          en: "Relative pin: the queen is behind the knight; if the knight moves, the queen is lost",
        }),
        alt: t({
          zh: "相对牵制：白象在 g5，隔着 f6 的黑马对准 d8 的黑后",
          en: "Relative pin: a white bishop on g5 aims through the black knight on f6 at the black queen on d8",
        }),
      },
      {
        id: "pin-attack",
        caption: t({
          zh: "再攻击一次：兵走到 d5，被钉住的马跑不掉",
          en: "Attack it again: the pawn comes to d5 and the pinned knight can't escape",
        }),
        alt: t({
          zh: "白象在 b5 钉住 c6 的黑马，白兵从 d4 走到 d5，也攻击这匹马",
          en: "The white bishop on b5 pins the black knight on c6, and a white pawn moves from d4 to d5 to attack the knight too",
        }),
      },
      {
        id: "pin-unpin",
        caption: t({
          zh: "4…Bd7：象挡在马和王中间，牵制解开了",
          en: "4…Bd7: the bishop steps between knight and king, and the pin is broken",
        }),
        alt: t({
          zh: "西班牙开局 1.e4 e5 2.Nf3 Nc6 3.Bb5 d6 4.d4 Bd7 之后的局面，黑象在 d7 挡在 c6 的马和 e8 的王之间",
          en: "The Ruy Lopez after 1.e4 e5 2.Nf3 Nc6 3.Bb5 d6 4.d4 Bd7: the black bishop on d7 stands between the knight on c6 and the king on e8",
        }),
      },
    ],
    puzzlesHeading: t({ zh: "5 道牵制题", en: "Five pin puzzles" }),
    puzzlesIntro: t({
      zh: "题目都来自 lichess 谜题库里的真实对局，都是**白方先走**。前 4 道要赢一个子，第 5 道两步将死。在棋盘上点一个子，再点它要去的格子；走对了，电脑会替黑方应一步，你再接着走。",
      en: "These come from real games in the lichess puzzle database, and **White moves first** in all of them. In the first four you win material; in the last you mate in two. Tap a piece, then its square; if you're right, the computer answers for Black and you go on.",
    }),
    puzzles: [
      {
        id: "pin-try-rook",
        title: t({ zh: "车钉住马", en: "Rook pins knight" }),
        alt: t({
          zh: "试一试：白车和白王对黑王、黑马和两个黑兵，黑马和黑王在同一横排",
          en: "Puzzle: a white rook and king against the black king, knight and two pawns, the knight and king on the same row",
        }),
        hint: t({
          zh: "把车放到黑马和黑王所在的那一横排上。",
          en: "Put your rook on the row where the black knight and king stand.",
        }),
      },
      {
        id: "pin-try-bishop",
        title: t({ zh: "象钉住马", en: "Bishop pins knight" }),
        alt: t({
          zh: "试一试：白象、白王对黑王、黑马和黑兵，白象在 c8",
          en: "Puzzle: a white bishop and king against the black king, knight and pawn, the bishop on c8",
        }),
        hint: t({
          zh: "找一条斜线，同时穿过 c6 的黑马和 f3 的黑王。",
          en: "Find a diagonal that runs through both the knight on c6 and the king on f3.",
        }),
      },
      {
        id: "pin-try-rook-pinned",
        title: t({ zh: "象钉住车", en: "Bishop pins rook" }),
        alt: t({
          zh: "试一试：白象、白王和白兵对黑王、黑车和黑兵，黑车在 c4",
          en: "Puzzle: a white bishop, king and pawn against the black king, rook and pawn, the rook on c4",
        }),
        hint: t({
          zh: "c4 的黑车和 b5 的黑王在一条斜线上，把象放到这条斜线的另一头。",
          en: "The rook on c4 and the king on b5 share a diagonal; put your bishop on the other end of it.",
        }),
      },
      {
        id: "pin-try-queen",
        title: t({ zh: "车钉住后", en: "Rook pins queen" }),
        alt: t({
          zh: "试一试：白车、白王和两个白兵对黑王和黑后，黑后和黑王在同一条竖线",
          en: "Puzzle: a white rook, king and two pawns against the black king and queen, the queen and king on the same column",
        }),
        hint: t({
          zh: "黑后和黑王都在 e 线上。车走到 e 线，而且要有兵保护。",
          en: "The queen and king are both on the e-file. Put your rook on that file, on a square a pawn protects.",
        }),
      },
      {
        id: "pin-try-mate",
        title: t({
          zh: "被钉住的象吃不回来",
          en: "The pinned bishop can't take back",
        }),
        alt: t({
          zh: "试一试：白后、白车和白王对黑王、黑后、黑象和两个黑兵，黑王在 h8",
          en: "Puzzle: a white queen, rook and king against the black king on h8, queen, bishop and two pawns",
        }),
        hint: t({
          zh: "g7 的黑象被 d4 的白后钉在 h8 的王前面。车去底线将军，黑方挡住以后，谁还能吃你的车？",
          en: "The bishop on g7 is pinned to the king on h8 by your queen on d4. Check on the back row with the rook — after Black blocks, who can take your rook?",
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
          zh: "国际象棋里的 Pin（牵制 / 钉住）是什么意思？",
          en: "What does it mean when a piece is pinned?",
        }),
        a: t({
          zh: "Pin 就是牵制（也叫钉住）：你的象、车或后隔着对方一个子，对准后面更值钱的子（通常是王），让前面那个子不能走或不敢走。",
          en: "It's stuck in front of a more valuable piece on the same line. With the king behind, moving off the line is against the rules; with anything else behind, moving loses that piece.",
        }),
      },
      {
        q: t({
          zh: "被牵制的子能走吗？",
          en: "Can a pinned piece move?",
        }),
        a: t({
          zh: "后面是王（绝对牵制）时，它不能离开那条线，但可以顺着这条线走，甚至吃掉牵制它的子。后面是后或车（相对牵制）时，它可以走，只是后面的大子会被吃掉。",
          en: "If the king is behind it (an absolute pin), it may not leave the line, though it may move along it or capture the pinning piece. If a queen or rook is behind it (a relative pin), it may move — but the piece behind will be taken.",
        }),
      },
      {
        q: t({
          zh: "哪些棋子能牵制？",
          en: "Which pieces can pin?",
        }),
        a: t({
          zh: "只有象、车、后，因为它们能沿着长线攻击。马、兵、王不能牵制别的子。",
          en: "Only bishops, rooks and queens, because they attack along long lines. Knights, pawns and kings can't pin.",
        }),
      },
      {
        q: t({
          zh: "绝对牵制和相对牵制有什么区别？",
          en: "What's the difference between an absolute and a relative pin?",
        }),
        a: t({
          zh: "看后面的子：后面是王就是绝对牵制，前面的子按规则不能走开；后面是后、车等别的子就是相对牵制，可以走，但走了要丢后面的子。",
          en: "It depends on the piece behind. With the king behind, it's absolute and the rules keep the front piece on its line; with anything else behind, it's relative — the front piece may move, but the piece behind it is lost.",
        }),
      },
      {
        q: t({
          zh: "被牵制了怎么办？",
          en: "How do you break a pin?",
        }),
        a: t({
          zh: "把后面的子挪开、在中间放一个子挡住、用兵赶走牵制的子，或者吃掉它。",
          en: "Move the piece behind out of the line, block the line with another piece, chase the pinning piece away with a pawn, or capture it.",
        }),
      },
      {
        q: t({
          zh: "被钉住的子还能保护别的子吗？",
          en: "Can a pinned piece still defend?",
        }),
        a: t({
          zh: "绝对牵制时不能：它不能离开那条线，它看着的格子其实没人保护（第 5 道题）。相对牵制时能吃回来，只是后面的大子会丢。",
          en: "Not in an absolute pin: it may not leave its line, so the squares it seems to guard aren't really guarded (puzzle 5). In a relative pin it can take back, but the piece behind it is then lost.",
        }),
      },
    ],
    next: {
      heading: t({ zh: "接下来", en: "What next" }),
      paragraphs: [
        t({
          zh: "牵制倒过来就是[串击](/tactics/chess/skewer)；前面的子让开、后面的子突然打出去，是[闪击](/tactics/chess/discovered-attack)。一个子同时打两个子的[双攻](/tactics/chess/fork)也常和牵制一起出现。七种常见战术的总览在[国际象棋战术入门](/tactics/chess)。",
          en: "Turn a pin around and you get a [skewer](/tactics/chess/skewer); move the front piece out of the way on purpose and it's a [discovered attack](/tactics/chess/discovered-attack). Pins often team up with the [fork](/tactics/chess/fork), too. All seven common tactics are on [chess tactics for beginners](/tactics/chess).",
        }),
        t({
          zh: "想看高手怎么用牵制？回放[歌剧院对局](/games/chess/opera-game)：莫菲用钉住和弃子 17 步就将死了对方。象、车、后怎么走还不熟，就回到课程的[象这一步](/learn/chess?step=bishop)，或者看[规则页的象](/rules/chess#bishop)。练够了，去[和电脑下一盘](/ai)，或者做一道[每日一题](/puzzles#chess)。",
          en: "Want to see a master use pins? Replay [the Opera Game](/games/chess/opera-game), where Morphy pins and sacrifices his way to mate in 17 moves. Not sure yet how the long-range pieces move? Go back to [the bishop lesson](/learn/chess?step=bishop) or see [the bishop in the rules](/rules/chess#bishop). Then [play the computer](/ai) or try the [daily puzzle](/puzzles#chess).",
        }),
      ],
    },
  },
} satisfies Dictionary;

export default tacticsPinPage;
