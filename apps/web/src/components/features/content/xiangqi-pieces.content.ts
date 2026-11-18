import { type Dictionary, t } from "intlayer";

/**
 * /rules/xiangqi/pieces 象棋棋子 (第四批 C, project threads/51.md): the
 * seven pieces' names (both sides' characters, pinyin, English names), how
 * each moves in one line (the full rules with diagrams are on
 * /rules/xiangqi, linked per piece), values (the table of
 * /chess-piece-values#xiangqi), the board, character discs vs our picture
 * sets, and a 「试一试」 board. Facts: en.wikipedia 「Xiangqi」, zh.wikipedia
 * 「象棋」, zdic.net (车 jū). Data in src/content/xiangqi-pieces.ts.
 *
 * English text may only use the 汉字 already in the English glyph fonts
 * (帅仕相马车炮兵将士象卒 楚河汉界漢 一…九 日田宫): no other Chinese here
 * — the traditional forms are in xiangqi-pieces.ts (scripts/fonts.mjs).
 */
const xiangqiPiecesPage = {
  key: "xiangqi-pieces-page",
  content: {
    meta: {
      title: t({
        zh: "象棋棋子名称和走法：七种棋子一览",
        en: "Xiangqi pieces: names, moves and the board",
      }),
      description: t({
        zh: "中国象棋七种棋子的名称和走法：帅将、仕士、相象、马、车、炮、兵卒。红黑的字为什么不一样，英文怎么说，每个子值几分，九宫、河界和 90 个交叉点，附一道试一试。",
        en: "The 7 xiangqi (Chinese chess) pieces: their characters for Red and Black, English names, how each moves, what each is worth, and the board.",
      }),
      ogAlt: t({
        zh: "象棋棋子名称和走法：七种棋子和棋盘",
        en: "Xiangqi pieces: names, moves and the board",
      }),
    },
    crumb: t({ zh: "中国象棋规则", en: "Xiangqi rules" }),
    title: t({
      zh: "象棋棋子名称和走法：七种棋子和棋盘一览",
      en: "Xiangqi Pieces: Names, Moves and the Chinese Chess Board",
    }),
    lead: t({
      zh: "**一句话：**中国象棋有**七种棋子，每方 16 个**：1 个帅（黑方叫将）、2 个仕（士）、2 个相（象）、2 个马、2 个车、2 个炮、5 个兵（卒）。红黑两方有四种棋子写的字不一样，但**走法完全一样**。这一页把棋子的名字、读音、英文叫法、怎么走、值几分和棋盘放在一起；每个棋子配图的详细讲解在[中国象棋规则](/rules/xiangqi)。",
      en: "**In short:** xiangqi (Chinese chess) has **seven kinds of pieces, 16 per side**: 1 General, 2 Advisors, 2 Elephants, 2 Horses, 2 Chariots, 2 Cannons and 5 Soldiers. Each piece is a flat disc with a Chinese character on it. Red and Black use different characters for four of them — 帅 / 将, 仕 / 士, 相 / 象 and 兵 / 卒 — but **the pieces move exactly the same on both sides**. This page puts the names, the moves, the values and the board in one place; the full rules, with a diagram for every piece, are on [How to Play Xiangqi](/rules/xiangqi).",
    }),
    names: {
      heading: t({
        zh: "象棋棋子都叫什么？",
        en: "What are the xiangqi pieces called?",
      }),
      intro: t({
        zh: "下面这张表从帅到兵排：第一列是我们棋盘上的样子（红、黑各一个），然后是两方的字和读音、常见的英文叫法、每方几个，以及英文棋谱用的字母。",
        en: "The table runs from the General down to the Soldier. The first column shows the piece as it looks on our boards (Red, then Black); then come the two sides' characters with their pinyin (the way they are said in Mandarin), the usual English names, how many each side has, and the letter English move notation uses.",
      }),
      caption: t({
        zh: "中国象棋的七种棋子（每方 16 个，共 32 个）",
        en: "The seven xiangqi pieces (16 per side, 32 in all)",
      }),
      columns: {
        piece: t({ zh: "棋子", en: "Piece" }),
        chinese: t({ zh: "红方 / 黑方", en: "Chinese (Red / Black)" }),
        english: t({ zh: "英文叫法", en: "English names" }),
        count: t({ zh: "每方", en: "Per side" }),
        traditional: t({ zh: "繁体棋子上", en: "On traditional sets" }),
        letter: t({ zh: "英文记谱", en: "WXF letter" }),
      },
      english: {
        K: t({
          zh: "General（也叫 King）",
          en: "General (also King)",
        }),
        A: t({
          zh: "Advisor（也叫 Guard）",
          en: "Advisor (also Guard)",
        }),
        B: t({
          zh: "Elephant（也叫 Minister、Bishop）",
          en: "Elephant (also Minister, Bishop)",
        }),
        N: t({
          zh: "Horse（也叫 Knight）",
          en: "Horse (also Knight)",
        }),
        R: t({
          zh: "Chariot（也叫 Rook、Car）",
          en: "Chariot (also Rook, Car)",
        }),
        C: t({
          zh: "Cannon（也叫 Catapult）",
          en: "Cannon (also Catapult)",
        }),
        P: t({
          zh: "Soldier（也叫 Pawn）",
          en: "Soldier (also Pawn)",
        }),
      },
      /** The pieces' names on their own (values table, alt text). */
      short: {
        K: t({ zh: "帅（将）", en: "General" }),
        A: t({ zh: "仕（士）", en: "Advisor" }),
        B: t({ zh: "相（象）", en: "Elephant" }),
        N: t({ zh: "马", en: "Horse" }),
        R: t({ zh: "车", en: "Chariot" }),
        C: t({ zh: "炮", en: "Cannon" }),
        P: t({ zh: "兵（卒）", en: "Soldier" }),
      },
      paragraphs: [
        t({
          zh: "**「车」在象棋里读 jū（音同「居」），不读 chē。**现代汉语字典里，「车」读 jū 的意思就是象棋棋子，比如「舍车保帅」。",
          en: "**车 is said “jū” in xiangqi, not “chē”** as in everyday Chinese, where the same character means car. Modern Chinese dictionaries give the jū reading for the chess piece. (Because the character also means car, some players call the Chariot a “car” in English.)",
        }),
        t({
          zh: "英文里常有两个名字：一个是直译（General、Elephant、Horse、Chariot、Soldier），一个是借国际象棋的叫法（King、Bishop、Knight、Rook、Pawn）。借来的名字好记，但要小心：**相（象）不是国际象棋里的象（Bishop）**——它只走两格、不能过河；**马也不是国际象棋的马**——它会被蹩腿。英文记谱用 K、A、E、H、R、C、P 七个字母，比如 C2.5 就是「炮二平五」。",
          en: "In English most pieces have two names: a translation (General, Elephant, Horse, Chariot, Soldier) and a borrowed chess name (King, Bishop, Knight, Rook, Pawn). The chess names are easy to remember but can mislead: **the Elephant is not a bishop** — it moves exactly two points and never crosses the river — and **the Horse is not a knight**: it can be blocked. English move notation uses the letters K, A, E, H, R, C and P, so C2.5 means “the Cannon on line 2 moves across to line 5”.",
        }),
        t({
          zh: "很多棋子（包括大陆卖的）还刻着繁体字：帥/將、傌/馬、俥/車、炮/砲。红方的「傌」「俥」多了单人旁，红炮是「火」字旁、黑砲是「石」字旁，读音都一样。表格「繁体棋子上」一列就是这些字。",
          en: "Many real sets — even in mainland China — are carved with traditional characters, and they add a few more red/black pairs: Red's Horse and Chariot get an extra “person” radical on the left, and Red's Cannon is written with the “fire” radical while Black's has “stone”. The two characters of a pair are said the same way. The “On traditional sets” column shows them, so you can match a real set to the names.",
        }),
      ],
    },
    redBlack: {
      heading: t({
        zh: "红黑两方的字为什么不一样？",
        en: "Why do Red and Black have different characters?",
      }),
      paragraphs: [
        t({
          zh: "**为了一眼分清是谁的子。**有一种说法是：古时候很多棋子是不上色的木头，只能靠字来分。现在棋子一般是红字和黑字（也有蓝、绿），两套字照样保留下来。",
          en: "**So you can tell whose piece it is.** One explanation is that many old sets were plain carved wood, so the different characters were the only way to tell the armies apart. Today the two sides are usually written in red and black ink (some sets use blue or green), and the two sets of characters have stayed.",
        }),
        t({
          zh: "这四对字意思接近：帅是统帅，将是将军；仕是做官的读书人，士是读书人或卫士；相是宰相，象是大象（两个字普通话都读 xiàng）；兵和卒都是士兵。所以英文不管红黑，统一叫 General、Advisor、Elephant、Soldier。",
          en: "The four pairs mean similar things. 帅 is a commander-in-chief (often translated “marshal”) and 将 a general; 仕 is a scholar-official and 士 a scholar or a guard; 相 is a minister and 象 an elephant — the two are said the same way, “xiàng”; 兵 and 卒 are both foot soldiers. That is why English uses one name for both sides: General, Advisor, Elephant, Soldier.",
        }),
        t({
          zh: "我们网站上，黑方的字用蓝笔写（像圆珠笔），和红方的朱红彩铅一眼就能分开；棋盘、局面图和课程里都是这样。",
          en: "On our site the Black side is drawn in blue ink, like a ballpoint pen, next to Red's vermilion crayon — the same on every board, diagram and lesson.",
        }),
      ],
    },
    moves: {
      heading: t({
        zh: "每个棋子怎么走？",
        en: "How does each xiangqi piece move?",
      }),
      intro: t({
        zh: "每种棋子一句话。点名字可以跳到规则页对应的一节，那里有图。",
        en: "One line per piece. Each name links to its section of the rules page, which has a diagram.",
      }),
      items: {
        K: t({
          zh: "沿着线走一格（上下左右），不出九宫；两个将帅不能在同一条竖线上直接照面。",
          en: "one point along a line, never leaving the palace; the two Generals may not face each other on an open line.",
        }),
        A: t({
          zh: "沿着九宫的斜线走一格，也不出九宫，一共只有 5 个点能去。",
          en: "one point along the palace's diagonals; it never leaves the palace either, so it has just 5 points.",
        }),
        B: t({
          zh: "斜着走两格（「田」字的对角），不过河；中间有子就过不去（塞象眼）。",
          en: "exactly two points diagonally, never across the river; blocked if the point in between is taken.",
        }),
        N: t({
          zh: "先直走一格再斜走一格（「日」字的对角）；第一步的点上有子就过不去（蹩马腿）。",
          en: "one point straight, then one diagonally outward; blocked if the first point is taken (a “hobbled leg”).",
        }),
        R: t({
          zh: "横竖直走，几格都行，不能跳过别的子。",
          en: "any distance along a line, without jumping.",
        }),
        C: t({
          zh: "不吃子时像车一样走；吃子时必须正好隔一个子（炮架）。",
          en: "moves like a Chariot; captures only by jumping exactly one piece (the screen).",
        }),
        P: t({
          zh: "往前走一格；过了河也能左右走一格；永远不后退，走到底也不升变。",
          en: "one point forward; after crossing the river also one point sideways; never backward, never promotes.",
        }),
      },
      rhyme: t({
        zh: "很多孩子是靠口诀记住的：「**马走日，象走田，车走直路炮翻山，士走斜线护将边，小卒一去不回还。**」（各地说法略有不同。）",
        en: "Chinese children often learn the moves with a little rhyme (the wording varies). In English it goes something like: **“The Horse walks a 日, the Elephant walks a 田; the Chariot runs straight and the Cannon jumps the hill; the Advisor walks the diagonals beside the General; and the little Soldier, once gone, never comes back.”** 日 and 田 are the two characters whose corners the Horse and the Elephant travel between.",
      }),
      after: t({
        zh: "会下国际象棋的人最容易在两条规则上出错：马会被蹩腿，炮要隔一个子才能吃。两种棋的区别逐条见[象棋和国际象棋有什么不同](/xiangqi-vs-chess)。",
        en: "Chess players trip over two things most: the Horse can be blocked, and the Cannon needs exactly one piece to jump over when it captures. For every difference between the two games, see [xiangqi vs chess](/xiangqi-vs-chess).",
      }),
    },
    values: {
      heading: t({
        zh: "每个棋子值几分？",
        en: "How much is each xiangqi piece worth?",
      }),
      intro: t({
        zh: "常用的分值是：**车 9 分，马和炮各 4 分，仕和相各 2 分，兵 1 分、过河以后 2 分**；帅不算分，因为丢了帅就输了。",
        en: "The usual values are: **Chariot 9, Horse and Cannon 4 each, Advisor and Elephant 2 each, Soldier 1 (2 once it has crossed the river)**. The General has no value — lose it and you lose the game.",
      }),
      caption: t({
        zh: "象棋棋子的大约分值（兵过河前 1 分）",
        en: "Rough values of the xiangqi pieces (a Soldier before the river = 1)",
      }),
      columns: {
        piece: t({ zh: "棋子", en: "Piece" }),
        points: t({ zh: "大约几分", en: "About" }),
      },
      king: t({ zh: "不算分", en: "no value" }),
      paragraphs: [
        t({
          zh: "这些分数是棋手多年的经验，**不是规则**：有的书把炮算 4.5 分、车算 9 到 10 分。开局时子多，炮架好找，马又容易被蹩腿，炮更厉害；到了残局，子少了，马往往是更好的进攻子。它们从哪来、怎么用来判断换子划不划算，看[棋子价值](/chess-piece-values#xiangqi)一页。",
          en: "These are players' rules of thumb, **not rules of the game**: some books give the Cannon 4.5 and the Chariot 9 to 10. Early on, with lots of pieces around to jump over and to block the Horse, the Cannon tends to be stronger; in the endgame, with few pieces left, the Horse is usually the better attacker. Where the numbers come from, and how to use them to judge a trade, is on our [piece values](/chess-piece-values#xiangqi) page.",
        }),
      ],
    },
    board: {
      heading: t({
        zh: "象棋棋盘长什么样？",
        en: "What does a xiangqi board look like?",
      }),
      paragraphs: [
        t({
          zh: "象棋棋盘由 **9 条竖线和 10 条横线**组成，一共 **90 个交叉点**。棋子放在点上，不放在格子里；国际象棋则是 64 个格子。",
          en: "A xiangqi board is made of **9 lines going up and 10 going across**, which cross at **90 points**. The pieces stand on the points, not in the squares — a chess board, by contrast, has 64 squares.",
        }),
        t({
          zh: "**河界**：中间那一行（除了两边的边线）没有竖线，叫「河」，常写着「楚河　汉界」（图上写的是繁体「漢界」），说的是秦朝之后楚、汉两家争天下（楚汉相争）时的分界。河只管两种子：相不能过河，兵过了河才能横走。这几个字的来历和韩信发明象棋的传说，见[中国象棋的历史](/history-of-xiangqi#river)。",
          en: "**The river** runs across the middle, where the up-and-down lines stop (all but the two edge lines). It often says 楚河 漢界 — “River of Chu, Border of Han”, after the war between the states of Chu and Han that followed the fall of the Qin dynasty. The river only matters to two pieces: the Elephant can't cross it, and the Soldier may step sideways only once it has crossed. Where those words come from — and the legend that General Han Xin invented the game — is in [the history of xiangqi](/history-of-xiangqi#river).",
        }),
        t({
          zh: "**九宫**：两边各有一个画着斜线的 3×3 小方框，是帅（将）和仕（士）的家，他们一步也不能出去。",
          en: "**The palace** is the 3 × 3 box with an X at each end. The General and its two Advisors live there and can never leave it.",
        }),
        t({
          zh: "**线的编号**：竖线从各自的右手边数起，红方写一到九，黑方写 1 到 9，记谱（比如「炮二平五」）就用这些数字。很多棋盘在兵和炮开局的位置上还画着小小的拐角标记（像半个「十」字），方便摆棋——我们的棋盘上也有，把子拿开就能看到。",
          en: "**Numbered lines**: each player counts the up-and-down lines from their own right, 1 to 9 — Red's are written 一 to 九 in Chinese numerals, Black's as 1 to 9 — and move notation uses these numbers. Many boards — ours included — also put little corner marks on the Soldiers' and Cannons' starting points to help you set up; you can see them once those pieces have moved away.",
        }),
      ],
      figure: {
        alt: t({
          zh: "象棋开局局面：两个绿框是九宫，中间的蓝框是河界",
          en: "The xiangqi starting position: the two green boxes are the palaces, the blue box across the middle is the river",
        }),
        caption: t({
          zh: "绿框：九宫；蓝框：河界",
          en: "Green: the two palaces. Blue: the river",
        }),
      },
      after: t({
        zh: "想要一张纸棋盘，可以在[打印资料](/printables)里下载，家里和学校都能免费打印。",
        en: "Want a board on paper? Our [printables](/printables) include a xiangqi board and pieces, free to print at home or at school.",
      }),
    },
    sets: {
      heading: t({
        zh: "汉字棋子还是图画棋子？",
        en: "Character discs or picture pieces?",
      }),
      paragraphs: [
        t({
          zh: "传统的象棋棋子是扁圆片，一面刻字，另一面空白，用木头、塑料，讲究的用玉石。字就是棋子的身份，所以认字的人一眼就知道是什么子。",
          en: "Traditional pieces are flat discs with a character on one side and nothing on the other, made of wood or plastic — or jade, in fancy sets. The character is the piece's identity, so anyone who reads Chinese knows each piece at a glance.",
        }),
        t({
          zh: "还不认字的小朋友，或者看不懂汉字的外国朋友，一开始会分不清。我们网站上除了**经典的汉字棋子**，还有一套套**角色棋子**：比如森林套装里，帅是猫头鹰王、仕是蜜蜂卫士、相是小象、马是小马、车是小木车、炮是小火炮、兵是橡果兵。每个角色都站在一个写着汉字的小圆片上，看着图认字，玩着玩着就认识了。",
          en: "Children who can't read yet — or anyone who doesn't read Chinese — find the discs hard to tell apart at first. So besides the **classic character discs**, our site has sets of **picture pieces**. In the Forest Friends set, for example, the General is an owl king, the Advisors are bee guards, then come a little elephant, a pony, a wooden cart, a little cannon and acorn soldiers. Every picture piece stands on a small disc with its character, so players learn the characters as they go.",
        }),
        t({
          zh: "下棋时在[棋子工坊](/workshop)里换套装，也可以自己画一套；森林套装还可以[免费下载](/pieces)，用在别的网站和应用里（CC BY 4.0）。下面每一行左边是经典棋子，右边是森林套装里的同一个子。",
          en: "Pick a set — or draw your own — in the [Piece Workshop](/workshop); the Forest Friends set is also a [free download](/pieces) for other sites and apps (CC BY 4.0). Below, each classic disc sits next to the same piece from the Forest Friends set.",
        }),
      ],
      stripCaption: t({
        zh: "经典棋子和森林套装（红方）",
        en: "Classic discs and the Forest Friends set (Red)",
      }),
      /** Followed by the piece's name: the picture's alt text. */
      forestAlt: t({
        zh: "森林套装里的",
        en: "Forest Friends set:",
      }),
    },
    puzzle: {
      heading: t({
        zh: "试一试：哪个子能吃到黑车？",
        en: "Try it: which piece can take the Chariot?",
      }),
      intro: t({
        zh: "红方先走。看起来有三个红子都能吃到东西：**马**、**相**和**炮**。但只有一个是真的能吃，而且吃的是黑方最值钱的车。想想上面讲的走法，找出它。走了不合规则的棋，棋盘会摇头并告诉你为什么。",
        en: "Red to move. Three red pieces look as if they can capture something: the **Horse**, the **Elephant** and the **Cannon**. Only one really can — and it wins Black's most valuable piece, the Chariot. Use what you've just read to find it. If you try an illegal move, the board shakes its head and tells you why.",
      }),
      prompt: t({ zh: "红先，吃掉黑车", en: "Red to move: win the Chariot" }),
      alt: t({
        zh: "试一试：红马、红相、红炮都像是能吃子，红先，吃掉黑车",
        en: "Try it: the red Horse, Elephant and Cannon all seem to attack something; Red to move and win the black Chariot",
      }),
      hintLabel: t({ zh: "提示", en: "Hint" }),
      answerLabel: t({ zh: "答案", en: "Answer" }),
      hint: t({
        zh: "马要看「腿」，相要看「河」，炮要看「架」。",
        en: "Check the Horse's leg, the Elephant's river and the Cannon's screen.",
      }),
      explain: t({
        zh: "炮隔着自己的仕（炮架）打掉黑车。马想跳过去吃车，可它的「腿」被黑卒挡住了（蹩马腿）；相想吃对面的卒，可那要过河，相不能过河。电脑（Pikafish）也认为吃车是这里唯一的好棋。",
        en: "The Cannon jumps over its own Advisor (the screen) and takes the Chariot. The Horse would like to take it too, but a black Soldier blocks its leg; the Elephant eyes a Soldier across the river, but Elephants never cross. The computer (Pikafish) agrees: taking the Chariot is the only good move here.",
      }),
    },
    /** 快问快答: only facts this page states (not the rules page's questions). */
    quick: [
      {
        q: t({
          zh: "象棋一共有多少个棋子？",
          en: "How many pieces are there in xiangqi?",
        }),
        a: t({
          zh: "32 个，红黑每方 16 个：1 个帅（将）、2 个仕（士）、2 个相（象）、2 个马、2 个车、2 个炮、5 个兵（卒）。",
          en: "32 — 16 per side: 1 General, 2 Advisors, 2 Elephants, 2 Horses, 2 Chariots, 2 Cannons and 5 Soldiers.",
        }),
      },
      {
        q: t({
          zh: "帅和将有什么区别？",
          en: "What is the difference between 帅 and 将?",
        }),
        a: t({
          zh: "没有区别，是同一种子：红方写「帅」，黑方写「将」，走法一样。仕和士、相和象、兵和卒也是这样。",
          en: "None in play: they are the same piece, the General — Red's is written 帅 and Black's 将. The same goes for 仕 / 士, 相 / 象 and 兵 / 卒.",
        }),
      },
      {
        q: t({
          zh: "象棋里的「车」怎么读？",
          en: "How do you say 车 in xiangqi?",
        }),
        a: t({
          zh: "读 jū（音同「居」）。现代汉语字典里，「车」读 jū 就是指象棋棋子。",
          en: "“Jū”, not the everyday “chē” (which means car). Modern Chinese dictionaries give the jū reading for the chess piece.",
        }),
      },
      {
        q: t({
          zh: "象棋棋子用英文怎么说？",
          en: "What are the English names of the xiangqi pieces?",
        }),
        a: t({
          zh: "常用的是 General（帅/将）、Advisor（仕/士）、Elephant（相/象）、Horse（马）、Chariot（车）、Cannon（炮）、Soldier（兵/卒）；也有人借国际象棋的叫法，说 King、Bishop、Knight、Rook、Pawn。",
          en: "General, Advisor, Elephant, Horse, Chariot, Cannon and Soldier. Some players borrow chess names instead: King, Bishop, Knight, Rook and Pawn.",
        }),
      },
      {
        q: t({
          zh: "象棋棋盘有多少个点？",
          en: "How many points does a xiangqi board have?",
        }),
        a: t({
          zh: "90 个：9 条竖线和 10 条横线的交叉点。棋子放在点上，不放在格子里。",
          en: "90 — where its 9 up-and-down lines cross its 10 lines going across. The pieces stand on the points, not in the squares.",
        }),
      },
      {
        q: t({
          zh: "马和炮哪个更值钱？",
          en: "Is the Horse or the Cannon worth more?",
        }),
        a: t({
          zh: "按常用的分值一样，都是 4 分。开局子多时炮更厉害，残局子少时马往往更能进攻。",
          en: "On the usual scale they are equal, 4 points each. The Cannon tends to be stronger early on, when there are plenty of pieces to jump over; in the endgame the Horse is usually the better attacker.",
        }),
      },
      {
        q: t({
          zh: "「楚河汉界」是什么意思？",
          en: "What does the writing on the river mean?",
        }),
        a: t({
          zh: "就是棋盘中间的「河」。楚和汉是秦朝以后争天下的两家，河界象征他们的分界。",
          en: "楚河 漢界 means “River of Chu, Border of Han”: Chu and Han were the two states that fought over China after the fall of the Qin dynasty, and the river stands for the line between them.",
        }),
      },
    ],
    sources: {
      heading: t({ zh: "出处", en: "Sources" }),
      paragraphs: [
        t({
          zh: "棋子的名字、两方的字、繁体写法和棋盘：英文维基百科「[Xiangqi](https://en.wikipedia.org/wiki/Xiangqi)」的 Board、Pieces 和 Strategy 几节，中文维基百科「[象棋](https://zh.wikipedia.org/wiki/%E8%B1%A1%E6%A3%8B)」。「车」读 jū：汉典「[车](https://www.zdic.net/hans/%E8%BD%A6)」。分值：见[棋子价值](/chess-piece-values#xiangqi)一页的出处。",
          en: "Names, both sides' characters, the traditional forms and the board: Wikipedia, “[Xiangqi](https://en.wikipedia.org/wiki/Xiangqi)” (sections Board, Pieces and Strategy) and the [Chinese Wikipedia article on xiangqi](https://zh.wikipedia.org/wiki/%E8%B1%A1%E6%A3%8B). The jū reading: the [zdic.net dictionary entry for 车](https://www.zdic.net/hans/%E8%BD%A6). Values: see the sources on our [piece values](/chess-piece-values#xiangqi) page.",
        }),
        t({
          zh: "试一试的局面用网站下棋用的走法生成器检查过（只有一步能赢子），也用 Pikafish 核对过。",
          en: "The puzzle was checked with the move generator our games run on (only one move wins anything) and with the Pikafish engine.",
        }),
      ],
    },
    next: {
      heading: t({ zh: "接下来", en: "What to do next" }),
      paragraphs: [
        t({
          zh: "认识了棋子，就上一遍免费的[象棋入门课](/learn/xiangqi)，每个子都亲手走一走；再看[象棋基本杀法](/checkmates/xiangqi)，学会怎么将死对方。准备好了就[和电脑下一盘](/ai)。",
          en: "Now that you know the pieces, take our free [xiangqi lesson](/learn/xiangqi) and move each one yourself, then learn to finish a game with the [basic xiangqi checkmates](/checkmates/xiangqi). When you're ready, [play the computer](/ai).",
        }),
        t({
          zh: "带孩子学？看看[少儿象棋入门](/xiangqi-for-kids)。每天还可以做一道[每日一题](/puzzles)。",
          en: "Teaching a child? Read [xiangqi for kids](/xiangqi-for-kids), and try the [daily puzzle](/puzzles) together.",
        }),
      ],
    },
  },
} satisfies Dictionary;

export default xiangqiPiecesPage;
