import { type Dictionary, t } from "intlayer";

/**
 * /rules/chess/castling 王车易位 (规则小题, threads/49.md). Positions:
 * src/content/rules/castling.ts. Rules: FIDE Laws of Chess 3.8.2 and 4.4
 * (handbook.fide.com/chapter/E012023); history: en.wikipedia 「Castling」
 * and 「Rules of chess」 (History). 「在纸上谈兵上怎么走」 matches the board
 * (game/board-click.ts: tap the king, then the square two away).
 * Draft, to be reviewed.
 */
const castlingPage = {
  key: "castling-page",
  content: {
    meta: {
      title: t({
        zh: "王车易位怎么走？图解 5 个条件与长短易位",
        en: "Castling in Chess: Rules and How to Castle",
      }),
      description: t({
        zh: "王车易位怎么走？王朝车走两格，车跳到王的另一边。讲清长易位和短易位、5 个条件、车被攻击能不能易位等误区，配图和练习。",
        en: "How to castle: the king moves two squares toward a rook and the rook jumps over it. Short and long castling, the 5 conditions, common myths and puzzles.",
      }),
      ogAlt: t({
        zh: "王车易位：手绘棋盘上王走两格、车跳到王旁边",
        en: "Castling: on a hand-drawn board the king moves two squares and the rook jumps beside it",
      }),
    },
    title: t({ zh: "王车易位", en: "Castling in Chess" }),
    lead: t({
      zh: "**王车易位**是国际象棋（台湾叫西洋棋）里唯一一步同时走两个子的棋：**王朝一个车的方向走两格，这个车跳过王，停在王的另一边紧挨着它。**它能把王藏到角落里更安全的地方，同时让车走到中间来干活。每盘棋每一方最多易位一次，而且要满足 5 个条件。下面配图讲清楚长易位、短易位、5 个条件和几个常见误会，最后还有两道「试一试」。",
      en: "**Castling** is the only move in chess that moves two pieces at once: **the king steps two squares toward one of its rooks, and that rook jumps over the king to land right beside it on the other side.** It tucks the king away in a safer corner and brings the rook toward the middle where it can work. Each side may castle at most once per game, and only when five conditions are met. Below, with diagrams: short and long castling, the five conditions, the common myths, and two **Try it** boards.",
    }),
    sections: [
      {
        id: "how",
        heading: t({
          zh: "王车易位怎么走？",
          en: "How do you castle?",
        }),
        paragraphs: [
          t({
            zh: "易位分两种，看王朝哪个车走：",
            en: "There are two kinds of castling, depending on which rook the king goes to:",
          }),
          t({
            zh: "**短易位**（往王翼，也就是 h 车那边）：白王从 e1 走到 **g1**，h1 的车跳到 **f1**。黑方一样：王 e8 到 g8，车 h8 到 f8。记谱写 **O-O**（两个字母 O，不是数字 0）。王和车中间只隔两格，所以叫「短」。",
            en: "**Short castling** (on the kingside, toward the h-rook): the white king goes from e1 to **g1** and the rook from h1 jumps to **f1**. Black does the same: king e8 to g8, rook h8 to f8. It is written **O-O** (two capital letters O, not zeros). The king and rook have only two squares between them, hence “short”.",
          }),
          t({
            zh: "**长易位**（往后翼，也就是 a 车那边）：白王从 e1 走到 **c1**，a1 的车跳到 **d1**。黑方是王 e8 到 c8，车 a8 到 d8。记谱写 **O-O-O**。这边王和车中间隔着三格（b、c、d），所以叫「长」——但**王还是只走两格**，车走三格。",
            en: "**Long castling** (on the queenside, toward the a-rook): the white king goes from e1 to **c1** and the rook from a1 jumps to **d1**. For Black: king e8 to c8, rook a8 to d8. It is written **O-O-O**. Here there are three squares between king and rook (b, c and d), hence “long” — but **the king still moves just two squares**; the rook moves three.",
          }),
        ],
        after: [
          t({
            zh: "最容易记的说法：**王永远走两格，车永远跳到王刚刚经过的那一格。**易位算王的一步棋，走完就轮到对方。",
            en: "The easiest way to remember it: **the king always moves two squares, and the rook always lands on the square the king just crossed.** Castling counts as one move (a king move); then it is the other side's turn.",
          }),
        ],
      },
      {
        id: "conditions",
        heading: t({
          zh: "王车易位的 5 个条件",
          en: "When can you castle? The 5 conditions",
        }),
        paragraphs: [
          t({
            zh: "**速查清单（5 条都要满足才能易位）：**1. 王从开局起没走过；2. 要易位的那个车没走过；3. 王和车之间没有任何棋子；4. 王当前没有被将军；5. 王经过的格子和落脚的格子都没有被对方攻击。",
            en: "**Quick checklist (all 5 must hold to castle):** 1. The king has not moved yet; 2. That rook has not moved yet; 3. No pieces stand between the king and rook; 4. The king is not in check; 5. The squares the king crosses and lands on are not attacked.",
          }),
          t({
            zh: "国际棋联的规则（第 3.8.2 条）把条件分成两类。**永远不能再易位**的两种：",
            en: "The FIDE Laws (Article 3.8.2) split the conditions into two kinds. Two things take the right away **for good**:",
          }),
          t({
            zh: "① **王已经走过**（哪怕后来又走回原位）——长易位、短易位就都不能再走了；② **这个车已经走过**——就不能和这个车易位，另一个没动过的车还可以。",
            en: "(1) **The king has already moved** — even if it later went back to its square — and then you can never castle on either wing; (2) **that rook has already moved** — then you can't castle with that rook, though you still can with the other one if it hasn't moved.",
          }),
          t({
            zh: "另外三种只是**这一步暂时不行**，情况变了就又可以：③ 王和车**中间有棋子**（不管是自己的还是对方的）；④ 王**正在被将军**；⑤ 王**要经过的格子**或**要落脚的格子**被对方攻击着（落到被攻击的格子上，等于自己走进将军）。",
            en: "Three more only stop you **for now**, and once things change you may castle again: (3) there is **any piece between** the king and the rook (yours or the opponent's); (4) the king is **in check**; (5) the square the king **passes over**, or the square it **lands on**, is attacked by an enemy piece (landing on an attacked square would be moving into check).",
          }),
          t({
            zh: "下面四张图都是白方**这一步不能短易位**的例子，红色箭头是对方的威胁，或者被挡住的路：",
            en: "In each of the four diagrams below White **can't castle short right now**; the red arrow shows the threat, or the blocked path:",
          }),
        ],
        after: [
          t({
            zh: "四张图里，只要把挡路的象走开、把将军解了、或者对方的象和车离开那条线，白方就又可以易位了——因为王和车都还没动过。",
            en: "In all four, once the bishop moves out of the way, the check is dealt with, or the enemy bishop or rook leaves that line, White may castle again — the king and rook still haven't moved.",
          }),
        ],
      },
      {
        id: "myths",
        heading: t({
          zh: "车被攻击能易位吗？几个常见误会",
          en: "Can you castle if the rook is attacked? Common myths",
        }),
        paragraphs: [
          t({
            zh: "**车被攻击，照样可以易位。**条件只管**王**：王站的格子、经过的格子、落脚的格子。车站在哪、车经过哪，被不被攻击都没关系。所以长易位时，车经过的 **b1**（黑方是 b8）被攻击也可以——王根本不经过 b1。这一点很多人都会记错，下次看到对方长易位时，别急着说他犯规。",
            en: "**Yes — the rook may be attacked.** The conditions are only about the **king**: the square it stands on, the square it crosses and the square it lands on. Where the rook stands or passes doesn't matter. So when castling long, it is fine if **b1** (b8 for Black) is attacked: the rook crosses it, the king never does. Lots of players get this wrong, so don't call foul the next time your opponent castles long past an attacked b-square.",
          }),
          t({
            zh: "**以前被将军过，也还能易位。**只要当时是挡住或吃掉将军的子解围、**王没有动**，之后照样能易位。王一旦为了躲将军走开，就永远不能易位了。",
            en: "**Having been in check earlier doesn't matter.** If you got out of that check by blocking or capturing and **the king never moved**, you may still castle later. If the king stepped away to escape, castling is gone for good.",
          }),
          t({
            zh: "**王走开又走回来，不算没动过。**比如王 e1-f1-e1，看起来回到了原位，但它已经走过了，不能再易位。车也一样。",
            en: "**A king that went away and came back has still moved.** After Ke1-f1-e1 the king looks untouched, but castling is no longer allowed. The same goes for a rook.",
          }),
          t({
            zh: "**只能和车易位。**不能和后、和马易位，也不能竖着易位。每盘棋每一方最多易位一次。",
            en: "**Only with a rook.** You can't castle with the queen or a knight, nor along a file, and each side castles at most once per game.",
          }),
        ],
      },
      {
        id: "why",
        heading: t({
          zh: "为什么要王车易位？",
          en: "Why castle?",
        }),
        paragraphs: [
          t({
            zh: "开局以后，中间的兵常常被换掉，e、d 两条线打开，王留在中间很容易被车和后将军。易位一步就把王送到角落，前面有三个兵挡着，安全多了。",
            en: "Once the game gets going, the central pawns are often exchanged and the e- and d-files open up; a king left in the middle is easy to attack with rooks and the queen. Castling moves it to a corner behind three pawns in a single move.",
          }),
          t({
            zh: "同时，原来躲在角上的车一下子走到了中间（f1 或 d1），以后能很快冲到打开的线上。所以[国际象棋开局入门](/openings/chess)的三条原则里就有一条：**早点易位**。",
            en: "At the same time the rook, stuck in the corner until now, jumps to the middle (f1 or d1), ready to use an open file. That is why one of the three principles in [chess openings for beginners](/openings/chess) is **castle early**.",
          }),
          t({
            zh: "易位以后也别忘了王：王前面的三个兵最好别乱动，否则对方的后和车会顺着打开的线冲进来；但如果一个都不动，又可能被[底线杀](/checkmates/chess#back-rank-mate)。",
            en: "After castling, keep an eye on your king: don't push the three pawns in front of it without a reason, or the enemy queen and rooks may come through; but if none of them ever moves, watch out for the [back-rank mate](/checkmates/chess#back-rank-mate).",
          }),
          t({
            zh: "**易位是怎么来的？**按维基百科「王车易位」和「国际象棋规则」两个条目的说法，它来自中世纪的「王跳」：王第一次走的时候可以跳两格。14–15 世纪的欧洲已经有这种走法，17 世纪才定成今天的样子；意大利有些地方一直到 19 世纪后期还用别的易位规则。国际象棋其他规则是怎么一点点变成今天这样的，见[国际象棋的历史](/history-of-chess#rules)。",
            en: "**Where does castling come from?** According to Wikipedia's “Castling” and “Rules of chess” articles, it grew out of the medieval “king's leap”, when a king could jump two squares on its first move. Something like it was played in Europe by the 14th–15th centuries, it took its present form in the 17th century, and parts of Italy kept other castling rules until the late 19th century. How the other rules grew into today's chess is told in [the history of chess](/history-of-chess#rules).",
          }),
        ],
      },
      {
        id: "on-site",
        heading: t({
          zh: "在纸上谈兵上怎么易位？",
          en: "How do you castle on Paper Generals?",
        }),
        paragraphs: [
          t({
            zh: "**先点王，再点王要去的格子**（短易位点 g1，长易位点 c1；黑方是 g8、c8）。车会自己跳过去，不用再点车。能易位的时候，点王以后那一格会亮出可以去的标记。",
            en: "**Tap the king, then the square it should go to** (g1 for short castling, c1 for long; g8 and c8 for Black). The rook jumps across by itself — no need to tap it. When castling is allowed, the square shows up among the king's moves as soon as you tap the king.",
          }),
          t({
            zh: "不能易位的时候，王的标记里就没有那一格，点了也走不过去。在这一页的「试一试」和[课程的易位这一步](/learn/chess?step=castling)里，棋盘还会告诉你为什么：「王要经过的格子被对方攻击着」「王或者这个车已经动过了」……[易位的条件](/learn/chess?step=castle-rules)那一步专门考你哪些时候不能易位。",
            en: "If castling isn't allowed, that square simply isn't among the king's moves. On this page's Try it boards and in [the castling step of our lesson](/learn/chess?step=castling), the board also tells you why: “The King would pass through a square the enemy attacks”, “The King or that Rook has already moved”… The [castling rules step](/learn/chess?step=castle-rules) tests exactly when you can't.",
          }),
          t({
            zh: "正式比赛里还有一条手上的规矩（国际棋联规则第 4.4 条）：易位算王的一步棋，**要先摸王**；故意先摸了车再摸王，这一步就不能往这边易位了。在网上下棋不用管这个。",
            en: "Over the board there is one more rule for your hands (FIDE Article 4.4): castling is a king move, so **touch the king first**; if you deliberately touch the rook first and then the king, you may not castle on that side with that move. Online, you don't need to worry about it.",
          }),
        ],
      },
      {
        id: "next",
        heading: t({ zh: "接下来", en: "What next" }),
        paragraphs: [
          t({
            zh: "国际象棋里还有两条「特别规则」：兵的[吃过路兵](/rules/chess/en-passant)和[升变](/rules/chess/promotion)；快赢的时候别忘了[逼和](/rules/chess/stalemate)。全部规则在[国际象棋规则](/rules/chess)一页。",
            en: "Chess has two more special rules, both for pawns: [en passant](/rules/chess/en-passant) and [promotion](/rules/chess/promotion); and when you are winning, beware of [stalemate](/rules/chess/stalemate). All the rules are on [how to play chess](/rules/chess).",
          }),
          t({
            zh: "然后[和电脑下一盘](/ai)，开局十步之内试着易位一次。想看高手怎么用长易位进攻，看 17 步的[歌剧院对局](/games/chess/opera-game)。",
            en: "Then [play the computer](/ai) and try to castle within your first ten moves. To see a master attack after castling long, watch the 17-move [Opera Game](/games/chess/opera-game).",
          }),
        ],
      },
    ],
    figures: {
      "castling-kingside": {
        alt: t({
          zh: "短易位：白王从 e1 走到 g1，h1 的车跳到 f1",
          en: "Short castling: the white king goes from e1 to g1, the rook from h1 jumps to f1",
        }),
        caption: t({
          zh: "短易位 O-O：王到 g1，车到 f1",
          en: "Short castling, O-O: king to g1, rook to f1",
        }),
      },
      "castling-queenside": {
        alt: t({
          zh: "长易位：白王从 e1 走到 c1，a1 的车跳到 d1",
          en: "Long castling: the white king goes from e1 to c1, the rook from a1 jumps to d1",
        }),
        caption: t({
          zh: "长易位 O-O-O：王到 c1，车到 d1",
          en: "Long castling, O-O-O: king to c1, rook to d1",
        }),
      },
      "castling-blocked": {
        alt: t({
          zh: "白象还在 f1，挡在王和 h1 的车中间",
          en: "The white bishop is still on f1, between the king and the h1 rook",
        }),
        caption: t({
          zh: "③ 中间有子：f1 的象还没出来",
          en: "(3) A piece in between: the bishop is still on f1",
        }),
      },
      "castling-in-check": {
        alt: t({
          zh: "黑车在 e8 沿 e 线将军白王",
          en: "A black rook on e8 checks the white king down the e-file",
        }),
        caption: t({
          zh: "④ 正在被将军：先解将，不能用易位逃",
          en: "(4) In check: you can't castle out of it",
        }),
      },
      "castling-through-check": {
        alt: t({
          zh: "黑象在 c4 斜着看住 f1，f1 打了叉",
          en: "A black bishop on c4 covers f1 along the diagonal; f1 is crossed out",
        }),
        caption: t({
          zh: "⑤ 王要经过的 f1 被黑象攻击",
          en: "(5) The king would cross f1, which the bishop attacks",
        }),
      },
      "castling-into-check": {
        alt: t({
          zh: "黑车在 g7 沿 g 线看住 g1，g1 打了叉",
          en: "A black rook on g7 covers g1 down the g-file; g1 is crossed out",
        }),
        caption: t({
          zh: "⑤ 王要落脚的 g1 被黑车攻击",
          en: "(5) The king would land on g1, which the rook attacks",
        }),
      },
    },
    tries: {
      "castling-try-long": {
        heading: t({
          zh: "试一试：哪边能易位？",
          en: "Try it: which side can you castle?",
        }),
        intro: t({
          zh: "白方的王和两个车都没动过。黑方的象看着 f1，另一个象瞄着 a1 的车，黑车看着 b1。现在**易位**：往哪边可以？（点王，再点它要去的格子。走错了棋盘会告诉你原因。）",
          en: "White's king and both rooks have never moved. One black bishop eyes f1, the other aims at the rook on a1, and the black rook watches b1. **Castle now** — but on which side? (Tap the king, then its square. If it isn't allowed, the board will tell you why.)",
        }),
        alt: t({
          zh: "试一试：白王 e1，车 a1、h1；黑象 c4 看着 f1，黑象 f6 瞄着 a1，黑车 b8 看着 b1",
          en: "Puzzle: white king e1, rooks a1 and h1; a black bishop on c4 covers f1, another on f6 aims at a1, a black rook on b8 covers b1",
        }),
        hint: t({
          zh: "只看王要经过和落脚的格子：f1、g1 那边，还是 d1、c1 那边？",
          en: "Look only at the squares the king crosses and lands on: f1 and g1, or d1 and c1?",
        }),
        praise: t({
          zh: "长易位可以：王经过 d1、落在 c1，这两格都没被攻击；a1 的车被攻击、车经过的 b1 被看着，都没关系。短易位不行，因为王要经过的 f1 被象攻击。",
          en: "Long castling is allowed: the king crosses d1 and lands on c1, and neither is attacked. The attacked rook on a1 and the guarded b1, which only the rook crosses, don't matter. Short castling isn't allowed: the king would cross f1, which the bishop attacks.",
        }),
      },
      "castling-try-black": {
        heading: t({
          zh: "试一试：黑方易位",
          en: "Try it: Black castles",
        }),
        intro: t({
          zh: "这是一盘真实开局：1.e4 e5 2.Nf3 Nf6 3.Bc4 Bc5 4.O-O，白方刚刚短易位。现在轮到黑方，你也来易位。（棋盘是从黑方这边看的。）",
          en: "A real opening: 1.e4 e5 2.Nf3 Nf6 3.Bc4 Bc5 4.O-O — White has just castled short. Now it's Black's turn: castle too. (The board is turned to Black's side.)",
        }),
        alt: t({
          zh: "试一试：意大利开局，白方已经短易位，黑王在 e8，f8、g8 两格空着",
          en: "Puzzle: an Italian Game where White has castled; the black king is on e8 and f8 and g8 are empty",
        }),
        hint: t({
          zh: "后翼那边还有后、象、马挡着；王翼的 f8、g8 已经空了。",
          en: "The queen, bishop and knight still block the queenside; on the kingside, f8 and g8 are empty.",
        }),
        praise: t({
          zh: "黑王从 e8 走到 g8，车从 h8 跳到 f8。长易位不行：王和 a8 的车中间还有后、象、马。",
          en: "The black king goes from e8 to g8 and the rook jumps from h8 to f8. Long castling isn't possible: the queen, bishop and knight still stand between the king and the a8 rook.",
        }),
      },
    },
    /** 快问快答: only what this page states; not the ones on /rules/chess. */
    quick: [
      {
        q: t({
          zh: "车被攻击的时候能易位吗？",
          en: "Can you castle if your rook is attacked?",
        }),
        a: t({
          zh: "能。易位的条件只管王站的、经过的和落脚的格子；车被攻击、车经过的格子被攻击都没关系。",
          en: "Yes. The conditions only concern the squares the king stands on, crosses and lands on; an attacked rook, or an attacked square the rook crosses, doesn't matter.",
        }),
      },
      {
        q: t({
          zh: "被将过军以后还能易位吗？",
          en: "Can you castle after you have been in check?",
        }),
        a: t({
          zh: "能，只要当时王没有动，而是用挡或吃解的围。王一旦走过，就永远不能易位了。",
          en: "Yes, as long as the king didn't move to get out of it (you blocked or captured instead). Once the king has moved, castling is gone for good.",
        }),
      },
      {
        q: t({
          zh: "长易位的时候王走几格？",
          en: "How many squares does the king move in long castling?",
        }),
        a: t({
          zh: "还是两格：白王 e1 到 c1，黑王 e8 到 c8。走三格的是车（a1 到 d1）。",
          en: "Still two: e1 to c1 for White, e8 to c8 for Black. It's the rook that moves three squares (a1 to d1).",
        }),
      },
      {
        q: t({
          zh: "王走开又走回原位，还能易位吗？",
          en: "If the king moves away and comes back, can it still castle?",
        }),
        a: t({
          zh: "不能。王只要走过一步，这盘棋就不能再易位了；车走过也不能再和这个车易位。",
          en: "No. Once the king has moved at all, it can never castle in that game; a rook that has moved can't castle either.",
        }),
      },
      {
        q: t({
          zh: "O-O 和 O-O-O 是什么意思？",
          en: "What do O-O and O-O-O mean?",
        }),
        a: t({
          zh: "棋谱里的易位：O-O 是短易位（王翼），O-O-O 是长易位（后翼）。用的是大写字母 O。",
          en: "Castling in chess notation: O-O is short (kingside) castling and O-O-O is long (queenside) castling, written with capital letters O.",
        }),
      },
      {
        q: t({
          zh: "一盘棋能易位几次？",
          en: "How many times can you castle in a game?",
        }),
        a: t({
          zh: "每一方最多一次。易位以后王已经动过了，不能再易位。",
          en: "At most once per side: after castling the king has moved, so it can't castle again.",
        }),
      },
      {
        q: t({
          zh: "在纸上谈兵上怎么易位？",
          en: "How do I castle on Paper Generals?",
        }),
        a: t({
          zh: "先点王，再点王要去的格子（g1 或 c1，黑方 g8 或 c8），车会自己跳过去。不能易位时，那一格不会出现在王能走的地方。",
          en: "Tap the king, then its target square (g1 or c1; g8 or c8 for Black) and the rook follows by itself. If castling isn't allowed, that square isn't among the king's moves.",
        }),
      },
    ],
  },
} satisfies Dictionary;

export default castlingPage;
