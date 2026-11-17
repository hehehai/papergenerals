import { type Dictionary, insert, t } from "intlayer";

/**
 * /endgames/chess/king-and-rook 车王杀单王（盒子法）, with king and queen
 * (docs/内容页开发.md). Pictures, puzzles and practice positions:
 * src/content/endgames/king-and-rook.ts. Every "N moves" and "the computer's
 * best move" was checked in the tablebases (tablebase.lichess.ovh, record in
 * threads/33-files/engine/); "at most 16 / 10 moves" is the known maximum
 * (en.wikipedia 「Checkmate」 § Basic checkmates, and the tablebases). Draft,
 * to be reviewed (threads/33.md).
 */
const kingAndRookPage = {
  key: "king-and-rook-page",
  content: {
    meta: {
      title: t({
        zh: "车王杀单王：盒子法一步步学",
        en: "How to Checkmate with King and Rook",
      }),
      description: t({
        zh: "国际象棋（西洋棋）只剩车和王，怎么将死对方的王？用「盒子法」四步学会，小心别逼和；附王后杀王，还能从练习局面直接和电脑下。",
        en: "Learn the king and rook checkmate step by step with the box method, plus king and queen, stalemate traps and positions to practise against the computer.",
      }),
      ogAlt: t({
        zh: "车王杀单王：车把黑王关在盒子里",
        en: "King and rook checkmate: the rook keeps the black king in a box",
      }),
    },
    title: t({
      zh: "车王杀单王：盒子法",
      en: "How to Checkmate with King and Rook",
    }),
    lead: t({
      zh: "王车杀单王的办法：用车把对方的王圈在一个「盒子」里，一步步把盒子缩小，再把自己的王走过来顶住它（多半是两个王面对面、中间隔一格），在棋盘边上用车将死。王车对单王**一定能赢**，双方都走最好的着法时最多 16 步。国际象棋（台湾叫西洋棋）常常下到只剩这几个子，可是很多小朋友赶来赶去，走了几十步也没将死，最后还逼和了。这一页把这个好记的**盒子法**分成四步讲，学会以后，还可以直接从下面的局面和电脑下，练到熟。最后一节讲**王后杀王**，更快，但更容易逼和。",
      en: "To checkmate with king and rook, use the rook to fence the enemy king into a box, make the box smaller step by step, bring your own king up against it (usually face to face, one square apart), and mate with the rook on the edge of the board. King and rook **always beat a lone king**: with best play on both sides it takes at most 16 moves. Games often come down to exactly this, yet many players chase the king around for dozens of moves without mating it, and some end up in stalemate. This page teaches that easy-to-remember **box method** in four steps; then practise against the computer straight from the positions below. The last section covers **king and queen**, which is faster but even easier to stalemate.",
    }),
    sections: [
      {
        id: "basics",
        heading: t({ zh: "先知道这几件事", en: "A few things first" }),
        paragraphs: [
          t({
            zh: "**一定能赢**：只要车不被对方的王吃掉，王加车一定能将死单王。双方都走最好的棋，最多 **16 步**就能将死。",
            en: "**It's always a win**: as long as the enemy king can't capture your rook, king and rook always beat a lone king. With best play on both sides, mate takes at most **16 moves**.",
          }),
          t({
            zh: "**别浪费步数**：双方各走 50 步都没有吃子、也没有走兵，就是和棋（纸上谈兵会自动判和）。16 步虽然够用，可是乱追一通，很容易就过了 50 步。",
            en: "**Don't waste moves**: after 50 moves by each side with no capture and no pawn move, the game is a draw (Paper Generals declares it automatically). Sixteen moves is plenty, but aimless chasing can easily use up fifty.",
          }),
          t({
            zh: "**只能在边上将死**：王在棋盘中间，一个车将不死它。所以目标是把对方的王赶到**边线**上，最后摆成下面两种样子之一：两个王正对着、中间隔一格，车沿着边线将军；或者王在角上，你的王堵住它的出路。",
            en: "**Mate happens on the edge**: in the middle of the board a single rook can't mate a king. So the goal is to drive the enemy king to an **edge** and reach one of the two pictures below: the kings face each other with one square between them and the rook checks along the edge, or the king is in a corner and your king blocks its way out.",
          }),
        ],
      },
      {
        id: "box",
        heading: t({
          zh: "第一步：用车做一个盒子",
          en: "Step 1: build a box with the rook",
        }),
        paragraphs: [
          t({
            zh: "车能看住一整条横线和一整条竖线。把车放在离对方王**不远、但不挨着**的地方，这两条线就围出一个长方形，对方的王出不去。我们把它叫做**盒子**。",
            en: "A rook controls a whole row and a whole column. Put it **near the enemy king but not next to it**, and those two lines fence in a rectangle the king can't leave. We call it the **box**.",
          }),
          t({
            zh: "图里白车在 d4：d 线和第 4 横线围出了右上角的绿色盒子，黑王怎么走都只能在里面。盒子越小，黑王越没地方去。",
            en: "In the diagram the rook on d4 controls the d-file and the 4th rank, fencing in the green box in the top right corner. Wherever the black king goes, it stays inside. The smaller the box, the less room the king has.",
          }),
        ],
      },
      {
        id: "king",
        heading: t({
          zh: "第二步：让王走过来帮忙",
          en: "Step 2: bring your king",
        }),
        paragraphs: [
          t({
            zh: "一个车自己赶不动王，要你的王来帮忙。把王朝车和对方的王走过去，**走到车旁边，保护车**。图里白王从远处走到了 e3，紧挨着 d4 的车：这时黑王就算走到车旁边，也不敢吃它。",
            en: "A rook can't drive the king on its own; your king has to help. Walk it towards the rook and the enemy king until it **stands next to the rook and protects it**. In the diagram the white king has come over to e3, right beside the rook on d4: even if the black king comes next to the rook, it can't take it.",
          }),
          t({
            zh: "王走过来的这几步里，车不用动，盒子还在。要是对方的王跑到车旁边、你的王又还没到，就把车沿着它的线**挪远一点**，别让它被吃掉。",
            en: "While your king walks over, the rook stays put and the box stays shut. If the enemy king comes next to the rook before your king arrives, slide the rook **farther away** along its line so it can't be taken.",
          }),
        ],
      },
      {
        id: "shrink",
        heading: t({
          zh: "第三步：把盒子变小",
          en: "Step 3: make the box smaller",
        }),
        paragraphs: [
          t({
            zh: "车有了王保护，就可以往前挪一格，把盒子变小。图里白车从 d4 走到 e4：盒子从 16 个格子变成了 12 个。黑王走到 f5 挨着车也不怕，因为 e3 的王保护着它。",
            en: "Once the king protects the rook, the rook can step one line closer and shrink the box. In the diagram the rook moves from d4 to e4: the box goes from 16 squares to 12. If the black king steps to f5, next to the rook, it still can't take it — the king on e3 protects it.",
          }),
          t({
            zh: "电脑查了残局库：在这个局面，Re4 正是最快将死的走法之一。以后就这样重复：**王跟上、保护车，车再往前挪一格**，盒子一次比一次小，黑王被一点点挤到边上。",
            en: "We checked this position in a tablebase (a database of perfect play): Re4 is one of the fastest ways to mate. From here, just repeat: **king follows and protects the rook, rook steps closer**, and the box keeps shrinking until the black king is squeezed onto the edge.",
          }),
          t({
            zh: "每次挪车之前问自己两件事：**车会不会被吃掉？对方还有没有棋可走？**",
            en: "Before every rook move, ask two questions: **Can the rook be captured? Will my opponent still have a move?**",
          }),
        ],
      },
      {
        id: "wait",
        heading: t({
          zh: "第四步：王到了边上，等一步",
          en: "Step 4: on the edge, wait a move",
        }),
        paragraphs: [
          t({
            zh: "黑王被关在最后一排了。现在要等它走到**你的王正对面**（中间隔一格），车一将军就是将死。图里两个王没有正对着：白王在 e6，黑王在 f8。这时用车将军没用，黑王会往旁边溜。",
            en: "The black king is now stuck on the back row. You want it to stand **right opposite your king** (one square between them): then a rook check is mate. In the diagram the kings aren't facing: the white king is on e6, the black king on f8. Checking now does nothing — the king just steps sideways.",
          }),
          t({
            zh: "办法是**等一步**：车沿着第 7 排随便挪一格（比如 Ra7–b7），盒子不变，轮到黑王自己走。它走到 e8，正对着白王，Rb8 将死；它躲到 g8，白王跟到 f6，它很快就没地方躲了。残局库说，从这个局面最快 4 步将死，Rb7 正是最快的走法之一。",
            en: "The trick is to **wait**: slide the rook one square along the 7th rank (Ra7–b7, say). The box stays the same, and now Black has to move. If the king goes to e8, facing your king, Rb8 is mate; if it hides on g8, your king follows to f6 and the king soon runs out of room. The tablebase says this position is mate in 4, and Rb7 is one of the fastest moves.",
          }),
        ],
      },
      {
        id: "mate",
        heading: t({ zh: "最后一步：将死", en: "The last step: checkmate" }),
        paragraphs: [
          t({
            zh: "两个王正对着、中间隔一格，车沿着边线将军：对方的王往前的三个格子被你的王看住，左右两格被车看住，这就是将死。做做下面这道题。",
            en: "Kings facing with a square between them, rook checking along the edge: your king covers the three squares in front of the enemy king, the rook covers the edge. That's mate. Try it below.",
          }),
        ],
      },
      {
        id: "stalemate",
        heading: t({ zh: "千万别逼和", en: "Don't stalemate!" }),
        paragraphs: [
          t({
            zh: "**逼和**：对方没有被将军，可是一步棋也走不了。国际象棋里这是**和棋**，你辛辛苦苦赢来的棋就这样没了。（中国象棋正好相反，叫「困毙」，算赢。）",
            en: "**Stalemate**: your opponent isn't in check but has no legal move. In chess that's a **draw**, and your hard-earned win is gone. (In xiangqi it's the other way round: having no move loses.)",
          }),
          t({
            zh: "最常见的样子在角上：图里白车走到 b7，挨着黑王，又有白王保护。看起来很凶，可是黑王没被将军，a7、b8 都被看住，自己又不能吃车——一步也走不了，逼和！",
            en: "The classic case is in the corner. In the diagram the rook has gone to b7, right next to the black king and protected by the white king. It looks strong, but the king isn't in check, a7 and b8 are covered, and it can't take the rook — no move at all: stalemate!",
          }),
          t({
            zh: "对方的王只剩一两个格子的时候，每一步都要先想：**我走完以后，它还能走吗？**不能走，就必须是将死。",
            en: "When the enemy king has only one or two squares left, think before every move: **After my move, can it still move?** If not, your move must be checkmate.",
          }),
        ],
      },
      {
        id: "practice",
        heading: t({
          zh: "和电脑接着下",
          en: "Practise against the computer",
        }),
        paragraphs: [
          t({
            zh: "看懂了就动手练。下面三个局面从容易到难，点「从这个局面和电脑接着下」，你执白，电脑执黑，看你几步能将死它。将不死也没关系，多试几次，记得数一数步数。",
            en: "Now try it yourself. The three positions below go from easy to hard. Press “Play on from here against the computer”: you have White, the computer defends with Black. See how many moves you need. If you don't manage it, just try again — and count your moves.",
          }),
        ],
      },
      {
        id: "queen",
        heading: t({
          zh: "王后杀王：更快，也更容易逼和",
          en: "King and queen: faster, and easier to stalemate",
        }),
        paragraphs: [
          t({
            zh: "后比车厉害，王后杀王更快：双方都走最好的棋，最多 **10 步**就能将死。办法和盒子法一样，先用后把王关小，再让自己的王过来帮忙。",
            en: "The queen is stronger than a rook, so king and queen mate faster: with best play, at most **10 moves**. The plan is the same as the box method — shut the king in with the queen, then bring your own king to help.",
          }),
          t({
            zh: "好用的一招：把后放在离对方王**一个「马步」远**的地方（就是马从王那里一跳能到的格子）。图里白后在 d4，黑王在 e6：黑王身边只剩打绿点的三个格子。王往哪边走，后就跟着再站到一个马步远的地方，把它一路赶到边上。",
            en: "A handy trick: put the queen **a knight's jump away** from the enemy king (a square a knight could reach from the king). In the diagram the queen on d4 leaves the king on e6 only the three green-dotted squares. Wherever the king goes, move the queen to a knight's jump away again, and herd it to the edge.",
          }),
          t({
            zh: "王到了边上，**后就别再追了**，先把自己的王走过来，最后用「王后贴脸」或者在边线上将军将死。因为后看得太多，这时候最容易逼和：图里白后在 b6，黑王在角上，没被将军，却一格也走不了。分四步讲的王后杀王、完整演示和更多练习，见[王后杀单王](/endgames/chess/king-and-queen)。",
            en: "Once the king is on the edge, **stop chasing with the queen** and bring your own king, then mate with the queen right next to the king (protected by your king) or with a check along the edge. Because the queen covers so much, this is exactly when stalemate happens: in the diagram the queen on b6 leaves the cornered king not in check — and without a single square. The full king and queen method in four steps, with a replay and more practice, is on [king and queen checkmate](/endgames/chess/king-and-queen).",
          }),
        ],
      },
      {
        id: "next",
        heading: t({ zh: "接下来", en: "What next" }),
        paragraphs: [
          t({
            zh: "两个车一起赶王更简单，叫「梯子杀」；车和别的子配合的杀法，在[国际象棋基本杀法](/checkmates/chess)里有 10 招，每招一道题。逼和的规则在[国际象棋规则](/rules/chess#check)里写得最清楚。",
            en: "Two rooks together are even easier — the ladder mate; that and nine more patterns, each with a puzzle, are in [how to checkmate: 10 patterns](/checkmates/chess). The stalemate rule is explained in [how to play chess](/rules/chess#check).",
          }),
          t({
            zh: "想下一整盘？去[和电脑下一盘](/ai)，或者先上[国际象棋入门课](/learn/chess)。每天还有一道[每日一题](/puzzles)。",
            en: "Ready for a whole game? [Play the computer](/ai), or start with the [chess lesson](/learn/chess). There's also a [daily puzzle](/puzzles) every day.",
          }),
        ],
      },
    ],
    figures: {
      mateEdge: {
        caption: t({
          zh: "边线上的将死：两个王正对着，车沿边线将军",
          en: "Mate on the edge: the kings face each other, the rook checks along the edge",
        }),
        alt: t({
          zh: "边线上的将死：黑王在底线，白王在它正对面隔一格，白车沿底线将军",
          en: "Mate on the edge: the black king on the back row, the white king right opposite it, the white rook checking along the back row",
        }),
      },
      mateCorner: {
        caption: t({
          zh: "角上的将死：白王堵住黑王的出路",
          en: "Mate in the corner: the white king blocks the way out",
        }),
        alt: t({
          zh: "角上的将死：黑王在角上，白王在斜前方，白车沿底线将军",
          en: "Mate in the corner: the black king in the corner, the white king diagonally in front of it, the white rook checking along the back row",
        }),
      },
      box: {
        caption: t({
          zh: "车在 d4，围出绿色的盒子，黑王出不去",
          en: "The rook on d4 fences in the green box; the black king can't get out",
        }),
        alt: t({
          zh: "盒子法：白车在 d4，右上角 e5 到 h8 涂成绿色，黑王在盒子里，白王在远处",
          en: "The box: the white rook on d4, squares e5 to h8 shaded green with the black king inside, the white king far away",
        }),
      },
      king: {
        caption: t({
          zh: "白王走到 e3，保护着车",
          en: "The white king has come to e3 and protects the rook",
        }),
        alt: t({
          zh: "白王走到 e3，挨着 d4 的白车，黑王还在绿色盒子里",
          en: "The white king on e3 next to the rook on d4; the black king is still in the green box",
        }),
      },
      shrink: {
        caption: t({
          zh: "Re4：盒子从 16 格变成 12 格",
          en: "Re4: the box shrinks from 16 squares to 12",
        }),
        alt: t({
          zh: "白车从 d4 走到 e4，绿色盒子缩小到 f5 到 h8，白王在 e3 保护车",
          en: "The rook moves from d4 to e4 and the green box shrinks to f5–h8; the king on e3 protects the rook",
        }),
      },
      wait: {
        caption: t({
          zh: "两个王没正对着：车沿第 7 排等一步",
          en: "The kings aren't facing: the rook waits one move along the 7th rank",
        }),
        alt: t({
          zh: "黑王在 f8，白王在 e6，白车在 a7，箭头表示车走到 b7 等一步",
          en: "The black king on f8, the white king on e6, the white rook on a7, with an arrow showing the waiting move to b7",
        }),
      },
      stalemate: {
        caption: t({
          zh: "逼和！黑王没被将军，却一步也走不了",
          en: "Stalemate! The black king isn't in check but has no move",
        }),
        alt: t({
          zh: "逼和：黑王在 a8，白车在 b7 有白王保护，a7 和 b8 都打了叉",
          en: "Stalemate: the black king on a8, the white rook on b7 protected by the white king, a7 and b8 crossed out",
        }),
      },
      queenBox: {
        caption: t({
          zh: "后在一个马步远的地方：黑王只剩三个格子",
          en: "The queen a knight's jump away: the king has three squares left",
        }),
        alt: t({
          zh: "白后在 d4，黑王在 e6，后看住的格子打了叉，黑王还能去的三个格子打了绿点",
          en: "The white queen on d4 and the black king on e6; the squares the queen covers are crossed, the three the king can still reach are dotted green",
        }),
      },
      queenStalemate: {
        caption: t({
          zh: "王后的逼和：后在 b6，黑王一步也走不了",
          en: "Queen stalemate: with the queen on b6 the king can't move",
        }),
        alt: t({
          zh: "逼和：黑王在 a8，白后在 b6，没有将军，a7、b7、b8 都被看住",
          en: "Stalemate: the black king on a8, the white queen on b6, no check, and a7, b7 and b8 all covered",
        }),
      },
    },
    puzzles: {
      mate: {
        title: t({
          zh: "试一试：一步将死",
          en: "Try it: mate in one",
        }),
        alt: t({
          zh: "试一试：两个王在 e 线上正对着，白车在 b7",
          en: "Puzzle: the kings face each other on the e-file, the white rook on b7",
        }),
        hint: t({
          zh: "两个王已经正对着了，车沿着竖线走到底线。",
          en: "The kings are already facing — run the rook up to the back row.",
        }),
      },
      rookStalemate: {
        title: t({
          zh: "试一试：将死它，别逼和",
          en: "Try it: mate, don't stalemate",
        }),
        alt: t({
          zh: "试一试：黑王在 a8，白王在 c7，白车在 b1",
          en: "Puzzle: the black king on a8, the white king on c7, the white rook on b1",
        }),
        hint: t({
          zh: "别把车贴到王身边（那是逼和），从远处沿着边线将军。",
          en: "Don't put the rook next to the king (that's stalemate) — check along the edge from far away.",
        }),
      },
      queenStalemate: {
        title: t({
          zh: "试一试：王后将死，别逼和",
          en: "Try it: queen mate, not stalemate",
        }),
        alt: t({
          zh: "试一试：黑王在 a8，白王在 b6，白后在 f4",
          en: "Puzzle: the black king on a8, the white king on b6, the white queen on f4",
        }),
        hint: t({
          zh: "白王已经看住了 a7 和 b7，后沿着底线将军就行。",
          en: "Your king already covers a7 and b7 — a queen check along the back row does it.",
        }),
      },
    },
    practice: {
      easy: {
        title: t({ zh: "练习 1：快到边了", en: "Practice 1: nearly there" }),
        text: t({
          zh: "黑王已经在底线上。先等一步，再将死。",
          en: "The black king is already on the back row. Wait a move, then mate.",
        }),
      },
      middle: {
        title: t({
          zh: "练习 2：盒子已经搭好",
          en: "Practice 2: the box is built",
        }),
        text: t({
          zh: "车和王都就位了，接着把盒子变小。",
          en: "Rook and king are in place — now shrink the box.",
        }),
      },
      full: {
        title: t({ zh: "练习 3：从头开始", en: "Practice 3: from scratch" }),
        text: t({
          zh: "黑王在棋盘中间，先用车做一个盒子。",
          en: "The black king is in the middle — start by building a box.",
        }),
      },
      queen: {
        title: t({ zh: "练习 4：王后杀王", en: "Practice 4: king and queen" }),
        text: t({
          zh: "先用后把王赶到边上，再让自己的王过来。",
          en: "Herd the king to the edge with the queen, then bring your own king.",
        }),
      },
      /** «最快 N 步能将死» under each practice position. */
      fastest: insert(
        t({
          zh: "双方都走最好的棋：最快 {{n}} 步将死",
          en: "With perfect play on both sides: mate in {{n}}",
        })
      ),
      alt: insert(
        t({
          zh: "练习局面：白方先走，白方有王和{{piece}}，黑方只有一个王",
          en: "Practice position: White to move with king and {{piece}} against a lone king",
        })
      ),
      rook: t({ zh: "车", en: "rook" }),
      queenPiece: t({ zh: "后", en: "queen" }),
    },
    answerLabel: t({ zh: "答案", en: "Answer" }),
    hintLabel: t({ zh: "提示", en: "Hint" }),
  },
} satisfies Dictionary;

export default kingAndRookPage;
