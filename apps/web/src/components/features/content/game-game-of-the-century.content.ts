import { type Dictionary, t } from "intlayer";

/**
 * /games/chess/game-of-the-century 世纪之局 (docs/内容页开发.md; data:
 * src/content/games/chess/game-of-the-century.ts). Facts from Wikipedia
 * 「Game of the Century (chess)」 and 「Bobby Fischer」, Edward Winter's
 * Chess Notes, Chess.com and Frank Brady (ChessBase excerpt). Judgements
 * of moves were checked with Stockfish 18 (#15 review, threads/15-reports).
 * Pages say "the computer", never "our engine", and give no scores.
 */
const gameGameOfTheCenturyPage = {
  key: "game-game-of-the-century-page",
  content: {
    meta: {
      title: t({
        zh: "世纪之局：13 岁的费舍尔弃后取胜（1956）",
        en: "The Game of the Century: Fischer at 13",
      }),
      description: t({
        zh: "1956 年，13 岁的鲍比·费舍尔在纽约执黑战胜美国大师伯恩，这盘棋被称为「世纪之局」。回放全局，看他怎样把马跳到边上、不救自己的后，最后一路将军把白王将死。",
        en: "In 1956, 13-year-old Bobby Fischer beat the American master Donald Byrne with a famous queen sacrifice. Replay the Game of the Century move by move.",
      }),
      ogAlt: t({
        zh: "世纪之局的最后局面：黑车在 c2 将死白王",
        en: "The final position of the Game of the Century: the black rook mates on c2",
      }),
    },
    title: t({ zh: "世纪之局", en: "The Game of the Century" }),
    subtitle: t({
      zh: "13 岁的费舍尔和他的弃后",
      en: "Bobby Fischer, age 13, and his queen sacrifice",
    }),
    lead: t({
      zh: "**这是国际象棋史上最有名的对局之一。**1956 年，13 岁的美国少年鲍比·费舍尔在纽约的一次邀请赛上执黑，战胜了美国最强的大师之一唐纳德·伯恩。他先把马跳到棋盘边上，后来又故意不救自己的后，最后用车、象、马配合，一路将军把白王将死。这一页只细讲几个关键的地方，其余的看回放就好。",
      en: "**This is one of the most famous games in chess history.** In 1956, in New York, a 13-year-old American boy named Bobby Fischer took the black pieces against Donald Byrne, one of the strongest masters in the country — and won. He jumped a knight to the edge of the board, let his own queen be captured on purpose, and then chased the white king with rook, bishops and knight until it was checkmated. This page explains the key moments; the replay shows every move.",
    }),
    facts: {
      title: t({ zh: "这盘棋的档案", en: "The game at a glance" }),
      rows: [
        {
          label: t({ zh: "白方", en: "White" }),
          value: t({
            zh: "唐纳德·伯恩（Donald Byrne，美国大师）",
            en: "Donald Byrne (USA, one of the country's leading masters)",
          }),
        },
        {
          label: t({ zh: "黑方", en: "Black" }),
          value: t({
            zh: "鲍比·费舍尔（Bobby Fischer，美国，当时 13 岁）",
            en: "Bobby Fischer (USA, then 13)",
          }),
        },
        {
          label: t({ zh: "时间", en: "When" }),
          value: t({ zh: "1956 年 10 月 17 日", en: "17 October 1956" }),
        },
        {
          label: t({ zh: "地点", en: "Where" }),
          value: t({
            zh: "美国纽约，马歇尔国际象棋俱乐部",
            en: "Marshall Chess Club, New York",
          }),
        },
        {
          label: t({ zh: "比赛", en: "Event" }),
          value: t({
            zh: "第三届罗森瓦尔德杯（Rosenwald Trophy）邀请赛",
            en: "The third Rosenwald Trophy tournament (by invitation)",
          }),
        },
        {
          label: t({ zh: "开局", en: "Opening" }),
          value: t({ zh: "格林菲尔德防御", en: "Grünfeld Defence" }),
        },
        {
          label: t({ zh: "结果", en: "Result" }),
          value: t({
            zh: "黑胜，第 41 步将死",
            en: "Black wins by checkmate on move 41",
          }),
        },
      ],
    },
    replay: {
      heading: t({ zh: "先看一遍", en: "Watch it first" }),
      intro: t({
        zh: "点 ▶ 一步一步看，或者点「自动播放」。这盘棋有 41 个回合，最精彩的是第 11 步、第 17 步，还有最后几步。看到哪一步都可以点「从这个局面和电脑接着下」。",
        en: "Step through with ▶, or press Play. The game is 41 moves long; the big moments are move 11, move 17 and the last few moves. At any move you can press “Play on from here against the computer”.",
      }),
      alt: t({
        zh: "国际象棋开局局面，回放从这里开始",
        en: "The chess starting position, where the replay begins",
      }),
    },
    sections: [
      {
        id: "story",
        heading: t({
          zh: "故事：一个 13 岁的孩子",
          en: "The story: a boy of thirteen",
        }),
        paragraphs: [
          t({
            zh: "鲍比·费舍尔 1943 年 3 月 9 日生在美国芝加哥。6 岁那年，他和姐姐照着一副棋盒里附的说明书，自己学会了下国际象棋。1956 年 7 月，他拿到了美国少年冠军；这年 10 月，他又被邀请参加在纽约举行的罗森瓦尔德杯——只请美国最强的 12 位棋手。",
            en: "Bobby Fischer was born in Chicago on 9 March 1943. When he was six, he and his sister learned chess on their own, from the instructions that came with a chess set. In July 1956 he won the US Junior Championship, and that October he was invited to the Rosenwald Trophy in New York, a tournament for the twelve best players in the country.",
          }),
          t({
            zh: "他在这次比赛里的总成绩并不突出。可是在马歇尔国际象棋俱乐部的这一盘里，他的对手是唐纳德·伯恩——当时美国最强的大师之一，比他大十多岁——这盘棋却让所有人都记住了这个孩子。",
            en: "His overall score in the tournament was nothing special. But one game, played at the Marshall Chess Club against Donald Byrne — one of America's leading masters and more than ten years older than Bobby — made everyone remember his name.",
          }),
          t({
            zh: "棋评家汉斯·克莫赫（Hans Kmoch）在 1956 年 12 月的美国杂志《国际象棋评论》（Chess Review）上发表了这盘棋，叫它「世纪之局」（也有人译作「世纪对局」）。他是拿它和历史上其他「神童」下的棋相比，说它能和最好的那些放在一起。后来，费舍尔 14 岁拿到全美冠军，15 岁成为当时世界上最年轻的特级大师，1972 年成为世界冠军。想认识更多像费舍尔一样少年成名的天才棋手，可以看看[国际象棋神童](/players/chess-prodigies)。",
            en: "The writer Hans Kmoch published the game in the American magazine Chess Review in December 1956 and called it “The Game of the Century”. He was comparing it with games by other child prodigies, and said it matched the best of them. Fischer went on to win the US Championship at 14, at 15 became the youngest grandmaster the world had yet seen, and was world champion in 1972. To meet more young stars like Fischer, read our [chess prodigies](/players/chess-prodigies) guide.",
          }),
        ],
      },
      {
        id: "opening",
        heading: t({ zh: "第 1–10 步：开局", en: "Moves 1–10: the opening" }),
        paragraphs: [
          t({
            zh: "**1.Nf3 Nf6 2.c4 g6 3.Nc3 Bg7 4.d4 O-O 5.Bf4 d5**：费舍尔用的开局叫「**格林菲尔德防御**」。它的想法是：先让白方用兵占住中心，再用斜线上的象和马从侧面去打这些中心兵。黑方第 4 步就已经王车易位，王很安全。",
            en: "**1.Nf3 Nf6 2.c4 g6 3.Nc3 Bg7 4.d4 O-O 5.Bf4 d5** — Fischer chose the **Grünfeld Defence**. The idea is to let White build a big pawn centre, then attack those pawns from the side with the bishop on the long diagonal and the knights. Black has already castled on move 4, so his king is safe.",
          }),
          t({
            zh: "**6.Qb3 dxc4 7.Qxc4 c6 8.e4 Nbd7 9.Rd1 Nb6 10.Qc5 Bg4**：白方的中心兵看起来很漂亮，可白后已经走了三次，王还站在 e1，f1 的象一步都没动。下棋有一条老规矩：开局先把子都走出来，把王放到安全的地方。白方在这一点上落后了。",
            en: "**6.Qb3 dxc4 7.Qxc4 c6 8.e4 Nbd7 9.Rd1 Nb6 10.Qc5 Bg4** — White's centre looks impressive, but the white queen has already moved three times, the king is still on e1 and the bishop on f1 hasn't moved at all. An old rule says: in the opening, bring your pieces out and get your king to safety. White is falling behind on both.",
          }),
        ],
      },
      {
        id: "na4",
        heading: t({
          zh: "第 11–17 步：马跳到边上",
          en: "Moves 11–17: a knight on the edge",
        }),
        paragraphs: [
          t({
            zh: "**11.Bg5?**：白象又走了一步（它第 5 步已经走过一次）。电脑在这里更想走 11.Be2，先出子，再易位。走了 11.Bg5 以后，白方原来那一点点优势没有了，黑方马上就有了好棋。",
            en: "**11.Bg5?** — the same bishop moves again (it already moved on move 5). The computer prefers 11.Be2: develop a piece, then castle. After 11.Bg5 White's small advantage is gone, and Black gets a strong reply.",
          }),
          t({
            zh: "**11...Na4!**：费舍尔把马跳到了棋盘边上，而且正好站在白马能吃到的地方！很多书上说「马在边上不好」，可这匹马有它的道理：它去打 c3 的白马，而 c3 的白马是唯一保护 e4 兵的子。电脑在这里也首选 11...Na4。",
            en: "**11...Na4!** — Fischer jumps his knight to the edge of the board, right where the white knight can take it! Books often say “a knight on the rim is dim”, but this one has a job: it attacks the knight on c3, and that knight is the only thing guarding the pawn on e4. The computer also picks 11...Na4 as the best move here.",
          }),
          t({
            zh: "要是白方吃马（12.Nxa4），黑马就吃 e4 兵（12...Nxe4），白后和 g5 的白象一下子都被这匹马攻击，电脑认为那样黑方占优。伯恩没有吃，走了 **12.Qa3**。接着 **12...Nxc3 13.bxc3 Nxe4**：黑方还是把 e4 兵吃掉了。",
            en: "If White takes the knight (12.Nxa4), the other black knight takes on e4 (12...Nxe4) and suddenly attacks both the white queen and the bishop on g5; the computer says Black is better then. Byrne didn't take. He played **12.Qa3**, and after **12...Nxc3 13.bxc3 Nxe4** Black won the e4 pawn anyway.",
          }),
          t({
            zh: "**14.Bxe7 Qb6 15.Bc4 Nxc3 16.Bc5 Rfe8+ 17.Kf1**：白象吃了 e7 兵，黑马又吃了 c3 兵。然后黑车从 f8 来到 e8 将军，白王只好走到 f1。王一动，**就再也不能王车易位了**，h1 的白车也被关在角落里。",
            en: "**14.Bxe7 Qb6 15.Bc4 Nxc3 16.Bc5 Rfe8+ 17.Kf1** — White's bishop took the pawn on e7, and Black's knight took the pawn on c3. Then the black rook came to e8 with check, and the white king had to step to f1. Once the king has moved, **it can never castle**, and the rook on h1 is stuck in the corner.",
          }),
        ],
      },
      {
        id: "queen",
        heading: t({
          zh: "第 17–18 步：不救自己的后",
          en: "Moves 17–18: leaving the queen",
        }),
        paragraphs: [
          t({
            zh: "看图：c5 的白象正在攻击 b6 的黑后。后是最值钱的子，大多数人这时都会赶紧把后挪开。",
            en: "Look at the diagram: the white bishop on c5 is attacking the black queen on b6. The queen is the most valuable piece, and almost anyone would move it to safety.",
          }),
          t({
            zh: "**17...Be6!!**：费舍尔偏偏不管自己的后，把象走到 e6，去打 c4 的白象。这就是让这盘棋出名的一步。它的意思是：你吃我的后可以，但我的象、马、车会一步接一步地将军，把子赢回来。电脑在这里也首选 17...Be6；要是黑方去救后，比如走 17...Nb5，电脑反而认为白方占优。",
            en: "**17...Be6!!** — Fischer ignores his queen and moves his bishop to e6, attacking the white bishop on c4. This is the move that made the game famous. The message is: go ahead, take my queen — but then my bishop, knight and rooks will give check after check and win the material back. The computer also chooses 17...Be6 here; if Black tries to save the queen with, say, 17...Nb5, the computer thinks White is better.",
          }),
          t({
            zh: "**18.Bxb6**：伯恩吃掉了后。电脑认为这不是白方最好的一步：18.Bd3 输得少一些，不过黑方还是占优。白方别的走法也不好，比如去吃 e6 的象（18.Bxe6），黑方能逼出一个将死。",
            en: "**18.Bxb6** — Byrne takes the queen. The computer says this was not White's best: 18.Bd3 would have lost less, though Black would still be better. Other tries fail too: if White takes the bishop on e6 instead (18.Bxe6), Black has a forced checkmate.",
          }),
        ],
      },
      {
        id: "windmill",
        heading: t({
          zh: "第 18–25 步：风车",
          en: "Moves 18–25: the windmill",
        }),
        paragraphs: [
          t({
            zh: "**18...Bxc4+**：黑象吃掉 c4 的白象，同时将军。接着是 **19.Kg1 Ne2+ 20.Kf1 Nxd4+ 21.Kg1 Ne2+ 22.Kf1 Nc3+ 23.Kg1**：白王在 g1，黑马就跳过去将军；白王一回到 f1，黑马跳开，后面 c4 的黑象就将军了。",
            en: "**18...Bxc4+** — the bishop takes the white bishop on c4, with check. Then comes **19.Kg1 Ne2+ 20.Kf1 Nxd4+ 21.Kg1 Ne2+ 22.Kf1 Nc3+ 23.Kg1**: when the king is on g1, the knight checks it; when the king steps back to f1, the knight jumps away and the bishop behind it on c4 gives check.",
          }),
          t({
            zh: "挪开前面的子，让后面的子去将军，这叫「**闪将**」。对方必须先应将，所以挪开的那个子可以顺手去吃东西：这里黑马顺路吃掉了 d4 兵，最后回到 c3。马和象一下一下轮流将军，像风车的叶片一样转个不停，所以这种打法叫「**风车**」。",
            en: "Moving one piece out of the way so that the piece behind it gives check is called a **discovered check**. The opponent has to deal with the check first, so the piece that moved can grab something on the way: here the knight picks up the pawn on d4 and then returns to c3. Knight and bishop take turns giving check, round and round like the sails of a windmill — and that is just what chess players call this trick: a **windmill**.",
          }),
          t({
            zh: "**23...axb6**：将军停了，黑兵吃掉了 b6 的白象——就是刚才吃了黑后的那个象。a 兵一走开，a8 的黑车也直接对着 a3 的白后。**24.Qb4 Ra4 25.Qxb6 Nxd1**：黑车把白后赶开，黑马又吃掉了 d1 的白车。",
            en: "**23...axb6** — the checks stop, and a black pawn captures the bishop on b6, the very bishop that took the queen. With the a-pawn gone, the black rook on a8 now stares straight at the white queen on a3. **24.Qb4 Ra4 25.Qxb6 Nxd1** — the rook chases the queen away, and the knight takes the white rook on d1.",
          }),
          t({
            zh: "数一数：黑方有两个车、两个象和一个马，白方只有一个后、一个车和一个马，而且这个车还被关在 h1 出不来。费舍尔用一个后换回来的东西比后多得多，电脑认为这时黑方已经大占优势。",
            en: "Count the pieces: Black has two rooks, two bishops and a knight; White has a queen, a rook and a knight — and that rook is still locked in on h1. Fischer got back much more than his queen was worth. The computer now rates Black far ahead.",
          }),
        ],
      },
      {
        id: "finish",
        heading: t({
          zh: "第 26–41 步：一路将军到底",
          en: "Moves 26–41: check after check",
        }),
        paragraphs: [
          t({
            zh: "后面的十几步，费舍尔又顺手吃掉两个兵、换掉一对车，然后把子放到互相保护的位置上；白后冲进黑方阵地，却找不到好吃的东西。从 **35...Bc5+** 开始，黑方每一步都是将军：象、马、象、象、马、马……白王从 g1 一路被赶到 c1。最后两步留给你来走。",
            en: "Over the next dozen moves Fischer picks up two more pawns, trades a pair of rooks and puts his pieces where they protect each other; the white queen goes raiding but finds nothing to win. From **35...Bc5+** onwards every black move is a check — bishop, knight, bishop, bishop, knight, knight — and the white king is driven from g1 all the way to c1. The last two moves are yours to find.",
          }),
          t({
            zh: "**40...Nc3+ 41.Kc1 Rc2#**：黑车走到 c2 将军，b3 的黑象保护着它，白王不能吃车。b1 和 d1 被 c3 的马看住，b2 和 d2 被车看住——**将死**！白后远远地停在 b8，一点忙也帮不上。",
            en: "**40...Nc3+ 41.Kc1 Rc2#** — the rook checks on c2, protected by the bishop on b3, so the king can't take it. The knight on c3 covers b1 and d1, and the rook covers b2 and d2: **checkmate!** The white queen sits far away on b8, unable to help.",
          }),
          t({
            zh: "克莫赫当年就指出：第 37 步走 37...Re2+，能早一步将死。不过他走的这条路每一步都在将军，白方一口气也喘不过来，结果是一样的。",
            en: "Kmoch himself noted that 37...Re2+ would have mated one move sooner. But the route he chose was check, check, check all the way, giving White no time to breathe — and it ended the same way.",
          }),
        ],
      },
      {
        id: "learn",
        heading: t({ zh: "我们能学到什么", en: "What we can learn" }),
        paragraphs: [
          t({
            zh: "**① 几个子一起干活，比一个后还厉害。**费舍尔交出后以后，他的车、象、马互相保护、一起进攻；白方虽然有后，后却一直孤零零的。",
            en: "**1. Pieces working together can beat a queen.** After giving up his queen, Fischer's rooks, bishops and knight protected each other and attacked as a team. White still had a queen, but it was all on its own.",
          }),
          t({
            zh: "**② 早点把王放到安全的地方。**伯恩的王一直留在中间没有易位，被将军赶到 f1 以后，就再也没有机会易位了。后来的风车和最后的将死，都是冲着这个没藏好的王来的。",
            en: "**2. Get your king safe early.** Byrne's king stayed in the middle without castling. Once a check drove it to f1, it could never castle. The windmill and the final mate were both aimed at that unprotected king.",
          }),
          t({
            zh: "**③ 记住「闪将」。**挪开前面的子，让后面的子将军。对方只能先应将，你挪开的那个子就能顺手吃东西。",
            en: "**3. Look for discovered checks.** Move the front piece so the piece behind it gives check. Your opponent must answer the check, and the piece you moved is free to grab something.",
          }),
          t({
            zh: "**④ 规矩是帮你想棋的，不是替你想棋的。**「马不要放边上」「不要丢后」都是好规矩，可 11...Na4 和 17...Be6 两步都「不守规矩」，电脑却都认为它们是这里最好的走法。走之前先看一看对方会怎么应。",
            en: "**4. Rules of thumb help you think — they don't think for you.** “Keep knights off the edge” and “don't lose your queen” are good rules, yet 11...Na4 and 17...Be6 break them, and the computer still says both were the best moves. Before you move, look at how your opponent can answer.",
          }),
        ],
      },
      {
        id: "next",
        heading: t({ zh: "接着玩", en: "Play on" }),
        paragraphs: [
          t({
            zh: "想练将死？[国际象棋入门课](/learn/chess?step=checkmate)里有将死的练习，[国际象棋规则](/rules/chess#castling)里讲了这盘棋里伯恩没来得及走的王车易位，[将军和将死](/rules/chess#check)那一节讲了怎样应将。",
            en: "Want to practise mates? The [chess lesson](/learn/chess?step=checkmate) has checkmate practice, [the chess rules](/rules/chess#castling) explain the castling Byrne never got to do, and the [check and checkmate](/rules/chess#check) section shows how to answer a check.",
          }),
          t({
            zh: "还想看名局？[歌剧院对局](/games/chess/opera-game)只有 17 步，也有弃后和漂亮的将死，比这盘更适合刚学棋的小朋友。准备好了，就[和电脑下一盘](/ai)，或者在[首页](/)开个房间，和朋友一起把这盘棋摆一遍。",
            en: "More famous games? [The Opera Game](/games/chess/opera-game) is only 17 moves long, with a queen sacrifice and a beautiful mate — a gentler start for new players. When you're ready, [play the computer](/ai), or open a room on the [home page](/) and replay this game with a friend.",
          }),
        ],
      },
    ],
    puzzles: {
      "game-of-the-century-mate": {
        title: t({ zh: "试一试：最后两步", en: "Try it: the last two moves" }),
        prompt: t({
          zh: "轮到黑方（费舍尔）走，两步将死白方。第一步用马将军。",
          en: "Black (Fischer) to move and mate in two. Start with a knight check.",
        }),
        alt: t({
          zh: "第 40 步黑方走之前的局面：白王在 b1，黑马在 e2，黑车在 a2，两个黑象在 b3 和 b4",
          en: "The position before Black's 40th move: white king on b1, black knight on e2, rook on a2, bishops on b3 and b4",
        }),
      },
    },
    figures: {
      "game-of-the-century-na4": {
        alt: t({
          zh: "11...Na4 之后：黑马在 a4 攻击 c3 的白马，f6 的黑马瞄着 e4 兵，白王还在 e1，f1 的象没动",
          en: "After 11...Na4: the knight on a4 attacks the knight on c3, the f6 knight eyes the e4 pawn, and the white king and f1 bishop have not moved",
        }),
        caption: t({
          zh: "11...Na4!：马跳到边上",
          en: "11...Na4!: a knight on the edge",
        }),
      },
      "game-of-the-century-be6": {
        alt: t({
          zh: "17...Be6 之后：c5 的白象攻击 b6 的黑后，黑象从 e6 攻击 c4 的白象，白王在 f1",
          en: "After 17...Be6: the white bishop on c5 attacks the black queen on b6, the black bishop on e6 attacks the bishop on c4, and the white king stands on f1",
        }),
        caption: t({
          zh: "17...Be6!!：后不救了",
          en: "17...Be6!!: the queen is left to its fate",
        }),
      },
      "game-of-the-century-final": {
        alt: t({
          zh: "最后局面：黑车在 c2 将军，b3 的象保护它，c3 的马看住 b1 和 d1，白后远在 b8",
          en: "Final position: the black rook checks on c2, protected by the bishop on b3; the knight on c3 covers b1 and d1; the white queen is far away on b8",
        }),
        caption: t({
          zh: "41...Rc2#：车、象、马一起将死",
          en: "41...Rc2#: rook, bishop and knight mate together",
        }),
      },
    },
    movesNote: t({
      zh: "着法用国际象棋的标准记法（SAN）：K 王、Q 后、R 车、B 象、N 马，没有字母的是兵；x 表示吃子，+ 表示将军，# 表示将死，O-O 是短易位。Rfe8 的意思是「f 线上的那个车走到 e8」。",
      en: "Moves are in standard algebraic notation: K king, Q queen, R rook, B bishop, N knight, no letter for a pawn; x means a capture, + check, # checkmate, and O-O castling short. Rfe8 means “the rook on the f-file goes to e8”.",
    }),
    sourcesTitle: t({
      zh: "着法和史实的来源",
      en: "Sources for the moves and facts",
    }),
  },
} satisfies Dictionary;

export default gameGameOfTheCenturyPage;
