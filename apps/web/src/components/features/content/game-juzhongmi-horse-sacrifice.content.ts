import { type Dictionary, t } from "intlayer";

/**
 * /games/xiangqi/juzhongmi-horse-sacrifice 《橘中秘》弃马局 (docs/内容页开发.md;
 * data: src/content/games/xiangqi/juzhongmi-horse-sacrifice.ts). An OLD
 * MANUAL's line, not a real game: the page says so (the book's own 凡例
 * rule 8). Facts: 东萍「橘中秘」 (版本、凡例、叙), 360百科「橘中秘」「弃马十三着」,
 * zh.wikipedia 「橘中秘」; the orange legend: 《太平广记》卷四十「巴邛人」 (two
 * oranges, two old men in each), 张岱《夜航船》卷十八 and 《古今图书集成·职方典》
 * 「巴橘」 (all on Wikisource). Move judgements checked with Pikafish and
 * 象棋云库 chessdb.cn (review #15), plus the modern notes on 联众 / 永乐
 * (「去马，劣！应改走士6进5」).
 */
const gameJuzhongmiHorseSacrificePage = {
  key: "game-juzhongmi-horse-sacrifice-page",
  content: {
    meta: {
      title: t({
        zh: "《橘中秘》弃马十三招：古谱里的当头炮速胜",
        en: "The Horse Sacrifice: a 13-move win from 1632",
      }),
      description: t({
        zh: "明代古谱《橘中秘》的第一局：红方当头炮开局，故意送一匹马，13 个回合用「重炮」将死黑方。一步步回放，看清陷阱在哪里、黑方真正错在哪一步。",
        en: "From a xiangqi manual of 1632: Red opens with the central cannon, gives away a horse and mates with two cannons in 13 moves. Replay it step by step.",
      }),
      ogAlt: t({
        zh: "弃马局的最后局面：红方两个炮在中线上，后面的炮隔着前面的炮将死黑将",
        en: "The final position of the Horse Sacrifice: two red cannons on the middle file, the back one mating the black General over the front one",
      }),
    },
    title: t({ zh: "《橘中秘》弃马局", en: "The Horse Sacrifice" }),
    subtitle: t({
      zh: "古谱里的「弃马十三招」",
      en: "From the Juzhongmi, a xiangqi manual of 1632",
    }),
    lead: t({
      zh: "**这不是两个人真的下过的一盘棋，而是一本古书里的第一局。**明代的《橘中秘》开篇就是它：红方走当头炮，在第 6 回合故意送给黑方一匹马，黑方吃了以后又走错一步，红方 13 个回合就把黑将将死了。棋友们管它叫「**弃马十三招**」。",
      en: "**This is not a game two people actually played — it is the first line of an old book.** The Juzhongmi, printed in China in 1632, opens with it: Red starts with the central cannon, gives Black a free horse on move 6, Black takes it and then makes one more mistake, and Red mates in 13 moves. Chinese players call it “**the 13-move horse sacrifice**”.",
    }),
    facts: {
      title: t({ zh: "这一局的档案", en: "At a glance" }),
      rows: [
        {
          label: t({ zh: "出处", en: "From" }),
          value: t({
            zh: "《橘中秘》卷一「得先」第 1 局，原局名「顺炮横车破直车弃马局」（这里只演主变）",
            en: "The Juzhongmi, book 1, first line, titled “Same-direction cannons: the crossing chariot beats the straight chariot, horse sacrifice” (main line only)",
          }),
        },
        {
          label: t({ zh: "作者", en: "Compiled by" }),
          value: t({
            zh: "明代朱晋桢；崇祯五年（1632 年）刊印",
            en: "Zhu Jinzhen, Ming dynasty; printed in 1632",
          }),
        },
        {
          label: t({ zh: "是不是实战", en: "A real game?" }),
          value: t({
            zh: "不是。这是作者设计好的一路变化，用来教人",
            en: "No. It is a line the author set out for teaching",
          }),
        },
        {
          label: t({ zh: "开局", en: "Opening" }),
          value: t({
            zh: "顺炮：双方都先走中炮（当头炮）；红方横车，黑方直车",
            en: "Same-direction cannons: both sides open with the central cannon; Red's chariot crosses, Black's goes straight up",
          }),
        },
        {
          label: t({ zh: "结果", en: "Result" }),
          value: t({
            zh: "红胜，第 13 回合「重炮」将死",
            en: "Red wins: mate with two cannons on move 13",
          }),
        },
      ],
    },
    replay: {
      heading: t({ zh: "先看一遍", en: "Watch it first" }),
      intro: t({
        zh: "点 ▶ 一步一步看，或者点「自动播放」。看到哪一步都可以点「从这个局面和电脑接着下」——比如在第 6 回合换你执黑，看看能不能躲开陷阱。",
        en: "Step through with ▶, or press Play. At any move you can press “Play on from here against the computer” — try taking Black at move 6 and see if you can avoid the trap.",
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
          zh: "故事：一本将近四百年前的象棋书",
          en: "The story: a xiangqi book from almost 400 years ago",
        }),
        paragraphs: [
          t({
            zh: "《橘中秘》是明朝末年朱晋桢编的象棋书，崇祯五年（1632 年）刊印。它和清代的《梅花谱》并称两大古谱，明清两代翻印过很多版本，影响很大。书里的很多局取自更早的《适情雅趣》，朱晋桢重新整理、分类，写成了一本条理清楚的教材。",
            en: "The Juzhongmi (“Secrets inside the Orange”) is a xiangqi book compiled by Zhu Jinzhen at the very end of the Ming dynasty and printed in 1632. Together with the later Meihua Pu (“Plum Blossom Manual”) it is counted as one of the two great old xiangqi manuals. It was reprinted in many editions over the following centuries. Many of its lines come from an even older book, the Shiqing Yaqu; Zhu Jinzhen sorted and arranged them into a clear textbook.",
          }),
          t({
            zh: "书名让人想起一个古老的故事：四川有人剖开两个特别大的橘子，每个橘子里都坐着两位白胡子老人，正在下棋，其中一位还说「橘中之乐，不减商山」——在橘子里下棋的快乐，一点也不比住在商山（古时候有名的隐士住的山）差。这本书的序里也写道：「橘中虽隘，自觉天地之宽」，橘子里虽然窄，下起棋来却觉得天地很宽。",
            en: "The title brings to mind an old Chinese tale. A man in Sichuan cut open two enormous oranges and found, in each one, two white-bearded old men playing a board game. “The joy inside an orange,” one of them said, “is no less than on Mount Shang” — a mountain where famous hermits once lived. The book's preface picks up the image: the inside of an orange is small, but over a board the world feels wide.",
          }),
          t({
            zh: "要注意：书里的「全局」不是两个人真的下过的棋，而是作者设计好的变化。书的《凡例》里说得很明白：防守一方的应着有时「低不可言」，是故意这样写，好让人看出进攻一方的高明。所以这一局里黑方的错，是作者特意放进去的「坑」，我们正好用它来学：哪里是陷阱，怎样才不会掉进去。",
            en: "One thing to keep in mind: the “games” in the book were never played by two real people. They are lines the author designed. The book's own list of rules says so plainly: the defender's replies are sometimes deliberately poor, so that the attacker's skill can shine. So Black's mistakes here were planted on purpose — which makes this line a perfect lesson in where the trap is and how not to fall into it.",
          }),
        ],
      },
      {
        id: "opening",
        heading: t({
          zh: "第 1–5 回合：双方都走当头炮",
          en: "Moves 1–5: cannons in the centre",
        }),
        paragraphs: [
          t({
            zh: "**1. 炮二平五 炮8平5**：红方把炮摆到中间，对准黑方的中卒和将，这就是「**当头炮**」，也叫中炮。黑方也照样摆了一个中炮，两个炮在同一边起步，叫「**顺炮**」（也叫顺手炮）。",
            en: "**1. C2.5 C8.5** — Red moves a Cannon to the middle file, aiming straight at Black's middle Soldier and General: the **central cannon**, the most popular first move in xiangqi. Black answers with a central cannon of its own, from the same side of the board. Chinese players call this **Same-Direction Cannons**.",
          }),
          t({
            zh: "**2. 马二进三 马8进7**：双方都先跳马，保护中间。古谱和今天的老师都会这样教：**开局先出车马**，车和马是最有力气的子，越早走出来越好。",
            en: "**2. H2+3 H8+7** — both sides bring out a Horse to guard the middle. Old books and today's teachers agree: **in the opening, bring out your Chariots and Horses first** — they are your strongest pieces, and the sooner they join the game, the better.",
          }),
          t({
            zh: "**3. 车一进一 车9平8 4. 车一平六 车8进6**：红方的车先向前一步，再横着走到六路，这叫「**横车**」；黑方的车直接沿着自己那一路往前冲，这叫「**直车**」。原局名「顺炮横车破直车」，说的就是这个。",
            en: "**3. R1+1 R9.8 4. R1.6 R8+6** — Red's Chariot steps up one point and then slides sideways to file 6: a **crossing chariot**. Black's Chariot charges straight up its own file: a **straight chariot**. That is where the line's old title comes from: “the crossing chariot beats the straight chariot”.",
          }),
          t({
            zh: "**5. 车六进七 马2进1**：红车一下子冲到黑方的士旁边，卡在将门口。黑方跳边马，准备出另一个车。到这里双方都没有吃亏，好戏在下一步。",
            en: "**5. R6+7 H2+1** — Red's Chariot dashes all the way up to sit next to Black's Advisors, right at the door of the General's palace. Black moves its other Horse to the edge, ready to bring out the second Chariot. Nobody has lost anything yet. The fun starts on the next move.",
          }),
        ],
      },
      {
        id: "trap",
        heading: t({
          zh: "第 6 回合：送你一匹马",
          en: "Move 6: a free horse",
        }),
        paragraphs: [
          t({
            zh: "**6. 车九进一**红方另一个车也向前一步，准备横过来帮忙。可这样一来，原来在车旁边的那匹红马就没人保护了：黑炮隔着红炮当炮架，正好能打到它。这就是「**弃马**」——故意把马送给对方。",
            en: "**6. R9+1** — Red's other Chariot steps up, ready to slide across and join the attack. But now the red Horse in the corner has no protector, and Black's Cannon, using Red's own cannon as its screen, can jump over and take it. This is the **horse sacrifice**: Red offers the Horse on purpose.",
          }),
          t({
            zh: "**6…炮2进7**：黑方吃了马，多了一个子。看上去黑方赚了，可是黑炮跑到了红方的底线上，离自己的将很远；红方的两个车和两个炮却都已经站好了位置。",
            en: "**6…C2+7** — Black takes the Horse. Black is now a whole piece up, and the Cannon sits on Red's back row. It looks like a good deal — but that Cannon is now far away from its own General, while Red's two Chariots and two Cannons are all in place.",
          }),
          t({
            zh: "用电脑查一查：送马这一步电脑并不太喜欢，红方的分数掉了一点。黑方吃马也不是最好的应法，电脑和后人给这本书做的注解都更喜欢先补士（士6进5）；吃了以后黑方有点吃亏，但还远远没有输。所以**吃马本身不是输棋的原因**。这个陷阱厉害的地方在于：吃了马以后，黑方只要再走错一步，就来不及了。",
            en: "We checked with the computer. It does not like the sacrifice much: Red's score drops a little. Taking the Horse is not Black's best reply either — the computer, like later commentators on the book, prefers guarding with an Advisor first (A6+5). After the capture Black is a bit worse, but far from lost. So **grabbing the Horse is not what loses**. What makes the trap dangerous is that after taking it, one more wrong move is enough to lose at once.",
          }),
        ],
      },
      {
        id: "mistake",
        heading: t({
          zh: "第 7–8 回合：真正的错误",
          en: "Moves 7–8: the real mistake",
        }),
        paragraphs: [
          t({
            zh: "**7. 炮八进五**：红方另一个炮冲到黑方阵地，和黑方的中炮在一条横线上。中间隔着黑方的中炮当炮架，它瞄着的是黑方 7 路的马。",
            en: "**7. C8+5** — Red's other Cannon jumps deep into Black's half, on the same row as Black's central Cannon. Using that Cannon as a screen, it now aims at Black's Horse on file 7.",
          }),
          t({
            zh: "**7…马7退8？**黑马退回了它开局时的老家。可是这匹马原来守着中间的卒，它一走，中路就空了。电脑看，走这一步之前黑方只是稍微吃亏，走了以后黑方已经输定了。电脑认为更好的是把吃马的炮退回到自己这边来帮忙（炮2退5），或者先补士。",
            en: "**7…H7-8?** — The black Horse retreats all the way back to the point it started from. But that Horse was guarding the middle Soldier, and now the centre is open. Before this move Black was only a little worse; after it, the computer says Black is lost. It prefers bringing the greedy Cannon back to its own side to help (C2-5), or guarding with an Advisor first.",
          }),
          t({
            zh: "**8. 炮五进四 士6进5**：红方的中炮吃掉中卒，同时将军。黑方补士挡住。红方的两个炮现在一前一后都对着黑方的九宫（将住的那个米字格），黑将的处境越来越紧。",
            en: "**8. C5+4 A6+5** — Red's central Cannon takes the middle Soldier, with check. Black blocks with an Advisor. Now both red Cannons are pointing at Black's palace (the 3×3 box the General lives in), and the General is running out of room.",
          }),
        ],
      },
      {
        id: "finish",
        heading: t({
          zh: "第 9–13 回合：弃车，再用重炮将死",
          en: "Moves 9–13: a chariot sacrifice and the double-cannon mate",
        }),
        paragraphs: [
          t({
            zh: "**9. 车九平六 将5平6 10. 前车进一！士5退4**：红方第二个车也来到六路，两个车排成一串。黑将往旁边躲。接着红方前面的车冲进去吃士，又是送子——黑士吃掉了这个车。现在红方已经少了一匹马和一个车，可黑将身边的保护也被一层层剥掉了。",
            en: "**9. R9.6 K5.6 10. The front chariot takes the Advisor! A5-4** — Red's second Chariot lines up behind the first on file 6, and the black General steps aside. Then the front Chariot crashes in and takes an Advisor — another gift — and the other Advisor takes it back. Red is now a Horse and a Chariot down, but layer by layer the General's guards are being peeled away.",
          }),
          t({
            zh: "**11. 车六平四 炮5平6 12. 车四进六 将6平5**：剩下的红车横到四路将军，黑方用炮挡；红车干脆连炮一起吃掉，再将一军，黑将只能回到中间。从第 11 回合起，电脑已经能算出红方一路将死的走法。",
            en: "**11. R6.4 C5.6 12. R4+6 K6.5** — the last red Chariot swings over to file 4 with check. Black blocks with the Cannon; the Chariot simply takes it, with check again, and the General has to step back to the middle. From move 11 on, the computer can see a forced mate for Red.",
          }),
          t({
            zh: "**13. 炮八平五**：红炮横回中路，两个红炮叠在同一条线上，后面的炮隔着前面的炮将军——这就是「**重炮**」杀。黑将往前（朝红方那边）走一步，还在后炮的射程里；往 6 路走，红车看着；4 路被自己的士挡住了。就算把士塞到将的前面，前面的炮又隔着士将军。**将死**！",
            en: "**13. C8.5** — the Cannon slides back to the middle. Now two red Cannons stand on the same file, and the back one checks over the front one: the **double-cannon mate**. If the General steps forward, it is still in the back Cannon's line; one side is watched by the red Chariot; on the other side its own Advisor is in the way. And if Black pushes the Advisor in front of the General, the front Cannon checks over it instead. **Checkmate!**",
          }),
        ],
      },
      {
        id: "learn",
        heading: t({ zh: "我们能学到什么", en: "What we can learn" }),
        paragraphs: [
          t({
            zh: "**① 开局先出车马。**红方前 6 回合把两个车、一匹马和中炮都走了出来；黑方吃马的那个炮跑到了红方底线的边上，什么忙也帮不上。子力出来得多的一方，打起仗来人手多。",
            en: "**1. Bring out your Chariots and Horses first.** In six moves Red got both Chariots, a Horse and the central Cannon into play. Black's Cannon that grabbed the Horse ended up on the edge of Red's back row, no help to anyone. The side with more pieces in play has more helpers when the fighting starts.",
          }),
          t({
            zh: "**② 对方白送的东西，先想一想。**吃马不是最好的选择，但真正要命的是吃完以后放松了。对方送子的时候，问问自己：他想干什么？我吃了以后，哪里会变弱？",
            en: "**2. When something is free, stop and think.** Taking the Horse was not the best choice, but relaxing afterwards is what really lost. When your opponent gives you a piece, ask: what does he want? If I take it, what gets weaker on my side?",
          }),
          t({
            zh: "**③ 守住中路。**当头炮瞄着的就是中卒和将。黑马一离开中间，红炮马上吃中卒将军。保护中路的子，不要随便调走。",
            en: "**3. Guard the middle.** The central cannon aims at the middle Soldier and the General behind it. The moment Black's Horse left the centre, the red Cannon took the Soldier with check. Don't move away the pieces that guard your middle file.",
          }),
          t({
            zh: "**④ 古谱要会看。**古书里的变化常常是「让对方走错」的理想路线。学的时候，不要只记着法，还要想想：如果对方走对了，会怎么样？可以自己摆一摆，或者从中间某一步开始和电脑下下看。",
            en: "**4. Read old books wisely.** Lines in old manuals often show the ideal case where the defender goes wrong. Don't just memorise the moves — ask what happens if the defender plays well. Set it up and try, or play on against the computer from the middle of the line.",
          }),
        ],
      },
      {
        id: "next",
        heading: t({ zh: "接着玩", en: "Play on" }),
        paragraphs: [
          t({
            zh: "最后这一招「重炮」，在[象棋基本杀法](/checkmates/xiangqi)里有专门的讲解和练习，还有马后炮、铁门闩等几招。炮为什么要隔一个子才能吃？[象棋规则](/rules/xiangqi#cannon)里讲得很清楚，[象棋入门课](/learn/xiangqi?step=cannon)里还能亲手练一练。",
            en: "The double-cannon mate has its own explanation and practice puzzle in [basic xiangqi checkmates](/checkmates/xiangqi), together with the Horse and Cannon, the Iron Bolt and more. Why does a Cannon need a screen to capture? [The xiangqi rules](/rules/xiangqi#cannon) explain it, and the [xiangqi lesson](/learn/xiangqi?step=cannon) lets you try it yourself.",
          }),
          t({
            zh: "准备好了，就[和电脑下一盘](/ai)：开局也走当头炮，看看电脑会不会上当。也可以在[首页](/)开个房间，和家里人一起把这一局摆一遍，一个人当红方，一个人当黑方。想看看国际象棋里同样「送子取胜」的名局？去看[歌剧院对局](/games/chess/opera-game)。",
            en: "Ready? [Play the computer](/ai), open with the central cannon and see whether it takes the bait. Or open a room on the [home page](/) and replay the line with someone at home, one of you Red and one Black. For a chess game won by giving pieces away, see [the Opera Game](/games/chess/opera-game).",
          }),
        ],
      },
    ],
    puzzles: {
      "juzhongmi-horse-sacrifice-mate": {
        title: t({ zh: "试一试：最后一步", en: "Try it: the last move" }),
        prompt: t({
          zh: "轮到红方走。走一步将死黑方。提示：炮要隔一个子才能将军。",
          en: "Red to move and mate in one. Hint: a Cannon needs exactly one piece between it and its target.",
        }),
        alt: t({
          zh: "第 13 回合之前的局面：红炮一个在中路，一个在黑方 2 路；红车在四路，看着将的一侧",
          en: "Before move 13: one red Cannon on the middle file, another deep on the left, and a red Chariot watching one side of the General",
        }),
      },
      "juzhongmi-horse-sacrifice-two": {
        title: t({ zh: "试一试：两步杀", en: "Try it: mate in two" }),
        prompt: t({
          zh: "轮到红方走。两步将死黑方。第一步先用车将军，把黑将赶回中间。",
          en: "Red to move and mate in two. Start with a Chariot check that drives the General back to the middle.",
        }),
        alt: t({
          zh: "第 12 回合之前的局面：红车在红方四路，黑将在黑方 6 路，黑炮挡在将的前面",
          en: "Before move 12: a red Chariot on Red's file 4, the black General on file 6 with a black Cannon in front of it",
        }),
      },
    },
    figures: {
      "juzhongmi-horse-sacrifice-bait": {
        alt: t({
          zh: "第 6 回合红车进一以后：红方角上的马没人保护，黑炮可以隔着红炮吃它",
          en: "After Red's 6th move: the red Horse in the corner is unprotected, and the black Cannon can take it by jumping over the red Cannon",
        }),
        caption: t({
          zh: "6. 车九进一：故意把马送出去",
          en: "6. R9+1: the Horse is offered on purpose",
        }),
      },
      "juzhongmi-horse-sacrifice-mistake": {
        alt: t({
          zh: "黑马退回老家以后：红方的中炮对着中卒，下一步吃卒将军",
          en: "After the black Horse retreats home: Red's central Cannon faces the middle Soldier and will take it with check",
        }),
        caption: t({
          zh: "7…马7退8？中路空了",
          en: "7…H7-8? The middle is left open",
        }),
      },
      "juzhongmi-horse-sacrifice-final": {
        alt: t({
          zh: "最后局面：两个红炮叠在中路，红车在四路看住将的右边，黑将左边是自己的士",
          en: "Final position: two red Cannons stacked on the middle file, a red Chariot guarding the General's right, its own Advisor blocking the left",
        }),
        caption: t({
          zh: "13. 炮八平五：重炮将死",
          en: "13. C8.5: the double-cannon mate",
        }),
      },
    },
    movesNote: t({
      zh: "着法用中文记谱：先写哪个子，再写它在第几路，然后是「进」（向前）、「退」（向后）或「平」（横走），最后是走到第几路或走几步。红方用中文数字，从红方右手边数；黑方用阿拉伯数字，从黑方右手边数。同一路有两个一样的子时，用「前」「后」区分，比如「前车进一」。",
      en: "Moves are in WXF notation: a letter for the piece (K General, A Advisor, E Elephant, H Horse, R Chariot, C Cannon, P Soldier), the file it stands on, then + (forward), − (back) or . (sideways), and finally the file it moves to or the number of points it moves. Files are numbered 1–9 from each player's own right. When two identical pieces share a file, + or − takes the place of the file number: R+ is the front Chariot, R− the rear one.",
    }),
    sourcesTitle: t({
      zh: "着法和史实的来源",
      en: "Sources for the moves and facts",
    }),
  },
} satisfies Dictionary;

export default gameJuzhongmiHorseSacrificePage;
