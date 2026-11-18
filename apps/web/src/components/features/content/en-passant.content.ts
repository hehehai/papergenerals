import { type Dictionary, t } from "intlayer";

/**
 * /rules/chess/en-passant 吃过路兵 (规则小题, threads/49.md). Positions:
 * src/content/rules/en-passant.ts. Rule: FIDE Laws of Chess 3.7.3.1–2;
 * history: en.wikipedia 「En passant」 (History) and Chess.com 「En
 * Passant」 (History Of En Passant); the French Defence example is from
 * the Wikipedia article. Draft, to be reviewed.
 */
const enPassantPage = {
  key: "en-passant-page",
  content: {
    meta: {
      title: t({
        zh: "吃过路兵是什么意思？规则图解和练习",
        en: "En Passant in Chess: The Rule Explained",
      }),
      description: t({
        zh: "吃过路兵：对方的兵一步走两格、停在你的兵旁边，你可以马上斜着吃掉它。图解三个条件、黑方怎么吃、为什么有这条规则，还有三道练习。",
        en: "En passant explained for kids: when an enemy pawn moves two squares and lands beside your pawn, you may capture it as if it moved one. Diagrams, 3 puzzles.",
      }),
      ogAlt: t({
        zh: "吃过路兵：白兵斜着走到 d6，把刚走到 d5 的黑兵吃掉",
        en: "En passant: the white pawn moves diagonally to d6 and removes the black pawn that just landed on d5",
      }),
    },
    title: t({ zh: "吃过路兵", en: "En Passant" }),
    lead: t({
      zh: "**吃过路兵**是兵的一种特别吃法：**对方的兵从起点一步走了两格，正好停在你的兵旁边，你可以马上把它吃掉，就像它只走了一格那样——你的兵斜着走到它「路过」的那一格，把它拿掉。**这个机会只有紧接着的那一步有。国际象棋（台湾叫西洋棋）里只有兵能吃过路兵，也只有兵能被吃过路兵。下面用图一步步讲，再做三道「试一试」。",
      en: "**En passant** (French for “in passing”) is a special pawn capture: **when an enemy pawn moves two squares from its starting square and lands right beside your pawn, you may capture it as if it had moved only one square — your pawn moves diagonally onto the square the enemy pawn passed over, and the enemy pawn is removed.** You must do it on the very next move or the chance is gone. Only pawns can capture en passant, and only pawns can be captured that way. Below, step by step with diagrams, then three **Try it** boards.",
    }),
    sections: [
      {
        id: "what",
        heading: t({
          zh: "吃过路兵是什么意思？",
          en: "What does en passant mean?",
        }),
        paragraphs: [
          t({
            zh: "兵第一次走的时候可以一步走两格。可是如果它走两格时，「路过」的那一格正好被你的兵看着（你的兵斜前方就是那一格），规则就说：**它不能靠多走一格溜过去。**你可以照它只走了一格来吃它。",
            en: "A pawn may move two squares on its first move. But if, on the way, it passes a square that one of your pawns attacks (the square diagonally in front of your pawn), the rule says **it can't sneak past by taking the extra step**: you may capture it as if it had stopped on that square.",
          }),
          t({
            zh: "看下面两张图：左图黑兵从 d7 一步走到 d5，路过 d6；右图白兵从 e5 斜着走到 **d6**，同时把 **d5** 的黑兵拿掉。注意吃完以后白兵站在 d6，不在 d5——这是国际象棋里**唯一一种吃子后不落在被吃的子原来那一格**的吃法。",
            en: "Look at the two diagrams below. On the left, Black's pawn goes from d7 straight to d5, passing d6. On the right, White's pawn on e5 moves diagonally to **d6** and the black pawn on **d5** is taken off the board. After the capture the white pawn stands on d6, not d5 — the **only capture in chess where the capturing piece does not land on the captured piece's square**.",
          }),
        ],
        after: [
          t({
            zh: "记谱时和普通的兵吃子一样，写兵落下的格子：**exd6**，可以在后面加 **e.p.**（法语 en passant「在路过时」的缩写），写成 exd6 e.p.。",
            en: "In notation it is written like any pawn capture, with the square the pawn lands on: **exd6**. You may add **e.p.** after it: exd6 e.p.",
          }),
        ],
      },
      {
        id: "black",
        heading: t({
          zh: "黑方也能吃过路兵吗？",
          en: "Can Black capture en passant too?",
        }),
        paragraphs: [
          t({
            zh: "能，规则对两边一样。黑兵要在**第 4 行**（从白方数），白兵从第 2 行一步走到第 4 行、停在它旁边，黑兵就能斜着往下吃到第 3 行。图里白兵刚走了 c2-c4，d4 的黑兵吃到 **c3**，把 c4 的白兵拿掉。",
            en: "Yes, the rule is the same for both sides. A black pawn on the **4th rank** (counted from White's side) can capture a white pawn that has just moved from the 2nd rank to the 4th beside it, moving diagonally down to the 3rd rank. In the diagram White has just played c2-c4, so the black pawn on d4 captures onto **c3** and the white pawn on c4 is removed.",
          }),
        ],
      },
      {
        id: "when",
        heading: t({
          zh: "什么时候可以吃过路兵？三个条件",
          en: "When can you capture en passant? Three conditions",
        }),
        paragraphs: [
          t({
            zh: "按国际棋联的规则（第 3.7.3.1 和 3.7.3.2 条），三个条件都要满足：",
            en: "Under the FIDE Laws (Articles 3.7.3.1 and 3.7.3.2) all three must be true:",
          }),
          t({
            zh: "① **你的兵站在第 5 行**（黑兵是第 4 行），也就是它已经从起点往前走了三格。② **对方的兵刚刚从起点一步走了两格，停在你的兵正旁边**（左边或右边，同一行）。走了两次、每次一格的不算；停的地方不挨着你的兵也不算。③ **你必须紧接着就吃。**对方走完这步，你这一步不吃，换了别的棋，以后就再也不能吃这个兵了。",
            en: "(1) **Your pawn stands on its fifth rank** — the 5th rank for White, the 4th for Black — three steps up from where it started. (2) **The enemy pawn has just moved two squares from its starting square in one move and landed right beside yours** (left or right, on the same row). Two one-square moves don't count, and neither does a pawn that lands anywhere else. (3) **You must capture right away.** If you play something else on your very next move, that pawn can never be taken en passant again.",
          }),
          t({
            zh: "吃不吃由你决定，不是必须吃——除非它是你这一步**唯一**合法的棋。考考你：下面三张图都轮到白方走，铅笔线是黑方上一步。白方能吃过路兵吗？",
            en: "Capturing is your choice, not a must — unless it is your **only** legal move. Quiz time: in each diagram below it is White's move and the pencil line shows Black's last move. Can White capture en passant?",
          }),
        ],
      },
      {
        id: "practice",
        heading: t({
          zh: "练一练：吃过路兵",
          en: "Practice: capture en passant",
        }),
        paragraphs: [
          t({
            zh: "在纸上谈兵上吃过路兵：**先点你的兵，再点它斜前方那个空着的格子**（对方的兵「路过」的那一格），对方的兵会自己消失。能吃的时候，点兵以后那一格会出现标记；时机过了，那一格就不会出现。",
            en: "To capture en passant on Paper Generals, **tap your pawn, then the empty square diagonally in front of it** (the square the enemy pawn passed over); the enemy pawn disappears by itself. When the capture is allowed, that square is marked as soon as you tap your pawn; once the chance has passed, it isn't.",
          }),
        ],
      },
      {
        id: "mate",
        heading: t({
          zh: "吃过路兵还能将死对方",
          en: "En passant can even checkmate",
        }),
        paragraphs: [
          t({
            zh: "吃过路兵一下子让**两个兵**离开它们的格子：自己的兵挪走，对方的兵被拿掉。两条线可能同时打开，有时候正好变成将死。下面这道题就是这样，而且有一步看起来很顺手的棋会变成[逼和](/rules/chess/stalemate)。",
            en: "An en passant capture empties **two squares** at once — your pawn leaves its square and the enemy pawn disappears from its own — so two lines can open together, sometimes with checkmate. That's what happens in this puzzle, where one natural-looking move would even be [stalemate](/rules/chess/stalemate).",
          }),
        ],
      },
      {
        id: "why",
        heading: t({
          zh: "为什么会有吃过路兵这条规则？",
          en: "Why does the en passant rule exist?",
        }),
        paragraphs: [
          t({
            zh: "很早的时候，兵一次只能走一格。大约在 13 到 16 世纪之间，为了让棋下得快一点，欧洲人让兵第一次可以走两格。可这样一来，兵就能「跳」过对方兵看着的那一格，从旁边溜过去，变成没人拦得住的兵。吃过路兵就是为了堵住这个漏洞：**多走的那一格不能用来躲开吃子。**",
            en: "In early chess a pawn could only ever move one square. Somewhere between the 13th and 16th centuries, to speed games up, European players let a pawn move two squares on its first move. But then a pawn could skip past the square an enemy pawn guards and slip by unchallenged. En passant closes that loophole: **the extra step can't be used to dodge a capture.**",
          }),
          t({
            zh: "不过各地接受得有早有晚。16 世纪西班牙棋手鲁伊·洛佩斯的书里已经写到它；意大利很多地方长期没有这条规则，直到 19 世纪后期才改用和别处一样的规则。（这段历史综合了维基百科「吃过路兵」条目和 Chess.com 的「En Passant」词条。）更早的故事——古代的后和象有多弱、「疯狂的后」怎么让棋变快——见[国际象棋的历史](/history-of-chess)。",
            en: "It wasn't accepted everywhere at once. The 16th-century Spanish master Ruy López already writes about it, while in Italy many players went without it for centuries, until Italy adopted the rules used elsewhere in the late 1800s. (This history combines Wikipedia's “En passant” article and Chess.com's “En Passant” page.) For the older story — how weak the medieval queen and bishop were, and how the “mad queen” sped the game up — see [the history of chess](/history-of-chess).",
          }),
          t({
            zh: "因为很多人不知道这条规则，网上下棋的网站常常收到「对方的兵怎么吃掉了旁边的兵，是不是出 bug 了」的投诉。现在你知道了，下次就不会被吓一跳。",
            en: "Because so many casual players have never heard of it, online chess sites regularly get complaints that a pawn “vanished” — a bug, or cheating! Now you know better.",
          }),
        ],
      },
      {
        id: "next",
        heading: t({ zh: "接下来", en: "What next" }),
        paragraphs: [
          t({
            zh: "兵还有另一条特别规则：走到底线就[升变](/rules/chess/promotion)。王和车也有一条：[王车易位](/rules/chess/castling)。全部规则在[国际象棋规则](/rules/chess)一页；[入门课的吃过路兵这一步](/learn/chess?step=en-passant)可以再练一次。",
            en: "Pawns have one more special rule: [promotion](/rules/chess/promotion) on the last row. The king and rook have one too: [castling](/rules/chess/castling). All the rules are on [how to play chess](/rules/chess), and [the en passant step of our lesson](/learn/chess?step=en-passant) lets you practise once more.",
          }),
          t({
            zh: "准备好了就[和电脑下一盘](/ai)。碰到不认识的词，查[国际象棋术语](/chess-terms)。",
            en: "When you're ready, [play the computer](/ai). Meet a word you don't know? Look it up in our [chess terms glossary](/chess-terms).",
          }),
        ],
      },
    ],
    figures: {
      "en-passant-before": {
        alt: t({
          zh: "白兵在 e5，黑兵从 d7 一步走到 d5，路过 d6",
          en: "A white pawn on e5; the black pawn goes from d7 to d5 in one move, passing d6",
        }),
        caption: t({
          zh: "① 黑兵一步走两格，路过 d6",
          en: "(1) Black's pawn moves two squares, passing d6",
        }),
      },
      "en-passant-capture": {
        alt: t({
          zh: "白兵从 e5 斜着走到 d6，d5 的黑兵打了叉",
          en: "The white pawn moves diagonally from e5 to d6; the black pawn on d5 is crossed out",
        }),
        caption: t({
          zh: "② 白兵吃到 d6，拿掉 d5 的黑兵",
          en: "(2) White captures onto d6 and removes the pawn on d5",
        }),
      },
      "en-passant-black": {
        alt: t({
          zh: "白兵刚从 c2 走到 c4，d4 的黑兵斜着吃到 c3，c4 打了叉",
          en: "White's pawn has just moved c2–c4; the black pawn on d4 captures onto c3 and c4 is crossed out",
        }),
        caption: t({
          zh: "黑方吃过路兵：dxc3",
          en: "Black captures en passant: dxc3",
        }),
      },
      "en-passant-quiz-one-step": {
        alt: t({
          zh: "白兵在 e5，黑兵刚从 d6 走到 d5",
          en: "A white pawn on e5; Black's pawn has just moved from d6 to d5",
        }),
        caption: t({
          zh: "A：黑兵刚走 d6-d5。能吃吗？",
          en: "A: Black just played d6–d5. Can White take?",
        }),
      },
      "en-passant-quiz-two-step": {
        alt: t({
          zh: "白兵在 e5，黑兵刚从 f7 一步走到 f5",
          en: "A white pawn on e5; Black's pawn has just moved from f7 to f5",
        }),
        caption: t({
          zh: "B：黑兵刚走 f7-f5。能吃吗？",
          en: "B: Black just played f7–f5. Can White take?",
        }),
      },
      "en-passant-quiz-late": {
        alt: t({
          zh: "白兵在 e5，黑兵在 d5，黑方上一步走的是马",
          en: "A white pawn on e5, a black pawn on d5; Black's last move was a knight move",
        }),
        caption: t({
          zh: "C：黑兵早就到了 d5，黑方刚走了马。能吃吗？",
          en: "C: the d5 pawn arrived earlier; Black just moved a knight. Can White take?",
        }),
      },
    },
    quiz: {
      "en-passant-quiz-one-step": {
        answer: t({
          zh: "**不能。**黑兵是从 d6 走到 d5 的，只走了一格，没有「路过」白兵看着的格子。",
          en: "**No.** The black pawn came from d6 — a one-square move — so it didn't pass a square the white pawn attacks.",
        }),
      },
      "en-passant-quiz-two-step": {
        answer: t({
          zh: "**能。**黑兵一步走了两格，停在 e5 白兵的右边。白兵吃到 **f6**（exf6），拿掉 f5 的黑兵。",
          en: "**Yes.** The black pawn moved two squares and landed right beside the e5 pawn. White captures onto **f6** (exf6) and the pawn on f5 is removed.",
        }),
      },
      "en-passant-quiz-late": {
        answer: t({
          zh: "**不能。**就算黑兵当初是一步走两格到 d5 的，白方当时没有马上吃，机会已经过去了。",
          en: "**No.** Even if that pawn once arrived with a two-square move, White didn't capture straight away, and the chance has passed.",
        }),
      },
    },
    tries: {
      "en-passant-try-white": {
        heading: t({
          zh: "试一试：白方吃过路兵",
          en: "Try it: White captures en passant",
        }),
        intro: t({
          zh: "法兰西防御的开头：1.e4 e6 2.e5 d5。黑兵刚从 d7 走到 d5，停在 e5 白兵的旁边。吃掉它！",
          en: "The start of the French Defence: 1.e4 e6 2.e5 d5. Black's pawn has just gone from d7 to d5, right beside the white pawn on e5. Capture it!",
        }),
        alt: t({
          zh: "试一试：法兰西防御，白兵在 e5，黑兵刚走到 d5",
          en: "Puzzle: a French Defence with a white pawn on e5 and a black pawn that has just reached d5",
        }),
        hint: t({
          zh: "点 e5 的兵，再点 d6。",
          en: "Tap the pawn on e5, then d6.",
        }),
        praise: t({
          zh: "白兵走到 d6，d5 的黑兵被拿掉了。吃不吃由你决定：电脑认为这里吃，或者不吃、走 d4 继续出兵，局面都差不多。",
          en: "The white pawn lands on d6 and the pawn on d5 is gone. Capturing is your choice: the computer rates taking here, or playing d4 instead, as about equal.",
        }),
      },
      "en-passant-try-black": {
        heading: t({
          zh: "试一试：黑方吃过路兵",
          en: "Try it: Black captures en passant",
        }),
        intro: t({
          zh: "开局走了 1.Nf3 d5 2.d3 d4 3.e4。白兵刚从 e2 一步走到 e4，停在 d4 黑兵的旁边。你执黑，吃过路兵！（棋盘是从黑方这边看的。）",
          en: "The game went 1.Nf3 d5 2.d3 d4 3.e4. White's pawn has just gone from e2 to e4, right beside the black pawn on d4. You are Black: capture en passant! (The board is turned to Black's side.)",
        }),
        alt: t({
          zh: "试一试：黑兵在 d4，白兵刚从 e2 走到 e4",
          en: "Puzzle: a black pawn on d4 and a white pawn that has just moved e2–e4",
        }),
        hint: t({
          zh: "黑兵往下斜着走：点 d4，再点 e3。",
          en: "Black's pawns capture downward: tap d4, then e3.",
        }),
        praise: t({
          zh: "黑兵走到 e3，e4 的白兵被拿掉了。",
          en: "The black pawn lands on e3 and the white pawn on e4 is removed.",
        }),
      },
      "en-passant-try-mate": {
        heading: t({
          zh: "试一试：一步将死",
          en: "Try it: mate in one",
        }),
        intro: t({
          zh: "黑方刚走了 b7-b5。白方先走，**一步将死**黑方。小心：有一步看起来很自然的吃兵，结果是逼和！",
          en: "Black has just played b7–b5. White to move and **checkmate in one**. Careful: one natural-looking capture is stalemate!",
        }),
        alt: t({
          zh: "试一试：黑王在 a7，黑兵刚走到 b5，白兵在 a5，白王在 c7，白车在 h8，白后在 f1",
          en: "Puzzle: black king a7, a black pawn that has just reached b5, a white pawn on a5, white king c7, rook h8 and queen f1",
        }),
        hint: t({
          zh: "b5 的兵一旦被拿掉，白后从 f1 到 a6 的斜线就通了。",
          en: "Once the pawn on b5 is gone, the queen's diagonal from f1 to a6 opens.",
        }),
        praise: t({
          zh: "吃过路兵将死！b6 的兵将军（白王保护它），b5 的兵拿掉以后白后看住了 a6，a8、b8 有车，b7 有王。如果走 Qxb5 吃兵，黑方没被将军却一步也走不了，就是逼和。",
          en: "Checkmate by en passant! The pawn on b6 gives check (the king protects it), and with b5 gone the queen covers a6; the rook covers a8 and b8, the king b7. Qxb5 instead would leave Black not in check but with no move: stalemate.",
        }),
      },
    },
    quick: [
      {
        q: t({
          zh: "吃过路兵只能吃兵吗？",
          en: "Can en passant capture pieces other than pawns?",
        }),
        a: t({
          zh: "是的，只有兵能吃过路兵，也只有刚一步走了两格的兵能被这样吃。",
          en: "No — only a pawn can capture en passant, and only a pawn that has just moved two squares can be captured that way.",
        }),
      },
      {
        q: t({
          zh: "吃过路兵是必须的吗？",
          en: "Is en passant forced?",
        }),
        a: t({
          zh: "不是，吃不吃由你决定。只有当它是你这一步唯一合法的棋时，才必须吃。",
          en: "No, it's your choice — unless it is your only legal move, in which case you must play it.",
        }),
      },
      {
        q: t({
          zh: "吃过路兵算一步棋吗？",
          en: "Does en passant count as a move?",
        }),
        a: t({
          zh: "算，它就是你这一步的棋。走完就轮到对方。",
          en: "Yes, it is your move for that turn; then it's the other side's turn.",
        }),
      },
      {
        q: t({
          zh: "吃过路兵后，我的兵停在哪里？",
          en: "Where does my pawn end up after en passant?",
        }),
        a: t({
          zh: "停在对方的兵「路过」的那一格，也就是它的身后，不是它原来站的格子。白方吃完在第 6 行，黑方吃完在第 3 行。",
          en: "On the square the enemy pawn passed over — just behind it — not on the square it stood on: the 6th rank for White, the 3rd rank for Black.",
        }),
      },
      {
        q: t({
          zh: "吃过路兵怎么记谱？",
          en: "How is en passant written in notation?",
        }),
        a: t({
          zh: "和普通的兵吃子一样，写兵落下的格子，比如 exd6；可以在后面加上 e.p.。",
          en: "Like any pawn capture, with the square the pawn lands on — exd6, for example — optionally followed by e.p.",
        }),
      },
      {
        q: t({
          zh: "en passant 是什么意思？",
          en: "What does “en passant” mean?",
        }),
        a: t({
          zh: "法语，意思是「在路过的时候」：对方的兵路过你的兵看着的格子时被吃掉。中文叫「吃过路兵」。",
          en: "It is French for “in passing”: the enemy pawn is caught as it passes the square your pawn attacks.",
        }),
      },
      {
        q: t({
          zh: "吃过路兵能将军或将死吗？",
          en: "Can en passant give check or checkmate?",
        }),
        a: t({
          zh: "能。因为两个兵同时离开原来的格子，有时会打开一条线；本页最后那道题就是吃过路兵将死。",
          en: "Yes. Two pawns leave their squares at once, which can open a line; the last puzzle on this page is a checkmate by en passant.",
        }),
      },
    ],
  },
} satisfies Dictionary;

export default enPassantPage;
