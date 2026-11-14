import { type Dictionary, t } from "intlayer";

/**
 * /games/chess/legal-trap 勒加尔陷阱 (docs/内容页开发.md; data:
 * src/content/games/chess/legal-trap.ts). A LEGENDARY game: the page says
 * so, and gives the two versions of the moves (the usual one, which the
 * replay shows, and George Walker's older 1835 score). Facts from
 * Wikipedia 「Légal Trap」 and 「Legall de Kermeur」, Walker (1835) p. 91,
 * Edward Winter C.N. 5720, and Stephan Maaß (ChessBase, 2011). Judgements
 * of moves checked with Stockfish (independent review, thread 15). Draft.
 */
const gameLegalTrapPage = {
  key: "game-legal-trap-page",
  content: {
    meta: {
      title: t({
        zh: "勒加尔陷阱：传说中送后 7 步杀的对局",
        en: "Légal's Trap: the 7-move queen sacrifice",
      }),
      description: t({
        zh: "传说 18 世纪巴黎的咖啡馆里，勒加尔让对手一个车，故意送后，只用三个小子 7 步将死。一步步回放这盘传说中的对局，看贪吃的代价。",
        en: "Legend says Legall, giving rook odds in a Paris café, offered his queen and mated with three minor pieces in 7 moves. Replay it and see why greed lost.",
      }),
      ogAlt: t({
        zh: "勒加尔陷阱的最后局面：白马在 d5 将死 e7 的黑王",
        en: "The final position of Légal's Trap: the white knight on d5 mates the black king on e7",
      }),
    },
    title: t({ zh: "勒加尔陷阱", en: "Légal's Trap" }),
    subtitle: t({
      zh: "传说中的 7 步杀：送掉后，反而赢了",
      en: "A legendary 7-move mate: give up the queen, win the game",
    }),
    lead: t({
      zh: "**这是一盘「传说中的对局」**：着法流传了将近两百年，可是谁和谁下的、哪一年下的、每一步到底怎么走，书里的说法都不一样。不过它留下的那个陷阱是真的，直到今天，初学者还偶尔会掉进去：白方故意让对方吃掉自己的后，然后只用一个象和两个马，两步就将死了对方。",
      en: "**This is a legendary game.** Its moves have been passed down for nearly two hundred years, but the books disagree about who played it, when, and even exactly which moves were made. The trap it shows is real, though, and beginners still fall into it now and then: White lets the opponent take the queen, then mates in two moves with just a bishop and two knights.",
    }),
    facts: {
      title: t({ zh: "这盘棋的档案", en: "The game at a glance" }),
      rows: [
        {
          label: t({ zh: "白方", en: "White" }),
          value: t({
            zh: "勒加尔·德·凯尔默（Legall de Kermeur，法国，1702–1792），当时巴黎最强的棋手之一，让对方一个车",
            en: "Legall de Kermeur (France, 1702–1792), one of the strongest players in Paris, giving rook odds",
          }),
        },
        {
          label: t({ zh: "黑方", en: "Black" }),
          value: t({
            zh: "通常写作「圣布里」（Saint Brie）；我们查到的最早的记载里只写了「St. B***」，到底是谁不清楚",
            en: "Usually called “Saint Brie”; the oldest book we found only prints “M. de St. B***”, so nobody knows who he was",
          }),
        },
        {
          label: t({ zh: "时间", en: "When" }),
          value: t({
            zh: "传统说法是 1750 年；也有研究者认为更可能是 1787 年左右",
            en: "Traditionally 1750; some researchers think around 1787 is more likely",
          }),
        },
        {
          label: t({ zh: "地点", en: "Where" }),
          value: t({
            zh: "巴黎，摄政咖啡馆（Café de la Régence），据说",
            en: "Paris, the Café de la Régence (so the story goes)",
          }),
        },
        {
          label: t({ zh: "让子", en: "Odds" }),
          value: t({
            zh: "让车：白方开局时就少了 a1 的车",
            en: "Rook odds: White starts without the rook on a1",
          }),
        },
        {
          label: t({ zh: "结果", en: "Result" }),
          value: t({
            zh: "白胜，第 7 步将死（真实性有争议）",
            en: "White wins by checkmate on move 7 (authenticity disputed)",
          }),
        },
      ],
    },
    replay: {
      heading: t({ zh: "先看一遍", en: "Watch it first" }),
      intro: t({
        zh: "这盘棋从「让车」的局面开始：白方 a1 没有车。点 ▶ 一步一步看，或者点「自动播放」。看到哪一步都可以点「从这个局面和电脑接着下」。",
        en: "The game starts from a rook-odds position: White has no rook on a1. Step through with ▶, or press Play. At any move you can press “Play on from here against the computer”.",
      }),
      alt: t({
        zh: "让车的开局局面：白方 a1 少了一个车，回放从这里开始",
        en: "The rook-odds starting position, with no white rook on a1, where the replay begins",
      }),
    },
    sections: [
      {
        id: "story",
        heading: t({
          zh: "故事：咖啡馆里的「让车棋」",
          en: "The story: an odds game in a Paris café",
        }),
        paragraphs: [
          t({
            zh: "18 世纪的巴黎，下棋的人最爱去一家叫「摄政咖啡馆」的店。那里的高手里，有一位贵族叫**勒加尔·德·凯尔默**。据记载，他常年坐在咖啡馆里同一个位子上。他还是大棋手**菲利多尔**的老师——就是那位后来比老师下得更好的学生。",
            en: "In 18th-century Paris, chess players gathered at a café called the Café de la Régence. One of its best players was a nobleman named **Legall de Kermeur**. Old accounts describe him sitting in the same seat in the café year after year. He was also the teacher of the great **Philidor** — a pupil who later became even stronger than his master.",
          }),
          t({
            zh: "那时候，高手和水平差一些的人下棋，常常「**让子**」：开局前先拿掉自己一个子，让比赛公平一点。这盘棋里，勒加尔让了一个**车**——他的 a1 格一开始就是空的。少了一个车，等于一开局就少了大约五个兵的力量。",
            en: "In those days, a strong player facing a weaker one often gave **odds**: he took one of his own pieces off the board before the game, to make it fairer. In this game Legall gave **rook odds** — his a1 square was empty from the start. A rook is worth about five pawns, so he began a long way behind.",
          }),
          t({
            zh: "可是只走了 7 步，对手就被将死了。这个结局太漂亮，于是被写进书里，一代一代传了下来。后来人们把这个陷阱叫作「**勒加尔陷阱**」，把最后的杀法叫作「**勒加尔杀**」。",
            en: "Yet after only seven moves, his opponent was checkmated. The finish was so pretty that it went into the books and was copied from one generation to the next. Today the trick is called **Légal's Trap**, and the final picture **Légal's mate**.",
          }),
        ],
      },
      {
        id: "legend",
        heading: t({
          zh: "这盘棋是真的吗？",
          en: "Did it really happen like this?",
        }),
        paragraphs: [
          t({
            zh: "说不准。我们查到的最早的记载，是 1835 年英国人乔治·沃克（George Walker）编的一本棋谱。书里说这是勒加尔和「一位朋友」下的让车棋，对手的名字只写了「**St. B***」**，后面全是星号。今天大家说的「圣布里」（Saint Brie），书里并没有写全。",
            en: "Nobody can say for sure. The oldest account we found is in a book of games put together by George Walker in London in 1835. It calls this a rook-odds game between Legall and “a friend”, and prints the opponent's name only as **“M. de St. B***”** — the rest is stars. The name “Saint Brie” that everyone uses today is not spelled out there.",
          }),
          t({
            zh: "**年份也有两种说法。**大多数书写 1750 年。可是沃克在这盘棋下面写道，勒加尔到了 85 岁高龄，除了他的学生菲利多尔，仍是法国最强的棋手。勒加尔生于 1702 年，85 岁正是 1787 年左右，所以有研究者认为，这盘棋更可能是那时候下的，1750 年是后人记错了。",
            en: "**The year is disputed too.** Most books say 1750. But under the game Walker wrote that Legall, at the age of eighty-five, was still the best player in France apart from his pupil Philidor. Legall was born in 1702, so eighty-five means around 1787 — and some researchers think that is when the game was really played, and that 1750 is a later mistake.",
          }),
          t({
            zh: "**最奇怪的是着法本身。**沃克书里的走法是 1.e4 e5 2.Bc4 d6 3.Nf3 Nc6 4.Nc3 Bg4 5.Nxe5——这样走，黑方只要用马吃掉白马，就白赚一个子，陷阱根本不成立。沃克自己在注释里也说，黑方应该吃马。后来的很多书换成了上面回放里的版本（第 4 步是 ...g6，也有书写成 ...h6），陷阱就变得「天衣无缝」了。研究者怀疑，是后人为了去掉原来的漏洞，把着法改过了。",
            en: "**Strangest of all are the moves.** Walker's version goes 1.e4 e5 2.Bc4 d6 3.Nf3 Nc6 4.Nc3 Bg4 5.Nxe5 — and there Black could simply take the knight with his own knight and win a piece; the trap would fail. Walker's own note says Black should have taken the knight. Many later books print the version in the replay above instead (with 4...g6, or 4...h6 in some), where the trap works perfectly. Researchers suspect the moves were later altered to remove the flaw.",
          }),
          t({
            zh: "还有一个故事，同样只是传说：勒加尔先碰了一下 f3 的马，又像突然发现「马被钉住了」似的把手缩回去。对手提醒他「摸子走子」，他才「不得不」走 Nxe5，对手一高兴就吃了后。不管是真是假，下面我们就按流传最广的版本来看。",
            en: "There is another story, and it is only a story too: Legall touched his knight on f3, then pulled his hand back as if he had just noticed it was pinned. His opponent reminded him of the touch-move rule, so Legall “had to” play Nxe5 — and the happy opponent grabbed the queen. True or not, below we follow the version most books give.",
          }),
        ],
      },
      {
        id: "opening",
        heading: t({ zh: "第 1–4 步：开局", en: "Moves 1–4: the opening" }),
        paragraphs: [
          t({
            zh: "**1.e4 e5 2.Nf3 d6 3.Bc4**：白方出马、出象，象瞄准了 f7。f7 是黑方最软的地方，因为一开始只有黑王保护它。",
            en: "**1.e4 e5 2.Nf3 d6 3.Bc4** — White brings out a knight and a bishop, and the bishop aims at f7. That is Black's softest spot at the start, because only the king guards it.",
          }),
          t({
            zh: "**3...Bg4**：黑象来到 g4，把白马「**钉住**」了：如果白马离开 f3，黑象就能吃掉 d1 的白后。黑方本来就多一个车，现在还以为白马动不了了。",
            en: "**3...Bg4** — the black bishop **pins** the knight: if the knight leaves f3, the bishop can take the white queen on d1. Black is already a rook up, and now thinks the knight can't move.",
          }),
          t({
            zh: "**4.Nc3 g6?**：白方又出一个马，它马上要派上大用场。黑方走 g6，这一步对出子没什么帮助。电脑不喜欢 4...g6，它更喜欢 4...Nf6，先把马出来。",
            en: "**4.Nc3 g6?** — White develops the other knight, which is about to become very important. Black's 4...g6 does little for development. The computer doesn't like it and prefers 4...Nf6, bringing a knight out.",
          }),
        ],
      },
      {
        id: "trap",
        heading: t({
          zh: "第 5 步：把后「送」给对方",
          en: "Move 5: the queen as bait",
        }),
        paragraphs: [
          t({
            zh: "**5.Nxe5!**：白马吃掉 e5 兵——可是它被钉住了呀！马一走，d1 的白后就没人挡着，黑象随时能吃。看上去勒加尔犯了一个大错。",
            en: "**5.Nxe5!** — the knight takes the pawn on e5, even though it was pinned! With the knight gone, nothing stands between the black bishop and the white queen on d1. It looks as if Legall has blundered.",
          }),
          t({
            zh: "**5...Bxd1??**：黑方高高兴兴吃掉了后。后是最厉害的子，吃掉它好像就赢定了。可是这一步输掉了整盘棋：电脑一看就知道，白方两步将死。黑方应该怎么走？不吃后就行，比如 **5...Be6** 把象撤回来，或者 5...dxe5 吃马，黑方都仍然多不少子。",
            en: "**5...Bxd1??** — Black happily takes the queen. The queen is the strongest piece, so taking it feels like winning. But this move loses the whole game: the computer immediately sees mate in two. What should Black have played? Anything but the queen — **5...Be6**, pulling the bishop back, or 5...dxe5 taking the knight; either way Black stays well ahead.",
          }),
          t({
            zh: "**为什么 5.Nxe5 在这个版本里是好棋？**如果黑方不吃后，而是 5...dxe5 吃马，白方就走 6.Qxg4 把象吃回来，没有亏；电脑认为 5.Nxe5 在这里一点也不亏，和最好的走法差不多。可是黑方偏偏选了吃后——这一步会马上被将死。",
            en: "**Why is 5.Nxe5 good in this version?** If Black takes the knight instead with 5...dxe5, White plays 6.Qxg4 and wins the bishop back, losing nothing. The computer rates 5.Nxe5 about as good as anything else here. But Black chose the one move that runs straight into mate: taking the queen.",
          }),
        ],
      },
      {
        id: "finish",
        heading: t({
          zh: "第 6–7 步：三个小子将死",
          en: "Moves 6–7: mate with three minor pieces",
        }),
        paragraphs: [
          t({
            zh: "**6.Bxf7+ Ke7**：白象吃掉 f7 兵，同时**将军**。黑王只剩 e7 一个格子可以去，因为 e5 的白马保护着这个象，黑王不能吃它。",
            en: "**6.Bxf7+ Ke7** — the bishop takes on f7 with **check**. The black king has only one square, e7: it can't take the bishop, because the knight on e5 protects it.",
          }),
          t({
            zh: "**7.Nd5#**：另一个马跳到 d5 将军——**将死**！数一数黑王身边：d8、f8、d6 被黑方自己的后、象、兵堵住；e8、e6 被白象看着；d7 被 e5 的马看着；f6 被 d5 的马看着；f7 的白象有 e5 的马保护，也不能吃。白方只用了一个象、两个马，这三个「小子」（马和象）就把王困死了。",
            en: "**7.Nd5#** — the other knight jumps to d5 with check: **checkmate!** Count the king's squares: d8, f8 and d6 are blocked by Black's own queen, bishop and pawn; e8 and e6 are watched by the bishop; d7 by the knight on e5; f6 by the knight on d5; and the bishop on f7 can't be taken, because the e5 knight guards it. White used just a bishop and two knights — three “minor pieces” — to trap the king.",
          }),
          t({
            zh: "这时候黑方比白方多一个后和一个车，可是一点用也没有。勒加尔用自己最贵的子当「诱饵」，换来了最重要的东西：对方的王。",
            en: "At this moment Black is a queen and a rook ahead, and it doesn't help at all. Legall used his most valuable piece as bait and got the one thing that matters: the enemy king.",
          }),
        ],
      },
      {
        id: "learn",
        heading: t({ zh: "我们能学到什么", en: "What we can learn" }),
        paragraphs: [
          t({
            zh: "**① 对方「白送」的东西，先想一想再吃。**高手很少会无缘无故送后。吃之前问自己：「他为什么让我吃？吃完以后他会走什么？」",
            en: "**1. Before you grab a free piece, stop and think.** Good players rarely give away a queen for nothing. Ask yourself: “Why is he letting me take it? What will he play next?”",
          }),
          t({
            zh: "**② 钉住不一定牢靠。**被钉住的子挪开以后，只是把后亮了出来；如果挪开的那一步本身有更大的威胁，钉住就失效了。",
            en: "**2. A pin is not always a real pin.** When a pinned piece moves, it only exposes the queen behind it. If that move creates a bigger threat, the pin stops mattering.",
          }),
          t({
            zh: "**③ 将死比吃子重要。**这盘棋最后，黑方子力多得多，却输了。下棋的目标永远是对方的王。",
            en: "**3. Checkmate beats material.** At the end Black had far more pieces and still lost. The goal is always the enemy king.",
          }),
          t({
            zh: "**④ 名局也要多看几个来源。**这盘棋流传了快两百年，可是着法、年份、人名都有不同的说法。读到「传说」的时候，记得问一句：最早是谁写下来的？",
            en: "**4. Even famous games deserve a second look.** This one has been retold for nearly two hundred years, yet the moves, the year and the names all differ from book to book. When you meet a legend, ask: who wrote it down first?",
          }),
        ],
      },
      {
        id: "next",
        heading: t({ zh: "接着玩", en: "Play on" }),
        paragraphs: [
          t({
            zh: "这个陷阱靠的是马和象配合。没把握的话，先去[国际象棋入门课](/learn/chess?step=knight)练一练马怎么跳，再看看[国际象棋规则](/rules/chess#check)里将军和将死的讲法。然后[和电脑下一盘](/ai)，看看你能不能设下这个陷阱，或者躲开它。",
            en: "This trap is all about knights and a bishop working together. If you're not sure how the knight jumps, practise in the [chess lesson](/learn/chess?step=knight), then read about check and checkmate in [the chess rules](/rules/chess#check). After that, [play the computer](/ai) and see whether you can set the trap — or avoid it.",
          }),
          t({
            zh: "还想看一盘「送后」的名局？[歌剧院对局](/games/chess/opera-game)里，莫菲也把后送了出去，最后用车和象将死对方。这盘棋最后的样子叫「勒加尔杀」，[国际象棋基本杀法](/checkmates/chess#legals-mate)里有一道专门的题；同样是开局陷阱，只要四步的[学者杀法](/checkmates/chess/scholars-mate)也值得认识。",
            en: "Want another famous queen sacrifice? In [the Opera Game](/games/chess/opera-game), Morphy also gives up his queen and mates with a rook and a bishop. The final shape of this game, Légal's mate, has its own puzzle in [how to checkmate](/checkmates/chess#legals-mate), and the four-move [Scholar's Mate](/checkmates/chess/scholars-mate) is another opening trap worth knowing.",
          }),
          t({
            zh: "怎么在开局里不中这种圈套？看[国际象棋开局入门](/openings/chess)：三条开局原则、新手常犯的错，还有另一个有名的陷阱「煎肝攻击」（Fried Liver Attack）。",
            en: "How do you avoid traps like this in the opening? See [chess openings for beginners](/openings/chess): three principles, common mistakes, and another famous trap, the Fried Liver Attack.",
          }),
        ],
      },
    ],
    puzzles: {
      "legal-trap-mate2": {
        title: t({
          zh: "试一试：吃了后之后",
          en: "Try it: after the queen is gone",
        }),
        prompt: t({
          zh: "黑方刚刚吃掉了白后。白方先走，两步将死黑方。",
          en: "Black has just taken the white queen. White to move and mate in two.",
        }),
        alt: t({
          zh: "第 6 步之前的局面：白象在 c4，白马在 e5 和 c3，黑象在 d1",
          en: "The position before move 6: white bishop on c4, white knights on e5 and c3, black bishop on d1",
        }),
      },
      "legal-trap-mate1": {
        title: t({ zh: "试一试：最后一步", en: "Try it: the last move" }),
        prompt: t({
          zh: "黑王刚走到 e7。白方走一步将死黑方。",
          en: "The black king has just stepped to e7. White to move and mate in one.",
        }),
        alt: t({
          zh: "第 7 步之前的局面：白象在 f7，白马在 e5 和 c3，黑王在 e7",
          en: "The position before move 7: white bishop on f7, white knights on e5 and c3, black king on e7",
        }),
      },
    },
    figures: {
      "legal-trap-odds": {
        alt: t({
          zh: "让车的开局：白方 a1 格是空的",
          en: "Rook odds: the a1 square is empty at the start",
        }),
        caption: t({
          zh: "开局前，白方先拿掉 a1 的车",
          en: "Before the game, White removes the rook on a1",
        }),
      },
      "legal-trap-bait": {
        alt: t({
          zh: "5.Nxe5 之后：黑象可以吃 d1 的白后，白象瞄准 f7，c3 的白马瞄准 d5",
          en: "After 5.Nxe5: the black bishop can take the queen on d1, while the white bishop aims at f7 and the c3 knight at d5",
        }),
        caption: t({
          zh: "5.Nxe5：后被「送」了出去",
          en: "5.Nxe5: the queen is offered",
        }),
      },
      "legal-trap-final": {
        alt: t({
          zh: "最后局面：白马在 d5 将军，白象在 f7 和 e5 的白马看住黑王周围，黑王被自己的后、象、兵堵住",
          en: "Final position: the knight on d5 gives check, the bishop on f7 and the knight on e5 cover the king's squares, and Black's own queen, bishop and pawn block the rest",
        }),
        caption: t({
          zh: "7.Nd5#：一个象、两个马将死",
          en: "7.Nd5#: mate with a bishop and two knights",
        }),
      },
    },
    movesNote: t({
      zh: "着法用国际象棋的标准记法（SAN）：K 王、Q 后、R 车、B 象、N 马，没有字母的是兵；x 表示吃子，+ 表示将军，# 表示将死。这里是流传最广的版本，沃克 1835 年的版本见上文。",
      en: "Moves are in standard algebraic notation: K king, Q queen, R rook, B bishop, N knight, no letter for a pawn; x means a capture, + check and # checkmate. This is the most widely printed version; Walker's 1835 version is given above.",
    }),
    sourcesTitle: t({
      zh: "着法和史实的来源",
      en: "Sources for the moves and facts",
    }),
  },
} satisfies Dictionary;

export default gameLegalTrapPage;
