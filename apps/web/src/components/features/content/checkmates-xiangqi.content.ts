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
        ja: "シャンチーの基本詰み筋10選（問題つき）",
      }),
      description: t({
        zh: "孩子和新手必会的 10 种象棋杀法：马后炮、重炮、闷宫、铁门闩、卧槽马、白脸将、双车错、大刀剜心、天地炮、八角马。每招一张图、几句讲解、一道「试一试」。",
        en: "Ten checkmate patterns every xiangqi beginner should know — Horse and Cannon, Double Cannons, Iron Bolt and more — each with a diagram and a puzzle.",
        ja: "シャンチー（中国将棋）初心者が最初に覚えるべき基本詰み筋10選。馬後炮・重炮・悶宮・鉄門閂・白臉将などを図解と1手詰み問題でやさしく解説します。",
      }),
      ogAlt: t({
        zh: "象棋基本杀法：手绘棋盘上的马后炮",
        en: "Basic xiangqi checkmates: Horse and Cannon on a hand-drawn board",
        ja: "シャンチーの基本詰み筋：手描き盤での馬後炮の図解",
      }),
    },
    title: t({
      zh: "象棋基本杀法 10 招",
      en: "10 Basic Xiangqi Checkmates",
      ja: "シャンチーの基本詰み筋10選",
    }),
    lead: t({
      zh: "象棋里，把对方的将**将死**就赢了：将被将军，怎么走都解不了围。**杀法**就是这样把将「抓住」的固定招式。高手下棋时，脑子里装着几十种杀法的样子，一看就认得出。下面这 10 招最常见，每招有一张图、几句话和一道「**试一试**」：红方走一步，就能将死黑方。",
      en: "In xiangqi you win by **checkmate**: the enemy General is in check and no move gets it out. A **checkmate pattern** is a shape of pieces that traps the General like this. Strong players carry dozens of these pictures in their heads and spot them in a flash. Here are the 10 most common ones, each with a diagram, a few sentences and a **Try it** puzzle: Red to move and checkmate in one.",
      ja: "シャンチーは相手の将を**詰ませる**と勝ちになります。**詰み筋（殺法）**とは、将を逃げられない形に追い込む定番パターンです。実戦で特によく出る10種類を、図解と「**試してみよう**」（紅先1手詰み）つきで紹介します。",
    }),
    intro: {
      heading: t({
        zh: "象棋里什么叫将死？",
        en: "What is checkmate in xiangqi?",
        ja: "シャンチーの「詰み」とは？",
      }),
      paragraphs: [
        t({
          zh: "**将死**：对方的将被将军，而且怎么走都解不了围（把将走开、挡住、吃掉将军的子，都不行）。在象棋里，对方一步棋都走不了也算输。还不熟悉规则？先看[中国象棋规则](/rules/xiangqi)。",
          en: "**Checkmate** means the enemy General is in check and nothing helps: it can't step away, nothing can block, and the attacker can't be captured. (In xiangqi, having no legal move at all also loses.) New to the rules? Read [how to play xiangqi](/rules/xiangqi) first.",
          ja: "**詰み**とは、王手をかけられてどう指しても防げない状態のことです（将が逃げる・合駒する・王手駒を取る、のいずれも不可）。なおシャンチーでは合法手が1つもない状態（困斃）も負けになります。ルール確認は[シャンチーのルール](/rules/xiangqi)へ。",
        }),
        t({
          zh: "每一招都是**几个子一起合作**：一个子将军，别的子把将的退路堵住。看图时，先找将军的那个子，再看将为什么跑不掉。",
          en: "Every pattern is **teamwork**: one piece gives check, the others close the General's escape routes. When you look at a diagram, find the checking piece first, then ask why the General can't run.",
          ja: "詰み筋はどれも**複数の駒の連携**です。1枚が王手し、別の駒が逃げ道を塞ぎます。図を見るときは「王手している駒」と「逃げ道を塞ぐ駒」の2つを探しましょう。",
        }),
        t({
          zh: "图里**橙色圈**是进攻的子，**红叉**是将想逃却逃不到的点，**蓝色圈**是帮倒忙、挡住自家将的子。每张图都是下面那道题答案的「镜子里的样子」，所以看了图也要自己想一想。",
          en: "In the diagrams, **orange rings** mark the attackers, **red crosses** the points the General can't escape to, and **blue rings** the defender's own pieces that get in its way. Each diagram is the puzzle's answer seen in a mirror — so you still have to think!",
          ja: "図の**橙丸**は攻める駒、**赤×**は将が逃げられない点、**青丸**は自玉の邪魔をしている味方の駒です。図は問題の答えを左右反転した形なので、自分の頭で考えて指してみてください。",
        }),
      ],
    },
    patterns: [
      {
        id: "ma-hou-pao",
        name: t({
          zh: "马后炮",
          en: "Horse and Cannon",
          ja: "馬後炮（ばごほう）",
        }),
        other: t({
          zh: "马在前，炮在后",
          en: "马后炮 · the horse in front, the cannon behind",
          ja: "馬が前、炮が後ろ",
        }),
        paragraphs: [
          t({
            zh: "**马站在将的前面，隔一个点；炮站在马的后面，三个子在一条线上。**炮把马当作炮架将军，马同时看住将旁边的退路。",
            en: "**The Horse stands two points in front of the General, the Cannon behind the Horse, all on one line.** The Cannon uses the Horse as its screen to give check, and the Horse covers the General's escape point to the side at the same time.",
            ja: "**将の2歩前に馬、その後ろに炮が一直線に並ぶ形です。**炮が馬を炮架にして王手しつつ、馬が将の横の逃げ道を塞ぎます。",
          }),
          t({
            zh: "将往前一步也躲不开，因为它还在这条线上。这是最有名的杀法之一，「马后炮」三个字还变成了一句俗语，意思是「事后才出主意」。",
            en: "Stepping forward doesn't help either — the General is still on the same line. It is one of the best-known patterns; in Chinese, “horse-behind-cannon” has even become a saying for advice that comes too late.",
            ja: "将が前に1歩出ても同じ線上に残るため逃げられません。最も有名な詰み筋の一つです。",
          }),
        ],
        mistake: t({
          zh: "马的「腿」被挡住（蹩马腿）时，它就看不住那个点，将就能逃。炮和马中间多了一个子，炮也打不到了。",
          en: "If the Horse's leg is blocked it no longer covers that point, and the General slips out. One more piece between the Cannon and the Horse, and the Cannon can't fire.",
          ja: "馬の脚（蹩馬腿）を塞がれると逃げ道を抑えられず、炮と馬の間に別の駒が入っても王手できなくなります。",
        }),
        figureAlt: t({
          zh: "马后炮：红马在黑将前面隔一个点，红炮在马后面同一条竖线上，将能逃的点都打了叉",
          en: "Horse and Cannon: a red Horse two points in front of the black General, a red Cannon behind it on the same line; the General's escape points are crossed out",
          ja: "馬後炮：黒将の2歩前に紅馬、その後ろの縦線に紅炮、逃げ道に×印",
        }),
        tryAlt: t({
          zh: "试一试：红马在河边，红炮在底下，黑将在角上",
          en: "Puzzle: a red Horse by the river, a red Cannon far below, the black General in the corner of its palace",
          ja: "問題：河辺に紅馬、下段に紅炮、九宮の隅に黒将",
        }),
        tryHint: t({
          zh: "让马跳到将的前面，给炮当炮架。",
          en: "Jump the Horse in front of the General to be the Cannon's screen.",
          ja: "馬を将の前に跳ばし、炮の炮架を作りましょう。",
        }),
      },
      {
        id: "zhong-pao",
        name: t({ zh: "重炮", en: "Double Cannons", ja: "重炮（じゅうほう）" }),
        other: t({
          zh: "两个炮叠在一条线上",
          en: "重炮 · two cannons in a row",
          ja: "2枚の炮を一直線に並べる",
        }),
        paragraphs: [
          t({
            zh: "**两个炮和对方的将排在一条线上，前面的炮给后面的炮当炮架。**",
            en: "**Two Cannons line up with the enemy General, the front one serving as the screen for the one behind.**",
            ja: "**2枚の炮と相手の将を一直線に並べ、前の炮を炮架にして後ろの炮で王手します。**",
          }),
          t({
            zh: "对方想挡也挡不住：在前炮和将中间塞一个子，前炮就有了炮架，马上又是将军。图里的黑将还被自己的两个士夹住，只能往前走一步，可前面还在这条线上。",
            en: "Blocking doesn't work: put a piece between the front Cannon and the General, and now the front Cannon has a screen of its own and gives check. In the diagram the General is also squeezed by its own Advisors; its only step is forward, still on the same line.",
            ja: "前の炮と将の間に合駒をしても、今度は前の炮に炮架ができて王手になるため防げません。図では黒将が自陣の士に挟まれ、前に出ても同じ線上です。",
          }),
        ],
        mistake: t({
          zh: "前面的炮要是能被吃掉，或者将能横着躲开，重炮就不成立。两个炮中间要是能塞进一个子，后炮就打不到了。",
          en: "If the front Cannon can be captured, the General can step sideways off the line, or a piece can be dropped between the two Cannons, it isn't mate.",
          ja: "前の炮を取られる場合や将が横へ逃げられる場合、また2枚の炮の間に駒を挟める場合は詰みません。",
        }),
        figureAlt: t({
          zh: "重炮：两个红炮在中路一前一后，黑将被两个士夹在中间，往前一步的点打叉",
          en: "Double Cannons: two red Cannons one behind the other on the middle line; the black General is boxed in by its Advisors and the point in front is crossed out",
          ja: "重炮：中筋に2枚の紅炮、士に挟まれた黒将、前の点に×印",
        }),
        tryAlt: t({
          zh: "试一试：一个红炮已经在中路，另一个在旁边的横线上",
          en: "Puzzle: one red Cannon already on the middle line, the other on a row off to the side",
          ja: "問題：1枚目の紅炮が中筋、もう1枚が横の筋にいる局面",
        }),
        tryHint: t({
          zh: "把另一个炮也搬到中路来。",
          en: "Bring the second Cannon onto the middle line too.",
          ja: "もう1枚の炮も中筋へ並べて重炮を作りましょう。",
        }),
      },
      {
        id: "men-gong",
        name: t({
          zh: "闷宫",
          en: "Smothered Cannon",
          ja: "悶宮（もんきゅう）",
        }),
        other: t({
          zh: "将被自己人闷在宫里",
          en: "闷宫 · shut in by its own pieces",
          ja: "味方の駒に囲まれて詰む",
        }),
        paragraphs: [
          t({
            zh: "**对方的将被自己的士和别的子堵得一步都走不了，炮隔着对方的士将军。**",
            en: "**The General is boxed in by its own Advisors and pieces, and a Cannon checks it using one of those Advisors as its screen.**",
            ja: "**相手の将が味方の士や他の駒に囲まれて動けない状態へ、相手の士を炮架にして炮で王手します。**",
          }),
          t({
            zh: "当炮架的那个士也动不了：它要去的点上站着自己的子。将没地方去，士让不开，炮又没人能吃，就是闷宫。士原本是保护将的，这时候反而把将「闷」住了。",
            en: "The screening Advisor can't move away either — its only point is taken by a friend. With no square to run to, no way to clear the screen and nobody able to take the Cannon, the General is smothered. The Advisors that should protect it have trapped it instead.",
            ja: "炮架になっている士も味方に塞がれてどけず、将も逃げられず、炮も取れません。本来は守るはずの士が逆に将を閉じ込めてしまう形です。",
          }),
        ],
        mistake: t({
          zh: "只要将还有一个空的点可以走，或者当炮架的士能让开，就不是闷宫。",
          en: "If the General still has one free point, or the screening Advisor can step aside, it isn't smothered.",
          ja: "将に空きマスが1つでもあるか、炮架の士が動ける場合は悶宮になりません。",
        }),
        figureAlt: t({
          zh: "闷宫：红炮在底线隔着黑士将军，黑将四周都被自己的士和车占住（蓝圈）",
          en: "Smothered Cannon: a red Cannon on the back row checks through a black Advisor; every point around the General is taken by its own Advisors and Chariot (blue rings)",
          ja: "悶宮：底段の紅炮が黒士越しに王手、周囲を味方の士と車に塞がれた黒将（青丸）",
        }),
        tryAlt: t({
          zh: "试一试：红炮在边线，黑将被自己的两个士和一个车围着",
          en: "Puzzle: a red Cannon on the edge line, the black General surrounded by its two Advisors and a Chariot",
          ja: "問題：端筋に紅炮、味方の士2枚と車に囲まれた黒将",
        }),
        tryHint: t({
          zh: "炮沿着边线一直走到底，隔着士打将。",
          en: "Run the Cannon up the edge to the back row and fire through the Advisor.",
          ja: "炮を端筋の奥まで進めて、士越しに王手しましょう。",
        }),
      },
      {
        id: "tie-men-shuan",
        name: t({
          zh: "铁门闩",
          en: "Iron Bolt",
          ja: "鉄門閂（てつもんさん）",
        }),
        other: t({
          zh: "中炮镇住，车堵门",
          en: "铁门闩 · a central cannon and a chariot at the door",
          ja: "中炮でピンし、車で門を閉ざす",
        }),
        paragraphs: [
          t({
            zh: "**中路的炮把对方中间的士、象「钉」住，车冲到将的旁边将军。**",
            en: "**A Cannon on the middle line pins the defenders in the middle, and a Chariot moves right next to the General to give check.**",
            ja: "**中筋の炮で相手中央の士・象をピン（動けなく）し、車を将の隣へ突っ込んで王手します。**",
          }),
          t({
            zh: "将想吃车？不行，车的后面有自己的帅「撑腰」，吃了车两个将帅就照面了。士想吃车？也不行，士一走开，中路的炮马上就打到将。像一根铁门闩把门死死闩上。",
            en: "The General can't take the Chariot: the red General stands behind it on the same line, and taking would leave the two Generals facing each other. The Advisor can't take it either: once it leaves the middle, the Cannon hits the General. The door is bolted shut.",
            ja: "将で車を取ると後ろにいる紅帥と見合いになって反則、士で取ると中炮の王手が通って反則。まるで鉄のかんぬきで門を閉ざしたような詰みです。",
          }),
        ],
        mistake: t({
          zh: "车如果没有人保护（没有帅或别的子撑腰），对方的将直接就把车吃了。",
          en: "If nothing protects the Chariot, the General simply captures it.",
          ja: "車に味方（帥など）の支えがないと、そのまま将に取られてしまいます。",
        }),
        figureAlt: t({
          zh: "铁门闩：红车在黑将旁边将军，红帅在同一条竖线上保护它，红炮在中路钉住黑士和黑象",
          en: "Iron Bolt: a red Chariot checks right beside the black General, protected by the red General on the same line, while a red Cannon on the middle line pins Black's Advisor and Elephant",
          ja: "鉄門閂：黒将の隣で王手する紅車、同じ縦線の紅帥が支え、中筋の紅炮が士象をピン",
        }),
        tryAlt: t({
          zh: "试一试：红炮镇在中路，红车在帅前面的竖线上",
          en: "Puzzle: a red Cannon on the middle line, a red Chariot on the red General's line",
          ja: "問題：中筋に紅炮、帥と同じ縦線上に紅車がいる局面",
        }),
        tryHint: t({
          zh: "车沿着帅所在的竖线一直冲到底。",
          en: "Send the Chariot straight up the line its own General stands on.",
          ja: "帥と同じ縦線に沿って車を一気に奥まで進めましょう。",
        }),
      },
      {
        id: "wo-cao-ma",
        name: t({ zh: "卧槽马", en: "Elbow Horse", ja: "臥槽馬（がそうば）" }),
        other: t({
          zh: "马卧在对方象前的槽里",
          en: "卧槽马 · the horse in the elephant's corner",
          ja: "相手の象の前に馬が潜り込む",
        }),
        paragraphs: [
          t({
            zh: "**马跳到对方底线象位前面那个点（叫「卧槽」），从斜角将军。**这个点离将很近，又不在将能吃到的地方。",
            en: "**The Horse lands on the point just in front of the enemy's back-row Elephant square (the “elbow” point) and checks the General from the side.** It is close to the General, yet out of its reach.",
            ja: "**相手底段の象の位置の1つ前（「槽」）に馬が跳び、斜めから王手します。**将に近く、しかも将からは取られない急所です。",
          }),
          t({
            zh: "光有马还不够：将可以往旁边躲。所以还要一个子看住那条退路，图里是红车守着那条竖线。",
            en: "The Horse alone isn't enough — the General could step aside. A second piece guards that escape; in the diagram a red Chariot watches the line.",
            ja: "馬だけでは将が横へ逃げるため、もう1枚の駒で逃げ道を塞ぎます。図では紅車が縦線を抑えています。",
          }),
        ],
        mistake: t({
          zh: "马跳之前先看它的「腿」：要是被蹩住，这一跳根本跳不过去。",
          en: "Check the Horse's leg before you jump: if it is blocked, the Horse can't get there at all.",
          ja: "跳ぶ前に馬の脚が塞がれていないか必ず確認しましょう。",
        }),
        figureAlt: t({
          zh: "卧槽马：红马在黑方象位前面将军，红车守住黑将唯一的退路（打叉）",
          en: "Elbow Horse: a red Horse checks from in front of Black's elephant point, and a red Chariot guards the General's only escape (crossed out)",
          ja: "臥槽馬：黒の象の前に跳んで王手する紅馬、唯一の逃げ道を抑える紅車（×印）",
        }),
        tryAlt: t({
          zh: "试一试：红马在对方卒林附近，红车已经守住一条竖线",
          en: "Puzzle: a red Horse near Black's soldiers' row and a red Chariot already guarding a line",
          ja: "問題：卒林付近に紅馬、縦線を抑えている紅車",
        }),
        tryHint: t({
          zh: "马跳到黑方底线象位的前面。",
          en: "Jump the Horse to the point in front of Black's back-row Elephant square.",
          ja: "馬を黒の底段の象の1つ前へ跳ばしましょう。",
        }),
      },
      {
        id: "bai-lian-jiang",
        name: t({
          zh: "白脸将",
          en: "White-Faced General",
          ja: "白臉将（はくれんしょう）",
        }),
        other: t({
          zh: "借帅的力，又叫「对面笑」",
          en: "白脸将 · uses the facing-generals rule",
          ja: "見合い禁止ルールを活かす",
        }),
        paragraphs: [
          t({
            zh: "**利用「将帅不能照面」这条规则：自己的帅守住一条竖线，另一个子将军。**",
            en: "**It uses the rule that the two Generals may not face each other: your own General guards one line while another piece gives check.**",
            ja: "**「帥と将は見合い禁止」のルールを使い、自分の帥で1本の縦線を封鎖して別の駒で王手します。**",
          }),
          t({
            zh: "图里黑将想往帅所在的那条线躲，就和红帅照面了，不能走；往前走也还在被将军的线上。帅虽然不出九宫，也能帮忙抓将。",
            en: "In the diagram, the black General can't step onto the red General's line (they would face each other), and stepping forward stays in the line of fire. The General never leaves its palace, yet it still helps to win!",
            ja: "図では黒将が紅帥の縦線へ逃げると見合い反則になり、前進しても王手の線上から出られません。九宮から出ない帥も立派な攻め駒になります。",
          }),
        ],
        mistake: t({
          zh: "两个将帅中间只要有一个子，「照面」就不算数，将就能躲过去。",
          en: "One piece between the two Generals and the rule no longer bites — the General can escape there.",
          ja: "帥と将の間に駒が1枚でもあると見合いにならず、将が逃げられます。",
        }),
        figureAlt: t({
          zh: "白脸将：红车在黑将那条竖线上将军，红帅守着旁边一条竖线，黑将的两个退路打叉",
          en: "White-Faced General: a red Chariot checks along the black General's line, the red General guards the next line, and both escape points are crossed out",
          ja: "白臉将：黒将の縦線で王手する紅車、隣の縦線を封鎖する紅帥、逃げ道2点に×印",
        }),
        tryAlt: t({
          zh: "试一试：黑将离开了中路，红车在边上",
          en: "Puzzle: the black General has left the middle line; a red Chariot waits on the edge",
          ja: "問題：中筋から外れた黒将と、端にいる紅車",
        }),
        tryHint: t({
          zh: "车横着走到黑将那条竖线上。",
          en: "Move the Chariot sideways onto the black General's line.",
          ja: "車を横へ動かし、黒将のいる縦線から王手しましょう。",
        }),
      },
      {
        id: "shuang-che-cuo",
        name: t({
          zh: "双车错",
          en: "Double Chariots",
          ja: "双車錯（そうしゃさく）",
        }),
        other: t({
          zh: "两个车一前一后交替将军",
          en: "双车错 · two chariots taking turns",
          ja: "2枚の車が交互に王手",
        }),
        paragraphs: [
          t({
            zh: "**两个车在相邻的两条线上，一个将军，另一个封住将的退路。**",
            en: "**Two Chariots on two neighbouring lines: one gives check, the other seals the General's escape.**",
            ja: "**隣り合う2本の線に2枚の車を並べ、1枚が王手、もう1枚が逃げ道を封鎖します。**",
          }),
          t({
            zh: "下棋时常常是两个车轮流将军，一步一步把将逼到底线。两个车交错着将军，所以叫「错」。将的身边没有士象保护时，这一招最好用。",
            en: "In a real game the two Chariots often check in turn, criss-crossing past each other (that is what 错, “crossing”, means) and pushing the General back to its last row. It works best when the General has lost its Advisors and Elephants.",
            ja: "実戦では2枚の車が交互に王手をかけて将を底段へ追い詰めます。士や象が減った終盤に特に強力です。",
          }),
        ],
        mistake: t({
          zh: "车贴着将将军的时候，要先看看它有没有被保护，不然将会把车吃掉。",
          en: "A Chariot that checks right next to the General needs protection, or the General just takes it.",
          ja: "将のすぐ隣で王手するときは、車に支えがあるか確認しないと取られます。",
        }),
        figureAlt: t({
          zh: "双车错：一个红车在底线将军，另一个红车封住下面一条横线，黑将的退路打叉",
          en: "Double Chariots: one red Chariot checks on the back row while the other seals the row in front; the General's escape points are crossed out",
          ja: "双車錯：底段で王手する紅車、手前の横線を封鎖するもう1枚の紅車、逃げ道に×印",
        }),
        tryAlt: t({
          zh: "试一试：一个红车已经封住黑将前面的横线，另一个车在远处",
          en: "Puzzle: one red Chariot already seals the row in front of the black General; the other is far away",
          ja: "問題：1枚の紅車が黒将の前の横線を封鎖、もう1枚が遠くにいる局面",
        }),
        tryHint: t({
          zh: "让远处那个车一路冲到底线将军。",
          en: "Send the far Chariot all the way up to the back row.",
          ja: "遠くの車を一気に底段まで走らせて王手しましょう。",
        }),
      },
      {
        id: "da-dao-wan-xin",
        name: t({
          zh: "大刀剜心",
          en: "Knife to the Heart",
          ja: "大刀剜心（だいとうわんしん）",
        }),
        other: t({
          zh: "车吃掉宫心的士",
          en: "大刀剜心 · the chariot takes the centre advisor",
          ja: "車で九宮中央の士を取る",
        }),
        paragraphs: [
          t({
            zh: "**车冲进九宫正中间（宫心），吃掉那里的士，同时将军。**",
            en: "**A Chariot crashes into the very centre of the palace, captures the Advisor standing there, and gives check.**",
            ja: "**車が九宮のど真ん中（宮心）へ切り込み、中央の士を取りながら王手します。**",
          }),
          t({
            zh: "这一招要好几个子帮忙：中路的炮隔着象保护车，所以将不能吃车；别的子看住将的左右退路。用兵（卒）吃宫心的士，就叫「小刀剜心」。",
            en: "It needs helpers: a Cannon on the middle line protects the Chariot through the Elephant, so the General can't take it, and other pieces watch the General's sideways escapes. When a Soldier does the capturing, Chinese players call it the “little knife”.",
            ja: "中筋の炮などが後ろから車を支えているため将は車を取れず、他の駒が左右の逃げ道を塞ぎます。兵で中央の士を取る形は「小刀剜心」と呼びます。",
          }),
        ],
        mistake: t({
          zh: "冲进去之前数一数：车被吃掉以后，你还有没有将军的子？没有保护的车冲进宫心，只是送给对方吃。",
          en: "Count before you charge: if the Chariot can be taken safely, you have just given it away.",
          ja: "切り込む前に車に十分な支えがあるか数えましょう。支えがないとただ捨てになります。",
        }),
        figureAlt: t({
          zh: "大刀剜心：红车占住九宫中心将军，红炮在中路保护它，红兵和红帅看住黑将两边",
          en: "Knife to the Heart: a red Chariot sits in the centre of the palace giving check, protected by the red Cannon behind; a red Soldier and the red General guard both sides",
          ja: "大刀剜心：九宮中央で王手する紅車、中筋から支える紅炮、左右を抑える紅兵と紅帥",
        }),
        tryAlt: t({
          zh: "试一试：黑方宫心有一个士，红车在旁边的横线上",
          en: "Puzzle: a black Advisor stands in the centre of the palace and a red Chariot is on the same row",
          ja: "問題：九宮中央に黒士、同じ横線上に紅車がいる局面",
        }),
        tryHint: t({
          zh: "车横着冲进宫心，吃掉中间的士。",
          en: "Slide the Chariot into the centre and take the Advisor.",
          ja: "車を横へ走らせ、九宮中央の士を取って王手しましょう。",
        }),
      },
      {
        id: "tian-di-pao",
        name: t({
          zh: "天地炮",
          en: "Heaven and Earth Cannons",
          ja: "天地炮（てんちほう）",
        }),
        other: t({
          zh: "一个炮在中路，一个炮在底线",
          en: "天地炮 · one cannon in the middle, one on the back row",
          ja: "中筋と底段の2枚の炮",
        }),
        paragraphs: [
          t({
            zh: "**一个炮在中路（「天炮」），一个炮在底线（「地炮」），把对方的士、象都钉住，再由别的子配合将死。**俗话说「天地炮响，神兵难挡」。",
            en: "**One Cannon on the middle line (heaven), one on the back row (earth): together they pin the enemy's Advisors and Elephants, and a third piece helps to finish.**",
            ja: "**中筋の炮（「天炮」）と底段の炮（「地炮」）で相手の士・象を縛り、別の駒と協力して詰ませます。**",
          }),
          t({
            zh: "图里底线的炮将军；黑方的士想挡在中间，中路的炮就打到将，所以士不能动；象想让开，它的「眼」又被红兵塞住了。旁边的车守住将的另一条退路。",
            en: "In the diagram the back-row Cannon gives check. If an Advisor steps in to block, the middle Cannon hits the General, so it can't; the Elephant can't get out of the way because a red Soldier blocks its eye. A Chariot guards the last escape.",
            ja: "図では底段の炮が王手。士が合駒しようとすると中炮の王手が通り、象は紅兵に目を塞がれて動けません。さらに車がもう一方の逃げ道を抑えます。",
          }),
        ],
        mistake: t({
          zh: "两个炮都要「有架子」才有用：中路上的子被换掉，天炮就打不到将了。",
          en: "Both Cannons need their screens: if the pieces on the middle line disappear, the heaven Cannon stops working.",
          ja: "どちらの炮も炮架が必要です。中筋の駒が消えると天炮の効きがなくなります。",
        }),
        figureAlt: t({
          zh: "天地炮：一个红炮在中路，一个红炮在底线将军，红车守住黑将的另一边",
          en: "Heaven and Earth Cannons: one red Cannon on the middle line, one on Black's back row giving check, and a red Chariot guarding the General's other side",
          ja: "天地炮：中筋と底段から王手する2枚の紅炮、もう一方の逃げ道を抑える紅車",
        }),
        tryAlt: t({
          zh: "试一试：红炮已经镇在中路，另一个红炮在边线，红车守着一条竖线",
          en: "Puzzle: one red Cannon on the middle line, the other on the edge, and a red Chariot guarding a line",
          ja: "問題：中筋に紅炮、端筋にもう1枚の紅炮、縦線を抑える紅車",
        }),
        tryHint: t({
          zh: "边上的炮沿边线冲到底，成为「地炮」。",
          en: "Run the edge Cannon up to the back row to become the earth Cannon.",
          ja: "端筋の炮を底段まで一気に進めて「地炮」を作りましょう。",
        }),
      },
      {
        id: "ba-jiao-ma",
        name: t({
          zh: "八角马",
          en: "Octagonal Horse",
          ja: "八角馬（はっかくば）",
        }),
        other: t({
          zh: "马在宫角，将在对角",
          en: "八角马 · horse and general in opposite corners",
          ja: "九宮の隅の馬と対角の将",
        }),
        paragraphs: [
          t({
            zh: "**马跳到九宫的一个角上，对方的将在斜对面的另一个角上。**这时马正好看住将能走的两个点，将一步都动不了。",
            en: "**The Horse sits on one corner of the palace, the enemy General on the diagonally opposite corner.** From there the Horse covers both points the General could move to, so it can't move at all.",
            ja: "**九宮の隅に馬、その対角の隅に相手の将がいる形です。**馬1枚で将の逃げ道2か所をすべて抑え、動けなくします。",
          }),
          t({
            zh: "将被定住了，再用车（或者别的子）一将，就是将死。所以八角马又叫「定将马」。马在宫角能管住周围 8 个点，所以叫「八角马」。",
            en: "With the General frozen, one check from a Chariot (or another piece) is mate. A Horse on the palace corner controls the 8 points around it — hence “octagonal”.",
            ja: "将を釘付けにしたうえで車などで王手すれば詰みです。九宮の隅の馬は周囲8点を支配するため「八角馬」と呼ばれます。",
          }),
        ],
        mistake: t({
          zh: "马要看住两个点，它的两条「腿」都不能被挡住。",
          en: "To cover both points, neither of the Horse's two legs may be blocked.",
          ja: "2つの逃げ道を抑えるには、馬の2本の脚がどちらも塞がれていないことが条件です。",
        }),
        figureAlt: t({
          zh: "八角马：红马在九宫一角，黑将在对角，红车从竖线将军，将的两个退路打叉",
          en: "Octagonal Horse: a red Horse on one palace corner, the black General on the opposite corner, a red Chariot checking down the line; both escapes crossed out",
          ja: "八角馬：九宮の隅の紅馬、対角の黒将、縦線から王手する紅車、逃げ道2点に×印",
        }),
        tryAlt: t({
          zh: "试一试：红马已经在九宫角上，黑将在对角，红车在远处",
          en: "Puzzle: a red Horse already on a palace corner, the black General opposite, a red Chariot far away",
          ja: "問題：九宮の隅に紅馬、対角に黒将、遠くに紅車",
        }),
        tryHint: t({
          zh: "车横着走到黑将那条竖线上。",
          en: "Move the Chariot sideways onto the General's line.",
          ja: "車を横へ動かして黒将の縦線から王手しましょう。",
        }),
      },
    ],
    spot: {
      heading: t({
        zh: "真实对局里怎么认出它们？",
        en: "How do you spot them in a real game?",
        ja: "実戦で詰み筋を見つけるコツ",
      }),
      paragraphs: [
        t({
          zh: "真实的对局里，杀法很少一下子就摆好。常见的样子是：先用将军把对方的将赶到某个位置，或者先吃掉一个守着的士，然后才出现上面的图形。所以下棋时可以问自己：**「再走一两步，能不能摆出其中一个样子？」**",
          en: "In a real game these shapes rarely appear all at once. Usually one side first drives the General to a certain point with checks, or removes a defending Advisor, and only then does the pattern appear. So ask yourself during a game: **“Could I reach one of these shapes in one or two moves?”**",
          ja: "実戦で最初から完成形が並んでいることはまれです。王手で将を追い込んだり、守りの士を剥がしたりして形を作ります。対局中は**「あと1〜2手で定番の詰み筋にならないか？」**と意識してみましょう。",
        }),
        t({
          zh: "反过来也一样：看看自己的帅，是不是也快被对方摆成某个杀法了。",
          en: "And the other way round: check whether your own General is about to be caught in one.",
          ja: "反対に、自分の帥が相手の詰み筋に入りかけていないか確認する癖も大切です。",
        }),
      ],
    },
    next: {
      heading: t({
        zh: "接着练",
        en: "Keep practising",
        ja: "さらに練習しよう",
      }),
      paragraphs: [
        t({
          zh: "[象棋入门课](/learn/xiangqi?step=drill-1)的最后有三道「一步杀」，接着做做看；然后[和电脑下一盘](/ai)，试着用上今天学的杀法。规则还有不清楚的地方，回到[中国象棋规则](/rules/xiangqi)查一查。想让一盘棋从头就走得顺，先看[象棋开局入门](/openings/xiangqi)。",
          en: "The [xiangqi lesson](/learn/xiangqi?step=drill-1) ends with three mate-in-one drills — try them next. Then [play the computer](/ai) and use today's patterns for real. Unsure about a rule? Look it up in [how to play xiangqi](/rules/xiangqi). To get your games off to a good start, read [xiangqi openings](/openings/xiangqi).",
          ja: "[シャンチー入門レッスン](/learn/xiangqi?step=drill-1)の最後にある1手詰みドリル3問に挑戦し、慣れたら[AIと対局](/ai)で実戦投入してみましょう。ルールの確認は[シャンチーのルール](/rules/xiangqi)、序盤の基本は[シャンチー序盤入門](/openings/xiangqi)へ。",
        }),
        t({
          zh: "想看这些杀法在真正的对局里怎么出现？古谱《橘中秘》的[弃马局](/games/xiangqi/juzhongmi-horse-sacrifice)最后用的就是「重炮」；[李智屏对吕钦](/games/xiangqi/li-zhiping-vs-lu-qin)里，红炮借自己的马当炮架将军；[董旭彬对许银川](/games/xiangqi/dong-xubin-vs-xu-yinchuan)的最后，是两个车加一匹马的绝杀。更多见[名局](/games)。",
          en: "Want to see these patterns in real games? The [Juzhongmi horse sacrifice](/games/xiangqi/juzhongmi-horse-sacrifice), from a 1632 book, ends with a double-cannon mate; in [Li Zhiping vs Lü Qin](/games/xiangqi/li-zhiping-vs-lu-qin) a Cannon checks using its own Horse as the screen; and [Dong Xubin vs Xu Yinchuan](/games/xiangqi/dong-xubin-vs-xu-yinchuan) ends with two Chariots and a Horse. More on the [famous games](/games) page.",
          ja: "実戦での出現例は、古譜『橘中秘』の[棄馬局](/games/xiangqi/juzhongmi-horse-sacrifice)（重炮）、[李智屏対呂欽](/games/xiangqi/li-zhiping-vs-lu-qin)（馬を炮架にした王手）、[董旭彬対許銀川](/games/xiangqi/dong-xubin-vs-xu-yinchuan)など[名局選](/games)で見られます。",
        }),
        t({
          zh: "想每天都练一练？[每日一题](/puzzles)每天有一道象棋题、一道国际象棋题，一步杀、两步杀都有，做完还能接着做。也下国际象棋？[国际象棋基本杀法](/checkmates/chess)里有闷杀、底线杀等 10 招。",
          en: "Want a little practice every day? [Daily puzzles](/puzzles) has a new xiangqi and chess puzzle each day — mates in one and two — and more whenever you want them. Play chess too? [How to checkmate](/checkmates/chess) has ten chess patterns, from the back-rank mate to the smothered mate.",
          ja: "毎日コツコツ解きたい方は[デイリーパズル](/puzzles)へ。チェスも遊ぶ方は[チェスの基本詰み筋](/checkmates/chess)の10パターンもぜひご覧ください。",
        }),
      ],
    },
    tryLabel: t({ zh: "试一试", en: "Try it", ja: "試してみよう" }),
    answerLabel: t({ zh: "答案", en: "Answer", ja: "答え" }),
    mistakeLabel: t({ zh: "常见误区", en: "Watch out", ja: "よくある注意点" }),
    hintLabel: t({ zh: "提示", en: "Hint", ja: "ヒント" }),
    prompt: t({
      zh: "红方先走，一步将死黑方。",
      en: "Red to move and checkmate in one.",
      ja: "紅先：1手で黒を詰ませてください。",
    }),
  },
} satisfies Dictionary;

export default checkmatesXiangqiPage;
