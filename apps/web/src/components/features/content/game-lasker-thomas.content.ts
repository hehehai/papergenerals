import { type Dictionary, t } from "intlayer";

/**
 * /games/chess/lasker-thomas 爱德华·拉斯克对汤姆斯 (docs/内容页开发.md;
 * data: src/content/games/chess/lasker-thomas.ts). Edward Lasker is not
 * Emanuel Lasker; the page says so. Facts from Edward Winter's 「Chaos in a
 * Miniature」 (date 29 October 1912, clock conditions, Kd2 rather than
 * O-O-O, Lasker's own later accounts) and 「Edward Lasker」, and Wikipedia
 * 「Edward Lasker」「Sir George Thomas, 7th Baronet」. Judgements of moves
 * checked with Stockfish (independent review, thread 15). Draft.
 */
const gameLaskerThomasPage = {
  key: "game-lasker-thomas-page",
  content: {
    meta: {
      title: t({
        zh: "爱德华·拉斯克对汤姆斯：弃后追王，从 g8 赶到 g1（1912）",
        en: "Ed. Lasker vs Thomas (1912): the great king hunt",
      }),
      description: t({
        zh: "1912 年伦敦，爱德华·拉斯克弃后，把黑王从 g8 一路赶到白方底线的 g1 将死。一步步回放这盘有名的「追王」名局。",
        en: "London, 1912: Edward Lasker gave up his queen and chased the black king from g8 all the way to g1 to mate it. Replay one of the most famous king hunts.",
      }),
      ogAlt: t({
        zh: "最后局面：黑王被赶到 g1，白王走到 d2，a1 的白车将死黑王",
        en: "The final position: the black king has been driven to g1; the white king steps to d2 and the a1 rook gives mate",
      }),
    },
    title: t({
      zh: "爱德华·拉斯克对汤姆斯（1912）",
      en: "Edward Lasker vs George Thomas (1912)",
    }),
    subtitle: t({
      zh: "弃后之后，把王从 g8 一路赶到 g1",
      en: "A queen sacrifice and a king chased from g8 to g1",
    }),
    lead: t({
      zh: "**这是最有名的「追王」对局之一。**白方把后送给对方，黑王吃了后，接着就被一个接一个的将军赶出了家门：从自己的底线 g8 出发，穿过整个棋盘，一直跑到白方的底线 g1，在那里被将死。",
      en: "**This is one of the most famous king hunts in chess.** White gives away his queen; the black king takes it, and is then driven out of its home by one check after another — from g8 on its own back row, right across the board, to g1 on White's back row, where it is mated.",
    }),
    facts: {
      title: t({ zh: "这盘棋的档案", en: "The game at a glance" }),
      rows: [
        {
          label: t({ zh: "白方", en: "White" }),
          value: t({
            zh: "爱德华·拉斯克（Edward Lasker，1885–1981，德国出生的工程师，当时 26 岁）。不是世界冠军伊曼纽·拉斯克",
            en: "Edward Lasker (1885–1981), a German-born engineer, then 26. Not the world champion Emanuel Lasker",
          }),
        },
        {
          label: t({ zh: "黑方", en: "Black" }),
          value: t({
            zh: "乔治·汤姆斯（George Alan Thomas，1881–1972，英国，当时 31 岁），后来两次获得英国国际象棋冠军",
            en: "George Alan Thomas (1881–1972, England, then 31), later twice British chess champion",
          }),
        },
        {
          label: t({ zh: "时间", en: "When" }),
          value: t({ zh: "1912 年 10 月 29 日", en: "29 October 1912" }),
        },
        {
          label: t({ zh: "地点", en: "Where" }),
          value: t({
            zh: "伦敦，伦敦城国际象棋俱乐部（City of London Chess Club）；非正式对局，用棋钟（谁也不能比对方多用 5 分钟以上）",
            en: "London, the City of London Chess Club; a casual game with clocks (neither player could fall more than five minutes behind the other)",
          }),
        },
        {
          label: t({ zh: "开局", en: "Opening" }),
          value: t({ zh: "荷兰防御", en: "Dutch Defence" }),
        },
        {
          label: t({ zh: "结果", en: "Result" }),
          value: t({
            zh: "白胜，第 18 步将死（18.Kd2#；有些书写成 18.O-O-O#）",
            en: "White wins by checkmate on move 18 (18.Kd2#; some books give 18.O-O-O#)",
          }),
        },
      ],
    },
    replay: {
      heading: t({ zh: "先看一遍", en: "Watch it first" }),
      intro: t({
        zh: "点 ▶ 一步一步看，或者点「自动播放」。第 11 步以后，盯着黑王看它跑到哪里。看到哪一步都可以点「从这个局面和电脑接着下」。",
        en: "Step through with ▶, or press Play. From move 11 on, keep your eye on the black king and watch where it goes. At any move you can press “Play on from here against the computer”.",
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
          zh: "故事：两个拉斯克，一位羽毛球冠军",
          en: "The story: two Laskers and a badminton champion",
        }),
        paragraphs: [
          t({
            zh: "先说清楚一件容易弄混的事：国际象棋史上有两位有名的拉斯克。**伊曼纽·拉斯克**是世界冠军；这盘棋的主角是**爱德华·拉斯克**，一位德国出生的工程师，下棋也很厉害。据爱德华自己说，两人只是远房亲戚。以前真有书把这盘棋错记到了世界冠军名下。",
            en: "First, a common mix-up. Chess history has two famous Laskers. **Emanuel Lasker** was world champion; the hero of this game is **Edward Lasker**, a German-born engineer who was also a very strong player. According to Edward, the two were only distant relatives. Some books really did credit this game to the world champion by mistake.",
          }),
          t({
            zh: "1912 年，26 岁的爱德华·拉斯克来到伦敦，加入了伦敦城国际象棋俱乐部。10 月 29 日，他在那里和**乔治·汤姆斯**下了一盘不算正式比赛的棋。两人用了棋钟，约好谁也不能比对方多用 5 分钟以上——对方下得快，自己也得跟着快。",
            en: "In 1912, 26-year-old Edward Lasker came to London and joined the City of London Chess Club. There, on 29 October, he played a casual game against **George Thomas**. They used clocks, with one rule: neither player could fall more than five minutes behind the other — if your opponent played fast, you had to play fast too.",
          }),
          t({
            zh: "汤姆斯可不是普通人：他后来两次拿到英国国际象棋冠军，还是一位了不起的羽毛球运动员，在全英羽毛球锦标赛上拿过 21 个冠军。今天世界男子羽毛球团体赛的奖杯「**汤姆斯杯**」，就是用他的名字命名的。",
            en: "Thomas was no ordinary opponent. He later won the British chess championship twice — and he was also a great badminton player, with 21 titles at the All England Championships. The Thomas Cup, the world men's team badminton trophy, is named after him.",
          }),
        ],
      },
      {
        id: "opening",
        heading: t({ zh: "第 1–10 步：开局", en: "Moves 1–10: the opening" }),
        paragraphs: [
          t({
            zh: "**1.d4 e6 2.Nf3 f5**：黑方用的开局叫「**荷兰防御**」，特点是用 f 兵去控制中心的 e4 格。",
            en: "**1.d4 e6 2.Nf3 f5** — Black chose the **Dutch Defence**, which uses the f-pawn to fight for the central e4 square.",
          }),
          t({
            zh: "**3.Nc3 Nf6 4.Bg5 Be7 5.Bxf6 Bxf6 6.e4 fxe4 7.Nxe4 b6 8.Ne5 O-O 9.Bd3 Bb7**：双方都在出子，黑方王车短易位，王躲到了 g8。白方两个马跳到了中间的 e4 和 e5，d3 的白象藏在 e4 的马后面，瞄着黑王门口的 h7。",
            en: "**3.Nc3 Nf6 4.Bg5 Be7 5.Bxf6 Bxf6 6.e4 fxe4 7.Nxe4 b6 8.Ne5 O-O 9.Bd3 Bb7** — both sides develop, and Black castles short, putting the king on g8. White's knights have jumped to the centre squares e4 and e5, and the bishop on d3 hides behind the e4 knight, aiming at h7, right in front of the black king.",
          }),
          t({
            zh: "这一段的着法顺序，书里有好几种不同的写法，走完以后局面都一样。我们用的是最早的报道、也是拉斯克当时记录本上的顺序。",
            en: "Books print these opening moves in several different orders, all reaching the same position. We use the order of the earliest reports, which is also the one in Lasker's own notebook from the time.",
          }),
          t({
            zh: "**10.Qh5 Qe7??**：白后来到 h5，盯着 h7。黑方走了 Qe7，这是输掉整盘棋的一步：电脑说，走完这步，白方就能强行将死黑方。在这之前，黑方并不差——**10...Bxe5** 把 e5 的白马换掉，局面就大致平衡。（拉斯克在书里打趣说，要是换了别人输，准会抱怨：「我要是先吃掉 e5 的马，你就输了！」）",
            en: "**10.Qh5 Qe7??** — the white queen comes to h5, eyeing h7. Black's Qe7 is the move that loses the game: the computer says White now has a forced mate. Until then Black was doing fine — **10...Bxe5**, taking the strong knight on e5, would have kept the game about level. (Lasker joked that a less gracious loser would have said: “Had I taken the knight on e5, you would have lost!”)",
          }),
        ],
      },
      {
        id: "sacrifice",
        heading: t({
          zh: "第 11–12 步：弃后，把王请出来",
          en: "Moves 11–12: the queen sacrifice",
        }),
        paragraphs: [
          t({
            zh: "**11.Qxh7+!! Kxh7**：白后吃掉 h7 的兵，送到黑王嘴边！黑王只能吃后——旁边的格子都走不了。现在白方少了一个后，可黑王已经离开了 g8，站到了 h7。",
            en: "**11.Qxh7+!! Kxh7** — the white queen takes the h7 pawn, right under the black king's nose! The king has no choice but to take her. White is now a queen down, but the black king has been pulled out from g8 to h7.",
          }),
          t({
            zh: "**12.Nxf6+**：e4 的马吃掉 f6 的象。马一走开，藏在后面的 d3 白象就露了出来，从 d3 一路将军到 h7——这叫「**闪将**」：走开一个子，让后面的子将军。而且 f6 的马自己也在将军，两个子一起将军，是「**双将**」，黑王只能走开。",
            en: "**12.Nxf6+** — the e4 knight takes the bishop on f6. As the knight moves away, the bishop on d3 behind it suddenly gives check all the way along the diagonal to h7 — a **discovered check**: you move one piece out of the way, and the piece behind it gives check. And the knight on f6 gives check as well, so this is a **double check**: the king has to move.",
          }),
          t({
            zh: "**12...Kh6**：黑王往前走了一步。要是退到 12...Kh8，白方走 13.Ng6 就直接将死了。从这里开始，黑王再也回不了家。",
            en: "**12...Kh6** — the king steps forward. If it had gone back with 12...Kh8, 13.Ng6 would have been mate at once. From here on, the black king can never get home again.",
          }),
        ],
      },
      {
        id: "hunt",
        heading: t({
          zh: "第 13–17 步：一路将军，一路追",
          en: "Moves 13–17: check after check",
        }),
        paragraphs: [
          t({
            zh: "**13.Neg4+ Kg5 14.h4+ Kf4 15.g3+ Kf3**：白马、白兵一个接一个地将军。从第 13 步起，黑王每次都只有一个格子可去，只好越来越深地走进白方的阵地：g5、f4、f3。白方的兵也来帮忙——兵也能将军！",
            en: "**13.Neg4+ Kg5 14.h4+ Kf4 15.g3+ Kf3** — knight and pawns give check one after another. From move 13 on, the black king has only one legal square each time, and each step takes it deeper into White's camp: g5, f4, f3. Even pawns can give check!",
          }),
          t({
            zh: "其实白方还能更快：第 16 步走 **16.Kf1** 或者王车短易位，下一步 17.Nh2 就将死，比实战早一步。拉斯克自己后来也写过，他是事后才知道还有更快的杀法（别人还跟他提过另一种走法 14.f4+）。不过他实战走的每一步，都没有给黑王留下逃路。",
            en: "In fact White could have mated a move sooner: **16.Kf1** or castling short, followed by 17.Nh2 mate. Lasker himself later wrote that he only learned this after the game (he was also told about 14.f4+). Still, every move he actually played kept the black king trapped.",
          }),
          t({
            zh: "**16.Be2+ Kg2 17.Rh2+ Kg1**：白象、白车接着将军，黑王被赶到了 g1——这是白方的底线，离它出发的 g8 整整七排。黑王从开局的家一路走到了对方的家门口。",
            en: "**16.Be2+ Kg2 17.Rh2+ Kg1** — bishop and rook join in, and the king is driven to g1, on White's own back row, seven rows away from g8 where it started. The black king has walked from its own home all the way to the enemy's front door.",
          }),
        ],
      },
      {
        id: "finish",
        heading: t({
          zh: "第 18 步：王走一步，还是易位？",
          en: "Move 18: a king step, or castling?",
        }),
        paragraphs: [
          t({
            zh: "**18.Kd2#**：白王从 e1 走到 d2，让开第一排——a1 的白车一下子从 a1 直通 g1，将军！黑王周围：h1、g2 被 h2 的车看着；f1 被 e2 的象看着；f2 的白兵有车保护，不能吃；h2 的车有 g4 的马保护，也不能吃。**将死！**",
            en: "**18.Kd2#** — the white king steps from e1 to d2, clearing the first row, and the rook on a1 suddenly checks all the way to g1! Around the black king: h1 and g2 are covered by the rook on h2; f1 by the bishop on e2; the pawn on f2 is protected by the rook, and the rook on h2 by the knight on g4, so the king can't take either. **Checkmate!**",
          }),
          t({
            zh: "这里还有一种同样能将死的走法：**18.O-O-O#**，王车长易位，车落到 d1，同样沿着第一排将军。有些书就写成了长易位。可是拉斯克自己发表的棋谱、还有他当天的记录本，写的都是 Kd2，研究棋史的爱德华·温特也认为实战走的是 Kd2。拉斯克后来写道，他也想过易位，那样也许更好看；可他身上「讲效率的工程师」占了上风——Kd2 只要动一个子。",
            en: "There was another mate here: **18.O-O-O#**, castling long, which puts the rook on d1 and checks along the same row. Some books even print the game that way. But the scores Lasker himself published all give Kd2 (and so does his notebook from the day), and the chess historian Edward Winter agrees that Kd2 was the move played. Lasker later wrote that he did consider castling, which might have been more spectacular, but “the efficiency-minded engineer” in him won: Kd2 only moves one piece.",
          }),
          t({
            zh: "据拉斯克回忆，汤姆斯输了以后很有风度，还称赞了这盘棋。他还在书里讲过：二十多年后，1933 年在芝加哥，这盘棋又被搬上了一块巨大的棋盘：由真人扮演棋子，拉斯克和当时的世界冠军阿廖欣在台上把它重下了一遍。",
            en: "Lasker remembered that Thomas lost very graciously and even praised the game. He also wrote that more than twenty years later, in Chicago in 1933, the game was played again on a giant board with people as the pieces, with Lasker and the world champion Alekhine calling out the moves.",
          }),
        ],
      },
      {
        id: "learn",
        heading: t({ zh: "我们能学到什么", en: "What we can learn" }),
        paragraphs: [
          t({
            zh: "**① 王身边的兵很重要。**黑王门口的 h7 兵一被吃掉，白方的后、马、象就一起冲了进来。易位以后，别随便让王前面的兵出问题。",
            en: "**1. The pawns in front of your king matter.** Once the h7 pawn was gone, White's queen, knights and bishop poured in. After castling, look after the pawns in front of your king.",
          }),
          t({
            zh: "**② 一直将军，对方就没时间反击。**黑方虽然子力多得多，可是每一步都要先躲将军，那个后一次也没用上。",
            en: "**2. Keep giving check, and your opponent never gets a free move.** Black had far more material, but every move had to answer a check, so that queen never got to do anything.",
          }),
          t({
            zh: "**③ 将死的办法常常不止一种。**这盘棋最后，Kd2 和 O-O-O 都能将死；前面还有更快的杀法。找到一种好棋之后，再看看有没有更好的。",
            en: "**3. There is often more than one way to mate.** At the end both Kd2 and O-O-O mate, and earlier there were even faster wins. When you find a good move, look once more for a better one.",
          }),
        ],
      },
      {
        id: "next",
        heading: t({ zh: "接着玩", en: "Play on" }),
        paragraphs: [
          t({
            zh: "这盘棋用到了「闪将」和「双将」，最后还可以用王车易位将死。想复习易位的规矩，看看[国际象棋规则](/rules/chess#castling)；想练将军和将死，去[国际象棋入门课](/learn/chess?step=checkmate)。然后[和电脑下一盘](/ai)，看看你能不能把电脑的王也赶出家门。",
            en: "This game uses a discovered check and a double check, and it could even have ended with castling. To review the castling rules, see [the chess rules](/rules/chess#castling); to practise check and checkmate, try the [chess lesson](/learn/chess?step=checkmate). Then [play the computer](/ai) and see if you can chase its king out of its home too.",
          }),
          t({
            zh: "还想看一盘弃后的名局？[歌剧院对局](/games/chess/opera-game)只有 17 步，也是弃后之后将死，而且每一步的道理都很清楚，适合先看。",
            en: "Want another queen sacrifice? [The Opera Game](/games/chess/opera-game) is only 17 moves long, also ends with a queen sacrifice and mate, and every move has a clear idea — a good one to watch first.",
          }),
        ],
      },
    ],
    puzzles: {
      "lasker-thomas-mate": {
        title: t({
          zh: "试一试：最后一步（有两种答案）",
          en: "Try it: the last move (two answers)",
        }),
        prompt: t({
          zh: "黑王被赶到了 g1。白方走一步将死黑方——有两种走法都可以，你能都找到吗？",
          en: "The black king has been chased to g1. White to move and mate in one — there are two ways. Can you find both?",
        }),
        alt: t({
          zh: "第 18 步之前的局面：黑王在 g1，白王在 e1，白车在 a1 和 h2，白象在 e2",
          en: "The position before move 18: black king on g1, white king on e1, white rooks on a1 and h2, white bishop on e2",
        }),
      },
    },
    figures: {
      "lasker-thomas-sac": {
        alt: t({
          zh: "10...Qe7 之后：白后在 h5 瞄着 h7，d3 的白象藏在 e4 的白马后面，也瞄着 h7",
          en: "After 10...Qe7: the white queen on h5 aims at h7, and the bishop on d3, hidden behind the knight on e4, aims there too",
        }),
        caption: t({
          zh: "10...Qe7 之后：h7 是突破口",
          en: "After 10...Qe7: h7 is the weak spot",
        }),
      },
      "lasker-thomas-hunt": {
        alt: t({
          zh: "15...Kf3 之后：黑王从 g8 经过 h7、h6、g5、f4 走到了 f3，已经在白方阵地里",
          en: "After 15...Kf3: the black king has gone from g8 via h7, h6, g5 and f4 to f3, deep in White's camp",
        }),
        caption: t({
          zh: "第 15 步后：黑王越走越远",
          en: "After move 15: the king wanders further and further",
        }),
      },
      "lasker-thomas-final": {
        alt: t({
          zh: "最后局面：白王走到 d2，a1 的白车沿第一排将军 g1 的黑王，h2 的车、e2 的象和 g4 的马看住其余的格子",
          en: "Final position: the white king has stepped to d2 and the a1 rook checks the king on g1 along the first row; the rook on h2, the bishop on e2 and the knight on g4 cover the other squares",
        }),
        caption: t({
          zh: "18.Kd2#：王让开，车将死",
          en: "18.Kd2#: the king steps aside, the rook mates",
        }),
      },
    },
    movesNote: t({
      zh: "着法用国际象棋的标准记法（SAN）：K 王、Q 后、R 车、B 象、N 马，没有字母的是兵；x 表示吃子，+ 表示将军，# 表示将死，O-O 是短易位，O-O-O 是长易位。",
      en: "Moves are in standard algebraic notation: K king, Q queen, R rook, B bishop, N knight, no letter for a pawn; x means a capture, + check, # checkmate, O-O castling short and O-O-O castling long.",
    }),
    sourcesTitle: t({
      zh: "着法和史实的来源",
      en: "Sources for the moves and facts",
    }),
  },
} satisfies Dictionary;

export default gameLaskerThomasPage;
