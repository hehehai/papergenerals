import { type Dictionary, t } from "intlayer";

/**
 * /games/xiangqi/li-zhiping-vs-lu-qin 李智屏 先胜 吕钦 (docs/内容页开发.md;
 * data: src/content/games/xiangqi/li-zhiping-vs-lu-qin.ts). Facts: xqbase
 * gameid=3152, 广象网 and 东萍 (event, opening, moves; month, round and day
 * differ, so the page says only 2004), 武汉晚报 via 搜狐体育 2005-06-30 (宜昌);
 * en/zh Wikipedia 「Lü Qin / 吕钦」, zh「全国象棋个人赛」 and 广象网 player
 * pages (born 1962-08-10; national titles 1986, 1988, 1999, 2003, 2004);
 * 广象网 and 百度百科 (李智屏: born 1972, 象棋大师). His fifth title came in
 * November 2004, after this game, so the page says "four times then". Move
 * judgements checked with Pikafish and 象棋云库 chessdb.cn (review #15): the
 * real mistake is 13…车6平5 (车6平9 was best); 14.炮八平一 is Red's one
 * strong move; 14…马7进9 turns a bad position into a forced mate.
 */
const gameLiZhipingVsLuQinPage = {
  key: "game-li-zhiping-vs-lu-qin-page",
  content: {
    meta: {
      title: t({
        zh: "李智屏先胜吕钦（2004）：17 回合攻杀",
        en: "Li Zhiping beats Lü Qin in 17 moves (2004)",
      }),
      description: t({
        zh: "2004 年象棋甲级联赛，李智屏只用 17 个回合就逼得四届全国冠军吕钦认输。一个送到马嘴边的炮，接着马、车、炮连续三步将军。一步步回放，看懂红方的攻杀。",
        en: "In the 2004 Chinese xiangqi league, Li Zhiping beat four-time national champion Lü Qin in 17 moves: a cannon left as bait, then three checks in a row.",
      }),
      ogAlt: t({
        zh: "最后局面：红炮隔着红马将军，红车封住黑将下面的横线",
        en: "Final position: a red Cannon checks over a red Horse while a red Chariot closes the row below the black General",
      }),
    },
    title: t({ zh: "李智屏 先胜 吕钦", en: "Li Zhiping vs Lü Qin" }),
    subtitle: t({
      zh: "2004 年象甲联赛：17 个回合的快速攻杀",
      en: "2004 Chinese league: a 17-move attack",
    }),
    lead: t({
      zh: "**再厉害的高手，也可能一步走错就输。**2004 年的全国象棋甲级联赛上，当时已经四次拿到全国冠军（这一年秋天又拿了第五次）的特级大师吕钦，执黑对湖北队的李智屏。第 14 回合，红方把一个炮放到了黑马嘴边；吕钦吃了它，红方马上用马、车、炮连着将了三军。只下了 17 个回合，吕钦就认输了。",
      en: "**Even a great master can lose with one wrong step.** In the 2004 Chinese xiangqi league, grandmaster Lü Qin — already a four-time national champion, with a fifth title to come that autumn — played Black against Li Zhiping of the Hubei team. On move 14 Red left a Cannon right in front of a black Horse. Lü took it, and Red answered with three checks in a row, by a Horse, a Chariot and a Cannon. After only 17 moves, Lü resigned.",
    }),
    facts: {
      title: t({ zh: "这盘棋的档案", en: "The game at a glance" }),
      rows: [
        {
          label: t({ zh: "红方", en: "Red" }),
          value: t({
            zh: "李智屏（湖北队，象棋大师）",
            en: "Li Zhiping (Hubei team, xiangqi master)",
          }),
        },
        {
          label: t({ zh: "黑方", en: "Black" }),
          value: t({
            zh: "吕钦（广东队，特级大师，当时 41 岁）",
            en: "Lü Qin (Guangdong team, grandmaster, then 41)",
          }),
        },
        {
          label: t({ zh: "比赛", en: "Event" }),
          value: t({
            zh: "2004 年（将军杯）全国象棋甲级联赛，湖北队对广东队",
            en: "Chinese National Xiangqi League 2004, Hubei against Guangdong",
          }),
        },
        {
          label: t({ zh: "时间地点", en: "When and where" }),
          value: t({
            zh: "2004 年，湖北宜昌",
            en: "2004, Yichang, Hubei province",
          }),
        },
        {
          label: t({ zh: "开局", en: "Opening" }),
          value: t({
            zh: "飞相局对进 7 卒",
            en: "Elephant Opening against the Soldier advance on file 7",
          }),
        },
        {
          label: t({ zh: "结果", en: "Result" }),
          value: t({
            zh: "红胜，第 17 回合后黑方认输（再走两步就会被将死）",
            en: "Red wins: Black resigned after move 17 (mate was two moves away)",
          }),
        },
      ],
    },
    replay: {
      heading: t({ zh: "先看一遍", en: "Watch it first" }),
      intro: t({
        zh: "这盘棋只有 17 个回合。点 ▶ 一步一步看，最精彩的是第 14 回合以后。看到哪一步都可以点「从这个局面和电脑接着下」——比如在第 14 回合换你执黑，看看能不能不上当。",
        en: "The game is only 17 moves long. Step through with ▶; the exciting part starts at move 14. At any move you can press “Play on from here against the computer” — try taking Black at move 14 and see if you can resist the bait.",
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
          zh: "故事：冠军也会被「快刀」砍倒",
          en: "The story: a champion cut down fast",
        }),
        paragraphs: [
          t({
            zh: "吕钦 1962 年出生，是广东队的特级大师。他一共拿过五次全国象棋个人赛冠军（1986、1988、1999、2003、2004 年），也拿过世界冠军，和许银川一起被叫作「岭南双雄」。在象棋界，他是大家公认的顶尖高手之一。",
            en: "Lü Qin, born in 1962, is a grandmaster from the Guangdong team. He won the Chinese national individual championship five times (1986, 1988, 1999, 2003 and 2004) and has also been world champion. Together with Xu Yinchuan he was nicknamed one of the “Two Heroes of the South”. In the xiangqi world he is counted among the very best players of his time.",
          }),
          t({
            zh: "全国象棋甲级联赛（大家简称「象甲」）是各省市的队伍之间的比赛，一个队派几名棋手，和对方的棋手一对一地下。2004 年，广东队到湖北宜昌比赛，吕钦遇上了湖北队的李智屏。李智屏 1972 年出生，是湖北的象棋大师，比吕钦小十岁。",
            en: "The National Xiangqi League is a competition between teams from different provinces and cities: each team sends several players, who play the other team's players one against one. In 2004 the Guangdong team came to Yichang in Hubei province, and Lü Qin sat down opposite Li Zhiping of the Hubei team. Li, born in 1972, is a xiangqi master from Hubei, ten years younger than Lü.",
          }),
          t({
            zh: "下面就是这盘棋。它只有 17 个回合，最后的攻杀又快又清楚：红方用一个炮当诱饵，黑方一吃，红方连将三步，黑方就没救了。第二年两队又一次交手时，当地报纸还提到，吕钦报了「去年在宜昌负于李智屏」的一箭之仇。",
            en: "This is that game. It lasts only 17 moves, and the attack at the end is fast and clear: Red uses a Cannon as bait, Black takes it, Red gives three checks in a row, and Black is lost. When the two teams met again in the following season, a local newspaper wrote that Lü had finally taken revenge for “last year's loss to Li Zhiping in Yichang”.",
          }),
        ],
      },
      {
        id: "opening",
        heading: t({
          zh: "第 1–13 回合：安静的开局",
          en: "Moves 1–13: a quiet start",
        }),
        paragraphs: [
          t({
            zh: "**1. 相三进五 卒7进1**：红方先飞相，这是很稳的「**飞相局**」；黑方挺起 7 路卒，给马让出路来。前面几步，双方都在把车马走出来：红方两个车都抬了起来，黑方的车也横过来，冲进了红方的阵地。",
            en: "**1. E3+5 P7+1** — Red starts with the calm **Elephant Opening**, and Black pushes a Soldier forward to make room for its Horse. In the first few moves both sides bring out their Chariots and Horses: Red lifts both Chariots, and Black's Chariot swings across and drives into Red's half of the board.",
          }),
          t({
            zh: "**10. 炮八进四 马5进7 11. 马六进五 卒5进1 12. 马五进三**：红马一步一步往前跳，跳到了黑方的河边，离黑将越来越近。**12…炮8平9 13. 前车平二 车6平5**：黑方把炮挪到边上，黑车吃掉了红方的中兵。",
            en: "**10. C8+4 H5+7 11. H6+5 P5+1 12. H5+3** — step by step the red Horse hops forward until it stands by the river on Black's side, getting closer and closer to the black General. **12…C8.9 13. The front chariot moves to file 2 (R+.2) R6.5** — Black moves a Cannon to the edge, and the black Chariot takes Red's middle Soldier.",
          }),
          t({
            zh: "到这里，黑方还多吃了红方一个兵，一切看起来都很平静。可是用电脑一查，黑车去吃中兵其实已经出了问题：电脑更喜欢吃红方的边兵（车6平9）。危险就藏在下一步。留意黑方 7 路的马和边上的卒，它们马上就要登场了。",
            en: "Black has even won a Soldier, and everything looks calm. But the computer says taking the middle Soldier was already a problem: it prefers taking Red's edge Soldier instead (R6.9). The danger is hidden in the very next move. Keep an eye on the black Horse on file 7 and the black Soldier on the edge: both are about to matter.",
          }),
        ],
      },
      {
        id: "bait",
        heading: t({
          zh: "第 14 回合：送到马嘴边的炮",
          en: "Move 14: a cannon in front of the horse",
        }),
        paragraphs: [
          t({
            zh: "**14. 炮八平一！**红炮隔着一个卒当炮架，横着打掉了黑方边上的卒。可它落下的地方，正好在黑马能跳到的点上。黑马吃炮，红马也能把黑马吃回来，看上去就是一个炮换一匹马。这是一步好棋：电脑看，红方别的走法都没有这么厉害。",
            en: "**14. C8.1!** — the red Cannon jumps along the row over a Soldier and takes another black Soldier on the edge. But it lands right on a point the black Horse can jump to. If the black Horse takes it, the red Horse can take back — it looks like a simple swap of a Cannon for a Horse. This is a strong move: the computer finds nothing else nearly as good for Red.",
          }),
          t({
            zh: "**14…马7进9？**吕钦吃了炮。红方没有急着吃回黑马，而是马上开始将军。这是整盘棋的转折点：吃炮以前，黑方虽然已经不好下，还能抵抗；吃了以后，电脑算出红方可以一路将死黑方。电脑认为黑方应该用边炮吃掉红方的边兵（炮9进4），不过就算那样，黑方也还是很难守。",
            en: "**14…H7+9?** — Lü takes the Cannon. Red does not bother taking the Horse back; instead the checks begin at once. This is the turning point of the game. Before it, Black was already in trouble but could still fight; after it, the computer finds a forced checkmate for Red. It suggests taking Red's edge Soldier with the edge Cannon instead (C9+4) — though even then Black would have had a hard time.",
          }),
          t({
            zh: "为什么吃一个炮会输？因为那匹黑马原来站在 7 路，离黑将不远，它一离开，黑将身边就空了一块。",
            en: "Why does winning a Cannon lose the game? Because that black Horse used to stand on file 7, not far from the General. Once it leaves, a hole opens next to the General.",
          }),
        ],
      },
      {
        id: "attack",
        heading: t({
          zh: "第 15–17 回合：马、车、炮连将三军",
          en: "Moves 15–17: Horse, Chariot, Cannon — three checks",
        }),
        paragraphs: [
          t({
            zh: "**15. 马三进四 将5进1 16. 车二进四 将5进1**：红马跳到黑将的斜前方将军，黑将只能往前走一步；红车冲到黑方阵地里，在将的那条横线上再将一军，黑将又只能往前走。每一步将军，黑方都只有一种走法，根本没有时间调子回来防守。",
            en: "**15. H3+4 K5+1 16. R2+4 K5+1** — the red Horse jumps in and gives check, and the black General can only step forward. Then the red Chariot charges in and checks along the General's row, and the General has to step forward again. Each check leaves Black just one legal move, so Black never gets a moment to bring a defender back.",
          }),
          t({
            zh: "**17. 炮二进五**：红炮冲上来，隔着自己的马，在横线上将军。黑将往回退，那条横线被红车管着；往旁边走，炮还隔着马打得到它。黑方只能用马来挡，或者用将吃掉红马——可不管怎样，红方再走两步就能将死。吕钦看清了这一点，就认输了。",
            en: "**17. C2+5** — the red Cannon moves up and checks along the row, using Red's own Horse as its screen. If the General steps back, that row belongs to the red Chariot; if it steps sideways, the Cannon still reaches it over the Horse. Black can only block with a Horse or take the red Horse with the General — but whatever Black does, Red mates within two more moves. Lü saw that, and resigned.",
          }),
          t({
            zh: "比如黑将吃掉红马（将5平6），红方就用另一个车直冲上来（车三进六），将死。看下面第二张图：如果黑马还在原来的位置，炮和将之间就会有两个子，炮根本将不了军——这就是第 14 回合那匹马的作用。",
            en: "For example, if the General takes the red Horse (K5.6), Red's other Chariot charges straight up (R3+6) and it is mate. Look at the second diagram below: if the black Horse were still on its old point, there would be two pieces between the Cannon and the General, and the Cannon could not give check at all. That is what the Horse was doing on move 14.",
          }),
        ],
      },
      {
        id: "learn",
        heading: t({ zh: "我们能学到什么", en: "What we can learn" }),
        paragraphs: [
          t({
            zh: "**① 白送的子要先想一想。**对方把炮放到你的马嘴边——这时候不要马上吃，先问自己：对方为什么这样走？我的马走开以后，哪里会空出来？",
            en: "**1. Think before you take a free piece.** When your opponent puts a Cannon right in front of your Horse, don't grab it at once. First ask: why did he do that? If my Horse moves away, what hole will it leave behind?",
          }),
          t({
            zh: "**② 连续将军很可怕。**每一次将军，对方都必须先应将，没空做别的事。马、车、炮轮流将军，黑将只能一步一步被赶出来。红方甚至没有去吃回那匹黑马——黑方多出来的子，根本没有机会派上用场。",
            en: "**2. A run of checks is dangerous.** After every check the other side must deal with it first and has no time for anything else. With Horse, Chariot and Cannon checking in turn, the black General was simply driven out step by step. Red never even bothered to take back the black Horse: Black's extra piece never got a single chance to help.",
          }),
          t({
            zh: "**③ 将身边的子很重要。**黑马本来不在九宫里，可它挡住了一条横线，就是在保护将。棋子的作用，不光看它能吃什么，还要看它挡住了什么。",
            en: "**3. The pieces next to your General matter.** The black Horse was not even inside the palace, yet by blocking a row it was protecting the General. A piece's job is not only what it can capture, but also what it blocks.",
          }),
          t({
            zh: "**④ 认输也是一种本事。**吕钦没有等到真的被将死，看清了结局就认输了。高手之间常常这样，这也是尊重对手的一种方式。",
            en: "**4. Knowing when it's over.** Lü did not wait to be checkmated on the board; once he saw the end coming, he resigned. Strong players often do this — it is also a way of showing respect to the opponent.",
          }),
        ],
      },
      {
        id: "next",
        heading: t({ zh: "接着玩", en: "Play on" }),
        paragraphs: [
          t({
            zh: "最后这一步，炮借自己的马当炮架将军。很多杀法都用到这个想法，[象棋基本杀法](/checkmates/xiangqi)里的「马后炮」就是一个例子：马在前，炮在后。马为什么会被「蹩腿」、炮为什么要隔一个子？[象棋规则](/rules/xiangqi#horse)里都讲了，[象棋入门课](/learn/xiangqi?step=horse)里还可以亲手练。",
            en: "In the last check the Cannon uses Red's own Horse as its screen. Many mating patterns use this idea; the Horse and Cannon mate in [basic xiangqi checkmates](/checkmates/xiangqi) is one of them: the Horse in front, the Cannon behind. Why can a Horse be blocked, and why does a Cannon need a screen? [The xiangqi rules](/rules/xiangqi#horse) explain, and the [xiangqi lesson](/learn/xiangqi?step=horse) lets you practise.",
          }),
          t({
            zh: "然后去[和电脑下一盘](/ai)，看看你能不能也用连续将军把对方的将赶出来；想认识吕钦和另外几位传奇棋王的故事，可以看看[中国象棋传奇大师](/players/xiangqi-masters)；或者在[首页](/)开个房间，和朋友一起摆一摆第 14 回合：一个人当吕钦，想一想不吃炮的话该怎么走。",
            en: "Then [play the computer](/ai) and see whether you can drive out the enemy General with a run of checks too. To learn more about Lü Qin and five other legends, visit [famous xiangqi masters](/players/xiangqi-masters). Or open a room on the [home page](/) and set up move 14 with a friend: one of you plays Lü Qin and works out what to do instead of taking the Cannon.",
          }),
        ],
      },
    ],
    puzzles: {
      "li-zhiping-vs-lu-qin-finish": {
        title: t({ zh: "试一试：第 17 回合", en: "Try it: move 17" }),
        prompt: t({
          zh: "轮到红方走。找到让吕钦认输的那一步。真实的对局走完这一步就结束了；在这道题里，棋盘会替黑方走一步（用将吃掉红马），你再走一步把黑将将死。提示：炮需要一个炮架。",
          en: "Red to move. Find the move that made Lü Qin resign. The real game ended there; in this puzzle the board will answer for Black (the General takes the Horse), and then you deliver mate. Hint: a Cannon needs a screen.",
        }),
        alt: t({
          zh: "第 17 回合之前的局面：黑将被赶到了九宫最前面，红马在将的旁边，红车在将身后的横线上",
          en: "Before move 17: the black General has been driven to the front of its palace, a red Horse beside it and a red Chariot on the row behind it",
        }),
      },
    },
    figures: {
      "li-zhiping-vs-lu-qin-bait": {
        alt: t({
          zh: "第 14 回合红方走完以后：红炮吃了边卒，落在黑马能跳到的点上",
          en: "After Red's 14th move: the red Cannon has taken the edge Soldier and stands where the black Horse can jump",
        }),
        caption: t({
          zh: "14. 炮八平一：送到马嘴边的炮",
          en: "14. C8.1: a Cannon left for the Horse",
        }),
      },
      "li-zhiping-vs-lu-qin-check": {
        alt: t({
          zh: "15. 马三进四 以后：红马将军；黑马原来站的点（红点）已经空了",
          en: "After 15. H3+4: the red Horse gives check; the point where the black Horse used to stand (red dot) is now empty",
        }),
        caption: t({
          zh: "15. 马三进四：第一次将军",
          en: "15. H3+4: the first check",
        }),
      },
      "li-zhiping-vs-lu-qin-final": {
        alt: t({
          zh: "最后局面：红炮隔着红马将军，红车管住黑将身后的横线",
          en: "Final position: the red Cannon checks over the red Horse, and the red Chariot holds the row behind the black General",
        }),
        caption: t({
          zh: "17. 炮二进五：吕钦认输",
          en: "17. C2+5: Lü Qin resigns",
        }),
      },
    },
    movesNote: t({
      zh: "着法用中文记谱：先写哪个子，再写它在第几路，然后是「进」（向前）、「退」（向后）或「平」（横走），最后是走到第几路或走几步。红方用中文数字，从红方右手边数；黑方用阿拉伯数字，从黑方右手边数。同一路有两个一样的子时，用「前」「后」区分，比如「前车平二」。",
      en: "Moves are in WXF notation: a letter for the piece (K General, A Advisor, E Elephant, H Horse, R Chariot, C Cannon, P Soldier), the file it stands on, then + (forward), − (back) or . (sideways), and finally the file it moves to or the number of points it moves. Files are numbered 1–9 from each player's own right. When two identical pieces share a file, + or − takes the place of the file number: R+ is the front Chariot, R− the rear one.",
    }),
    sourcesTitle: t({
      zh: "着法和史实的来源",
      en: "Sources for the moves and facts",
    }),
  },
} satisfies Dictionary;

export default gameLiZhipingVsLuQinPage;
