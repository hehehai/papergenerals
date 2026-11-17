import { type Dictionary, t } from "intlayer";

/**
 * /tactics/chess/fork 双攻 (docs/内容页开发.md). `kinds` are in the order
 * of FORK_KINDS, `puzzles` of FORK_PUZZLES (src/content/tactics/chess.ts;
 * the test checks the ids). Terms (absolute / relative / royal / family
 * fork): en.wikipedia 「Fork (chess)」. Claims about the pictures and the
 * puzzles checked with Stockfish: project threads/34-files/engine/.
 * Draft, to be reviewed.
 */
const tacticsForkPage = {
  key: "tactics-fork-page",
  content: {
    meta: {
      title: t({
        zh: "国际象棋双攻是什么意思？马双攻和 5 道练习",
        en: "Fork in Chess: Knight Fork & Royal Fork",
      }),
      description: t({
        zh: "国际象棋里的双攻是什么意思？一个子同时攻击对方两个子，对方只能救一个。讲马双攻、后双攻、兵双攻和同时攻击王和后的双攻，再做 5 道真实对局里的练习题。",
        en: "What is a fork in chess? One piece attacks two at once. Learn the knight fork, queen and pawn forks and the royal fork, then solve five fork puzzles.",
      }),
      ogAlt: t({
        zh: "双攻：手绘棋盘上的马同时攻击王和后",
        en: "A fork: a knight attacking the king and the queen on a hand-drawn board",
      }),
    },
    title: t({
      zh: "国际象棋的双攻：一步攻击两个子",
      en: "The Fork in Chess: Attack Two Pieces at Once",
    }),
    lead: t({
      zh: "**双攻**（也叫捉双，英文 fork）就是**你的一个子同时攻击对方两个子**。对方一步棋只能救一个，另一个就被你吃掉。它是国际象棋（台湾叫西洋棋）里最常见、也最好学的战术之一。下面先看马、后、兵怎么双攻，再看最厉害的「同时攻击王和后」，最后做 5 道真实对局里的题。",
      en: "A **fork** is a move where **one of your pieces attacks two enemy pieces at the same time**. Your opponent can save only one, and you capture the other. It's one of the most common tactics in chess, and one of the easiest to learn. Below: how knights, queens and pawns fork, the famous royal fork of king and queen, and five puzzles from real games.",
    }),
    what: {
      heading: t({ zh: "双攻为什么灵", en: "Why forks work" }),
      paragraphs: [
        t({
          zh: "对方每走一步，只能做一件事。你一步棋造出两个威胁，他就顾此失彼。所以双攻的关键不是「攻击」，而是「**同时**」。",
          en: "Each move lets your opponent do one thing. Make two threats with one move and they can't answer both. So the key word in a fork isn't “attack” — it's “**at the same time**”.",
        }),
        t({
          zh: "被攻击的两个子要么**没人保护**，要么**比攻击它们的子更值钱**。比如马（3 分）攻击车（5 分），就算车有保护，马换车也赚。按通常的算法：兵 1，马和象 3，车 5，后 9。",
          en: "The two targets must be **unguarded**, or **worth more than the attacker**. A knight (3 points) hitting a rook (5) wins even if the rook is guarded, because knight-for-rook is a good trade. The usual count: pawn 1, knight and bishop 3, rook 5, queen 9.",
        }),
        t({
          zh: "如果被攻击的两个子里有一个是**王**（也就是双攻带将军），对方必须先应将，根本没时间救另一个子。这种双攻最可靠。英文里，攻击到王的有时叫 absolute fork，没攻击到王的叫 relative fork。",
          en: "If one of the two targets is the **king** — the fork comes with check — your opponent must answer the check first and has no time to save the other piece. These are the surest forks. A fork that includes the king is sometimes called an **absolute fork**; one that doesn't, a **relative fork**.",
        }),
      ],
    },
    kinds: [
      {
        id: "knight",
        heading: t({ zh: "马双攻", en: "The knight fork" }),
        paragraphs: [
          t({
            zh: "马是双攻的冠军。它跳「日」字，最多能同时攻击 8 个格子，而且**被它攻击的车、象、后、兵都没法反过来吃它**（只有对方的马能）。",
            en: "The knight is the fork champion. Its L-shaped jump reaches up to eight squares, and **a rook, bishop, queen or pawn attacked by a knight can't capture it back** — only an enemy knight can.",
          }),
          t({
            zh: "图里白马跳到 e7：将军 g8 的王，同时攻击 c8 的车。黑王躲开以后，马就吃车。就算不将军，马同时打到两个没人保护的子，对方也只能救一个。",
            en: "In the diagram the white knight lands on e7: check to the king on g8, and an attack on the rook on c8. Once the king steps away, the knight takes the rook. Even without check, a knight hitting two unguarded pieces wins one of them.",
          }),
          t({
            zh: "马同时攻击王、后（有时还有车）时，英文叫 family fork，「一家子都被抓了」。",
            en: "When a knight attacks the king, the queen and maybe a rook all at once, it's called a **family fork** — the whole family is in trouble.",
          }),
        ],
        figureAlt: t({
          zh: "马双攻：白马在 e7，同时攻击 g8 的黑王和 c8 的黑车",
          en: "Knight fork: a white knight on e7 attacks the black king on g8 and the black rook on c8",
        }),
      },
      {
        id: "queen",
        heading: t({ zh: "后双攻", en: "The queen fork" }),
        paragraphs: [
          t({
            zh: "后能横着、竖着、斜着走，一下子能盯住很多方向，所以后特别容易找到双攻。图里白后走到 d5：沿斜线将军 g8 的王，同时沿另一条斜线攻击 a8 的车。黑方应将以后，白后吃车。",
            en: "The queen moves along rows, columns and diagonals, so she has many lines to fork with. In the diagram the white queen goes to d5: she checks the king on g8 along one diagonal and attacks the rook on a8 along the other. After Black answers the check, the queen takes the rook.",
          }),
          t({
            zh: "要小心：后是最值钱的子，如果被攻击的子**有保护**，后吃过去就会被吃回来。后双攻最好打**没人保护的子**，或者带着将军。",
            en: "Careful: the queen is your most valuable piece. If a target is **guarded**, the queen gets captured when she takes it. A queen fork works best against **unguarded pieces**, or with check.",
          }),
        ],
        figureAlt: t({
          zh: "后双攻：白后在 d5，沿两条斜线同时攻击 g8 的黑王和 a8 的黑车",
          en: "Queen fork: a white queen on d5 attacks the black king on g8 and the black rook on a8 along two diagonals",
        }),
      },
      {
        id: "pawn",
        heading: t({ zh: "兵双攻", en: "The pawn fork" }),
        paragraphs: [
          t({
            zh: "兵只值 1 分，被它攻击的子几乎都比它值钱。所以一个兵往前一走、斜着打到两个子，就是很划算的双攻。",
            en: "A pawn is worth only 1 point, so almost anything it attacks is worth more. One pawn step that hits two pieces diagonally is a cheap and powerful fork.",
          }),
          t({
            zh: "图里白兵从 e4 走到 e5，同时攻击 d6 的象和 f6 的马。这个兵有 d4 的兵保护，黑方用象吃它，白方就吃回来。黑方只能救一个子。",
            en: "In the diagram the white pawn steps from e4 to e5 and attacks the bishop on d6 and the knight on f6. The pawn on d4 guards it, so if the bishop takes it, White takes back. Black can save only one of the two pieces.",
          }),
        ],
        figureAlt: t({
          zh: "兵双攻：白兵走到 e5，同时攻击 d6 的黑象和 f6 的黑马，d4 的白兵保护着它",
          en: "Pawn fork: a white pawn on e5 attacks the black bishop on d6 and the black knight on f6, guarded by the white pawn on d4",
        }),
      },
      {
        id: "royal",
        heading: t({
          zh: "同时攻击王和后（royal fork）",
          en: "The royal fork",
        }),
        paragraphs: [
          t({
            zh: "同时攻击对方的**王和后**，英文叫 **royal fork**（「王室双攻」）。这是赚得最多的双攻：王必须先躲开将军，后就没了。",
            en: "A fork of the **king and the queen** is called a **royal fork**. It wins the most a fork can win: the king must escape the check, and the queen is lost.",
          }),
          t({
            zh: "图里白马跳到 f7：将军 h8 的王，同时攻击 d8 的后。王动了以后，马吃后。最常见的 royal fork 是马走出来的，因为后没法吃掉攻击它的马。",
            en: "In the diagram the white knight jumps to f7: check to the king on h8 and an attack on the queen on d8. Once the king moves, the knight takes the queen. Most royal forks are knight forks, because a queen can't capture the knight that attacks her.",
          }),
        ],
        figureAlt: t({
          zh: "同时攻击王和后：白马在 f7，将军 h8 的黑王，同时攻击 d8 的黑后",
          en: "Royal fork: a white knight on f7 checks the black king on h8 and attacks the black queen on d8",
        }),
      },
    ],
    others: {
      heading: t({
        zh: "象、车、王也能双攻",
        en: "Bishops, rooks and kings fork too",
      }),
      paragraphs: [
        t({
          zh: "象沿两条斜线、车沿一横一竖都能同时打到两个子；王也能双攻，残局里王走到两个没人保护的子中间，就能吃掉一个。下面最后一道题就是象双攻。",
          en: "A bishop can hit two pieces on its two diagonals, a rook along a row and a column. Even the king forks: in the endgame it can walk between two unguarded pieces and eat one. The last puzzle below is a bishop fork.",
        }),
      ],
    },
    defend: {
      heading: t({ zh: "怎么不被双攻", en: "How to avoid getting forked" }),
      paragraphs: [
        t({
          zh: "**让每个子都有保护。**没人保护的子是双攻最喜欢的靶子。",
          en: "**Keep your pieces guarded.** Unguarded pieces are a fork's favourite targets.",
        }),
        t({
          zh: "**数一数对方马能跳到的格子。**对方的马离你的王、后、车只差一跳时，看看有没有一个格子能同时打到它们两个。",
          en: "**Count the enemy knight's jumps.** When an enemy knight is one jump away from your king, queen or rooks, check whether a single square would hit two of them.",
        }),
        t({
          zh: "**小心对方的后和马能将军的格子。**对方一将军，常常能顺手打到你一个没人保护的子；王和后之间正好隔一个马步时，尤其危险。",
          en: "**Watch the squares where an enemy queen or knight could give check.** A check that also hits an unguarded piece is the most common fork — and a king and queen a knight's jump apart are asking for trouble.",
        }),
        t({
          zh: "已经被双攻了？先看看能不能**一步同时救两个**：比如把一个子挪到能保护另一个子的地方，或者用将军来争取时间。",
          en: "Already forked? Look for **one move that saves both**: move one piece to a square where it guards the other, or give a check to win time.",
        }),
      ],
    },
    puzzlesHeading: t({ zh: "5 道双攻题", en: "Five fork puzzles" }),
    puzzlesIntro: t({
      zh: "题目都来自 lichess 谜题库里的真实对局，都是**白方先走，赢一个子**。在棋盘上点一个子，再点它要去的格子；对了，电脑会替黑方应一步，你再把子吃掉。",
      en: "These come from real games in the lichess puzzle database. In each, **White moves first and wins material**. Tap a piece, then the square it should go to; if you're right, the computer answers for Black and you finish the job.",
    }),
    puzzles: [
      {
        id: "fork-try-knight",
        title: t({ zh: "马双攻", en: "Knight fork" }),
        alt: t({
          zh: "试一试：白马、白王和一个白兵，对黑王和黑车",
          en: "Puzzle: a white knight, king and pawn against the black king and rook",
        }),
        hint: t({
          zh: "马跳到哪里能将军，同时打到 b2 的车？",
          en: "Where can the knight jump to give check and hit the rook on b2?",
        }),
      },
      {
        id: "fork-try-queen",
        title: t({ zh: "后双攻", en: "Queen fork" }),
        alt: t({
          zh: "试一试：白后对黑王和两个黑车",
          en: "Puzzle: a white queen against the black king and two black rooks",
        }),
        hint: t({
          zh: "找一个格子，既能沿竖线将军，又能沿斜线打到车。",
          en: "Find a square that checks along a column and hits a rook along a diagonal.",
        }),
      },
      {
        id: "fork-try-pawn",
        title: t({ zh: "兵双攻", en: "Pawn fork" }),
        alt: t({
          zh: "试一试：白兵在 f4、白车在 c5，黑王和黑车在兵前面的同一横排上",
          en: "Puzzle: a white pawn on f4 and a white rook on c5, with the black king and rook side by side ahead of the pawn",
        }),
        hint: t({
          zh: "兵往前走一步，斜着能打到哪两个格子？",
          en: "If the pawn steps forward, which two squares does it attack?",
        }),
      },
      {
        id: "fork-try-royal",
        title: t({ zh: "同时攻击王和后", en: "Royal fork" }),
        alt: t({
          zh: "试一试：白马、白王和一个白兵，对黑王和黑后",
          en: "Puzzle: a white knight, king and pawn against the black king and queen",
        }),
        hint: t({
          zh: "黑后在 b1。哪一跳能将军，同时打到 b1？",
          en: "The black queen is on b1. Which jump gives check and hits b1?",
        }),
      },
      {
        id: "fork-try-bishop",
        title: t({ zh: "象双攻", en: "Bishop fork" }),
        alt: t({
          zh: "试一试：白象、白王和一个白兵，对黑王和黑车",
          en: "Puzzle: a white bishop, king and pawn against the black king and rook",
        }),
        hint: t({
          zh: "象沿斜线将军，另一条斜线正好通到 b3。",
          en: "Give check with the bishop from a square whose other diagonal runs to b3.",
        }),
      },
    ],
    prompt: t({
      zh: "白方先走，赢一个子",
      en: "White to move and win material",
    }),
    hintLabel: t({ zh: "提示", en: "Hint" }),
    answerLabel: t({ zh: "答案", en: "Answer" }),
    sourceLabel: t({ zh: "题目来自 lichess 谜题", en: "Puzzle from lichess" }),
    next: {
      heading: t({ zh: "接下来", en: "What next" }),
      paragraphs: [
        t({
          zh: "双攻只是开始。[牵制](/tactics/chess/pin)（也叫钉住）、[串击](/tactics/chess/skewer)、[闪击和双将](/tactics/chess/discovered-attack)各有一页详细讲，七种常见战术的总览在[国际象棋战术入门](/tactics/chess)里。马走得还不熟？回到课程的[马这一步](/learn/chess?step=knight)，或者看[规则页的马](/rules/chess#knight)。",
          en: "Forks are just the start. [Pins](/tactics/chess/pin), [skewers](/tactics/chess/skewer) and [discovered attacks and double checks](/tactics/chess/discovered-attack) each have their own page, and all seven common tactics are on [chess tactics for beginners](/tactics/chess). Still unsure how the knight jumps? Go back to [the knight lesson](/learn/chess?step=knight) or [the knight in the rules](/rules/chess#knight).",
        }),
        t({
          zh: "每天练一点最有效：[每日一题](/puzzles#chess)每周二、周四是吃子题，其中大多数是双攻。学会了就去[和电脑下一盘](/ai)，试着在真的对局里用出一次双攻。",
          en: "A little every day works best: the [daily puzzle](/puzzles#chess) is a win-a-piece puzzle every Tuesday and Thursday, and most of those are forks. Then [play the computer](/ai) and try to land a fork in a real game.",
        }),
      ],
    },
  },
} satisfies Dictionary;

export default tacticsForkPage;
