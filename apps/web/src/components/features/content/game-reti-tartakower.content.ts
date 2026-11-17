import { type Dictionary, t } from "intlayer";

/**
 * /games/chess/reti-tartakower 雷蒂对塔塔科维 (docs/内容页开发.md; data:
 * src/content/games/chess/reti-tartakower.ts). Facts from Wikipedia
 * 「Richard Réti」「Savielly Tartakower」「Double check」「Checkmate pattern」,
 * German Wikipedia 「Réti – Tartakower, Wien 1910」 and Edward Winter's
 * feature article (Marco's report of 1 April 1910: a casual game with
 * clocks and a 10-crown stake; the first printings end 10.Bg5+ and
 * resigns). Judgements of moves checked with Stockfish (independent review, thread 15). Draft.
 */
const gameRetiTartakowerPage = {
  key: "game-reti-tartakower-page",
  content: {
    meta: {
      title: t({
        zh: "雷蒂对塔塔科维（1910）：弃后双将杀",
        en: "Réti vs Tartakower (1910): queen sac mate",
      }),
      description: t({
        zh: "1910 年维也纳，20 岁的雷蒂只用 11 步就赢了塔塔科维：先弃后，再用一个象走出「双将」，最后将死。一步步回放这盘有名的短局。",
        en: "Vienna, 1910: 20-year-old Réti beat Tartakower in 11 moves with a queen sacrifice and a double check. Replay this famous short game move by move.",
      }),
      ogAlt: t({
        zh: "雷蒂对塔塔科维的最后局面：白象在 d8 将死 c7 的黑王",
        en: "The final position of Réti vs Tartakower: the white bishop on d8 mates the black king on c7",
      }),
    },
    title: t({
      zh: "雷蒂对塔塔科维（1910）",
      en: "Réti vs Tartakower (1910)",
    }),
    subtitle: t({
      zh: "送后、双将，11 步将死",
      en: "A queen sacrifice, a double check, checkmate on move 11",
    }),
    lead: t({
      zh: "**这是国际象棋里最有名的短局之一。**1910 年在维也纳，年轻的雷蒂和已经很有名气的塔塔科维下了一盘不算正式比赛的棋。黑方吃了一个看上去白送的马，结果雷蒂把**后**送到对方王的面前，再用一步「**双将**」，三步就把黑王将死了。",
      en: "**This is one of the best-known short games in chess.** In Vienna in 1910, the young Richard Réti played a friendly game against the already well-known Savielly Tartakower. Black grabbed a knight that looked free — and Réti answered by throwing his **queen** right in front of the black king, then mated in three moves with the help of a **double check**.",
    }),
    facts: {
      title: t({ zh: "这盘棋的档案", en: "The game at a glance" }),
      rows: [
        {
          label: t({ zh: "白方", en: "White" }),
          value: t({
            zh: "理查德·雷蒂（Richard Réti，也译列蒂；1889 年生，当时 20 岁）",
            en: "Richard Réti (born 1889, then 20)",
          }),
        },
        {
          label: t({ zh: "黑方", en: "Black" }),
          value: t({
            zh: "萨维利·塔塔科维（Savielly Tartakower，1887 年生）",
            en: "Savielly Tartakower (born 1887)",
          }),
        },
        {
          label: t({ zh: "时间", en: "When" }),
          value: t({
            zh: "1910 年（1910 年 4 月 1 日已经登上维也纳的报纸）",
            en: "1910 (already in a Vienna newspaper on 1 April 1910)",
          }),
        },
        {
          label: t({ zh: "地点", en: "Where" }),
          value: t({
            zh: "维也纳，非正式对局：有棋钟，每小时 15 步，还有 10 克朗的小彩头",
            en: "Vienna; a casual game, but with clocks (15 moves an hour) and a small stake of 10 crowns",
          }),
        },
        {
          label: t({ zh: "开局", en: "Opening" }),
          value: t({ zh: "卡罗-康防御", en: "Caro–Kann Defence" }),
        },
        {
          label: t({ zh: "结果", en: "Result" }),
          value: t({
            zh: "白胜。今天通行的棋谱是第 11 步将死；当时的报纸写的是第 10 步后黑方认输",
            en: "White wins. The usual score ends with mate on move 11; the first newspaper report has Black resigning after move 10",
          }),
        },
      ],
    },
    replay: {
      heading: t({ zh: "先看一遍", en: "Watch it first" }),
      intro: t({
        zh: "点 ▶ 一步一步看，或者点「自动播放」。全盘只有 11 步，很快就能看完。看到哪一步都可以点「从这个局面和电脑接着下」。",
        en: "Step through with ▶, or press Play. The whole game is only 11 moves long. At any move you can press “Play on from here against the computer”.",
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
          zh: "故事：维也纳的一盘短局",
          en: "The story: a short game in Vienna",
        }),
        paragraphs: [
          t({
            zh: "一百多年前的维也纳，到处是咖啡馆，很多棋手就在咖啡馆和棋社里下棋、聊天。**理查德·雷蒂**那时才 20 岁，他是来维也纳上大学、学数学的。**萨维利·塔塔科维**比他大两岁，刚在维也纳读完法律、拿到博士学位，已经是一位有名的年轻高手了。",
            en: "A little over a hundred years ago, Vienna was a city of cafés, and chess players met in cafés and clubs to play and talk. **Richard Réti** was just 20; he had come to Vienna to study mathematics. **Savielly Tartakower**, two years older, had just earned a doctorate in law and was already a well-known young master.",
          }),
          t({
            zh: "这盘棋不是正式比赛，可两个人下得很认真：据当时报纸的报道，他们用了棋钟，每小时要走 15 步，还定了 10 克朗的小彩头。报纸说这盘棋是件稀罕事：大名鼎鼎的塔塔科维，竟然 10 步就被一位年轻棋手打了个措手不及。报纸还补了一句：下一盘，塔塔科维赢回来了。",
            en: "It was not a tournament game, but both of them took it seriously: according to the newspaper report, they played with clocks at 15 moves an hour, for a small stake of 10 crowns. The paper called the game a curiosity — the famous Tartakower caught off guard by a young master in just ten moves. It added that Tartakower won the next game.",
          }),
          t({
            zh: "后来两个人都成了世界顶尖的棋手。雷蒂提出了很多新的下法，今天还有一个开局叫「**雷蒂开局**」（1.Nf3，也译「列蒂开局」），就是用他的名字命名的；塔塔科维写了很多书，留下很多妙语。这盘 11 步的短局，则常常被拿来讲「双将」。",
            en: "Both men went on to become world-class players. Réti championed new ideas, and an opening, the **Réti Opening** (1.Nf3), still carries his name. Tartakower wrote many books and is remembered for his witty sayings. And this 11-move game is often used to show what a double check can do.",
          }),
        ],
      },
      {
        id: "opening",
        heading: t({ zh: "第 1–4 步：开局", en: "Moves 1–4: the opening" }),
        paragraphs: [
          t({
            zh: "**1.e4 c6 2.d4 d5**：黑方用的开局叫「**卡罗-康防御**」，名字来自两位 19 世纪的棋手。黑方先走 c6，准备用 d5 去顶白方中间的兵。",
            en: "**1.e4 c6 2.d4 d5** — Black chose the **Caro–Kann Defence**, named after two 19th-century players. The little move c6 prepares d5, challenging White's centre pawn.",
          }),
          t({
            zh: "**3.Nc3 dxe4 4.Nxe4 Nf6**：双方各换了一个兵。黑马跳到 f6，攻击 e4 的白马。到这里，双方走的都是很正常的棋。",
            en: "**3.Nc3 dxe4 4.Nxe4 Nf6** — a pair of pawns is traded, and the black knight on f6 attacks the white knight on e4. So far both sides have played perfectly normal moves.",
          }),
          t({
            zh: "记住一件事：到第 8 步结束，黑王还一直待在 e8，旁边 f8 的象也还没动。王留在中间、身边的子没出来，这在后面会变得很要命。",
            en: "Keep one thing in mind: right up to the end of move 8, the black king is still sitting on e8, and the bishop next to it on f8 hasn't moved. A king left in the middle, with its neighbours still at home, is about to become a big problem.",
          }),
        ],
      },
      {
        id: "middle",
        heading: t({
          zh: "第 5–8 步：一个「白送」的马",
          en: "Moves 5–8: a knight for free?",
        }),
        paragraphs: [
          t({
            zh: "**5.Qd3 e5**：白后来到 d3，保护 e4 的马。黑方走 e5 送一个兵，想快点打开局面。电脑不喜欢 5...e5，它更喜欢 5...Nxe4，先把马换掉。",
            en: "**5.Qd3 e5** — the white queen guards the knight on e4. Black offers a pawn with e5 to open the game up quickly. The computer doesn't like 5...e5 and prefers 5...Nxe4, trading knights first.",
          }),
          t({
            zh: "**6.dxe5 Qa5+ 7.Bd2 Qxe5**：白方吃兵，黑后跳出来将军，顺手把兵吃了回来。现在黑后在 e5，和 f6 的马一起盯着 e4 的白马。注意：为了挡住将军，白象来到了 d2，正好站在 d 线上——这个小细节后面会派上大用场。",
            en: "**6.dxe5 Qa5+ 7.Bd2 Qxe5** — White takes the pawn, the black queen gives check and then wins the pawn back. Now the queen on e5 and the knight on f6 both aim at the white knight on e4. Notice that to block the check, White put the bishop on d2 — right on the d-file. That small detail will turn out to be very important.",
          }),
          t({
            zh: "**8.O-O-O!**：白方**长易位**，王躲到左边，车一下子来到 d1。看看 d 线：车、象、后排成一列，一直对着黑方的 d8 格——就在黑王旁边。电脑认为这是这里最好的一步。",
            en: "**8.O-O-O!** — White **castles long**: the king tucks itself away and the rook jumps to d1. Look down the d-file: rook, bishop and queen stand in a line, pointing at d8 — right next to the black king. The computer rates this as the best move here.",
          }),
          t({
            zh: "**8...Nxe4??**：e4 的白马被两个黑子攻击，只有白后一个保护。黑马吃掉它，白后要是吃回来，反而会被黑后吃掉——看上去黑方白赚一个马。可这是一个致命的错误：电脑说，这一步之后白方三步就能将死黑方。黑方应该走 **8...Be7**，先把象出来，挡住 d8 这个格子。",
            en: "**8...Nxe4??** — the e4 knight is attacked twice and guarded only by the queen. Black takes it, and if the white queen recaptures, the black queen simply takes her — so Black seems to win a knight for free. But it's a fatal mistake: the computer finds a forced mate in three. Black should have played **8...Be7**, developing the bishop and covering the d8 square.",
          }),
        ],
      },
      {
        id: "finish",
        heading: t({
          zh: "第 9–11 步：弃后，双将，将死",
          en: "Moves 9–11: queen sacrifice, double check, mate",
        }),
        paragraphs: [
          t({
            zh: "**9.Qd8+!! Kxd8**：雷蒂把后送到 d8 将军！黑王只能把后吃掉：e7 和 d7 都被白后看着，f8 和 c8 又是自己的象。现在黑王站在 d8，正好在白车的那条线上，只是中间还隔着 d2 的白象。",
            en: "**9.Qd8+!! Kxd8** — Réti puts his queen on d8 with check! The king has to take it: e7 and d7 are covered by the queen, and f8 and c8 hold Black's own bishops. Now the black king stands on d8 — on the same file as the white rook, with only the white bishop on d2 in between.",
          }),
          t({
            zh: "**10.Bg5+**：白象一走开，**两个子同时将军**：象从 g5 斜着打 d8，后面的车也从 d1 直着打到 d8。这叫「**双将**」。遇到双将，挡不住、也没法一下吃掉两个子，**只能让王逃走**。",
            en: "**10.Bg5+** — as the bishop steps away, **two pieces give check at once**: the bishop from g5 along the diagonal, and the rook behind it straight up the d-file. This is a **double check**. You can't block two checks or capture two pieces in one move, so **the king has to run**.",
          }),
          t({
            zh: "**10...Kc7 11.Bd8#**：黑王逃到 c7，白象退到 d8 将军——**将死**！车在 d1 保护着象；b8、b7、c8、c6 被黑方自己的马、兵、象、兵堵住；d7、d6 被车看着；b6 被 d8 的象隔着王看着。黑王要是走 10...Ke8，白方就走 11.Rd8#，同样将死。",
            en: "**10...Kc7 11.Bd8#** — the king escapes to c7 and the bishop drops back to d8: **checkmate!** The rook on d1 protects the bishop. Black's own knight, pawn, bishop and pawn fill b8, b7, c8 and c6; the rook covers d7 and d6; and the bishop on d8 also covers b6 behind the king. Had the king gone 10...Ke8 instead, 11.Rd8# would have mated just the same.",
          }),
          t({
            zh: "最后这个图形——王被自己的四个子困住，一个有车保护的象来将军——英文里有人把它叫作「**雷蒂杀**」（Réti's mate）。还有一件事要说清楚：最早报道这盘棋的报纸写的是，走完 10.Bg5+ 黑方就认输了；后来塔塔科维自己在书里给出的棋谱，是走到第 11 步将死，今天的棋谱一般都照这样写。另外，这个弃后的点子并不是雷蒂第一个想到的，更早的一些对局里也出现过。",
            en: "That last picture — a king hemmed in by four of its own pieces and checked by a bishop that a rook protects — is sometimes called **Réti's mate**. Two honest footnotes: the first newspaper report says Black resigned right after 10.Bg5+, while the score Tartakower himself later gave in one of his books goes on to the mate on move 11 — which is how the game is usually printed today. And Réti wasn't the first to find this queen sacrifice: the same idea had appeared in a few earlier games.",
          }),
        ],
      },
      {
        id: "learn",
        heading: t({ zh: "我们能学到什么", en: "What we can learn" }),
        paragraphs: [
          t({
            zh: "**① 王还在中间，就别急着吃子。**黑方的王一直待在 e8，旁边的象还没出来。这时候去吃马，等于给对方时间来攻王。",
            en: "**1. Don't go pawn- or piece-grabbing while your king sits in the middle.** Black's king never left e8, and the bishop next to it never moved. Grabbing the knight gave White the time to attack.",
          }),
          t({
            zh: "**② 留意排成一条线的子。**车、象、后都在 d 线上：前面的子一走开，后面的子就能「露出」攻击。这种「**闪击**」最容易被人忽略。",
            en: "**2. Watch for pieces lined up on one file or diagonal.** Rook, bishop and queen all stood on the d-file: when the front piece moves, the one behind suddenly attacks. This kind of **discovered attack** is very easy to overlook.",
          }),
          t({
            zh: "**③ 双将是最厉害的将军。**两个子一起将军时，只有王自己走开这一种办法。看到对方的王旁边没有空格，就想一想有没有双将。",
            en: "**3. A double check is the strongest check there is.** When two pieces check together, the only answer is to move the king. If the enemy king has few free squares around it, look for a double check.",
          }),
          t({
            zh: "**④ 高手也会掉进陷阱。**塔塔科维当时已经很强，后来还成了国际特级大师，可这一回他只看到了「白赚一个马」，没看到后面的弃后。对方每走一步，都问问自己：「他想干什么？如果我吃了，他下一步走什么？」",
            en: "**4. Strong players fall into traps too.** Tartakower was already a strong master and later became a grandmaster, yet this time he only saw “a free knight” and missed the queen sacrifice behind it. After every move your opponent makes, ask yourself: “What is he up to? If I take, what will he play next?”",
          }),
        ],
      },
      {
        id: "next",
        heading: t({ zh: "接着玩", en: "Play on" }),
        paragraphs: [
          t({
            zh: "这盘棋里，长易位帮白车一步就到了 d 线。不记得易位的规矩？看看[国际象棋规则](/rules/chess#castling)。想练习将军和将死，可以去[国际象棋入门课](/learn/chess?step=checkmate)。闪击和双将还有[专门的一页](/tactics/chess/discovered-attack)，附 5 道题。准备好了，就[和电脑下一盘](/ai)，找机会试试双将。",
            en: "In this game, castling long brought the rook to the d-file in a single move. Can't remember the castling rules? See [the chess rules](/rules/chess#castling). To practise check and checkmate, try the [chess lesson](/learn/chess?step=checkmate). Discovered attacks and double checks have [a page of their own](/tactics/chess/discovered-attack), with five puzzles. Then [play the computer](/ai) and look for your own double check.",
          }),
          t({
            zh: "还想看一盘送后的名局？[歌剧院对局](/games/chess/opera-game)里，莫菲也是长易位、把车放到 d 线，最后弃后将死。",
            en: "Want another famous queen sacrifice? In [the Opera Game](/games/chess/opera-game), Morphy also castles long, puts a rook on the d-file and gives up his queen to mate.",
          }),
        ],
      },
    ],
    puzzles: {
      "reti-tartakower-queen": {
        title: t({
          zh: "试一试：雷蒂的妙手",
          en: "Try it: Réti's brilliant move",
        }),
        prompt: t({
          zh: "黑马刚刚吃了 e4 的白马。白方先走，三步将死黑方。第一步要很大胆！",
          en: "The black knight has just taken on e4. White to move and mate in three. The first move takes courage!",
        }),
        alt: t({
          zh: "第 9 步之前的局面：白后在 d3，白象在 d2，白车在 d1，黑王在 e8",
          en: "The position before move 9: white queen on d3, bishop on d2, rook on d1, black king on e8",
        }),
      },
      "reti-tartakower-double-check": {
        title: t({ zh: "试一试：双将", en: "Try it: double check" }),
        prompt: t({
          zh: "黑王刚刚吃掉了白后。白方先走，两步将死黑方。提示：让两个子同时将军。",
          en: "The black king has just taken the queen. White to move and mate in two. Hint: give check with two pieces at once.",
        }),
        alt: t({
          zh: "第 10 步之前的局面：黑王在 d8，白象在 d2，白车在 d1",
          en: "The position before move 10: black king on d8, white bishop on d2, white rook on d1",
        }),
      },
    },
    figures: {
      "reti-tartakower-castled": {
        alt: t({
          zh: "8.O-O-O 之后：白车、白象、白后都在 d 线上，e4 的白马被黑后和黑马攻击",
          en: "After 8.O-O-O: the white rook, bishop and queen stand on the d-file, and the knight on e4 is attacked by the black queen and knight",
        }),
        caption: t({
          zh: "8.O-O-O：d 线上排成一列",
          en: "8.O-O-O: lined up on the d-file",
        }),
      },
      "reti-tartakower-double": {
        alt: t({
          zh: "10.Bg5+ 之后：g5 的白象和 d1 的白车同时将军 d8 的黑王",
          en: "After 10.Bg5+: the bishop on g5 and the rook on d1 both check the black king on d8",
        }),
        caption: t({
          zh: "10.Bg5+：双将",
          en: "10.Bg5+: double check",
        }),
      },
      "reti-tartakower-final": {
        alt: t({
          zh: "最后局面：白象在 d8 将军，白车在 d1 保护它，黑王在 c7 被自己的马、兵、象、兵围住",
          en: "Final position: the bishop on d8 gives check, protected by the rook on d1; the black king on c7 is boxed in by its own knight, pawns and bishop",
        }),
        caption: t({
          zh: "11.Bd8#：象和车将死",
          en: "11.Bd8#: mate by bishop and rook",
        }),
      },
    },
    movesNote: t({
      zh: "着法用国际象棋的标准记法（SAN）：K 王、Q 后、R 车、B 象、N 马，没有字母的是兵；x 表示吃子，+ 表示将军，# 表示将死，O-O-O 是长易位。",
      en: "Moves are in standard algebraic notation: K king, Q queen, R rook, B bishop, N knight, no letter for a pawn; x means a capture, + check, # checkmate, and O-O-O castling long.",
    }),
    sourcesTitle: t({
      zh: "着法和史实的来源",
      en: "Sources for the moves and facts",
    }),
  },
} satisfies Dictionary;

export default gameRetiTartakowerPage;
