import { type Dictionary, t } from "intlayer";

/**
 * /chess-piece-values 棋子价值 (docs/内容页开发.md; project threads/35.md).
 * Both games' customary point values with their sources — rules of thumb
 * players use, never 「电脑认为」. The trade questions' verdicts were
 * checked with Stockfish / Pikafish (threads/35-files/engine.md); the
 * page says what they mean, never a score. Draft, to be reviewed.
 */
const pieceValuesPage = {
  key: "piece-values-page",
  content: {
    meta: {
      title: t({
        zh: "棋子价值：国际象棋和中国象棋各值几分",
        en: "Chess Piece Values (1-3-3-5-9) Explained",
      }),
      description: t({
        zh: "国际象棋的兵、马、象、车、后各值几分？中国象棋的车、马、炮呢？一张表讲清两种棋的子力价值和出处，附「这样换划不划算」小练习。",
        en: "How many points is each chess piece worth? Pawn 1, knight 3, bishop 3, rook 5, queen 9 — plus Chinese chess values and quick trade quizzes.",
      }),
      ogAlt: t({
        zh: "棋子价值：国际象棋和中国象棋的子力分表",
        en: "Chess piece values: points for every piece of chess and Chinese chess",
      }),
    },
    title: t({
      zh: "棋子值几分：国际象棋和中国象棋的子力价值",
      en: "Chess Piece Values: How Many Points Is Each Piece Worth?",
    }),
    lead: t({
      zh: "**简单说：**国际象棋（台湾叫西洋棋）里，兵 1 分，马和象各 3 分，车 5 分，后 9 分，王是无价的。中国象棋里，兵 1 分（过河后 2 分），士、相各 2 分，马、炮各 4 分，车 9 分。这些是棋手们用了很久的**经验分**，不是规则：它帮你很快算出「这样换划不划算」，但局面不同，子的实际作用也会变。",
      en: "**In short:** in chess, a pawn is worth 1 point, a knight or bishop 3, a rook 5 and a queen 9; the king is priceless. In Chinese chess (xiangqi), a soldier is 1 (2 once it crosses the river), an advisor or elephant 2, a horse or cannon 4 and a chariot 9. These are **rules of thumb** players have used for a long time, not rules of the game: they tell you at a glance whether a trade is good, but a piece's real worth always depends on the position.",
    }),
    chess: {
      heading: t({
        zh: "国际象棋：兵 1，马象 3，车 5，后 9",
        en: "Chess: pawn 1, knight and bishop 3, rook 5, queen 9",
      }),
      caption: t({
        zh: "国际象棋棋子的通行分值（兵 = 1）",
        en: "The usual chess piece values (pawn = 1)",
      }),
      columns: {
        piece: t({ zh: "棋子", en: "Piece" }),
        points: t({ zh: "分值", en: "Points" }),
        why: t({ zh: "为什么", en: "Why" }),
      },
      names: {
        P: t({ zh: "兵", en: "Pawn" }),
        N: t({ zh: "马", en: "Knight" }),
        B: t({ zh: "象", en: "Bishop" }),
        R: t({ zh: "车", en: "Rook" }),
        Q: t({ zh: "后", en: "Queen" }),
        K: t({ zh: "王", en: "King" }),
      },
      why: {
        P: t({
          zh: "只能往前走一格，但走到底能升变",
          en: "Moves one square forward, but can promote at the far end",
        }),
        N: t({
          zh: "能跳过别的子，最多管 8 个格子",
          en: "Jumps over pieces; reaches up to 8 squares",
        }),
        B: t({
          zh: "斜线走得远，但只能走一种颜色的格子",
          en: "Travels far on diagonals, but only on one colour",
        }),
        R: t({
          zh: "横竖都能走很远，哪个格子都去得了",
          en: "Long straight lines; can reach every square",
        }),
        Q: t({
          zh: "车和象加在一起，最强的棋子",
          en: "Rook and bishop in one — the strongest piece",
        }),
        K: t({
          zh: "丢了就输，所以没法拿来交换",
          en: "Lose it and you lose, so it is never traded",
        }),
      },
      king: t({ zh: "无价", en: "Priceless" }),
      paragraphs: [
        t({
          zh: "**分数怎么用：**把吃到的子加起来，减去丢掉的子。比如用一个马（3 分）吃掉对方一个车（5 分），你净赚 2 分；用车去换马，就亏 2 分。新手只要记住「不白送子，换子要算账」，就能少输很多棋。",
          en: "**How to use them:** add up what you capture and subtract what you lose. Take a rook (5) with a knight (3) and you are 2 points up; give a rook for a knight and you are 2 down. “Never give pieces away, and count before you trade” already saves beginners a lot of games.",
        }),
        t({
          zh: "**这套分数从哪来：**1、3、3、5、9 是最常见的说法，卡帕布兰卡、塞拉万、苏尔蒂斯、波尔加等人的棋书都这样写（英文维基百科「棋子相对价值」条列了出处）。据该条目，最早系统地给棋子定分值的是 18 世纪意大利摩德纳的几位棋手。棋史作家爱德华·温特（Edward Winter）还整理过 19 世纪以来各种不同的算法：有人把后算 10 分，有人把象算得比马高一点。",
          en: "**Where the numbers come from:** 1-3-3-5-9 is the most common scale; it appears in books by Capablanca, Seirawan, Soltis and Polgar, among others (the Wikipedia article on chess piece relative value lists them). According to that article, the oldest derivation of these values goes back to the Modenese school of 18th-century Italy. The chess historian Edward Winter has collected many other scales from the 1800s on: some give the queen 10, some rate the bishop slightly above the knight.",
        }),
        t({
          zh: "**王为什么没有分数：**王被将死就输了，所以它不能拿来换任何东西，算多少分都没意义（电脑程序里常给王一个极大的数）。不过到了残局，危险少了，王会冲出来帮忙，这时它是一员猛将。",
          en: "**Why the king has no number:** if it is checkmated the game is over, so it can never be traded and a point value makes no sense (chess programs usually give it an enormous one). In the endgame, though, with less danger around, the king walks out and becomes a strong fighter.",
        }),
      ],
    },
    queen: {
      heading: t({
        zh: "后值几分？哪个子最强？",
        en: "How much is a queen worth? Which piece is strongest?",
      }),
      figureAlt: t({
        zh: "后站在 d4，箭头画出它能横、竖、斜走到的方向",
        en: "A queen on d4 with arrows along every straight line and diagonal it can travel",
      }),
      figureCaption: t({
        zh: "后 = 车 + 象：横、竖、斜都能走",
        en: "Queen = rook + bishop: straight lines and diagonals",
      }),
      qa: [
        {
          q: t({ zh: "后值几分？", en: "How many points is a queen worth?" }),
          a: t({
            zh: "通常算 **9 分**，是最强的棋子。可以这样记：后 ≈ 车 + 象 + 1 个兵（5 + 3 + 1）。也有棋书算 10 分。所以别轻易丢后：用后换一个车，等于白白亏掉 4 分。",
            en: "Usually **9 points** — the strongest piece. A handy way to remember it: queen ≈ rook + bishop + a pawn (5 + 3 + 1). Some books say 10. Either way, don't lose your queen cheaply: giving it up for a rook throws away 4 points.",
          }),
        },
        {
          q: t({
            zh: "国际象棋的马值几分？",
            en: "How many points is a knight (horse) worth in chess?",
          }),
          a: t({
            zh: "通常算 **3 分**，和象一样。马是唯一能跳过别的子的棋子，在棋盘中间最多可以控制 8 个格子。",
            en: "**3 points** — the same as a bishop. The knight (often called a horse by beginners) is the only piece that can jump over others, and from the centre of the board it reaches up to 8 squares.",
          }),
        },
        {
          q: t({
            zh: "马和象哪个更值钱？",
            en: "Is a bishop or a knight worth more?",
          }),
          a: t({
            zh: "都算 **3 分**，差不多。兵少、线路通畅的局面里，象走得远，常常更好用；兵堵成一团的局面里，马能跳，更灵活。两个象都在（「双象」）时配合很好，很多书认为它比「象 + 马」略强一点。",
            en: "Both are about **3 points**. In open positions with few pawns, the long-range bishop often shines; in closed positions full of pawns, the jumping knight is handier. Keeping both bishops (the “bishop pair”) is usually thought a little better than bishop and knight.",
          }),
        },
        {
          q: t({
            zh: "车为什么比象值钱？",
            en: "Why is a rook worth more than a bishop?",
          }),
          a: t({
            zh: "车能去棋盘上每一个格子，象却只能走一半（一种颜色的格子）。残局里一个车配合王就能将死对方光杆的王，一个象做不到。",
            en: "A rook can reach every square on the board; a bishop only half of them (one colour). And a rook with its king can checkmate a bare king — a lone bishop can't.",
          }),
        },
        {
          q: t({
            zh: "王值几分？",
            en: "How many points is a king worth?",
          }),
          a: t({
            zh: "没有分数，因为王不能被交换。要说「战斗力」，有棋书说残局里的王大约相当于 4 分，比马、象强，比车弱（见英文维基百科「棋子相对价值」条引用的拉斯克等人的说法）。",
            en: "It has no value because it can never be traded. As a fighter, some books put an endgame king at about 4 points — stronger than a knight or bishop, weaker than a rook (as cited from Lasker and others in the Wikipedia article on piece values).",
          }),
        },
      ],
    },
    xiangqi: {
      heading: t({
        zh: "中国象棋：车 9，马炮 4，士相 2，兵 1",
        en: "Chinese Chess (Xiangqi) Piece Values",
      }),
      caption: t({
        zh: "中国象棋棋子的常见分值（没过河的兵 = 1）",
        en: "The usual xiangqi piece values (a soldier before the river = 1)",
      }),
      names: {
        P: t({ zh: "兵 / 卒", en: "Soldier" }),
        A: t({ zh: "仕 / 士", en: "Advisor" }),
        B: t({ zh: "相 / 象", en: "Elephant" }),
        N: t({ zh: "马", en: "Horse" }),
        C: t({ zh: "炮", en: "Cannon" }),
        R: t({ zh: "车", en: "Chariot" }),
        K: t({ zh: "帅 / 将", en: "General" }),
      },
      why: {
        P: t({
          zh: "没过河只能往前走；过了河能横走，变成 2 分",
          en: "Only forward before the river; after it, sideways too — worth 2",
        }),
        A: t({
          zh: "只在九宫里斜走，专门保护将帅",
          en: "Stays in the palace, guarding the General",
        }),
        B: t({
          zh: "不能过河，是守家的子",
          en: "Never crosses the river: a defender",
        }),
        N: t({
          zh: "走日字，会被蹩马腿",
          en: "Moves like a little hook, can be blocked",
        }),
        C: t({
          zh: "吃子要隔一个子，子多的时候更厉害",
          en: "Captures by jumping one piece; best when the board is full",
        }),
        R: t({
          zh: "横竖走多远都行，最强的子",
          en: "Any distance along a line — the strongest piece",
        }),
        K: t({
          zh: "被将死就输了",
          en: "Checkmate it and the game is over",
        }),
      },
      paragraphs: [
        t({
          zh: "**这套分数从哪来：**英文维基百科「象棋」条引用刘（H. T. Lau）1985 年的《Chinese Chess》，给出的就是上面这张表；Xiangqi.com 上 Jim Png 的文章汇总了多本棋书，大致相同，只是有的把**炮算 4.5 分**、把**车算 9 到 10 分**、把相算到 2.5 分。所以请把它当作「大概」，不是标准答案。",
          en: "**Where the numbers come from:** the table above is the one the Wikipedia article on xiangqi cites from H. T. Lau's book Chinese Chess (1985). An article by Jim Png on Xiangqi.com surveys several books and finds much the same, except that some give the **cannon 4.5**, the **chariot 9 to 10** and the elephant up to 2.5. So treat these numbers as a rough guide, not a law.",
        }),
        t({
          zh: "**车最值钱。**一个车（9 分）比一个马加一个炮（8 分）还多。开局时谁先把车走出来，谁就占便宜。",
          en: "**The chariot is the big one.** One chariot (9) is worth more than a horse plus a cannon (8), and getting your chariots into play early is a classic opening goal.",
        }),
        t({
          zh: "**马和炮会「变价」。**开局子多，炮不愁找不到炮架，常比马好用；到了残局子少了，马不怕没人挡路，进攻时往往比炮强，炮则更擅长防守（维基百科同一条目）。棋子的名字和走法见[象棋棋子一览](/rules/xiangqi/pieces)。",
          en: "**Horse and cannon swap places.** Early on, with lots of pieces around, the cannon always finds a screen and is often the better piece; in the endgame, with the board emptier, the horse usually attacks better while the cannon is the better defender (same Wikipedia article). The pieces' names and moves are on [xiangqi pieces](/rules/xiangqi/pieces).",
        }),
        t({
          zh: "**兵过河会变贵。**没过河的兵只能往前拱，过了河能横走，所以算 2 分。但兵不能后退，冲到对方底线反而没用了。",
          en: "**A soldier gains value across the river.** Before it, a soldier can only shuffle forward; after it, it can step sideways too, so it counts as 2. But soldiers never move back, and one that reaches the last row can do very little.",
        }),
      ],
    },
    compare: {
      heading: t({
        zh: "两种棋放在一起看",
        en: "The two games side by side",
      }),
      intro: t({
        zh: "两种棋有好几对「亲戚」，分数却不一样。下面这张表把它们并排放着。注意：**分数只能在同一种棋里比较**——国际象棋的 5 分和中国象棋的 5 分不是一回事。",
        en: "The two games have several “relatives” with different values. Here they are side by side. Remember: **points only compare within one game** — 5 in chess and 5 in xiangqi are not the same thing.",
      }),
      columns: {
        topic: t({ zh: "棋子", en: "Piece" }),
        chess: t({ zh: "国际象棋", en: "Chess" }),
        xiangqi: t({ zh: "中国象棋", en: "Xiangqi" }),
      },
      rows: [
        {
          topic: t({ zh: "车", en: "Rook / Chariot" }),
          chess: t({
            zh: "5 分，排第二（后最强）",
            en: "5, second to the queen",
          }),
          xiangqi: t({
            zh: "9 分，全场最强",
            en: "9, the strongest piece",
          }),
        },
        {
          topic: t({ zh: "后", en: "Queen" }),
          chess: t({ zh: "9 分", en: "9" }),
          xiangqi: t({ zh: "没有这个子", en: "No such piece" }),
        },
        {
          topic: t({ zh: "马", en: "Knight / Horse" }),
          chess: t({
            zh: "3 分，能跳过任何子",
            en: "3, jumps over anything",
          }),
          xiangqi: t({
            zh: "4 分，会被蹩马腿",
            en: "4, can be blocked",
          }),
        },
        {
          topic: t({ zh: "象 / 相", en: "Bishop / Elephant" }),
          chess: t({
            zh: "3 分，能走遍棋盘",
            en: "3, travels the whole board",
          }),
          xiangqi: t({
            zh: "2 分，不能过河",
            en: "2, never crosses the river",
          }),
        },
        {
          topic: t({ zh: "兵 / 卒", en: "Pawn / Soldier" }),
          chess: t({
            zh: "1 分，走到底能升变",
            en: "1, promotes at the far end",
          }),
          xiangqi: t({
            zh: "1 分，过河后 2 分，不能升变",
            en: "1, or 2 across the river; never promotes",
          }),
        },
        {
          topic: t({ zh: "王 / 帅", en: "King / General" }),
          chess: t({
            zh: "无价，残局里能出来打仗",
            en: "Priceless; fights in the endgame",
          }),
          xiangqi: t({
            zh: "无价，一辈子不出九宫",
            en: "Priceless; never leaves the palace",
          }),
        },
      ],
      after: t({
        zh: "为什么中国象棋的车这么值钱？因为那里没有后，远距离的子也少（只有车和炮），车就成了全场最能跑的子。国际象棋里有后、两个象和两个车，车的「独家本领」就没那么稀罕了。两种棋还有哪些不同，看[中国象棋和国际象棋的区别](/xiangqi-vs-chess)。",
        en: "Why is the xiangqi chariot so valuable? With no queen and few long-range pieces (just chariots and cannons), it is by far the most mobile piece on the board. In chess the rook shares the long lines with a queen and two bishops. For all the other differences, see [xiangqi vs chess](/xiangqi-vs-chess).",
      }),
    },
    trades: {
      heading: t({
        zh: "练一练：这样换划不划算？",
        en: "Practice: is this trade worth it?",
      }),
      intro: t({
        zh: "先看图想一想，再点开答案。算法很简单：**吃到的减去丢掉的**。别忘了看清楚，对方能不能把你的子吃回去。",
        en: "Look at each diagram, decide, then open the answer. The sum is simple: **what you win minus what you lose**. Just check first whether your piece can be captured back.",
      }),
      answerLabel: t({ zh: "答案", en: "Answer" }),
      hintLabel: t({ zh: "提示", en: "Hint" }),
      questions: {
        "values-rook-for-knight": {
          title: t({
            zh: "第 1 题：车吃马？",
            en: "Question 1: rook takes knight?",
          }),
          prompt: t({
            zh: "白方的车可以吃掉 d5 的黑马。吃不吃？",
            en: "White's rook can capture the knight on d5. Should it?",
          }),
          alt: t({
            zh: "白车在 d1，箭头指向 d5 的黑马；e6 的黑兵画了圈，它保护着马",
            en: "White rook on d1 with an arrow to the black knight on d5; the black pawn on e6, which guards the knight, is circled",
          }),
          answer: t({
            zh: "**不划算。**马有 e6 的兵保护：车吃马，兵再吃车。你拿到 3 分，丢掉 5 分，亏 2 分。本来白方是车对马（只少一个兵），占着便宜，这一换反而落后了——电脑也认为这步棋让白方从明显占优变成了劣势。电脑最喜欢的走法是先把 c 兵推到 c4 去赶马。",
            en: "**No.** The pawn on e6 guards the knight: rook takes knight, pawn takes rook. You win 3 and lose 5 — 2 points down. White was better before (a rook against a knight, for one pawn); after this trade White is worse, and the computer agrees it turns a clear advantage into a disadvantage. Its favourite move instead is c2–c4, chasing the knight away.",
          }),
        },
        "values-bishop-for-knight": {
          title: t({
            zh: "第 2 题：象换马？",
            en: "Question 2: bishop for knight?",
          }),
          prompt: t({
            zh: "这是一个真实的开局（西班牙开局 1.e4 e5 2.Nf3 Nc6 3.Bb5 a6）。白象可以吃掉 c6 的马，黑方再用兵吃回来。这样换划算吗？",
            en: "A real opening (the Ruy Lopez, 1.e4 e5 2.Nf3 Nc6 3.Bb5 a6). White's bishop can take the knight on c6, and Black takes back with a pawn. Is that a fair trade?",
          }),
          alt: t({
            zh: "西班牙开局：白象在 b5，箭头指向 c6 的黑马；b7 和 d7 的黑兵画了圈，它们能吃回来",
            en: "The Ruy Lopez: white bishop on b5 with an arrow to the knight on c6; the black pawns on b7 and d7, which can take back, are circled",
          }),
          answer: t({
            zh: "**差不多，是等价交换。**你用 3 分的象换了对方 3 分的马，谁也不亏。这一步在开局里很常见，有个名字叫「交换变例」。电脑也认为：退象到 a4 和象换马都可以，换完双方大致均势。",
            en: "**Fair — an even trade.** A 3-point bishop for a 3-point knight: nobody loses anything. It is a well-known line called the Exchange Variation, and the computer agrees: retreating to a4 and trading on c6 both keep the game level.",
          }),
        },
        "values-chariot-for-horse": {
          title: t({
            zh: "第 3 题：车吃马？（中国象棋）",
            en: "Question 3: chariot takes horse? (xiangqi)",
          }),
          prompt: t({
            zh: "红车可以沿着边线吃掉黑马。黑方的车在后面看着。吃不吃？",
            en: "Red's chariot can run up the edge and capture the black horse. Black's chariot is waiting behind it. Should Red take?",
          }),
          alt: t({
            zh: "红车在左边线，箭头指向黑马；黑马后面的黑车画了圈",
            en: "Red's chariot on the left edge with an arrow to the black horse; the black chariot behind the horse is circled",
          }),
          answer: t({
            zh: "**不划算。**车吃马，黑车马上吃回红车。你拿到 4 分，丢掉 9 分，亏 5 分——这是新手最常见的「贪吃」。电脑也认为：不吃，双方大致均势；吃了以后，红方明显落后。",
            en: "**No.** Chariot takes horse, and Black's chariot takes back at once. You win 4 and lose 9 — 5 points down, the classic beginner's grab. The computer agrees: without the capture the game is about level; after it, Red is clearly worse.",
          }),
        },
      },
      puzzles: {
        "values-free-knight": {
          title: t({
            zh: "试一试：吃哪个？",
            en: "Try it: which one?",
          }),
          prompt: t({
            zh: "白先，白象有两个子可以吃：f7 的兵，或者 a6 的马。吃对的那个。",
            en: "White to move. The bishop can take the pawn on f7 or the knight on a6. Take the right one.",
          }),
          alt: t({
            zh: "白象在 c4，可以吃 a6 的黑马，也可以吃 f7 的黑兵；黑王在 e8",
            en: "White bishop on c4 can take the black knight on a6 or the pawn on f7; the black king is on e8",
          }),
          hint: t({
            zh: "谁有保护？f7 的兵旁边站着黑王。",
            en: "Who is protected? The black king stands right next to f7.",
          }),
          explain: t({
            zh: "a6 的马没人保护，吃掉就是白赚 3 分。f7 的兵有黑王保护：象吃兵，王吃象，你用 3 分换了 1 分，亏 2 分。电脑也认为吃马最好。",
            en: "The knight on a6 is unprotected, so taking it wins 3 points for free. The pawn on f7 is guarded by the king: bishop takes pawn, king takes bishop — 3 points for 1, a loss of 2. The computer agrees that taking the knight is best.",
          }),
        },
        "values-free-horse": {
          title: t({
            zh: "试一试：车吃哪个？（中国象棋）",
            en: "Try it: what should the chariot take? (xiangqi)",
          }),
          prompt: t({
            zh: "红先，红车能吃黑炮，也能吃黑马。吃对的那个。",
            en: "Red to move. The chariot can take a cannon or a horse. Take the right one.",
          }),
          alt: t({
            zh: "红车在左边，上面是有马保护的黑炮，紧挨着右边是没人保护的黑马",
            en: "Red's chariot on the left: above it a black cannon guarded by a horse, right beside it a black horse with no guard",
          }),
          hint: t({
            zh: "看看另一个黑马：它能跳到炮的位置吗？",
            en: "Look at the other black horse: can it jump to the cannon's point?",
          }),
          explain: t({
            zh: "车旁边的黑马没人保护，吃掉白赚 4 分。黑炮有马保护：车吃炮，马吃车，你用 9 分换了 4 分，亏 5 分。电脑也认为吃马最好。",
            en: "The horse beside the chariot is unprotected: taking it wins 4 points for free. The cannon is guarded by the other horse: chariot takes cannon, horse takes chariot — 9 for 4, a loss of 5. The computer agrees that taking the horse is best.",
          }),
        },
      },
      quickTitle: t({
        zh: "心算几道",
        en: "Quick sums",
      }),
      quick: [
        {
          q: t({
            zh: "国际象棋：用车换对方的马和一个兵。",
            en: "Chess: your rook for their knight and a pawn.",
          }),
          a: t({
            zh: "5 换 3 + 1 = 4，**亏 1 分**。",
            en: "5 for 3 + 1 = 4: **1 point down**.",
          }),
        },
        {
          q: t({
            zh: "国际象棋：用两个马换对方一个车和一个兵。",
            en: "Chess: your two knights for their rook and a pawn.",
          }),
          a: t({
            zh: "6 换 5 + 1 = 6，**差不多**。",
            en: "6 for 5 + 1 = 6: **about even**.",
          }),
        },
        {
          q: t({
            zh: "国际象棋：用后换对方的车和象。",
            en: "Chess: your queen for their rook and bishop.",
          }),
          a: t({
            zh: "9 换 5 + 3 = 8，**略亏 1 分**。",
            en: "9 for 5 + 3 = 8: **slightly down, by 1**.",
          }),
        },
        {
          q: t({
            zh: "中国象棋：用车换对方的马和炮。",
            en: "Xiangqi: your chariot for their horse and cannon.",
          }),
          a: t({
            zh: "9 换 4 + 4 = 8，**略亏 1 分**。",
            en: "9 for 4 + 4 = 8: **slightly down, by 1**.",
          }),
        },
        {
          q: t({
            zh: "中国象棋：用马换对方的两个士。",
            en: "Xiangqi: your horse for both their advisors.",
          }),
          a: t({
            zh: "4 换 2 + 2 = 4，**分数一样**。不过没了双士，对方的帅（将）身边空了，往往更容易被将死——这就是「分数不是全部」。",
            en: "4 for 2 + 2 = 4: **equal on points**. But without its advisors the General is much easier to attack — a reminder that points aren't everything.",
          }),
        },
      ],
    },
    sections: [
      {
        id: "not-everything",
        heading: t({
          zh: "分数不是全部",
          en: "Points aren't everything",
        }),
        paragraphs: [
          t({
            zh: "**将死比分数重要。**只要能将死对方，送掉多少子都值得。[不朽之局](/games/chess/immortal-game)里，安德森送掉了双车和后，最后用剩下的小子将死了对方；[歌剧院对局](/games/chess/opera-game)的最后，莫菲也是弃后杀王。",
            en: "**Checkmate beats points.** If it leads to mate, any sacrifice is worth it. In the [Immortal Game](/games/chess/immortal-game), Anderssen gave away both rooks and his queen and mated with the minor pieces that were left; at the end of the [Opera Game](/games/chess/opera-game), Morphy sacrificed his queen to finish the job.",
          }),
          t({
            zh: "**位置也值钱。**站在中心、能动的子，比缩在角落里出不来的子强。一个快要升变的兵，可能比一个马还可怕。",
            en: "**Position counts too.** An active piece in the center is worth more than one stuck in a corner, and a pawn about to promote can be scarier than a knight.",
          }),
          t({
            zh: "**所以：**分数用来快速算账、避免白送子；真正下棋时，还要看王安不安全、子活不活。练得多了，自然会知道什么时候该「不讲分数」。",
            en: "**So:** use the points to count quickly and to avoid giving pieces away; when you play, also ask how safe the kings are and how active the pieces are. With practice you'll learn when it pays to ignore the numbers.",
          }),
        ],
      },
      {
        id: "print",
        heading: t({
          zh: "打印一张放在棋盘旁边",
          en: "Print it for the table",
        }),
        paragraphs: [
          t({
            zh: "两种棋的分值都印在我们的[一页纸速查表](/printables/chess-cheat-sheet)上，还有每种棋子怎么走、特殊规则，A4 和 Letter 都有，中英文各一份，免费打印。",
            en: "Both games' values are on our [one-page cheat sheets](/printables/chess-cheat-sheet), together with how each piece moves and the special rules — A4 and Letter, in English and Chinese, free to print.",
          }),
        ],
      },
      {
        id: "sources",
        heading: t({ zh: "出处", en: "Sources" }),
        paragraphs: [
          t({
            zh: "国际象棋：英文维基百科「[Chess piece relative value](https://en.wikipedia.org/wiki/Chess_piece_relative_value)」（1/3/3/5/9 的出处、摩德纳学派、王的战斗力）；爱德华·温特「[The Value of the Chess Pieces](https://www.chesshistory.com/winter/extra/value.html)」（历史上的各种算法）。",
            en: "Chess: Wikipedia, “[Chess piece relative value](https://en.wikipedia.org/wiki/Chess_piece_relative_value)” (sources of 1/3/3/5/9, the Modenese school, the king's fighting value); Edward Winter, “[The Value of the Chess Pieces](https://www.chesshistory.com/winter/extra/value.html)” (historical scales).",
          }),
          t({
            zh: "中国象棋：英文维基百科「[Xiangqi](https://en.wikipedia.org/wiki/Xiangqi)」的「Approximate relative values of the pieces」一节（引 H. T. Lau，1985）；Jim Png，「[The Value of the Pieces in Xiangqi](https://www.xiangqi.com/articles/the-value-of-the-pieces-in-xiangqi-chinese-chess)」，Xiangqi.com。",
            en: "Xiangqi: Wikipedia, “[Xiangqi](https://en.wikipedia.org/wiki/Xiangqi)”, section “Approximate relative values of the pieces” (citing H. T. Lau, 1985); Jim Png, “[The Value of the Pieces in Xiangqi](https://www.xiangqi.com/articles/the-value-of-the-pieces-in-xiangqi-chinese-chess)”, Xiangqi.com.",
          }),
          t({
            zh: "练习题里「电脑认为」的判断用 Stockfish（国际象棋）和 Pikafish（中国象棋）核对过。",
            en: "Every “the computer agrees” in the exercises was checked with Stockfish (chess) and Pikafish (xiangqi).",
          }),
        ],
      },
      {
        id: "next",
        heading: t({ zh: "接下来", en: "What next" }),
        paragraphs: [
          t({
            zh: "想多练「吃子不吃亏」？[每日一题](/puzzles)的 ★★ 题全是赢子题；[双攻](/tactics/chess/fork)（也叫捉双）讲一个子同时攻击两个子的赢子办法。还不熟悉走法，先上[国际象棋入门课](/learn/chess)或[中国象棋入门课](/learn/xiangqi)。准备好了就[和电脑下一盘](/ai)，边下边算账。",
            en: "Want more practice winning material? The ★★ [daily puzzles](/puzzles) are all about winning a piece, and [the fork](/tactics/chess/fork) shows how one piece can attack two. Still learning the moves? Start with our [chess lesson](/learn/chess) or [xiangqi lesson](/learn/xiangqi). Then [play the computer](/ai) and keep count as you go.",
          }),
          t({
            zh: "看不懂「得半子」「轻子」这些词？查[国际象棋术语中英对照](/chess-terms)。",
            en: "Puzzled by words like “minor piece” or “the exchange”? Look them up in our [chess terms glossary](/chess-terms).",
          }),
          t({
            zh: "不白送子、领先了就兑子，是新手最先该养成的两个好习惯，其余几条见[国际象棋怎么赢](/chess-strategy-for-beginners)。什么时候可以故意「少一个子」来换取猛烈进攻？看「里加魔术师」[米哈伊尔·塔尔的弃子艺术](/players/mikhail-tal)。",
            en: "Not giving pieces away, and trading when you're ahead, are two of the first habits every beginner should learn; the rest are in [how to win at chess](/chess-strategy-for-beginners). Curious when a grandmaster gives up a piece on purpose for a fierce attack? Meet [Mikhail Tal, the Magician from Riga](/players/mikhail-tal).",
          }),
        ],
      },
    ],
  },
} satisfies Dictionary;

export default pieceValuesPage;
