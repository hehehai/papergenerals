import { type Dictionary, t } from "intlayer";

/**
 * /tactics/chess 国际象棋战术入门 (docs/内容页开发.md). `tactics` are in the
 * order of TACTIC_IDS (src/content/tactics/chess.ts; the test checks the
 * ids). Pictures are positions made for the page, puzzles come from the
 * lichess puzzle database (CC0). Every claim about a picture or a puzzle
 * (「白方赢一个车」, 「只有这一步」) was checked with Stockfish: project
 * threads/34-files/engine/. Names: en.wikipedia 「Chess tactic」,
 * zh.wikipedia 「國際象棋戰術」. Draft, to be reviewed.
 */
const tacticsChessPage = {
  key: "tactics-chess-page",
  content: {
    meta: {
      title: t({
        zh: "国际象棋战术入门：双攻、牵制等 7 招",
        en: "Chess Tactics for Beginners: 7 Key Tricks",
      }),
      description: t({
        zh: "孩子和新手必会的 7 种国际象棋战术：双攻、牵制、串击、闪击、双将、消除保护、困子。每种一张图、几句讲解和一道「试一试」，做完还能去每日一题接着练。",
        en: "Seven chess tactics every beginner should know: fork, pin, skewer, discovered attack, double check and more. Each has a diagram and a puzzle to try.",
      }),
      ogAlt: t({
        zh: "国际象棋战术：手绘棋盘上马同时攻击王和车",
        en: "Chess tactics: a knight attacking a king and a rook on a hand-drawn board",
      }),
    },
    title: t({
      zh: "国际象棋战术入门：7 种基本战术",
      en: "Chess Tactics for Beginners",
    }),
    lead: t({
      zh: "**战术**就是几步一气呵成、让对方来不及招架的小招数，走完能白赚一个子，有时还能直接将死。国际象棋（台湾叫西洋棋）的战术虽然名目很多，最常见的就是下面 7 种。每种有一张图、几句话和一道「**试一试**」，题目都来自真实对局。",
      en: "A **tactic** is a short, sharp series of moves that the other side can't answer in time: it wins a piece, and sometimes the whole game. Chess has many tactics with fancy names, but these 7 are the ones you'll meet again and again. Each comes with a diagram, a few sentences and a **Try it** puzzle taken from a real game.",
    }),
    intro: {
      heading: t({ zh: "战术是怎么赢子的", en: "How tactics win pieces" }),
      paragraphs: [
        t({
          zh: "下棋时，对方每一步只能应付**一个**威胁。如果你一步棋同时造出**两个**威胁，对方就只能救一个，另一个就归你了。差不多所有战术都是这个道理，只是「两个威胁」的造法不一样：一个子同时攻击两个子、一条线上前后两个子、一个子让开后面的子……",
          en: "Your opponent can answer only **one** threat with each move. Make **two** threats with one move, and they can save just one of them — the other is yours. Almost every tactic works like that; they only differ in how the two threats are made: one piece hitting two, two pieces on one line, one piece stepping aside for another…",
        }),
        t({
          zh: "「白赚一个子」要算清楚：用小子换大子才划算。通常大家按这个分数来比：兵 1，马和象各 3，车 5，后 9；王是无价之宝，丢了就输了。还不熟悉棋子怎么走？先看[国际象棋规则](/rules/chess)。",
          en: "“Winning a piece” means coming out ahead in the trade. Most people count like this: pawn 1, knight and bishop 3 each, rook 5, queen 9; the king can't be traded at all — lose it and you lose the game. Not sure yet how the pieces move? Read [the rules of chess](/rules/chess) first.",
        }),
        t({
          zh: "图里的**橙色箭头**是进攻的路线，**红色圈**是要被吃掉（或被将军）的子，**蓝色**是被困住不能动的子，或者正在保护别的子的路线。每道题都是**白方先走**，题下面有提示和答案（先别偷看！），还能从题目局面接着和电脑下。",
          en: "In the diagrams, **orange arrows** are the attacking lines, **red rings** the pieces about to be captured (or the king in check), and **blue** marks a piece that is stuck, or a line that guards another piece. In every puzzle **White moves first**; a hint and the answer are folded under the board (no peeking!), and you can play on from the puzzle against the computer.",
        }),
      ],
    },
    tactics: [
      {
        id: "fork",
        name: t({ zh: "双攻", en: "Fork" }),
        other: t({
          zh: "也叫捉双、双重攻击 · fork",
          en: "a double attack",
        }),
        paragraphs: [
          t({
            zh: "**一个子同时攻击对方两个子。**对方一步棋只能把一个挪走，另一个就保不住了。",
            en: "**One piece attacks two enemy pieces at the same time.** The other side can move only one of them away, so the second one falls. If you have ever wondered what to call “a move that attacks two pieces at once”, this is it.",
          }),
          t({
            zh: "图里白马跳到 e7：一边将军 g8 的王，一边攻击 c8 的车。黑方必须先让王躲开将军，白马接着就把车吃掉。最厉害的双攻常常带着将军，因为对方没有别的选择，只能先救王。",
            en: "In the diagram the white knight has jumped to e7. It checks the king on g8 and attacks the rook on c8. Black must get the king out of check first, and then the knight takes the rook. The strongest forks often come with check, because the other side has no choice: the king must be saved first.",
          }),
          t({
            zh: "每种棋子都能双攻，马最拿手：被马攻击的车、象、后都没法反过来吃它（只有对方的马可以）。马双攻、后双攻、兵双攻、同时攻击王和后的「王后双攻」，单独写在[双攻专页](/tactics/chess/fork)里，还有 5 道题。",
            en: "Every piece can fork, but knights are the champions: a rook, bishop or queen attacked by a knight can't hit back (only an enemy knight can). Knight forks, queen forks, pawn forks and the royal fork of king and queen have [their own page](/tactics/chess/fork), with five more puzzles.",
          }),
        ],
        spot: t({
          zh: "找对方两个**没人保护**的子，或者王和一个大子，看看你有没有哪个子能从同一个格子同时打到它们。",
          en: "Look for two enemy pieces that **nobody guards**, or the king and a big piece, and ask: can one of my pieces hit both from the same square?",
        }),
        figureAlt: t({
          zh: "双攻：白马在 e7，同时攻击 g8 的黑王和 c8 的黑车",
          en: "Fork: a white knight on e7 attacks the black king on g8 and the black rook on c8 at once",
        }),
        tryAlt: t({
          zh: "试一试：白王和白马对黑王和黑车，白方先走",
          en: "Puzzle: White's king and knight against Black's king and rook, White to move",
        }),
        tryHint: t({
          zh: "马往哪里跳，能将军，同时打到黑车？",
          en: "Which knight jump gives check and hits the rook too?",
        }),
      },
      {
        id: "pin",
        name: t({ zh: "牵制", en: "Pin" }),
        other: t({ zh: "也叫钉住 · pin", en: "a piece that can't move" }),
        paragraphs: [
          t({
            zh: "**一个子不能动，或者不敢动，因为它身后站着更值钱的子。**象、车、后都是沿着长线走的，所以都能牵制。",
            en: "**A piece can't move — or shouldn't — because something more valuable stands behind it.** Bishops, rooks and queens attack along long lines, so they are the pieces that pin.",
          }),
          t({
            zh: "图里白象在 b5 攻击 c6 的黑马，马的身后是 e8 的王。马要是走开，王就被将军了，这是规则不允许的，所以马一步也不能动。身后是王的牵制叫**绝对牵制**；身后是后或车的叫**相对牵制**：那个子可以走，但走了就要丢掉身后的大子。",
            en: "In the diagram the white bishop on b5 attacks the black knight on c6, and the king stands behind it on e8. If the knight moved, its own king would be in check — that's against the rules, so the knight can't move at all. When the king is behind, it's an **absolute pin**. When a queen or rook is behind, it's a **relative pin**: the front piece may move, but then the bigger piece behind it is lost.",
          }),
          t({
            zh: "被牵制的子是个好靶子：再用一个子（比如一个兵）去攻击它，它跑不掉，只能被吃。绝对牵制和相对牵制、怎么解开牵制，详细见[牵制（钉住）](/tactics/chess/pin)，那里还有 5 道题。",
            en: "A pinned piece makes a great target: attack it again — with a pawn, say — and it can't run away. For absolute and relative pins, how to break a pin and five more puzzles, see [the pin](/tactics/chess/pin).",
          }),
        ],
        spot: t({
          zh: "对方的王、后、车和别的子排在**同一条线**（横线、竖线、斜线）上时，想想能不能用象、车、后占住这条线。",
          en: "When the enemy king, queen or rook lines up with another piece on **one line** — a row, a column or a diagonal — see if a bishop, rook or queen of yours can get onto that line.",
        }),
        figureAlt: t({
          zh: "牵制：白象在 b5，隔着 c6 的黑马对准 e8 的黑王，黑马不能动",
          en: "Pin: a white bishop on b5 aims through the black knight on c6 at the black king on e8, so the knight can't move",
        }),
        tryAlt: t({
          zh: "试一试：黑王和黑后挨在同一横排上，白车和白兵在旁边，白方先走",
          en: "Puzzle: the black king and queen stand side by side on one row, a white rook and pawn nearby, White to move",
        }),
        tryHint: t({
          zh: "把车放到黑后和黑王所在的那一横排上。",
          en: "Put your rook on the row where the black queen and king stand.",
        }),
      },
      {
        id: "skewer",
        name: t({ zh: "串击", en: "Skewer" }),
        other: t({ zh: "牵制倒过来 · skewer", en: "a pin turned around" }),
        paragraphs: [
          t({
            zh: "**像倒过来的牵制：值钱的子在前面，便宜的子在后面。**你攻击前面的大子，它只好让开，后面的子就被吃掉了。英文 skewer 是「烤串的签子」，一根签子穿过两块肉，很形象。",
            en: "**It's a pin turned around: the valuable piece is in front, the cheaper one behind.** You attack the front piece, it has to step aside, and you capture the one behind. A skewer is the stick of a kebab — one stick through two pieces.",
          }),
          t({
            zh: "图里白车从 h6 沿着横排将军 e6 的王，王的身后是 a6 的黑车。王必须躲开将军（这时黑车也没法过来挡），接下来白车一路吃到 a6。串击和牵制怎么分、后被串击是什么样子，详细见[串击](/tactics/chess/skewer)。",
            en: "In the diagram the white rook on h6 checks the king on e6 along the row, and the black rook waits behind the king on a6. The king must step out of check (the black rook can't block in time), and then the white rook slides all the way to a6 and takes it. How a skewer differs from a pin, and skewers of the queen, are on [the skewer](/tactics/chess/skewer).",
          }),
        ],
        spot: t({
          zh: "残局里王常常走到棋盘中间，这时特别留意：王和对方的车或后在同一条线上吗？用将军把王「赶开」。",
          en: "In the endgame kings walk into the middle of the board. Watch for the king and an enemy rook or queen on one line — a check will push the king aside.",
        }),
        figureAlt: t({
          zh: "串击：白车在 h6 将军 e6 的黑王，黑王身后的 a6 有一个黑车",
          en: "Skewer: a white rook on h6 checks the black king on e6, with a black rook behind the king on a6",
        }),
        tryAlt: t({
          zh: "试一试：白王、白车对黑王、黑车，黑车在最上面一排，白方先走",
          en: "Puzzle: White's king and rook against Black's king and rook, the black rook on the top row, White to move",
        }),
        tryHint: t({
          zh: "沿着竖线将军，让这条线同时穿过黑王和黑车。",
          en: "Check along a column that runs through both the black king and the black rook.",
        }),
      },
      {
        id: "discovered-attack",
        name: t({ zh: "闪击", en: "Discovered attack" }),
        other: t({
          zh: "让开一条线 · discovered attack",
          en: "one piece unmasks another",
        }),
        paragraphs: [
          t({
            zh: "**前面的子一闪开，后面的子突然打出去。**这一步其实有两个威胁：让开路的子自己也能去攻击别的子（最好是将军），后面那个子沿着让开的线攻击另一个子。",
            en: "**One piece steps out of the way, and the piece behind it suddenly attacks.** That one move makes two threats: the piece that moved can attack something itself (a check is best), while the piece behind attacks along the line it just opened.",
          }),
          t({
            zh: "图里白马本来挡在 e4。它跳到 d6 将军，同时让开了白象的斜线，白象一下子对准了 h7 的黑后。黑方先得应将，接着白象吃后。如果是后面那个子将军，就叫「**闪将**」。闪将和兵、王走出的闪击，详细见[闪击](/tactics/chess/discovered-attack)。",
            en: "In the diagram the white knight used to stand on e4, blocking its own bishop. It jumps to d6 with check — and the bishop's diagonal opens up all the way to the black queen on h7. Black has to answer the check, and then the bishop takes the queen. When it's the piece behind that gives check, it's called a **discovered check**. More on discovered checks — even by a pawn or the king — on [the discovered attack](/tactics/chess/discovered-attack).",
          }),
        ],
        spot: t({
          zh: "看看你自己的象、车、后前面是不是挡着一个自己的子。那个子走开以后，后面的线打到哪里？",
          en: "Check whether one of your own pieces is standing in front of your bishop, rook or queen. If it moved away, what would the line behind it hit?",
        }),
        figureAlt: t({
          zh: "闪击：白马从 e4 跳到 d6 将军，让开斜线后白象从 d3 对准 h7 的黑后",
          en: "Discovered attack: the white knight jumps from e4 to d6 with check, opening the diagonal from the bishop on d3 to the black queen on h7",
        }),
        tryAlt: t({
          zh: "试一试：白车在右边，前面挡着一个白兵，黑车在同一横排的另一头，白方先走",
          en: "Puzzle: a white rook on the right with a white pawn in front of it, a black rook at the other end of the same row, White to move",
        }),
        tryHint: t({
          zh: "哪个兵走一步能将军，同时给白车让开横排？",
          en: "Which pawn move gives check and clears the row for your rook?",
        }),
      },
      {
        id: "double-check",
        name: t({ zh: "双将", en: "Double check" }),
        other: t({
          zh: "两个子同时将军 · double check",
          en: "two checks at once",
        }),
        paragraphs: [
          t({
            zh: "**两个子同时将军。**这是最凶的闪击：让开路的子自己将军，后面的子也将军。",
            en: "**Two pieces give check at the same time.** It's the fiercest kind of discovered attack: the piece that moves gives check, and so does the piece behind it.",
          }),
          t({
            zh: "平常被将军有三种解法：王走开、挡住、吃掉将军的子。双将时，一个子挡不住两条线，一步也吃不掉两个子，所以**只剩王走开这一条路**。图里黑方很想用 g7 的兵吃掉 f6 的马，可 e1 的白车还在将军，这步不合规则。更多双将的例子见[闪击和双将](/tactics/chess/discovered-attack#double)。",
            en: "Normally there are three ways out of check: move the king, block, or capture the checking piece. Against a double check one piece can't block two lines, and one move can't capture two pieces — so **the king must move**. In the diagram Black would love to take the knight on f6 with the g7 pawn, but the rook on e1 would still be giving check, so that move isn't allowed. More double checks on [discovered attack and double check](/tactics/chess/discovered-attack#double).",
          }),
        ],
        spot: t({
          zh: "当你有一个子挡在自己的车（或象、后）和对方王之间时，想想这个子能不能走到一个**也将军**的格子。",
          en: "When one of your pieces stands between your rook (or bishop, or queen) and the enemy king, look for a square where that piece **also gives check**.",
        }),
        figureAlt: t({
          zh: "双将：白马在 f6 将军，白车从 e1 沿竖线也在将军 e8 的黑王",
          en: "Double check: the white knight on f6 checks the black king on e8, and so does the white rook on e1 along the column",
        }),
        tryAlt: t({
          zh: "试一试：白车、白马对黑王，黑王在右边，白方先走，两步将死",
          en: "Puzzle: a white rook and knight against the black king on the right side, White to move and checkmate in two",
        }),
        tryHint: t({
          zh: "马吃掉一个兵，就能和车一起将军。",
          en: "The knight can capture a pawn and give check together with the rook.",
        }),
      },
      {
        id: "removing-the-defender",
        name: t({ zh: "消除保护", en: "Removing the defender" }),
        other: t({
          zh: "也叫消除防御 · removing the defender",
          en: "also called undermining",
        }),
        paragraphs: [
          t({
            zh: "**一个子只靠一个保镖保护时，先把保镖吃掉（或者赶走），再吃这个子。**",
            en: "**When a piece has only one guard, capture the guard (or chase it away) — then take the piece.**",
          }),
          t({
            zh: "图里 e1 的白车攻击 e5 的黑象，可黑象有 c6 的马保护，直接吃就是车换象，不划算。白方先用 b5 的象吃掉 c6 的马：黑方不管怎么吃回来，e5 的象都没人保护了，白车再把它吃掉，白方净赚一个子。",
            en: "In the diagram the rook on e1 attacks the black bishop on e5, but the knight on c6 guards it: taking now would trade a rook for a bishop — a bad deal. So White first takes the knight with the bishop from b5. However Black recaptures, nothing guards the bishop on e5 any more, and the rook takes it. White ends up a whole piece ahead.",
          }),
        ],
        spot: t({
          zh: "看到想吃的子，就数一数：它有几个保镖？只有一个时，能不能先把保镖换掉？",
          en: "When you see a piece you'd like to take, count its guards. Only one? Then see whether you can get rid of that guard first.",
        }),
        figureAlt: t({
          zh: "消除保护：白车对准 e5 的黑象，黑象由 c6 的黑马保护，白象准备吃掉这个保镖",
          en: "Removing the defender: a white rook aims at the black bishop on e5, which is guarded by the black knight on c6; the white bishop is about to take the guard",
        }),
        tryAlt: t({
          zh: "试一试：黑车和黑象挨在一起，白车、白马在旁边，白方先走",
          en: "Puzzle: a black rook next to a black bishop, a white rook and knight close by, White to move",
        }),
        tryHint: t({
          zh: "e5 的黑象是谁在保护？先把它换掉。",
          en: "Which black piece guards the bishop on e5? Trade it off first.",
        }),
      },
      {
        id: "trapped-piece",
        name: t({ zh: "困子", en: "Trapped piece" }),
        other: t({
          zh: "让对方的子无路可逃 · trapped piece",
          en: "no way out",
        }),
        paragraphs: [
          t({
            zh: "**一个子被攻击，却没有一个安全的格子可以逃。**它只能被吃掉，或者换掉一个便宜的子。",
            en: "**A piece is attacked and has no safe square to run to.** It will be captured, or it has to be given up for something cheap.",
          }),
          t({
            zh: "图里黑象贪吃了 a2 的兵，白方走 b3 把它关住了：b3 有王保护，b1 也被王看住，象哪儿也去不了。白方接着走王到 b2，就能把象吃掉（黑方最多用它换回 b3 一个兵）。棋盘边上和角上的子最容易被困住，英文里有句顺口溜：「A knight on the rim is dim」（跑到边上的马是笨马）。",
            en: "In the diagram a black bishop has grabbed the pawn on a2, and b3 has shut it in: the king guards b3 and also watches b1, so the bishop has nowhere to go. Next the king walks to b2 and wins it (at best Black gets the b3 pawn for it). Pieces on the edge and in the corners are the easiest to trap — chess players say “a knight on the rim is dim”.",
          }),
        ],
        spot: t({
          zh: "对方的子跑到棋盘边上、深入你的阵地时，数一数它还能去哪几个格子。如果每个都被你看住了，就去攻击它。",
          en: "When an enemy piece wanders to the edge or deep into your camp, count the squares it could go to. If you control every one, attack it.",
        }),
        figureAlt: t({
          zh: "困子：黑象在 a2，b1 被白王看住，b3 是有王保护的白兵，白王准备走到 b2 吃象",
          en: "Trapped piece: a black bishop on a2; the white king covers b1 and guards the pawn on b3, and is about to step to b2 and win the bishop",
        }),
        tryAlt: t({
          zh: "试一试：黑车在 h3，白王、白车和白兵在附近，白方先走",
          en: "Puzzle: a black rook on h3 with the white king, rook and pawn nearby, White to move",
        }),
        tryHint: t({
          zh: "用王去攻击黑车。它还能逃到哪儿？",
          en: "Attack the black rook with your king. Where could it run?",
        }),
      },
    ],
    tryLabel: t({ zh: "试一试", en: "Try it" }),
    promptPiece: t({
      zh: "白方先走，赢一个子",
      en: "White to move and win material",
    }),
    promptMate: t({
      zh: "白方先走，两步将死",
      en: "White to move, checkmate in two",
    }),
    /** After the double check puzzle's answer: the board takes the other mate too. */
    alsoMate: t({
      zh: "（第二步走 2.Rh5# 也是将死）",
      en: " (2.Rh5# is checkmate too)",
    }),
    spotLabel: t({ zh: "怎么发现它", en: "How to spot it" }),
    hintLabel: t({ zh: "提示", en: "Hint" }),
    answerLabel: t({ zh: "答案", en: "Answer" }),
    sourceLabel: t({ zh: "题目来自 lichess 谜题", en: "Puzzle from lichess" }),
    find: {
      heading: t({
        zh: "下棋时怎么找战术",
        en: "How to find tactics in your games",
      }),
      paragraphs: [
        t({
          zh: "每走一步之前，花几秒钟按这个顺序看一遍：**将军**、**吃子**、**威胁**。先看自己有哪些将军的走法，再看能吃什么，最后看哪一步能同时攻击两样东西。很多棋手都用这个检查顺序，因为最强的招数往往就藏在这三类里。",
          en: "Before each move, take a few seconds and look in this order: **checks**, **captures**, **threats**. First every check you could give, then everything you could capture, then any move that attacks two things at once. It's a checklist many players use, because the strongest moves usually hide among these three.",
        }),
        t({
          zh: "然后**反过来替对方想一遍**：对方下一步有没有将军、吃子、双攻？很多棋不是被对方的妙招打败的，而是自己留了一个没人保护的子。",
          en: "Then **look again from your opponent's side**: could they check you, take something, or fork you next move? Plenty of games are lost not to a brilliant trick but to one piece left unguarded.",
        }),
        t({
          zh: "别忘了战术也会一路打到将死。想看一个有名的例子，可以看[歌剧院对局](/games/chess/opera-game)：莫菲用了钉住（也就是牵制）和弃子，17 步就将死了对手。常见的将死图形，见[国际象棋基本杀法](/checkmates/chess)。",
          en: "Tactics also lead to checkmate. For a famous example, replay [the Opera Game](/games/chess/opera-game): Morphy uses pins and sacrifices to checkmate in 17 moves. For the common checkmate shapes, see [how to checkmate](/checkmates/chess).",
        }),
      ],
    },
    practice: {
      heading: t({ zh: "接着练", en: "Keep practising" }),
      paragraphs: [
        t({
          zh: "战术是练出来的：同样的图看多了，下棋时一眼就认得出。[每日一题](/puzzles#chess)每周二、周四是「★★ 吃子题」，大多数是双攻，正好练这一页的招数；做完今天的还能点「再来一题」。",
          en: "Tactics come with practice: see the same shapes often enough and you'll spot them in a flash during a game. The [daily puzzle](/puzzles#chess) is a **★★ win-a-piece** puzzle every Tuesday and Thursday — mostly forks, the first trick on this page — and after today's you can tap “Another puzzle”.",
        }),
        t({
          zh: "想多练双攻？[双攻专页](/tactics/chess/fork)还有 5 道题。想在真正的对局里用出来？去[和电脑下一盘](/ai)，从最简单的难度开始，看看你能不能找到一次双攻。",
          en: "More forks? The [fork page](/tactics/chess/fork) has five more puzzles. Want to use them in a real game? [Play the computer](/ai), start on the easiest level, and try to land one fork.",
        }),
      ],
    },
    next: {
      heading: t({ zh: "接下来看什么", en: "What to read next" }),
      paragraphs: [
        t({
          zh: "刚学会走棋？先把[国际象棋新手教程](/learn/chess)走一遍，再回来看战术。想知道开局怎么下才不容易中招？看[国际象棋开局入门](/openings/chess)。也会下中国象棋？象棋里也有「捉双」，[象棋基本杀法](/checkmates/xiangqi)里的马后炮也是几个子一起配合。",
          en: "Just learned the moves? Take the [chess lessons](/learn/chess) first, then come back for tactics. Want an opening that keeps you out of trouble? See [chess openings for beginners](/openings/chess). Playing xiangqi too? Chinese chess has forks as well, and its [basic checkmates](/checkmates/xiangqi) are all about teamwork.",
        }),
        t({
          zh: "战术之外，怎样一盘一盘地多赢棋？看[国际象棋怎么赢：给新手的 10 个好习惯](/chess-strategy-for-beginners)。想看世界冠军怎么把弃子战术下成魔术？去读[米哈伊尔·塔尔：里加魔术师与弃子攻杀](/players/mikhail-tal)。",
          en: "Beyond tactics, how do you win more games? See [how to win at chess: 10 strategies for beginners](/chess-strategy-for-beginners). Want to see a World Champion turn tactical sacrifices into magic? Read [Mikhail Tal: the Magician from Riga](/players/mikhail-tal).",
        }),
      ],
    },
  },
} satisfies Dictionary;

export default tacticsChessPage;
