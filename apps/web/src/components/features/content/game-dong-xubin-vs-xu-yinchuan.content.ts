import { type Dictionary, t } from "intlayer";

/**
 * /games/xiangqi/dong-xubin-vs-xu-yinchuan 董旭彬 先负 许银川 (docs/内容页开发.md;
 * data: src/content/games/xiangqi/dong-xubin-vs-xu-yinchuan.ts). Facts:
 * xqbase gameid=31 and 东萍 view_m_7494 (event, opening, moves); 新华网 and
 * 体育参考 via 新浪体育 (蚌埠, 11 rounds, 胡荣华 champion, 许银川 second);
 * en/zh Wikipedia 「Xu Yinchuan / 许银川」 and 广象网 player page (born
 * 1975-08-05 in 惠来, national titles, world titles). The page explains only
 * the last six moves in detail. Move judgements checked with Pikafish and
 * 象棋云库 chessdb.cn (review #15): Red's trouble starts with 23.炮七进七;
 * 29.马八进九 only makes the end come sooner.
 */
const gameDongXubinVsXuYinchuanPage = {
  key: "game-dong-xubin-vs-xu-yinchuan-page",
  content: {
    meta: {
      title: t({
        zh: "董旭彬先负许银川（2000）：双车马绝杀",
        en: "Dong Xubin vs Xu Yinchuan: two-chariot mate",
      }),
      description: t({
        zh: "2000 年全国象棋个人赛，许银川执黑对董旭彬。红马吃了一个卒，打开了一条路；许银川两个车加一匹马，三步就把红帅将死。一步步回放，看懂最后的杀法。",
        en: "2000 Chinese national championship: Red's horse grabs a pawn and opens a file, and Xu Yinchuan mates with two chariots and a horse three moves later.",
      }),
      ogAlt: t({
        zh: "最后局面：黑车在红方底线将军，另一个黑车和黑马封住红帅的退路",
        en: "Final position: a black Chariot checks on Red's back row while the other Chariot and a Horse close the red General's escape",
      }),
    },
    title: t({
      zh: "董旭彬 先负 许银川",
      en: "Dong Xubin vs Xu Yinchuan",
    }),
    subtitle: t({
      zh: "2000 年全国个人赛：一个卒换来的绝杀",
      en: "2000 national championship: the pawn grab that opened the door",
    }),
    lead: t({
      zh: "**这是真正的全国比赛里下出来的一盘棋。**黑方是后来一共六次拿到全国冠军的许银川。前面二十多个回合，双方下得难分高下；后来红方慢慢落了下风，到了第 29 回合，红方的马去吃一个卒，无意中让开了一条路。许银川的车顺着这条路冲下去，三步就和另一个车、一匹马一起把红帅将死了。",
      en: "**This game was played at a real national championship.** Black is Xu Yinchuan, who would go on to win China's national title six times. For more than twenty moves neither side could get ahead. Then Red slowly fell behind, and on move 29 Red's Horse went off to grab a Soldier — and without meaning to, it opened a road. Xu's Chariot raced down that road, and three moves later two Chariots and a Horse had checkmated the red General.",
    }),
    facts: {
      title: t({ zh: "这盘棋的档案", en: "The game at a glance" }),
      rows: [
        {
          label: t({ zh: "红方", en: "Red" }),
          value: t({
            zh: "董旭彬（上海浦东队）",
            en: "Dong Xubin (Shanghai Pudong team)",
          }),
        },
        {
          label: t({ zh: "黑方", en: "Black" }),
          value: t({
            zh: "许银川（广东队，当时 25 岁）",
            en: "Xu Yinchuan (Guangdong team, then 25)",
          }),
        },
        {
          label: t({ zh: "比赛", en: "Event" }),
          value: t({
            zh: "2000 年（环球药业杯）全国象棋个人赛，男子甲组",
            en: "Chinese National Xiangqi Individual Championship 2000, men's top division",
          }),
        },
        {
          label: t({ zh: "时间地点", en: "When and where" }),
          value: t({
            zh: "2000 年 11 月，安徽蚌埠",
            en: "November 2000, Bengbu, Anhui province",
          }),
        },
        {
          label: t({ zh: "开局", en: "Opening" }),
          value: t({
            zh: "飞相局对左过宫炮",
            en: "Elephant Opening against the Left Palace-Crossing Cannon",
          }),
        },
        {
          label: t({ zh: "结果", en: "Result" }),
          value: t({
            zh: "黑胜，第 31 回合将死",
            en: "Black wins by checkmate on move 31",
          }),
        },
      ],
    },
    replay: {
      heading: t({ zh: "先看一遍", en: "Watch it first" }),
      intro: t({
        zh: "这盘棋有 31 个回合，前面比较复杂，可以先点「跳到最后」看结局，再从第 26 回合开始一步一步看。看到哪一步都可以点「从这个局面和电脑接着下」。",
        en: "The game is 31 moves long and the early part is complicated, so you may want to jump to the end first, then step through from move 26. At any move you can press “Play on from here against the computer”.",
      }),
      alt: t({
        zh: "中国象棋开局局面，回放从这里开始",
        en: "The xiangqi starting position, where the replay begins",
      }),
    },
    sections: [
      {
        id: "story",
        heading: t({
          zh: "故事：「少年冠军」许银川",
          en: "The story: Xu Yinchuan, a champion at 18",
        }),
        paragraphs: [
          t({
            zh: "许银川 1975 年出生在广东惠来。1993 年，18 岁的他第一次拿到全国象棋个人赛冠军，在他之前，只有胡荣华拿冠军时比他更年轻。后来他一共拿了六次全国冠军，还三次拿到世界象棋锦标赛的个人冠军。他和同样来自广东的吕钦被大家叫作「岭南双雄」。",
            en: "Xu Yinchuan was born in 1975 in Huilai, in the southern province of Guangdong. In 1993, at 18, he won the Chinese national individual championship for the first time; only Hu Ronghua had ever won it younger. Xu went on to win the national title six times and the World Xiangqi Championship three times. Together with Lü Qin, also from Guangdong, he was nicknamed one of the “Two Heroes of the South”.",
          }),
          t({
            zh: "2000 年 11 月，全国象棋个人赛在安徽蚌埠举行，十天下了 11 轮。最后的冠军是 55 岁的胡荣华，这是他第 14 次拿全国冠军；许银川得了亚军，吕钦第三。这一盘是许银川在这次比赛里执黑赢下的一局，对手是上海浦东队的董旭彬。",
            en: "In November 2000 the national championship was held in Bengbu, in Anhui province: 11 rounds in ten days. It was won by Hu Ronghua, then 55 years old, for the 14th time; Xu finished second and Lü Qin third. This is one of Xu's wins at that event, playing Black against Dong Xubin of the Shanghai Pudong team.",
          }),
          t({
            zh: "这盘棋的大部分都是高手之间复杂的较量，对初学者来说有点难，看不懂也很正常，就算是下得不错的棋友，也要花时间才能看懂。所以这一页只简单说说前面，把力气放在最后几个回合：一步看起来不起眼的吃卒，怎样让红帅很快就被将死。",
            en: "Most of this game is a complicated battle between strong players, which is hard to follow when you are just starting out — not understanding it is completely normal; even strong club players need time to understand it. So this page only sketches the first part and spends its time on the last few moves: how one harmless-looking pawn grab turned into a quick checkmate.",
          }),
        ],
      },
      {
        id: "middle",
        heading: t({
          zh: "第 1–25 回合：慢慢地挤进红方底线",
          en: "Moves 1–25: creeping in along Red's back row",
        }),
        paragraphs: [
          t({
            zh: "**1. 相三进五 炮8平4**：红方第一步没有走当头炮，而是把相飞到中间，这叫「**飞相局**」，是一种很稳的开局。黑方把炮移到另一边的士角，叫「**过宫炮**」。双方都先把阵势摆稳，再慢慢找机会。",
            en: "**1. E3+5 C8.4** — instead of the central cannon, Red moves an Elephant to the middle: the **Elephant Opening**, a calm and solid start. Black moves a Cannon across to the corner of its palace on the other side: the **Palace-Crossing Cannon**. Both sides first build a safe camp and look for chances later.",
          }),
          t({
            zh: "中间一段双方你来我往，换掉了好几个子。比较显眼的是许银川的两步：**17…炮4进7**，黑炮钻进了红方的九宫；**19…车8进8**，黑车一直冲到红方的底线。从那以后，红方的底线上就一直站着黑方的子。电脑看，前 22 个回合双方一直没有拉开大的差距。",
            en: "In the middle both sides attacked and defended, and several pieces were traded. Two of Xu's moves stand out: **17…C4+7**, sending a Cannon right into Red's palace, and **19…R8+8**, taking a Chariot all the way to Red's back row. From then on, black pieces never left Red's bottom rows. The computer sees no big difference between the two sides for the first 22 moves.",
          }),
          t({
            zh: "**23. 炮七进七 象5退3**：红方把守在家里的炮一下冲到黑方底线，和黑炮兑掉了（黑象把红炮吃了回去）。电脑认为这是红方第一次明显走软：红方的子都在前面，自己家里却越来越空。**24…马6进8 25. 炮三退二 马8进9 26. 车三平四 马9进7**：黑马绕了一个大圈，也跳到了红方的底下。**27. 帅五进一 炮4平1 28. 相五进七 车8平7**：红帅往上走了一步，黑车顺着底线吃掉了红方退回来防守的炮。现在黑方的一个车、一匹马、一个炮都挤在红帅的身边。",
            en: "**23. C7+7 E5-3** — Red sends the Cannon that was guarding its own camp all the way to Black's back row to trade it for a black Cannon (a black Elephant takes back). The computer thinks this is Red's first real slip: Red's pieces are all up the board while its own camp gets emptier. **24…H6+8 25. C3-2 H8+9 26. R3.4 H9+7** — the black Horse takes a long walk and also lands deep in Red's camp. **27. K5+1 C4.1 28. E5+7 R8.7** — the red General steps up one point, and the black Chariot slides along the back row and takes the Cannon that Red had pulled back to defend. Now a black Chariot, Horse and Cannon are all crowded around the red General.",
          }),
        ],
      },
      {
        id: "turn",
        heading: t({
          zh: "第 29 回合：吃一个卒，让开一条路",
          en: "Move 29: one pawn, one open road",
        }),
        paragraphs: [
          t({
            zh: "看下面第一张图：黑方的车、马、炮已经来到红帅附近，可是还差一点力量。黑方的另一个车在河边，它想冲到红方底下，最近的一条路是 2 路（红方的 8 路），可这条路被红方的马挡住了。这匹马就像一扇门。",
            en: "Look at the first diagram below. Black's Chariot, Horse and Cannon are already gathered around the red General, but they need one more helper. Black's other Chariot is up by the river. Its quickest way down to Red's back rows is the b-file (Black calls it file 2, Red file 8) — and a red Horse is standing in the middle of that road, like a closed door.",
          }),
          t({
            zh: "**29. 马八进九？**红马跳到边上，吃掉了黑方的一个卒。多吃一个卒看起来不错，可是「门」打开了。其实走这一步之前，红方已经很难守住了；这一步让黑车有了路，红帅很快就被将死。电脑认为这里应该先把帅横移一步（帅五平四），还能多撑一阵。",
            en: "**29. H8+9?** — the red Horse jumps to the edge and captures a black Soldier. An extra pawn sounds nice, but the door is now open. Red was already in deep trouble before this move; now the black Chariot has a road, and mate comes very soon. The computer would have moved the General sideways first (K5.4) and held out longer.",
          }),
          t({
            zh: "**29…车3平2！**黑车马上横到这条刚打开的路上，下一步就要一路冲下来。高手的眼睛总是盯着「路」：哪条线通了，车就往哪里去。",
            en: "**29…R3.2!** — the black Chariot immediately slides onto the road that has just opened. Next it will race down that file. Strong players always watch the open lines: as soon as a file clears, the Chariot goes there.",
          }),
        ],
      },
      {
        id: "finish",
        heading: t({
          zh: "第 30–31 回合：两个车加一匹马",
          en: "Moves 30–31: two chariots and a horse",
        }),
        paragraphs: [
          t({
            zh: "**30. 帅五平四 车2进4**：红帅往旁边躲，黑车沿着刚打开的路一路冲下来，停在红方第二条横线上将军。红方可以用仕挡一下，也可以把帅往上走。",
            en: "**30. K5.4 R2+4** — the red General steps aside, and the black Chariot charges all the way down the open file to Red's second row, giving check along it. Red can block with an Advisor, or move the General up.",
          }),
          t({
            zh: "**31. 帅四进一？车7平6**：红帅往上走了一步，停在红方底线上的那个黑车横过来，吃掉红仕，同时将军。红帅往下走，那条横线被另一个黑车管着；往左右走，一边是九宫外面，另一边正好被黑马看着；再往上也出了九宫，帅是不能出九宫的。挡也挡不住，吃也吃不掉——**将死**！",
            en: "**31. K4+1? R7.6** — the red General steps up, and the black Chariot on the back row slides over, takes the red Advisor and gives check. Down is no good: that row belongs to the other black Chariot. Sideways is no good either: one side is outside the palace, and the black Horse covers the other. Up is outside the palace too, and a General may never leave its palace. Nothing can block and nothing can capture the Chariot: **checkmate!**",
          }),
          t({
            zh: "电脑说，第 31 回合用仕挡住将军，能多撑一会儿，但局面已经没救了。电脑还发现，红方的麻烦从第 23 回合把家里的炮拿去兑掉（炮七进七）就开始了；第 29 回合那个卒一吃，路一打开，就输得更快了。",
            en: "The computer says blocking with an Advisor on move 31 would have held out a little longer, but by then the position could not be saved. In fact Red's troubles began on move 23, when Red traded off the Cannon that was guarding its camp (C7+7); grabbing the Soldier on move 29 opened the road and simply made the end come sooner.",
          }),
        ],
      },
      {
        id: "learn",
        heading: t({ zh: "我们能学到什么", en: "What we can learn" }),
        paragraphs: [
          t({
            zh: "**① 挡路的子不要随便走开。**红马本来在帮红帅「看门」，它去吃卒，门就开了。走一个子之前，先问问：它现在在保护谁？",
            en: "**1. Don't move a piece that is blocking a road.** The red Horse was standing guard for its General; when it went to eat a pawn, the door swung open. Before moving a piece, ask: who is it protecting right now?",
          }),
          t({
            zh: "**② 车最喜欢通畅的路。**象棋里车最厉害，可它需要一条没有子挡着的直线。看到对方的车，就要想一想：它离我的帅最近的路是哪一条？这盘棋里，黑车从河边到红帅旁边的横线，只用了两步。",
            en: "**2. Chariots love open lines.** The Chariot is the strongest piece in xiangqi, but it needs a clear straight line. Whenever you see an enemy Chariot, ask: what is its shortest road to my General? In this game the black Chariot needed only two moves to travel from the river to the row right next to the red General.",
          }),
          t({
            zh: "**③ 将死要几个子一起合作。**最后一步是车将军，可是另一个车看住了下面，马看住了旁边，九宫的边界挡住了上面。单靠一个车，抓不住帅。",
            en: "**3. Checkmate is teamwork.** The last move was a Chariot check, but the other Chariot held the row below, the Horse covered the side, and the edge of the palace closed the way up. One Chariot alone could never have caught the General.",
          }),
          t({
            zh: "**④ 帅不能出九宫。**这条规则在最后起了大作用：红帅往上一步就是九宫外面，所以那里根本不能去。",
            en: "**4. The General must stay in its palace.** That rule mattered at the end: the point above the red General was outside the palace, so it simply could not go there.",
          }),
          t({
            zh: "**⑤ 数一数谁的人多。**最后的时候，红帅身边有黑方两个车、一匹马，旁边还有一个炮；红方能来帮忙的只有仕和相，两个红车都在前面，来不及回家。进攻的子比防守的子多，杀棋就容易成功。",
            en: "**5. Count the helpers.** At the end, two black Chariots and a Horse were next to the red General, with a black Cannon close by. Red had only its Advisors and Elephants at home; both red Chariots were far up the board and could not get back in time. When the attackers outnumber the defenders near the General, a mate is usually not far away.",
          }),
        ],
      },
      {
        id: "next",
        heading: t({ zh: "接着玩", en: "Play on" }),
        paragraphs: [
          t({
            zh: "帅为什么不能出九宫？车为什么一冲就到底？[象棋规则](/rules/xiangqi#general)里讲了每个子怎么走，[象棋入门课](/learn/xiangqi?step=chariot)里可以亲手练习车的走法。两个车配合着把将逼死，[象棋基本杀法](/checkmates/xiangqi)里有一招「双车错」，可以去做一做那道题。",
            en: "Why can't the General leave its palace, and how can a Chariot travel so far in one move? [The xiangqi rules](/rules/xiangqi#general) explain every piece, and the [xiangqi lesson](/learn/xiangqi?step=chariot) lets you practise the Chariot yourself. Two Chariots working together also make the Double Chariots mate in [basic xiangqi checkmates](/checkmates/xiangqi) — try that puzzle.",
          }),
          t({
            zh: "然后去[和电脑下一盘](/ai)，试着让两个车一起进攻；想多了解许银川和其他几位棋王的故事，可以看看[中国象棋传奇大师](/players/xiangqi-masters)。也可以在[首页](/)开个房间，和朋友一起把最后几步摆一遍：一个人当董旭彬，看看能不能找到别的走法守住。",
            en: "Then [play the computer](/ai) and try attacking with both Chariots together. To read more about Xu Yinchuan and other legends of the game, see [famous xiangqi masters](/players/xiangqi-masters). Or open a room on the [home page](/) and set up the last few moves with a friend: one of you plays Dong Xubin and looks for a better defence.",
          }),
        ],
      },
    ],
    puzzles: {
      "dong-xubin-vs-xu-yinchuan-mate": {
        title: t({
          zh: "试一试：许银川的最后一步",
          en: "Try it: Xu's last move",
        }),
        prompt: t({
          zh: "轮到黑方走。红帅刚刚往上走了一步。黑方走一步将死红方。",
          en: "Black to move. The red General has just stepped up. Black mates in one.",
        }),
        alt: t({
          zh: "第 31 回合黑方走之前的局面：两个黑车一个在红方底线、一个在红方第二条横线，黑马在红帅旁边",
          en: "Before Black's 31st move: one black Chariot on Red's back row, the other on Red's second row, and a black Horse next to the red General",
        }),
      },
    },
    figures: {
      "dong-xubin-vs-xu-yinchuan-net": {
        alt: t({
          zh: "第 28 回合后：黑车、黑马、黑炮都在红方底下，红马挡着黑方另一个车下来的路",
          en: "After move 28: a black Chariot, Horse and Cannon deep in Red's camp; a red Horse blocks the road for Black's other Chariot",
        }),
        caption: t({
          zh: "第 28 回合后：红马（绿圈）还挡着路",
          en: "After move 28: the red Horse (green ring) still blocks the road",
        }),
      },
      "dong-xubin-vs-xu-yinchuan-open-file": {
        alt: t({
          zh: "29. 马八进九 以后：红马跳到边上吃卒，黑车可以横过来，再一路冲到红方底下",
          en: "After 29. H8+9: the red Horse has jumped to the edge to take a pawn, and the black Chariot can now swing across and run all the way down",
        }),
        caption: t({
          zh: "29. 马八进九？门开了",
          en: "29. H8+9? The door is open",
        }),
      },
      "dong-xubin-vs-xu-yinchuan-final": {
        alt: t({
          zh: "最后局面：黑车在红方底线将军，另一个黑车管住红帅下面的横线，黑马看住旁边的点，别的点都在九宫外",
          en: "Final position: a black Chariot checks from Red's back row, the other holds the row below the General, the Horse covers the point beside it, and the other points are outside the palace",
        }),
        caption: t({
          zh: "31…车7平6：将死",
          en: "31…R7.6: checkmate",
        }),
      },
    },
    movesNote: t({
      zh: "着法用中文记谱：先写哪个子，再写它在第几路，然后是「进」（向前）、「退」（向后）或「平」（横走），最后是走到第几路或走几步。红方用中文数字，从红方右手边数；黑方用阿拉伯数字，从黑方右手边数。",
      en: "Moves are in WXF notation: a letter for the piece (K General, A Advisor, E Elephant, H Horse, R Chariot, C Cannon, P Soldier), the file it stands on, then + (forward), − (back) or . (sideways), and finally the file it moves to or the number of points it moves. Files are numbered 1–9 from each player's own right.",
    }),
    sourcesTitle: t({
      zh: "着法和史实的来源",
      en: "Sources for the moves and facts",
    }),
  },
} satisfies Dictionary;

export default gameDongXubinVsXuYinchuanPage;
