import { type Dictionary, t } from "intlayer";

/**
 * /tactics/chess/discovered-attack 闪击（含闪将、双将） (fourth batch,
 * project threads/50.md; docs/内容页开发.md §7b). `sections` in the order
 * of LINE_PAGES["discovered-attack"].sections, `figures` and `puzzles` in
 * the order of its figures and puzzles (src/content/tactics/lines.ts;
 * tests). Terms: en.wikipedia 「Discovered attack」, 「Double check」; the
 * Réti–Tartakower game: /games/chess/reti-tartakower (its sources).
 * Claims about the pictures and puzzles checked with Stockfish:
 * threads/50-files/engine/. Draft, to be reviewed.
 */
const tacticsDiscoveredPage = {
  key: "tactics-discovered-page",
  content: {
    meta: {
      title: t({
        zh: "国际象棋闪击和双将：一步出两个威胁",
        en: "Discovered Attack, Check & Double Check",
      }),
      description: t({
        zh: "国际象棋（西洋棋）的闪击是什么意思？前面的子一走开，后面的象、车、后就打出去。讲闪击、闪将和双将，为什么双将只能走王，附 5 道练习。",
        en: "What is a discovered attack in chess? Move one piece to uncover an attack by the piece behind it. Learn discovered and double check, then solve 5 puzzles.",
      }),
      ogAlt: t({
        zh: "闪击：手绘棋盘上的白马跳开将军，后面的白象对准黑后",
        en: "A discovered attack: a white knight jumps away with check and uncovers a bishop aimed at the queen, on a hand-drawn board",
      }),
    },
    title: t({
      zh: "国际象棋的闪击、闪将和双将",
      en: "Discovered Attack, Discovered Check and Double Check",
    }),
    lead: t({
      zh: "**闪击**（英文 discovered attack）是国际象棋（台湾叫西洋棋）里的一种战术：你的一个子挡在自己的象、车或后前面，它一走开，后面的子就沿着让开的线攻击对方；走开的那个子自己还能再去攻击别的子。**一步棋出两个威胁**，对方只能应一个。后面的子直接将军叫**闪将**；走开的子和后面的子同时将军叫**双将**，是最凶的闪击。下面一个一个讲，最后做 5 道真实对局里的题。",
      en: "A **discovered attack** is a chess tactic where you move a piece that stands in front of your own bishop, rook or queen, and the piece behind suddenly attacks along the line you just opened — while the piece that moved attacks something else. **One move, two threats**, and your opponent can only answer one. If the piece behind gives check, it's a **discovered check**; if the moving piece and the piece behind both give check, it's a **double check**, the strongest of all. This page explains each one and ends with five puzzles from real games.",
    }),
    sections: [
      {
        id: "what",
        heading: t({
          zh: "闪击是什么意思？",
          en: "What is a discovered attack?",
        }),
        paragraphs: [
          t({
            zh: "闪击要两个自己的子排在一条线上：**后面的子**是象、车或后，它的线被挡住了；**前面的子**挡着它，什么子都可以，兵、马、王也行。前面的子一「闪」开，后面的线就露出来了。",
            en: "A discovered attack needs two of your own pieces on one line: **the piece behind** is a bishop, rook or queen whose line is blocked, and **the piece in front** blocks it — and that can be any piece, even a pawn, a knight or the king. When the front piece steps away, the line behind it opens.",
          }),
          t({
            zh: "图里白马本来在 e4，挡着 d3 白象的斜线。马跳到 d6 将军，同时让开了斜线，白象一下子对准了 h7 的黑后。黑方先得应将，接着白象吃后。",
            en: "In the diagram the white knight used to stand on e4, blocking the bishop on d3. It jumps to d6 with check — and opens the diagonal, so the bishop now hits the black queen on h7. Black has to answer the check first, and then the bishop takes the queen.",
          }),
          t({
            zh: "闪击为什么这么厉害？因为**走开的子可以去任何地方**：将军、吃子、攻击后都行，而后面那个子的威胁是「白送」的。对方一步棋只能解决一个问题。",
            en: "Why is it so strong? Because **the moving piece is free to go anywhere** — to give check, take something or attack the queen — while the attack from behind comes for nothing. Your opponent can only fix one problem per move.",
          }),
        ],
      },
      {
        id: "check",
        heading: t({
          zh: "闪将：后面的子将军",
          en: "Discovered check: the piece behind gives check",
        }),
        paragraphs: [
          t({
            zh: "如果露出来的线正好打到对方的王，就是**闪将**（英文 discovered check）。图里白象原来在 e4，挡着 e1 白车的竖线。象走到 f5：后面的白车将军 e8 的黑王，白象同时攻击 h7 的黑后。",
            en: "If the line you open hits the enemy king, it's a **discovered check**. In the diagram the white bishop stood on e4, blocking the rook on e1. The bishop goes to f5: the rook behind now checks the king on e8, and the bishop attacks the black queen on h7.",
          }),
          t({
            zh: "黑后很想吃掉 f5 的白象，可是这样解不了将军，不合规则。黑方只能先动王，然后白象吃后。",
            en: "The black queen would love to take the bishop on f5, but that doesn't get the king out of check, so it's not allowed. Black has to move the king, and then the bishop takes the queen.",
          }),
          t({
            zh: "闪将时，走开的子**连对方吃得到的格子都敢去**：对方必须先应将，没空吃它。",
            en: "With a discovered check, the moving piece can even go **to a square where it could be captured**: your opponent has to answer the check first and has no time to take it.",
          }),
        ],
      },
      {
        id: "double",
        heading: t({
          zh: "双将：两个子同时将军",
          en: "Double check: two checks at once",
        }),
        paragraphs: [
          t({
            zh: "如果走开的子自己也将军，对方的王就同时被**两个子**将军，这叫**双将**（英文 double check）。",
            en: "If the moving piece gives check too, the enemy king is in check from **two pieces at once**. That's a **double check**.",
          }),
          t({
            zh: "平常被将军有三种解法：王走开、垫子挡住、吃掉将军的子。双将时，一个子挡不住两条线，一步也吃不掉两个子，所以**只能走王**。图里黑方很想用 g7 的兵吃掉 f6 的马，可是 e1 的白车还在将军，这步不合规则。",
            en: "Normally there are three ways out of check: move the king, block, or capture the checking piece. Against a double check, one piece can't block two lines and one move can't capture two pieces — so **only a king move helps**. In the diagram Black would love to take the knight on f6 with the g7 pawn, but the rook on e1 would still be giving check, so that move isn't allowed.",
          }),
          t({
            zh: "所以双将常常直接带来将死：王身边的格子不够，它就无路可逃。最有名的例子之一是 1910 年的[雷蒂对塔塔科维尔](/games/chess/reti-tartakower)：雷蒂先弃后，再用象走出双将，两步就将死了。",
            en: "That's why a double check so often ends in mate: if the king has no safe square, nothing else can save it. One of the most famous examples is [Réti vs Tartakower](/games/chess/reti-tartakower), 1910: Réti gave up his queen, then mated in two with a bishop's double check.",
          }),
        ],
      },
      {
        id: "spot",
        heading: t({
          zh: "怎么找到闪击的机会？",
          en: "How do you find a discovered attack?",
        }),
        paragraphs: [
          t({
            zh: "看看你的象、车、后：**前面是不是挡着一个自己的子？**这条线的另一头是对方的王、后或者没人保护的子吗？如果是，你就有了一门「藏起来的炮」。",
            en: "Look at your bishops, rooks and queen: **is one of your own pieces standing in front of them?** Does that line lead to the enemy king, queen or an unguarded piece? If so, you have a hidden gun.",
          }),
          t({
            zh: "然后想前面的子走到哪里最好：能**将军**、能**吃子**、能**攻击后**的格子最好，这样就是两个威胁。前面的子不一定是马，兵和王也行（第 1、3 道题）。",
            en: "Then find the best square for the front piece: one where it **gives check**, **captures** something or **attacks the queen**, so you have two threats. The front piece doesn't have to be a knight — pawns and kings work too (puzzles 1 and 3).",
          }),
        ],
      },
      {
        id: "defend",
        heading: t({
          zh: "怎么防闪击？",
          en: "How do you defend against a discovered attack?",
        }),
        paragraphs: [
          t({
            zh: "留意对方排成一条线的子：对方的象、车、后和你的王或后之间**只隔着一个对方自己的子**时，危险就在眼前。",
            en: "Watch for enemy pieces lined up with yours: when an enemy bishop, rook or queen points at your king or queen with **only one of its own pieces in between**, trouble is near.",
          }),
          t({
            zh: "提前把王或后挪出这条线，或者在中间再放一个自己的子，把线挡死。等对方走出闪击再想办法，常常就晚了。",
            en: "Move your king or queen off that line in time, or put one of your own pieces in between. Waiting until the discovered attack actually happens is usually too late.",
          }),
        ],
      },
    ],
    figures: [
      {
        id: "tactic-discovered-attack",
        caption: t({
          zh: "闪击：马跳开将军，后面的象打到后",
          en: "Discovered attack: the knight jumps away with check, and the bishop behind hits the queen",
        }),
        alt: t({
          zh: "闪击：白马从 e4 跳到 d6 将军，让开斜线后白象从 d3 对准 h7 的黑后",
          en: "Discovered attack: the white knight jumps from e4 to d6 with check, opening the diagonal from the bishop on d3 to the black queen on h7",
        }),
      },
      {
        id: "discovered-check",
        caption: t({
          zh: "闪将：象走开，后面的车将军",
          en: "Discovered check: the bishop moves and the rook behind it gives check",
        }),
        alt: t({
          zh: "闪将：白象从 e4 走到 f5，e1 的白车沿竖线将军 e8 的黑王，白象攻击 h7 的黑后",
          en: "Discovered check: the white bishop moves from e4 to f5, the white rook on e1 checks the black king on e8 along the file, and the bishop attacks the black queen on h7",
        }),
      },
      {
        id: "tactic-double-check",
        caption: t({
          zh: "双将：马和车同时将军，只能走王",
          en: "Double check: knight and rook both give check, so only the king can move",
        }),
        alt: t({
          zh: "双将：白马在 f6 将军，白车从 e1 沿竖线也在将军 e8 的黑王",
          en: "Double check: the white knight on f6 checks the black king on e8, and so does the white rook on e1 along the column",
        }),
      },
    ],
    puzzlesHeading: t({
      zh: "5 道闪击题",
      en: "Five discovered attack puzzles",
    }),
    puzzlesIntro: t({
      zh: "题目都来自 lichess 谜题库里的真实对局，都是**白方先走**。前 3 道赢一个子，后 2 道两步将死（第 4 道是闪将，第 5 道是双将）。在棋盘上点一个子，再点它要去的格子；走对了，电脑会替黑方应一步，你再接着走。",
      en: "These come from real games in the lichess puzzle database, and **White moves first** in all of them. The first three win material; the last two mate in two (puzzle 4 with a discovered check, puzzle 5 with a double check). Tap a piece, then its square; if you're right, the computer answers for Black and you go on.",
    }),
    puzzles: [
      {
        id: "discovered-try-pawn",
        title: t({ zh: "兵让开斜线", en: "A pawn opens the diagonal" }),
        alt: t({
          zh: "试一试：白王、白象和两个白兵对黑王、黑车和黑象，白象在 d4",
          en: "Puzzle: White's king, bishop and two pawns against Black's king, rook and bishop, the white bishop on d4",
        }),
        hint: t({
          zh: "哪个兵走一步能将军，同时让 d4 的象打到 h8？",
          en: "Which pawn move gives check and lets the bishop on d4 see h8?",
        }),
      },
      {
        id: "discovered-try-knight",
        title: t({ zh: "马让开竖线", en: "A knight opens the file" }),
        alt: t({
          zh: "试一试：白王、白后、白马对黑王、黑后、黑马，白后在 h8，黑后在 h2",
          en: "Puzzle: White's king, queen and knight against Black's king, queen and knight, the white queen on h8 and the black queen on h2",
        }),
        hint: t({
          zh: "h5 的马挡住了 h 线。它跳到哪里能将军？",
          en: "The knight on h5 blocks the h-file. Where can it jump with check?",
        }),
      },
      {
        id: "discovered-try-king",
        title: t({ zh: "王也能闪开", en: "The king steps aside" }),
        alt: t({
          zh: "试一试：白王、白车对黑王、黑车，白王挡在白车和黑王之间",
          en: "Puzzle: White's king and rook against Black's king and rook, the white king between its rook and the black king",
        }),
        hint: t({
          zh: "白王一走开，c5 的车就将军。王走到哪里还能攻击 b7 的车？",
          en: "As soon as your king moves, the rook on c5 gives check. Where can the king go to attack the rook on b7?",
        }),
      },
      {
        id: "discovered-try-mate",
        title: t({ zh: "闪将，再将死", en: "Discovered check, then mate" }),
        alt: t({
          zh: "试一试：白王、白车、白象和白兵对黑王、黑后和黑兵，黑王在 h6",
          en: "Puzzle: White's king, rook, bishop and pawn against Black's king, queen and pawn, the black king on h6",
        }),
        hint: t({
          zh: "f4 的兵挡着 e3 白象通往 h6 的斜线。",
          en: "The pawn on f4 blocks the diagonal from the bishop on e3 to h6.",
        }),
      },
      {
        id: "discovered-try-double",
        title: t({ zh: "双将，再将死", en: "Double check, then mate" }),
        alt: t({
          zh: "试一试：白王、白车、白马和白兵对黑王、黑车和几个黑兵，白车在 h7",
          en: "Puzzle: White's king, rook, knight and pawn against Black's king, rook and pawns, the white rook on h7",
        }),
        hint: t({
          zh: "f7 的马挡着 h7 白车通往 d7 的横排。马跳到哪里也能将军？",
          en: "The knight on f7 blocks the rook on h7 from the king on d7. Where can the knight jump and give check as well?",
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
          zh: "闪击是什么意思？",
          en: "What is a discovered attack in chess?",
        }),
        a: t({
          zh: "前面的子走开，让后面的象、车或后沿着让开的线攻击对方；走开的子自己再攻击另一个子，一步出两个威胁。",
          en: "You move a piece out of the way so the bishop, rook or queen behind it attacks along the opened line, while the moved piece attacks something else: two threats in one move.",
        }),
      },
      {
        q: t({
          zh: "闪击和闪将有什么区别？",
          en: "What's the difference between a discovered attack and a discovered check?",
        }),
        a: t({
          zh: "闪将是闪击的一种：后面的子露出来以后，直接将军对方的王。",
          en: "A discovered check is a kind of discovered attack in which the uncovered line hits the enemy king.",
        }),
      },
      {
        q: t({
          zh: "双将是什么？",
          en: "What is a double check?",
        }),
        a: t({
          zh: "走开的子和后面的子同时将军，对方的王一次被两个子将军。",
          en: "The moving piece and the piece behind it both give check, so the king is attacked by two pieces at once.",
        }),
      },
      {
        q: t({
          zh: "遇到双将为什么只能走王？",
          en: "Why must the king move in a double check?",
        }),
        a: t({
          zh: "一个子挡不住两条线，一步也吃不掉两个将军的子，只剩王走开这一个办法。",
          en: "One piece can't block two lines and one move can't capture two attackers, so moving the king is the only way out.",
        }),
      },
      {
        q: t({
          zh: "王和兵也能走出闪击吗？",
          en: "Can a king or a pawn make a discovered attack?",
        }),
        a: t({
          zh: "能。前面的子什么都可以，第 1 道题是兵走开，第 3 道题是王走开，后面的子才必须是象、车或后。",
          en: "Yes. The front piece can be anything — in puzzle 1 it's a pawn, in puzzle 3 the king. Only the piece behind must be a bishop, rook or queen.",
        }),
      },
      {
        q: t({
          zh: "闪击和双攻有什么不同？",
          en: "How is a discovered attack different from a fork?",
        }),
        a: t({
          zh: "[双攻](/tactics/chess/fork)是一个子同时攻击两个子；闪击是两个子各攻击一个，一个是走开的子，一个是后面露出来的子。",
          en: "In a [fork](/tactics/chess/fork) one piece attacks two; in a discovered attack two pieces each make a threat — the one that moves and the one it uncovers.",
        }),
      },
    ],
    next: {
      heading: t({ zh: "接下来", en: "What next" }),
      paragraphs: [
        t({
          zh: "回放[雷蒂对塔塔科维尔](/games/chess/reti-tartakower)，看双将怎么在 11 步里结束一盘棋。别的常见战术：[双攻](/tactics/chess/fork)、[牵制](/tactics/chess/pin)、[串击](/tactics/chess/skewer)，七种常见战术的总览在[国际象棋战术入门](/tactics/chess)。",
          en: "Replay [Réti vs Tartakower](/games/chess/reti-tartakower) to see a double check finish a game in 11 moves. Other tactics to learn: the [fork](/tactics/chess/fork), the [pin](/tactics/chess/pin) and the [skewer](/tactics/chess/skewer); all seven common tactics are on [chess tactics for beginners](/tactics/chess).",
        }),
        t({
          zh: "将军和应将的规则在[国际象棋规则](/rules/chess#check)里，课程里也有[将军这一步](/learn/chess?step=check)。练够了，去[和电脑下一盘](/ai)，或者做一道[每日一题](/puzzles#chess)。",
          en: "The rules of check are in [how to play chess](/rules/chess#check), and the lesson has [a step on check](/learn/chess?step=check). Then [play the computer](/ai) or try the [daily puzzle](/puzzles#chess).",
        }),
      ],
    },
  },
} satisfies Dictionary;

export default tacticsDiscoveredPage;
