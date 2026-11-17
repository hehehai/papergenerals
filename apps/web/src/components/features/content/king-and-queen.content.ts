import { type Dictionary, insert, t } from "intlayer";

/**
 * /endgames/chess/king-and-queen 王后杀单王 (fourth batch, project
 * threads/50.md; docs/内容页开发.md §7b). Pictures, the replay, puzzles and
 * practice positions: src/content/endgames/king-and-queen.ts. Every
 * "mate in N", "at most 10 moves" and "this move stalemates" was checked
 * in the Lichess tablebase (tablebase.lichess.ovh; record in
 * threads/50-files/tablebase/). Draft, to be reviewed.
 */
const kingAndQueenPage = {
  key: "king-and-queen-page",
  content: {
    meta: {
      title: t({
        zh: "国际象棋王后杀单王：分四步学会，别逼和",
        en: "How to Checkmate with King and Queen",
      }),
      description: t({
        zh: "国际象棋（西洋棋）只剩王和后，怎么将死对方的单王？后走马步跟着王把它赶到边上，再让王过来将死。分四步学会，小心逼和，还能从练习局面直接和电脑下。",
        en: "Learn the king and queen checkmate in four steps: herd the king with the queen a knight's jump away, bring your king, mate — and don't stalemate.",
      }),
      ogAlt: t({
        zh: "王后杀王：白后和白王把黑王逼在棋盘边上",
        en: "King and queen checkmate: the white queen and king trap the black king on the edge",
      }),
    },
    title: t({
      zh: "王后杀单王：分四步学会，千万别逼和",
      en: "How to Checkmate with King and Queen",
    }),
    lead: t({
      zh: "王后杀单王的办法：先用后把对方的王赶到**棋盘边上**——后总是站在离它**一个马步**远的地方，王走一步、后跟一步；王到了边上，后就**停下来**看住它，再把自己的王走过来，最后用后将死。王加后对单王**一定能赢**，双方都走最好的棋，最多 **10 步**。这是国际象棋（台湾叫西洋棋）里孩子们最常下到的残局之一（兵升变成后，就到了这里），可是很多小朋友下到这里，一不小心就**逼和**了。这一页分四步讲，每步一张图，还能看一遍完整的演示，做题，再从练习局面和电脑下。",
      en: "To checkmate with king and queen, drive the enemy king to the **edge of the board** with your queen — keep her **a knight's jump away** from the king and follow it move by move — then **stop the queen** once the king is on the edge, walk your own king over, and mate with the queen. King and queen **always beat a lone king**, in at most **10 moves** with best play. It's one of the endgames beginners reach most often (promote a pawn and you're there), and also the one where most beginners accidentally **stalemate**. This page breaks it into four steps with a picture each, a full replay, puzzles, and positions to play out against the computer.",
    }),
    sections: [
      {
        id: "basics",
        heading: t({
          zh: "王后杀王一定能赢吗？最多几步？",
          en: "Can you always win? How many moves does it take?",
        }),
        paragraphs: [
          t({
            zh: "**一定能赢。**只要后不被对方的王吃掉，王加后一定能将死单王。残局库算过所有局面：双方都走最好的棋，最多 **10 步**就能将死（车王杀单王最多要 16 步）。",
            en: "**Yes, always.** As long as the enemy king can't capture your queen, king and queen always mate a lone king. A tablebase has worked out every position: with best play on both sides, mate takes at most **10 moves** (king and rook can need 16).",
          }),
          t({
            zh: "**只能在边上将死。**王在棋盘中间，后再厉害也将不死它，所以第一件事是把它赶到边上。",
            en: "**Mate happens on the edge.** In the middle of the board even a queen can't mate the king, so the first job is to drive it to an edge.",
          }),
          t({
            zh: "**别浪费步数。**双方各走 50 步都没有吃子、也没有走兵，就是和棋（纸上谈兵会自动判和）。10 步足够了，但追来追去很容易超过 50 步。",
            en: "**Don't waste moves.** After 50 moves by each side with no capture and no pawn move, the game is a draw (Paper Generals declares it automatically). Ten moves is plenty, but chasing the king around can use up fifty.",
          }),
          t({
            zh: "**小心逼和。**后看住的格子太多，对方的王没被将军却一步也走不了，就是逼和，算和棋。后面专门有一节讲。",
            en: "**Watch out for stalemate.** The queen covers so many squares that the enemy king can end up not in check but with no move at all — stalemate, a draw. There's a whole section on it below.",
          }),
        ],
      },
      {
        id: "knight",
        heading: t({
          zh: "第一步：后走到离王一个马步的地方",
          en: "Step 1: put the queen a knight's jump away",
        }),
        paragraphs: [
          t({
            zh: "「马步」就是马从对方王的位置一跳能到的格子。后站在那里，**不会被王吃掉**（离王不挨着），又把王身边一大半的格子都看住了。",
            en: "A knight's jump away means a square a knight could reach from the enemy king. There the queen is **safe from the king** (not next to it) and covers most of the squares around it.",
          }),
          t({
            zh: "图里白后在 d4，黑王在 e6：d5、d6、d7、e5、f6 都被后看住了，黑王只剩打绿点的三个格子。",
            en: "In the diagram the queen on d4 covers d5, d6, d7, e5 and f6 around the king on e6. The king has only the three green-dotted squares left.",
          }),
        ],
      },
      {
        id: "follow",
        heading: t({
          zh: "第二步：王走一步，后跟一步",
          en: "Step 2: the king moves, the queen follows",
        }),
        paragraphs: [
          t({
            zh: "王一动，后就跟着再站到离它**一个马步**的地方，像影子一样。这样王每一步都只能往边上、往角上退，地方越来越小。",
            en: "Each time the king moves, the queen follows to a square **a knight's jump away** again, like a shadow. The king can only retreat towards the edge and the corner, and its room keeps shrinking.",
          }),
          t({
            zh: "图里黑王已经退到 g7，白后跟到 e6：f7、g6、f6、h6、g8 都被看住了，黑王只能去 f8、h8、h7，全在边上。这一步**没有将军**也不要紧：只要后跟住，王就只能往边上退；乱将军反而常常给王让出往回跑的路。",
            en: "In the diagram the king has backed off to g7 and the queen has followed to e6. She covers f7, g6, f6, h6 and g8, so the king can only go to f8, h8 or h7 — all on the edge. There's **no check**, and that's fine: as long as the queen keeps following, the king can only retreat — random checks often just let it run back.",
          }),
        ],
      },
      {
        id: "hold",
        heading: t({
          zh: "第三步：王到了边上，后停下来",
          en: "Step 3: on the edge, stop the queen",
        }),
        paragraphs: [
          t({
            zh: "王一到边上，**后就别再追了**。把后放在**离边线差一行**的那条线上（比如黑王在第 8 横排，后就在第 7 横排），而且离王远一点，王就只能在边线上来回走。",
            en: "As soon as the king reaches the edge, **stop chasing with the queen**. Put her on the line **next to the edge** (if the king is on the 8th rank, the queen goes to the 7th), not too close to the king, and the king can only shuffle along the edge.",
          }),
          t({
            zh: "图里黑王在 h8，白后在 d7 看住了整个第 7 横排，黑王只能在 g8 和 h8 之间走来走去。接下来轮到白王上场：后一动不动，白王一步一步朝黑王走过去。",
            en: "In the diagram the king is on h8 and the queen on d7 holds the whole 7th rank: the king can only step between g8 and h8. Now it's your king's turn: the queen stays put while your king walks towards the black king, one step at a time.",
          }),
          t({
            zh: "**这里最容易逼和。**在上一步，后在 e6、黑王刚退到 h8 的时候，如果按老习惯把后走到离王一个马步的 f7 或 g6，黑王就一格也走不了，又没被将军，逼和！王到了角上，马步法就要停。",
            en: "**This is where stalemate strikes.** One move earlier, with the queen on e6 and the king just arrived on h8, the old habit says “a knight's jump away” — f7 or g6. Either one leaves the king with no square and not in check: stalemate! Once the king is in the corner, stop the knight's-jump trick.",
          }),
        ],
      },
      {
        id: "mate",
        heading: t({
          zh: "第四步：王走过来，将死",
          en: "Step 4: bring your king and mate",
        }),
        paragraphs: [
          t({
            zh: "白王走到离黑王很近的地方（比如黑王在 h8，白王到 f6 或 g6），就可以将死了。白王走到 f6 或 g6 就够了，别走到 f7：黑王在 h8 时，那是逼和。常见的将死有两种样子：",
            en: "When your king gets close (with the black king on h8, your king on f6 or g6), it's time to mate. f6 or g6 is close enough — don't go to f7: with the black king on h8, that's stalemate. There are two common mating pictures:",
          }),
          t({
            zh: "**王后贴脸杀**：后走到对方王旁边将军，自己的王保护着后，对方的王吃不了它（[基本杀法](/checkmates/chess#queen-kiss-mate)里的第一招）。**沿边线将军**：两个王正对着、中间隔一格，后从远处沿着边线将军，像车王杀王那样。",
            en: "**The Queen Kiss**: the queen gives check right next to the king, protected by your king so it can't be taken (the first pattern on [how to checkmate](/checkmates/chess#queen-kiss-mate)). **A check along the edge**: the kings face each other with a square between them and the queen checks along the edge from far away — just like the rook mate.",
          }),
        ],
      },
      {
        id: "replay",
        heading: t({
          zh: "从头到尾看一遍",
          en: "The whole method, move by move",
        }),
        paragraphs: [
          t({
            zh: "下面这盘从后和王都在底线开始，黑方每一步都按残局库走最顽强的应法。白方照着四个步骤走：第 1–3 回合，后走马步把王赶到角上；第 4 回合，后停在第 7 横排；第 5–9 回合，白王走过来；第 10 回合将死。用 ▶ 一步步看，留心每一步黑王还剩几个格子。",
            en: "This game starts with the queen and king on the back rank, and Black defends as stubbornly as the tablebase allows. White follows the four steps: moves 1–3 the queen herds the king into the corner a knight's jump away, move 4 she stops on the 7th rank, moves 5–9 the white king walks over, and move 10 is mate. Step through with ▶ and count the king's squares each time.",
          }),
          t({
            zh: "这样走一共 10 个回合。残局库说从这个局面最快 8 个回合就能将死；四步法慢一点，但好记、不容易出错。熟练以后，不用等后停好，白王可以早一点出发。",
            en: "That's 10 moves in all. The tablebase says the fastest mate from here is 8; the four-step method is a little slower, but easy to remember and hard to get wrong. Once you're comfortable, you can start walking your king earlier.",
          }),
        ],
      },
      {
        id: "stalemate",
        heading: t({ zh: "千万别逼和", en: "Don't stalemate!" }),
        paragraphs: [
          t({
            zh: "**逼和**：对方没有被将军，可是一步合法的棋也走不了，国际象棋里这是**和棋**。（中国象棋正好相反，叫「困毙」，算赢。）王后杀王里逼和特别多，因为后看住的格子太多了。",
            en: "**Stalemate**: your opponent isn't in check but has no legal move. In chess that's a **draw**. (In xiangqi it's the other way round: having no move loses.) It happens a lot with king and queen because the queen covers so many squares.",
          }),
          t({
            zh: "第一张图就是第三步说的陷阱：黑王在 h8，后走到 f7。第二张图是另一种：两个王已经面对面，后走到 c6 想帮忙，结果黑王身边五个格子全被看住，却没被将军。别的逼和陷阱（比如王兵残局里的），见[逼和](/rules/chess/stalemate)一页。",
            en: "The first picture is the trap from step 3: king on h8, queen to f7. The second is another one: the kings are already face to face, and the queen comes to c6 to help — and covers all five squares around the black king without giving check. For other stalemate traps — in king and pawn endings, for example — see our [stalemate](/rules/chess/stalemate) page.",
          }),
          t({
            zh: "对方的王只剩一两个格子的时候，每一步都先问自己：**我走完以后，它还能走吗？**不能走，就必须是将死。下面两道题，还有上面「王后贴脸杀」那道，都有好几步看起来不错，其实是逼和。",
            en: "When the enemy king has only one or two squares left, ask before every move: **After my move, can it still move?** If not, your move must be checkmate. In the two puzzles below — and the Queen Kiss puzzle above — several tempting moves are actually stalemate.",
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
            zh: "看懂了就动手练。下面三个局面从容易到难，点「从这个局面和电脑接着下」，你执白，电脑执黑。最后一个是王后杀王里最难的局面之一：双方都走最好的棋，要整整 10 步。记得数一数自己用了几步。",
            en: "Now try it yourself. The three positions below go from easy to hard. Press “Play on from here against the computer”: you have White, the computer defends with Black. The last one is among the hardest king and queen positions there are — a full 10 moves with best play. Count your moves.",
          }),
        ],
      },
      {
        id: "vs-rook",
        heading: t({
          zh: "王后杀王和车王杀王有什么不同？",
          en: "King and queen vs king and rook",
        }),
        paragraphs: [
          t({
            zh: "**后更快**：后能横竖斜走，最多 10 步就能将死；车只能横竖走，最多要 16 步。**车更不容易逼和**：车看住的格子少，后看住的格子多，所以王后杀王时更要小心逼和。",
            en: "**The queen is faster**: she moves along rows, columns and diagonals, so mate takes at most 10 moves; a rook only moves along rows and columns and can need 16. **The rook stalemates less**: it covers fewer squares, so with the queen you have to watch for stalemate even more carefully.",
          }),
          t({
            zh: "两种杀法的最后一步很像：都是两个王面对面，再沿边线将军。车王杀王用的是「盒子法」，见[车王杀单王](/endgames/chess/king-and-rook)。",
            en: "The finish of the two looks alike: kings face to face, then a check along the edge. For the rook's “box method”, see [king and rook checkmate](/endgames/chess/king-and-rook).",
          }),
        ],
      },
    ],
    figures: {
      knight: {
        caption: t({
          zh: "后在离王一个马步的地方：黑王只剩三个格子",
          en: "The queen a knight's jump away: the king has three squares left",
        }),
        alt: t({
          zh: "白后在 d4，黑王在 e6，后看住的格子打了叉，黑王还能去的三个格子打了绿点",
          en: "The white queen on d4 and the black king on e6; the squares the queen covers are crossed, the three the king can still reach are dotted green",
        }),
      },
      push: {
        caption: t({
          zh: "王退到 g7，后跟到 e6：黑王只能往边上去",
          en: "The king goes to g7, the queen follows to e6: the king can only go to the edge",
        }),
        alt: t({
          zh: "白后在 e6，黑王在 g7，后看住的格子打了叉，f8、h8、h7 打了绿点，白王在远处的 e1",
          en: "The white queen on e6 and the black king on g7; the covered squares are crossed, f8, h8 and h7 are dotted green, the white king far away on e1",
        }),
      },
      hold: {
        caption: t({
          zh: "后停在第 7 横排，白王走过来",
          en: "The queen waits on the 7th rank while the white king walks over",
        }),
        alt: t({
          zh: "黑王在 h8，白后在 d7 看住第 7 横排，黑王只能去 g8，箭头表示白王从 e1 走向 f6",
          en: "The black king on h8, the white queen on d7 holding the 7th rank so the king can only go to g8, and an arrow showing the white king's walk from e1 to f6",
        }),
      },
      mateNext: {
        caption: t({
          zh: "王后贴脸杀：白王保护着后",
          en: "The Queen Kiss: the white king protects the queen",
        }),
        alt: t({
          zh: "将死：黑王在 h8，白后在 g7 将军，白王在 f6 保护白后",
          en: "Checkmate: the black king on h8, the white queen on g7 giving check, protected by the white king on f6",
        }),
      },
      mateEdge: {
        caption: t({
          zh: "两个王面对面，后沿底线将军",
          en: "Kings face to face, the queen checks along the back rank",
        }),
        alt: t({
          zh: "将死：黑王在 e8，白王在 e6，白后在 b8 沿底线将军，黑王身边的格子都打了叉",
          en: "Checkmate: the black king on e8, the white king on e6, the white queen on b8 checking along the back rank, the squares around the black king crossed",
        }),
      },
      stalemateCorner: {
        caption: t({
          zh: "逼和！后走到 f7，黑王没被将军，一步也走不了",
          en: "Stalemate! With the queen on f7 the king isn't in check but can't move",
        }),
        alt: t({
          zh: "逼和：黑王在 h8，白后在 f7，g8、g7、h7 都打了叉，白王在 e1",
          en: "Stalemate: the black king on h8, the white queen on f7, g8, g7 and h7 crossed out, the white king on e1",
        }),
      },
      stalemateEdge: {
        caption: t({
          zh: "逼和！两个王面对面，后走到 c6",
          en: "Stalemate! Kings face to face and the queen on c6",
        }),
        alt: t({
          zh: "逼和：黑王在 d8，白王在 d6，白后在 c6，c8、e8、c7、d7、e7 都打了叉",
          en: "Stalemate: the black king on d8, the white king on d6, the white queen on c6, with c8, e8, c7, d7 and e7 crossed out",
        }),
      },
    },
    replay: {
      title: t({
        zh: "演示：四步法将死（10 个回合）",
        en: "Replay: the four steps in action (10 moves)",
      }),
      alt: t({
        zh: "演示的开始：白后在 d1，白王在 e1，黑王在 e6",
        en: "The start of the replay: the white queen on d1, the white king on e1, the black king on e6",
      }),
    },
    puzzles: {
      next: {
        title: t({
          zh: "试一试：王后贴脸杀",
          en: "Try it: the Queen Kiss",
        }),
        alt: t({
          zh: "试一试：黑王在 d8，白王在 c6，白后在 e6",
          en: "Puzzle: the black king on d8, the white king on c6, the white queen on e6",
        }),
        hint: t({
          zh: "后走到黑王旁边将军，而且要让白王保护着它。",
          en: "Move the queen next to the black king with check, on a square your king protects.",
        }),
      },
      edge: {
        title: t({
          zh: "试一试：将死它，别逼和",
          en: "Try it: mate, don't stalemate",
        }),
        alt: t({
          zh: "试一试：黑王在 a8，白王在 a6，白后在 h2",
          en: "Puzzle: the black king on a8, the white king on a6, the white queen on h2",
        }),
        hint: t({
          zh: "白王已经看住了 a7 和 b7，只差底线。从远处沿着底线将军。",
          en: "Your king already covers a7 and b7; only the back rank is left. Check along it from far away.",
        }),
      },
      corner: {
        title: t({
          zh: "试一试：王已经到了，乱走就逼和",
          en: "Try it: your king is there — careless moves stalemate",
        }),
        alt: t({
          zh: "试一试：黑王在 a8，白王在 c6，白后在 c7",
          en: "Puzzle: the black king on a8, the white king on c6, the white queen on c7",
        }),
        hint: t({
          zh: "白王怎么走都是逼和。后走到黑王旁边，让白王保护它。",
          en: "Every king move stalemates. Put the queen right next to the black king, where your king protects her.",
        }),
      },
    },
    practice: {
      easy: {
        title: t({
          zh: "练习 1：后已经停好了",
          en: "Practice 1: the queen is in place",
        }),
        text: t({
          zh: "后看住了第 7 横排，把白王走过去，再将死。",
          en: "The queen holds the 7th rank. Walk your king over, then mate.",
        }),
      },
      middle: {
        title: t({
          zh: "练习 2：王在角上，小心逼和",
          en: "Practice 2: king in the corner — careful!",
        }),
        text: t({
          zh: "黑王刚退到角上，后在 e6，就是第三步说的那个局面。后走 f7 或 g6 都是逼和。",
          en: "The king has just reached the corner and the queen is on e6 — the position from step 3. Qf7 and Qg6 both stalemate.",
        }),
      },
      longest: {
        title: t({
          zh: "练习 3：最难的局面之一",
          en: "Practice 3: one of the hardest",
        }),
        text: t({
          zh: "黑王在中间，白王在角上。先用后把它赶到边上。",
          en: "The black king is in the middle, your king in the corner. Herd it to the edge with the queen first.",
        }),
      },
      fastest: insert(
        t({
          zh: "双方都走最好的棋：最快 {{n}} 步将死",
          en: "With perfect play on both sides: mate in {{n}}",
        })
      ),
      alt: t({
        zh: "练习局面：白方先走，白方有王和后，黑方只有一个王",
        en: "Practice position: White to move with king and queen against a lone king",
      }),
    },
    answerLabel: t({ zh: "答案", en: "Answer" }),
    hintLabel: t({ zh: "提示", en: "Hint" }),
    quick: [
      {
        q: t({
          zh: "王后杀王最多要几步？",
          en: "How many moves does king and queen vs king take?",
        }),
        a: t({
          zh: "双方都走最好的棋，最多 10 步，这是残局库算出来的。",
          en: "At most 10 moves with best play on both sides — the tablebase has checked every position.",
        }),
      },
      {
        q: t({
          zh: "王后杀王一定能赢吗？",
          en: "Is king and queen against king always a win?",
        }),
        a: t({
          zh: "一定能赢，只要后不被对方的王吃掉，也不走成逼和。",
          en: "Yes — as long as the enemy king can't capture your queen and you don't stalemate.",
        }),
      },
      {
        q: t({
          zh: "后为什么要站在离王一个马步的地方？",
          en: "Why put the queen a knight's jump away from the king?",
        }),
        a: t({
          zh: "那里王吃不到后，后又看住了王身边一大半的格子，王只能往边上退。王到了角上就别再用这一招，会逼和。",
          en: "There the king can't capture her, and she covers most of the squares around it, so it can only retreat towards the edge. Stop once the king reaches the corner, or you'll stalemate.",
        }),
      },
      {
        q: t({
          zh: "能只用后、不用王将死吗？",
          en: "Can the queen checkmate without the king's help?",
        }),
        a: t({
          zh: "不能。对单王时，后一个子将不死它，最后总要自己的王过来帮忙。",
          en: "No. Against a lone king the queen can't mate by herself; your own king always has to come and help.",
        }),
      },
      {
        q: t({
          zh: "王后杀王为什么容易逼和？",
          en: "Why is stalemate so common with king and queen?",
        }),
        a: t({
          zh: "后看住的格子太多，对方的王被逼到角上或边上以后，后随便一走就可能让它一格也动不了，又没将军。",
          en: "The queen covers so many squares that, once the king is on the edge or in a corner, one careless queen move can leave it without a square — and not in check.",
        }),
      },
      {
        q: t({
          zh: "下了 50 步还没将死会怎样？",
          en: "What if I can't mate within 50 moves?",
        }),
        a: t({
          zh: "双方各走 50 步没有吃子、没有走兵，就是和棋，纸上谈兵会自动判和。按四步法走，一般十几步就够了，离 50 步还远。",
          en: "After 50 moves by each side without a capture or a pawn move, the game is a draw, and Paper Generals declares it automatically. The four-step method usually needs a dozen moves or so — nowhere near fifty.",
        }),
      },
    ],
    next: {
      heading: t({ zh: "接下来", en: "What next" }),
      paragraphs: [
        t({
          zh: "学会了后，再学[车王杀单王](/endgames/chess/king-and-rook)：慢一点，但道理一样。将死的各种样子在[国际象棋基本杀法](/checkmates/chess)里有 10 招，逼和的规则在[国际象棋规则](/rules/chess#check)里。",
          en: "Next, learn the [king and rook checkmate](/endgames/chess/king-and-rook): slower, but the same idea. Ten common mating pictures are on [how to checkmate](/checkmates/chess), and the stalemate rule is in [how to play chess](/rules/chess#check).",
        }),
        t({
          zh: "残局里吃子常靠[串击](/tactics/chess/skewer)，先把对方的后吃掉，就能进入王后杀王。想下一整盘？去[和电脑下一盘](/ai)，或者先上[国际象棋入门课](/learn/chess)。每天还有一道[每日一题](/puzzles#chess)。",
          en: "In endgames, a [skewer](/tactics/chess/skewer) often wins the enemy queen — and leaves you exactly here. Ready for a whole game? [Play the computer](/ai), or start with the [chess lesson](/learn/chess). There's a [daily puzzle](/puzzles#chess) every day, too.",
        }),
      ],
    },
  },
} satisfies Dictionary;

export default kingAndQueenPage;
