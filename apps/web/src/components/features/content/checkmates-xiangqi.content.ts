import { type Dictionary, t } from "intlayer";

/**
 * /checkmates/xiangqi 象棋基本杀法 (docs/内容页开发.md). `patterns` are in
 * the order of src/content/checkmates/xiangqi.ts (the test checks the ids).
 * Pictures are the puzzle's mate seen in a mirror; the puzzles are red to
 * move and mate in one, one answer each (tested). Definitions follow
 * zh.wikipedia 「中國象棋術語」 and xiangqi.com's pattern pages. Draft, to be
 * reviewed (threads/6.md 人工审阅清单).
 */
const checkmatesXiangqiPage = {
  key: "checkmates-xiangqi-page",
  content: {
    meta: {
      title: t({
        zh: "象棋基本杀法 10 招：马后炮、重炮、闷宫",
        en: "10 basic xiangqi checkmates, with puzzles",
      }),
      description: t({
        zh: "孩子和新手必会的 10 种象棋杀法：马后炮、重炮、闷宫、铁门闩、卧槽马、白脸将、双车错、大刀剜心、天地炮、八角马。每招一张图、几句讲解、一道「试一试」。",
        en: "Ten checkmate patterns every xiangqi beginner should know — Horse and Cannon, Double Cannons, Iron Bolt and more — each with a diagram and a puzzle.",
      }),
      ogAlt: t({
        zh: "象棋基本杀法：手绘棋盘上的马后炮",
        en: "Basic xiangqi checkmates: Horse and Cannon on a hand-drawn board",
      }),
    },
    title: t({ zh: "象棋基本杀法 10 招", en: "10 Basic Xiangqi Checkmates" }),
    lead: t({
      zh: "象棋里，把对方的将**将死**就赢了：将被将军，怎么走都解不了围。**杀法**就是这样把将「抓住」的固定招式。高手下棋时，脑子里装着几十种杀法的样子，一看就认得出。下面这 10 招最常见，每招有一张图、几句话和一道「**试一试**」：红方走一步，就能将死黑方。",
      en: "In xiangqi you win by **checkmate**: the enemy General is in check and no move gets it out. A **checkmate pattern** is a shape of pieces that traps the General like this. Strong players carry dozens of these pictures in their heads and spot them in a flash. Here are the 10 most common ones, each with a diagram, a few sentences and a **Try it** puzzle: Red to move and checkmate in one.",
    }),
    intro: {
      heading: t({
        zh: "象棋里什么叫将死？",
        en: "What is checkmate in xiangqi?",
      }),
      paragraphs: [
        t({
          zh: "**将死**：对方的将被将军，而且怎么走都解不了围（把将走开、挡住、吃掉将军的子，都不行）。在象棋里，对方一步棋都走不了也算输。还不熟悉规则？先看[中国象棋规则](/rules/xiangqi)。",
          en: "**Checkmate** means the enemy General is in check and nothing helps: it can't step away, nothing can block, and the attacker can't be captured. (In xiangqi, having no legal move at all also loses.) New to the rules? Read [how to play xiangqi](/rules/xiangqi) first.",
        }),
        t({
          zh: "每一招都是**几个子一起合作**：一个子将军，别的子把将的退路堵住。看图时，先找将军的那个子，再看将为什么跑不掉。",
          en: "Every pattern is **teamwork**: one piece gives check, the others close the General's escape routes. When you look at a diagram, find the checking piece first, then ask why the General can't run.",
        }),
        t({
          zh: "图里**橙色圈**是进攻的子，**红叉**是将想逃却逃不到的点，**蓝色圈**是帮倒忙、挡住自家将的子。每张图都是下面那道题答案的「镜子里的样子」，所以看了图也要自己想一想。",
          en: "In the diagrams, **orange rings** mark the attackers, **red crosses** the points the General can't escape to, and **blue rings** the defender's own pieces that get in its way. Each diagram is the puzzle's answer seen in a mirror — so you still have to think!",
        }),
      ],
    },
    patterns: [
      {
        id: "ma-hou-pao",
        name: t({ zh: "马后炮", en: "Horse and Cannon" }),
        other: t({
          zh: "马在前，炮在后",
          en: "马后炮 · the horse in front, the cannon behind",
        }),
        paragraphs: [
          t({
            zh: "**马站在将的前面，隔一个点；炮站在马的后面，三个子在一条线上。**炮把马当作炮架将军，马同时看住将旁边的退路。",
            en: "**The Horse stands two points in front of the General, the Cannon behind the Horse, all on one line.** The Cannon uses the Horse as its screen to give check, and the Horse covers the General's escape point to the side at the same time.",
          }),
          t({
            zh: "将往前一步也躲不开，因为它还在这条线上。这是最有名的杀法之一，「马后炮」三个字还变成了一句俗语，意思是「事后才出主意」。",
            en: "Stepping forward doesn't help either — the General is still on the same line. It is one of the best-known patterns; in Chinese, “horse-behind-cannon” has even become a saying for advice that comes too late.",
          }),
        ],
        mistake: t({
          zh: "马的「腿」被挡住（蹩马腿）时，它就看不住那个点，将就能逃。炮和马中间多了一个子，炮也打不到了。",
          en: "If the Horse's leg is blocked it no longer covers that point, and the General slips out. One more piece between the Cannon and the Horse, and the Cannon can't fire.",
        }),
        figureAlt: t({
          zh: "马后炮：红马在黑将前面隔一个点，红炮在马后面同一条竖线上，将能逃的点都打了叉",
          en: "Horse and Cannon: a red Horse two points in front of the black General, a red Cannon behind it on the same line; the General's escape points are crossed out",
        }),
        tryAlt: t({
          zh: "试一试：红马在河边，红炮在底下，黑将在角上",
          en: "Puzzle: a red Horse by the river, a red Cannon far below, the black General in the corner of its palace",
        }),
        tryHint: t({
          zh: "让马跳到将的前面，给炮当炮架。",
          en: "Jump the Horse in front of the General to be the Cannon's screen.",
        }),
      },
      {
        id: "zhong-pao",
        name: t({ zh: "重炮", en: "Double Cannons" }),
        other: t({
          zh: "两个炮叠在一条线上",
          en: "重炮 · two cannons in a row",
        }),
        paragraphs: [
          t({
            zh: "**两个炮和对方的将排在一条线上，前面的炮给后面的炮当炮架。**",
            en: "**Two Cannons line up with the enemy General, the front one serving as the screen for the one behind.**",
          }),
          t({
            zh: "对方想挡也挡不住：在前炮和将中间塞一个子，前炮就有了炮架，马上又是将军。图里的黑将还被自己的两个士夹住，只能往前走一步，可前面还在这条线上。",
            en: "Blocking doesn't work: put a piece between the front Cannon and the General, and now the front Cannon has a screen of its own and gives check. In the diagram the General is also squeezed by its own Advisors; its only step is forward, still on the same line.",
          }),
        ],
        mistake: t({
          zh: "前面的炮要是能被吃掉，或者将能横着躲开，重炮就不成立。两个炮中间要是能塞进一个子，后炮就打不到了。",
          en: "If the front Cannon can be captured, the General can step sideways off the line, or a piece can be dropped between the two Cannons, it isn't mate.",
        }),
        figureAlt: t({
          zh: "重炮：两个红炮在中路一前一后，黑将被两个士夹在中间，往前一步的点打叉",
          en: "Double Cannons: two red Cannons one behind the other on the middle line; the black General is boxed in by its Advisors and the point in front is crossed out",
        }),
        tryAlt: t({
          zh: "试一试：一个红炮已经在中路，另一个在旁边的横线上",
          en: "Puzzle: one red Cannon already on the middle line, the other on a row off to the side",
        }),
        tryHint: t({
          zh: "把另一个炮也搬到中路来。",
          en: "Bring the second Cannon onto the middle line too.",
        }),
      },
      {
        id: "men-gong",
        name: t({ zh: "闷宫", en: "Smothered Cannon" }),
        other: t({
          zh: "将被自己人闷在宫里",
          en: "闷宫 · shut in by its own pieces",
        }),
        paragraphs: [
          t({
            zh: "**对方的将被自己的士和别的子堵得一步都走不了，炮隔着对方的士将军。**",
            en: "**The General is boxed in by its own Advisors and pieces, and a Cannon checks it using one of those Advisors as its screen.**",
          }),
          t({
            zh: "当炮架的那个士也动不了：它要去的点上站着自己的子。将没地方去，士让不开，炮又没人能吃，就是闷宫。士原本是保护将的，这时候反而把将「闷」住了。",
            en: "The screening Advisor can't move away either — its only point is taken by a friend. With no square to run to, no way to clear the screen and nobody able to take the Cannon, the General is smothered. The Advisors that should protect it have trapped it instead.",
          }),
        ],
        mistake: t({
          zh: "只要将还有一个空的点可以走，或者当炮架的士能让开，就不是闷宫。",
          en: "If the General still has one free point, or the screening Advisor can step aside, it isn't smothered.",
        }),
        figureAlt: t({
          zh: "闷宫：红炮在底线隔着黑士将军，黑将四周都被自己的士和车占住（蓝圈）",
          en: "Smothered Cannon: a red Cannon on the back row checks through a black Advisor; every point around the General is taken by its own Advisors and Chariot (blue rings)",
        }),
        tryAlt: t({
          zh: "试一试：红炮在边线，黑将被自己的两个士和一个车围着",
          en: "Puzzle: a red Cannon on the edge line, the black General surrounded by its two Advisors and a Chariot",
        }),
        tryHint: t({
          zh: "炮沿着边线一直走到底，隔着士打将。",
          en: "Run the Cannon up the edge to the back row and fire through the Advisor.",
        }),
      },
      {
        id: "tie-men-shuan",
        name: t({ zh: "铁门闩", en: "Iron Bolt" }),
        other: t({
          zh: "中炮镇住，车堵门",
          en: "铁门闩 · a central cannon and a chariot at the door",
        }),
        paragraphs: [
          t({
            zh: "**中路的炮把对方中间的士、象「钉」住，车冲到将的旁边将军。**",
            en: "**A Cannon on the middle line pins the defenders in the middle, and a Chariot moves right next to the General to give check.**",
          }),
          t({
            zh: "将想吃车？不行，车的后面有自己的帅「撑腰」，吃了车两个将帅就照面了。士想吃车？也不行，士一走开，中路的炮马上就打到将。像一根铁门闩把门死死闩上。",
            en: "The General can't take the Chariot: the red General stands behind it on the same line, and taking would leave the two Generals facing each other. The Advisor can't take it either: once it leaves the middle, the Cannon hits the General. The door is bolted shut.",
          }),
        ],
        mistake: t({
          zh: "车如果没有人保护（没有帅或别的子撑腰），对方的将直接就把车吃了。",
          en: "If nothing protects the Chariot, the General simply captures it.",
        }),
        figureAlt: t({
          zh: "铁门闩：红车在黑将旁边将军，红帅在同一条竖线上保护它，红炮在中路钉住黑士和黑象",
          en: "Iron Bolt: a red Chariot checks right beside the black General, protected by the red General on the same line, while a red Cannon on the middle line pins Black's Advisor and Elephant",
        }),
        tryAlt: t({
          zh: "试一试：红炮镇在中路，红车在帅前面的竖线上",
          en: "Puzzle: a red Cannon on the middle line, a red Chariot on the red General's line",
        }),
        tryHint: t({
          zh: "车沿着帅所在的竖线一直冲到底。",
          en: "Send the Chariot straight up the line its own General stands on.",
        }),
      },
      {
        id: "wo-cao-ma",
        name: t({ zh: "卧槽马", en: "Elbow Horse" }),
        other: t({
          zh: "马卧在对方象前的槽里",
          en: "卧槽马 · the horse in the elephant's corner",
        }),
        paragraphs: [
          t({
            zh: "**马跳到对方底线象位前面那个点（叫「卧槽」），从斜角将军。**这个点离将很近，又不在将能吃到的地方。",
            en: "**The Horse lands on the point just in front of the enemy's back-row Elephant square (the “elbow” point) and checks the General from the side.** It is close to the General, yet out of its reach.",
          }),
          t({
            zh: "光有马还不够：将可以往旁边躲。所以还要一个子看住那条退路，图里是红车守着那条竖线。",
            en: "The Horse alone isn't enough — the General could step aside. A second piece guards that escape; in the diagram a red Chariot watches the line.",
          }),
        ],
        mistake: t({
          zh: "马跳之前先看它的「腿」：要是被蹩住，这一跳根本跳不过去。",
          en: "Check the Horse's leg before you jump: if it is blocked, the Horse can't get there at all.",
        }),
        figureAlt: t({
          zh: "卧槽马：红马在黑方象位前面将军，红车守住黑将唯一的退路（打叉）",
          en: "Elbow Horse: a red Horse checks from in front of Black's elephant point, and a red Chariot guards the General's only escape (crossed out)",
        }),
        tryAlt: t({
          zh: "试一试：红马在对方卒林附近，红车已经守住一条竖线",
          en: "Puzzle: a red Horse near Black's soldiers' row and a red Chariot already guarding a line",
        }),
        tryHint: t({
          zh: "马跳到黑方底线象位的前面。",
          en: "Jump the Horse to the point in front of Black's back-row Elephant square.",
        }),
      },
      {
        id: "bai-lian-jiang",
        name: t({ zh: "白脸将", en: "White-Faced General" }),
        other: t({
          zh: "借帅的力，又叫「对面笑」",
          en: "白脸将 · uses the facing-generals rule",
        }),
        paragraphs: [
          t({
            zh: "**利用「将帅不能照面」这条规则：自己的帅守住一条竖线，另一个子将军。**",
            en: "**It uses the rule that the two Generals may not face each other: your own General guards one line while another piece gives check.**",
          }),
          t({
            zh: "图里黑将想往帅所在的那条线躲，就和红帅照面了，不能走；往前走也还在被将军的线上。帅虽然不出九宫，也能帮忙抓将。",
            en: "In the diagram, the black General can't step onto the red General's line (they would face each other), and stepping forward stays in the line of fire. The General never leaves its palace, yet it still helps to win!",
          }),
        ],
        mistake: t({
          zh: "两个将帅中间只要有一个子，「照面」就不算数，将就能躲过去。",
          en: "One piece between the two Generals and the rule no longer bites — the General can escape there.",
        }),
        figureAlt: t({
          zh: "白脸将：红车在黑将那条竖线上将军，红帅守着旁边一条竖线，黑将的两个退路打叉",
          en: "White-Faced General: a red Chariot checks along the black General's line, the red General guards the next line, and both escape points are crossed out",
        }),
        tryAlt: t({
          zh: "试一试：黑将离开了中路，红车在边上",
          en: "Puzzle: the black General has left the middle line; a red Chariot waits on the edge",
        }),
        tryHint: t({
          zh: "车横着走到黑将那条竖线上。",
          en: "Move the Chariot sideways onto the black General's line.",
        }),
      },
      {
        id: "shuang-che-cuo",
        name: t({ zh: "双车错", en: "Double Chariots" }),
        other: t({
          zh: "两个车一前一后交替将军",
          en: "双车错 · two chariots taking turns",
        }),
        paragraphs: [
          t({
            zh: "**两个车在相邻的两条线上，一个将军，另一个封住将的退路。**",
            en: "**Two Chariots on two neighbouring lines: one gives check, the other seals the General's escape.**",
          }),
          t({
            zh: "下棋时常常是两个车轮流将军，一步一步把将逼到底线。两个车交错着将军，所以叫「错」。将的身边没有士象保护时，这一招最好用。",
            en: "In a real game the two Chariots often check in turn, criss-crossing past each other (that is what 错, “crossing”, means) and pushing the General back to its last row. It works best when the General has lost its Advisors and Elephants.",
          }),
        ],
        mistake: t({
          zh: "车贴着将将军的时候，要先看看它有没有被保护，不然将会把车吃掉。",
          en: "A Chariot that checks right next to the General needs protection, or the General just takes it.",
        }),
        figureAlt: t({
          zh: "双车错：一个红车在底线将军，另一个红车封住下面一条横线，黑将的退路打叉",
          en: "Double Chariots: one red Chariot checks on the back row while the other seals the row in front; the General's escape points are crossed out",
        }),
        tryAlt: t({
          zh: "试一试：一个红车已经封住黑将前面的横线，另一个车在远处",
          en: "Puzzle: one red Chariot already seals the row in front of the black General; the other is far away",
        }),
        tryHint: t({
          zh: "让远处那个车一路冲到底线将军。",
          en: "Send the far Chariot all the way up to the back row.",
        }),
      },
      {
        id: "da-dao-wan-xin",
        name: t({ zh: "大刀剜心", en: "Knife to the Heart" }),
        other: t({
          zh: "车吃掉宫心的士",
          en: "大刀剜心 · the chariot takes the centre advisor",
        }),
        paragraphs: [
          t({
            zh: "**车冲进九宫正中间（宫心），吃掉那里的士，同时将军。**",
            en: "**A Chariot crashes into the very centre of the palace, captures the Advisor standing there, and gives check.**",
          }),
          t({
            zh: "这一招要好几个子帮忙：中路的炮隔着象保护车，所以将不能吃车；别的子看住将的左右退路。用兵（卒）吃宫心的士，就叫「小刀剜心」。",
            en: "It needs helpers: a Cannon on the middle line protects the Chariot through the Elephant, so the General can't take it, and other pieces watch the General's sideways escapes. When a Soldier does the capturing, Chinese players call it the “little knife”.",
          }),
        ],
        mistake: t({
          zh: "冲进去之前数一数：车被吃掉以后，你还有没有将军的子？没有保护的车冲进宫心，只是送给对方吃。",
          en: "Count before you charge: if the Chariot can be taken safely, you have just given it away.",
        }),
        figureAlt: t({
          zh: "大刀剜心：红车占住九宫中心将军，红炮在中路保护它，红兵和红帅看住黑将两边",
          en: "Knife to the Heart: a red Chariot sits in the centre of the palace giving check, protected by the red Cannon behind; a red Soldier and the red General guard both sides",
        }),
        tryAlt: t({
          zh: "试一试：黑方宫心有一个士，红车在旁边的横线上",
          en: "Puzzle: a black Advisor stands in the centre of the palace and a red Chariot is on the same row",
        }),
        tryHint: t({
          zh: "车横着冲进宫心，吃掉中间的士。",
          en: "Slide the Chariot into the centre and take the Advisor.",
        }),
      },
      {
        id: "tian-di-pao",
        name: t({ zh: "天地炮", en: "Heaven and Earth Cannons" }),
        other: t({
          zh: "一个炮在中路，一个炮在底线",
          en: "天地炮 · one cannon in the middle, one on the back row",
        }),
        paragraphs: [
          t({
            zh: "**一个炮在中路（「天炮」），一个炮在底线（「地炮」），把对方的士、象都钉住，再由别的子配合将死。**俗话说「天地炮响，神兵难挡」。",
            en: "**One Cannon on the middle line (heaven), one on the back row (earth): together they pin the enemy's Advisors and Elephants, and a third piece helps to finish.**",
          }),
          t({
            zh: "图里底线的炮将军；黑方的士想挡在中间，中路的炮就打到将，所以士不能动；象想让开，它的「眼」又被红兵塞住了。旁边的车守住将的另一条退路。",
            en: "In the diagram the back-row Cannon gives check. If an Advisor steps in to block, the middle Cannon hits the General, so it can't; the Elephant can't get out of the way because a red Soldier blocks its eye. A Chariot guards the last escape.",
          }),
        ],
        mistake: t({
          zh: "两个炮都要「有架子」才有用：中路上的子被换掉，天炮就打不到将了。",
          en: "Both Cannons need their screens: if the pieces on the middle line disappear, the heaven Cannon stops working.",
        }),
        figureAlt: t({
          zh: "天地炮：一个红炮在中路，一个红炮在底线将军，红车守住黑将的另一边",
          en: "Heaven and Earth Cannons: one red Cannon on the middle line, one on Black's back row giving check, and a red Chariot guarding the General's other side",
        }),
        tryAlt: t({
          zh: "试一试：红炮已经镇在中路，另一个红炮在边线，红车守着一条竖线",
          en: "Puzzle: one red Cannon on the middle line, the other on the edge, and a red Chariot guarding a line",
        }),
        tryHint: t({
          zh: "边上的炮沿边线冲到底，成为「地炮」。",
          en: "Run the edge Cannon up to the back row to become the earth Cannon.",
        }),
      },
      {
        id: "ba-jiao-ma",
        name: t({ zh: "八角马", en: "Octagonal Horse" }),
        other: t({
          zh: "马在宫角，将在对角",
          en: "八角马 · horse and general in opposite corners",
        }),
        paragraphs: [
          t({
            zh: "**马跳到九宫的一个角上，对方的将在斜对面的另一个角上。**这时马正好看住将能走的两个点，将一步都动不了。",
            en: "**The Horse sits on one corner of the palace, the enemy General on the diagonally opposite corner.** From there the Horse covers both points the General could move to, so it can't move at all.",
          }),
          t({
            zh: "将被定住了，再用车（或者别的子）一将，就是将死。所以八角马又叫「定将马」。马在宫角能管住周围 8 个点，所以叫「八角马」。",
            en: "With the General frozen, one check from a Chariot (or another piece) is mate. A Horse on the palace corner controls the 8 points around it — hence “octagonal”.",
          }),
        ],
        mistake: t({
          zh: "马要看住两个点，它的两条「腿」都不能被挡住。",
          en: "To cover both points, neither of the Horse's two legs may be blocked.",
        }),
        figureAlt: t({
          zh: "八角马：红马在九宫一角，黑将在对角，红车从竖线将军，将的两个退路打叉",
          en: "Octagonal Horse: a red Horse on one palace corner, the black General on the opposite corner, a red Chariot checking down the line; both escapes crossed out",
        }),
        tryAlt: t({
          zh: "试一试：红马已经在九宫角上，黑将在对角，红车在远处",
          en: "Puzzle: a red Horse already on a palace corner, the black General opposite, a red Chariot far away",
        }),
        tryHint: t({
          zh: "车横着走到黑将那条竖线上。",
          en: "Move the Chariot sideways onto the General's line.",
        }),
      },
    ],
    spot: {
      heading: t({
        zh: "真实对局里怎么认出它们？",
        en: "How do you spot them in a real game?",
      }),
      paragraphs: [
        t({
          zh: "真实的对局里，杀法很少一下子就摆好。常见的样子是：先用将军把对方的将赶到某个位置，或者先吃掉一个守着的士，然后才出现上面的图形。所以下棋时可以问自己：**「再走一两步，能不能摆出其中一个样子？」**",
          en: "In a real game these shapes rarely appear all at once. Usually one side first drives the General to a certain point with checks, or removes a defending Advisor, and only then does the pattern appear. So ask yourself during a game: **“Could I reach one of these shapes in one or two moves?”**",
        }),
        t({
          zh: "反过来也一样：看看自己的帅，是不是也快被对方摆成某个杀法了。",
          en: "And the other way round: check whether your own General is about to be caught in one.",
        }),
      ],
    },
    next: {
      heading: t({ zh: "接着练", en: "Keep practising" }),
      paragraphs: [
        t({
          zh: "[象棋入门课](/learn/xiangqi?step=drill-1)的最后有三道「一步杀」，接着做做看；然后[和电脑下一盘](/ai)，试着用上今天学的杀法。规则还有不清楚的地方，回到[中国象棋规则](/rules/xiangqi)查一查。想让一盘棋从头就走得顺，先看[象棋开局入门](/openings/xiangqi)。",
          en: "The [xiangqi lesson](/learn/xiangqi?step=drill-1) ends with three mate-in-one drills — try them next. Then [play the computer](/ai) and use today's patterns for real. Unsure about a rule? Look it up in [how to play xiangqi](/rules/xiangqi). To get your games off to a good start, read [xiangqi openings](/openings/xiangqi).",
        }),
        t({
          zh: "想看这些杀法在真正的对局里怎么出现？古谱《橘中秘》的[弃马局](/games/xiangqi/juzhongmi-horse-sacrifice)最后用的就是「重炮」；[李智屏对吕钦](/games/xiangqi/li-zhiping-vs-lu-qin)里，红炮借自己的马当炮架将军；[董旭彬对许银川](/games/xiangqi/dong-xubin-vs-xu-yinchuan)的最后，是两个车加一匹马的绝杀。更多见[名局](/games)。",
          en: "Want to see these patterns in real games? The [Juzhongmi horse sacrifice](/games/xiangqi/juzhongmi-horse-sacrifice), from a 1632 book, ends with a double-cannon mate; in [Li Zhiping vs Lü Qin](/games/xiangqi/li-zhiping-vs-lu-qin) a Cannon checks using its own Horse as the screen; and [Dong Xubin vs Xu Yinchuan](/games/xiangqi/dong-xubin-vs-xu-yinchuan) ends with two Chariots and a Horse. More on the [famous games](/games) page.",
        }),
        t({
          zh: "想每天都练一练？[每日一题](/puzzles)每天有一道象棋题、一道国际象棋题，一步杀、两步杀都有，做完还能接着做。也下国际象棋？[国际象棋基本杀法](/checkmates/chess)里有闷杀、底线杀等 10 招。",
          en: "Want a little practice every day? [Daily puzzles](/puzzles) has a new xiangqi and chess puzzle each day — mates in one and two — and more whenever you want them. Play chess too? [How to checkmate](/checkmates/chess) has ten chess patterns, from the back-rank mate to the smothered mate.",
        }),
      ],
    },
    tryLabel: t({ zh: "试一试", en: "Try it" }),
    answerLabel: t({ zh: "答案", en: "Answer" }),
    mistakeLabel: t({ zh: "常见误区", en: "Watch out" }),
    hintLabel: t({ zh: "提示", en: "Hint" }),
    prompt: t({
      zh: "红方先走，一步将死黑方。",
      en: "Red to move and checkmate in one.",
    }),
  },
} satisfies Dictionary;

export default checkmatesXiangqiPage;
