import { type Dictionary, t } from "intlayer";

/**
 * /xiangqi-for-kids 少儿象棋入门 (docs/内容页开发.md). For parents and
 * teachers of young beginners: when to start, what to learn first (in the
 * order of our lesson), how to practise together, playing the computer
 * and family, common troubles. Ages are rules of thumb, said so; no
 * studies quoted. Site features as the code does them (rooms, /ai,
 * lessons). Draft, to be reviewed (threads/9.md 人工审阅清单).
 */
const xiangqiForKidsPage = {
  key: "xiangqi-for-kids-page",
  content: {
    meta: {
      title: t({
        zh: "少儿象棋入门：孩子怎么学中国象棋",
        en: "Xiangqi for kids: teaching Chinese chess",
      }),
      description: t({
        zh: "孩子几岁可以学象棋？先学什么、家长怎么陪练、和电脑和家人怎么下、常见的卡壳怎么办。附免费的配音课程、一步杀小题和打印棋盘。",
        en: "When can kids start xiangqi (Chinese chess)? What to learn first, how to practise together, playing the computer and family, and fixes for common trouble.",
      }),
      ogAlt: t({
        zh: "少儿象棋入门：家长和老师的陪练指南",
        en: "Xiangqi for kids: a guide for parents and teachers",
      }),
    },
    title: t({
      zh: "少儿象棋入门：孩子怎么学象棋",
      en: "Xiangqi for Kids: How Children Learn Chinese Chess",
    }),
    lead: t({
      zh: "**简单说：**先认棋盘和七种棋子，一次学一两个；会走了再学「将军」和「将死」，然后做几道一步杀小题，最后完整地下一盘。每次十几二十分钟就够，大人陪着下、多说说为什么。这一页按我们[新手课程](/learn/xiangqi)的顺序，写给想带孩子学象棋的家长和中文学校老师。",
      en: "**In short:** meet the board and the seven pieces a couple at a time, then learn check and checkmate, solve a few mate-in-one puzzles, and play a whole game. Short sessions are plenty, with a grown-up playing along and talking through the moves. This guide follows the order of our free [xiangqi lessons](/learn/xiangqi) and is written for parents and teachers of young beginners — no xiangqi background needed on your side either.",
    }),
    startFigure: {
      alt: t({
        zh: "中国象棋的开局局面：红方在下，黑方在上，中间是楚河汉界",
        en: "The xiangqi starting position: Red at the bottom, Black at the top, the river across the middle",
      }),
      caption: t({
        zh: "开局时的棋盘：32 个棋子都站在线的交叉点上",
        en: "The starting position: all 32 pieces stand on the points where lines cross",
      }),
    },
    age: {
      heading: t({ zh: "几岁可以开始？", en: "What age can kids start?" }),
      paragraphs: [
        t({
          zh: "**没有一个标准年龄。**下面这几个信号比年龄更重要：孩子能分清上下左右和「斜着走」；能安静地坐十几分钟；输了虽然难过，但愿意再来一盘。",
          en: "**There is no magic age.** These signs matter more than a birthday: your child can tell straight from diagonal, can sit with a game for ten or fifteen minutes, and is sad after losing but still wants another go.",
        }),
        t({
          zh: "我们的经验是：四五岁的孩子可以先玩「认棋子、摆棋盘」这样的小游戏；能坐得住、能接受输赢以后，再下完整的一盘。这只是经验，不是研究结论：有的孩子早一点，有的晚一点，都很正常。",
          en: "As a rule of thumb (ours, not a research finding), four- and five-year-olds can enjoy naming the pieces and setting up the board; whole games come once they can sit still and cope with losing. Some children get there earlier, some later, and both are fine.",
        }),
        t({
          zh: "认字不多也没关系。课程的每一步都有小老师配音，棋子的样子也可以先当成图案记。中文学校的孩子还能顺便认识帅、车、马、炮这些字。",
          en: "Children who can't read Chinese can still learn: every step of our lessons is read aloud by the little teachers, and the characters on the pieces work fine as pictures at first. On the English site the pieces keep their characters (帅, 车, 马…), as on a physical set.",
        }),
      ],
    },
    order: {
      heading: t({
        zh: "先学什么：跟着课程的顺序",
        en: "What to learn first: the order of our lessons",
      }),
      intro: t({
        zh: "我们的[中国象棋新手课程](/learn/xiangqi)一共 19 步，每一步都有讲解、练习或小测验。顺序是这样安排的，在家或在课堂上也可以照着来：",
        en: "Our [xiangqi lessons](/learn/xiangqi) have 19 short steps, each with an explanation, a practice board or a quiz. Here is the order, and why. It works at the kitchen table or in a classroom too:",
      }),
      steps: [
        t({
          zh: "**认识棋盘**：线的交叉点、中间的[河](/learn/xiangqi?step=river)、两边的九宫。先让孩子数一数：9 条竖线、10 条横线。",
          en: "**The board**: pieces sit on the points, the [river](/learn/xiangqi?step=river) runs across the middle, and each side has a palace. Let your child count the lines: 9 up and down, 10 across.",
        }),
        t({
          zh: "**七种棋子，一次一两个**：[帅](/learn/xiangqi?step=general)和[仕](/learn/xiangqi?step=advisor)只在九宫里走，[相](/learn/xiangqi?step=elephant)不能过河，[马走日](/learn/xiangqi?step=horse)，[车](/learn/xiangqi?step=chariot)走直线，[炮](/learn/xiangqi?step=cannon)隔一个子打，[兵](/learn/xiangqi?step=soldier)过河以后能横走。马和炮最难，可以多玩几天。",
          en: "**The seven pieces, one or two at a time**: the [General](/learn/xiangqi?step=general) and [Advisors](/learn/xiangqi?step=advisor) stay in the palace, the [Elephants](/learn/xiangqi?step=elephant) never cross the river, the [Horse](/learn/xiangqi?step=horse) moves like a little hook, the [Chariot](/learn/xiangqi?step=chariot) zooms along lines, the [Cannon](/learn/xiangqi?step=cannon) jumps to capture and the [Soldier](/learn/xiangqi?step=soldier) can step sideways after the river. The Horse and the Cannon take longest, so give them a few days.",
        }),
        t({
          zh: "**将军和应将**：什么是[将军](/learn/xiangqi?step=check)，[被将军了怎么办](/learn/xiangqi?step=escape)，还有[将帅不能见面](/learn/xiangqi?step=flying)。",
          en: "**Check and getting out of it**: what [check](/learn/xiangqi?step=check) is, [how to escape](/learn/xiangqi?step=escape), and why the two [Generals may never face each other](/learn/xiangqi?step=flying).",
        }),
        t({
          zh: "**怎么算赢**：[将死](/learn/xiangqi?step=checkmate)，以及象棋里特别的一条——[困毙](/learn/xiangqi?step=stalemate)，没有棋可走也算输。",
          en: "**How to win**: [checkmate](/learn/xiangqi?step=checkmate), and a xiangqi special: a side with [no legal move loses](/learn/xiangqi?step=stalemate) too.",
        }),
        t({
          zh: "**一步杀小练习**：三道题，用[车](/learn/xiangqi?step=drill-1)、马和炮、双车各将死一次。",
          en: "**Mate-in-one puzzles**: three of them, mating with a [Chariot](/learn/xiangqi?step=drill-1), with Horse and Cannon, and with two Chariots.",
        }),
        t({
          zh: "**毕业实战**：和[教学电脑](/learn/xiangqi?step=graduation)下一盘，赢了就能拿到可以写名字的毕业证书。",
          en: "**The graduation game**: a whole game against the [teaching computer](/learn/xiangqi?step=graduation). Win it and you get a certificate with your name on it.",
        }),
      ],
      after: t({
        zh: "每一步的规则也写在[中国象棋规则](/rules/xiangqi)里，配了图，适合大人先看一遍。",
        en: "Every rule is also written out, with diagrams, on our [xiangqi rules](/rules/xiangqi) page — handy for a grown-up to read first.",
      }),
    },
    puzzle: {
      heading: t({
        zh: "试一试：一步将死",
        en: "Try it: checkmate in one move",
      }),
      intro: t({
        zh: "学完车的走法，就能做这道题。红方先走，只要一步就能将死黑将。点红车，再点它要去的地方；走错了，棋盘会告诉你为什么。",
        en: "Once a child knows how the Chariot moves, this one is fair game. Red to move and mate in one. Tap a red Chariot, then tap where it should go; a wrong try tells you what went wrong.",
      }),
      prompt: t({ zh: "红先，一步杀", en: "Red to move, mate in one" }),
      alt: t({
        zh: "一步杀小题：一个红车已经封住黑将前面的横线，另一个红车在远处的竖线上",
        en: "Mate-in-one puzzle: one red Chariot already seals the row in front of the black General; the other is far away",
      }),
      hint: t({
        zh: "黑将已经不能往前走了。让远处那个车一路冲到底线。",
        en: "The General can't step forward any more. Send the far Chariot all the way to the back row.",
      }),
      hintLabel: t({ zh: "提示", en: "Hint" }),
      answerLabel: t({ zh: "答案", en: "Answer" }),
      more: t({
        zh: "还想做？[象棋基本杀法](/checkmates/xiangqi)有 10 招杀法，每招一道题，这道就是其中的「双车错」。",
        en: "Want more? Our [basic xiangqi checkmates](/checkmates/xiangqi) page has ten patterns with a puzzle each; this one is “Double Chariots”.",
      }),
    },
    sections: [
      {
        id: "practise",
        heading: t({ zh: "家长怎么陪练", en: "How to practise together" }),
        paragraphs: [
          t({
            zh: "**短一点，常一点。**每次十几二十分钟，比周末一口气下两个小时更容易坚持。在孩子还想玩的时候停下，下次会更想来。",
            en: "**Little and often.** Ten or twenty minutes a few times a week beats a two-hour marathon. Stop while your child still wants more, and they will come back keen.",
          }),
          t({
            zh: "**让孩子执红。**红方先走，孩子会觉得自己是主角。刚开始大人可以少摆几个子，比如不要两个车，这在象棋里叫「让子」；孩子赢得多了，再慢慢把子加回来。",
            en: "**Let your child play Red.** Red moves first, which feels good. At the start, play with fewer pieces yourself — leaving out your two Chariots is one way to give a handicap — and put them back as your child starts winning.",
          }),
          t({
            zh: "**边下边说。**大人走棋时说出来：「我的马要跳过来吃你的炮了」。孩子走错了，先问「你想让它去哪里？」，再一起看看为什么不行。",
            en: "**Think out loud.** Say what you're doing: “My Horse is going to jump over and take your Cannon.” When your child makes an illegal move, ask “Where did you want it to go?” before explaining why it can't.",
          }),
          t({
            zh: "**玩小游戏，不一定每次都下整盘。**比如每人只摆五个兵，兵怎么走就怎么吃，看谁先让一个兵走到对方最后一条线；或者摆一个马，让孩子数一数它能跳到几个点。",
            en: "**Mini-games count.** Set up only the five Soldiers each (they capture the way they move) and race to get one to the other side's last line; or put one Horse on the board and count how many points it can reach.",
          }),
          t({
            zh: "**夸具体的地方。**「你那步炮打得好，隔着马吃到了车」比「你真聪明」更有用，孩子知道下次该怎么做。",
            en: "**Praise the move, not the kid.** “Nice — your Cannon jumped the Horse to win a Chariot!” tells your child what to do again; “you're so smart” doesn't.",
          }),
        ],
      },
      {
        id: "computer-family",
        heading: t({
          zh: "和电脑下、和家人下",
          en: "Playing the computer, and playing family",
        }),
        paragraphs: [
          t({
            zh: "**和电脑下**：[人机对战](/ai)有新手、普通、高手、大师四个难度，可以悔棋、要提示，没下完的那一盘会自动保存。电脑在浏览器里思考，不用联网，也没有聊天，适合孩子一个人练。先从「新手」开始。",
            en: "**Against the computer**: [play the computer](/ai) at four levels (Beginner, Normal, Expert, Master), take moves back and ask for hints; an unfinished game is saved for next time. The computer thinks inside the browser, with no network needed and no chat, so it is a good way to practise alone. Start with Beginner.",
          }),
          t({
            zh: "**和家人下**：在[首页](/)点「创建房间」，选中国象棋，再把链接、房间号或二维码发给对方，对方打开就能坐到你对面，不用注册。爷爷奶奶在国内也能一起下：他们的浏览器是中文，打开链接看到的就是中文页面；快捷短语（「你好！」「好棋！」）也会按各自的语言显示。在微信里打不开，就点右上角选「在浏览器打开」；国内网速可能慢一点。",
            en: "**Against family**: on the [home page](/) choose “New room”, pick xiangqi and send the link, room code or QR code. Whoever opens it sits down opposite you, with no account needed. It works across countries: grandparents whose browser is in Chinese see the site in Chinese, and the quick phrases (“Hi!”, “Nice move!”) show up in each player's own language. If the link won't open inside WeChat, tap the menu at the top right and choose “Open in browser”; the site may load a little slower in mainland China.",
          }),
          t({
            zh: "**只和认识的人下**：开房间时把「公开到房间列表」关掉（它默认是打开的），这样只有拿到链接或房间号的人才能进来。房间里的聊天、观战这些设置，在[给家长的说明](/for-parents)里写得更细。",
            en: "**Only people you know**: when you create a room, switch off “Show in the room list” (it starts switched on), so only people with the link or code can join. Our [guide for parents](/for-parents) explains chat, spectators and the other room settings.",
          }),
          t({
            zh: "**离开屏幕**：打印一套[纸棋盘和棋子](/printables)，剪下来就能在桌上下，还有涂色页和证书。",
            en: "**Off the screen**: print a [paper board and pieces](/printables), cut them out and play on the table — there are coloring pages and certificates too.",
          }),
        ],
      },
    ],
    trouble: {
      heading: t({
        zh: "常见的卡壳，怎么办",
        en: "Common sticking points",
      }),
      items: [
        {
          problem: t({
            zh: "马总是走错",
            en: "The Horse keeps going wrong",
          }),
          fix: t({
            zh: "把「日」字拆成两步说：先直走一格，再斜走一格。再说清楚「蹩马腿」：先走的那一格有子挡着，马就跳不过去。规则页的[马](/rules/xiangqi#horse)那一节有图。",
            en: "Split the move in two: one point straight, then one point diagonally outwards. Then explain the block: if the first point is taken, the Horse can't go that way (players call it “hobbling the horse's leg”). The [Horse section](/rules/xiangqi#horse) of the rules has a diagram.",
          }),
        },
        {
          problem: t({
            zh: "炮吃不到子",
            en: "The Cannon won't capture",
          }),
          fix: t({
            zh: "炮平时和车一样走，吃子时却必须隔着一个子（叫「炮架」）跳过去，中间不多不少正好一个。可以摆一个炮、一个炮架、一个目标，让孩子自己找。看[炮](/rules/xiangqi#cannon)。",
            en: "The Cannon moves like a Chariot but captures only by jumping exactly one piece, called its screen. Set up a Cannon, one screen and a target, and let your child find the capture. See the [Cannon](/rules/xiangqi#cannon).",
          }),
        },
        {
          problem: t({
            zh: "不知道为什么不能走",
            en: "“Why can't I move there?”",
          }),
          fix: t({
            zh: "常见的原因有：送将（走完以后自己的将会被对方吃掉）、[将帅见面](/rules/xiangqi#flying-general)、相过河或者象眼被塞住、仕出九宫。在课程和「试一试」里走错了，网站会说出原因，大人不用自己去查。",
            en: "Usually it's one of these: the move would leave your own General in check, the [two Generals would face each other](/rules/xiangqi#flying-general), an Elephant tried to cross the river or its centre point is blocked, or an Advisor tried to leave the palace. In our lessons and puzzles the site tells you the reason for an illegal move, so you don't have to look it up.",
          }),
        },
        {
          problem: t({
            zh: "输了就哭",
            en: "Tears after losing",
          }),
          fix: t({
            zh: "很正常。下完一起「复盘」，找出一步孩子下得好的棋；大人也可以说说自己输棋的时候。和电脑下时可以悔棋，压力小一些。",
            en: "Completely normal. After the game, look back together and find one good move your child made; tell them about games you lost, too. Against the computer, take-backs are allowed, which takes the pressure off.",
          }),
        },
        {
          problem: t({
            zh: "下到一半没兴趣了",
            en: "Losing interest halfway",
          }),
          fix: t({
            zh: "换个玩法：做一道[杀法小题](/checkmates/xiangqi)、画一套自己的棋子（[棋子工坊](/workshop)），或者干脆约好「下到第一次吃掉车就停」。",
            en: "Change the game: solve a [checkmate puzzle](/checkmates/xiangqi), draw your own set of pieces in the [Piece Workshop](/workshop), or agree to stop at the first captured Chariot.",
          }),
        },
      ],
    },
    next: {
      heading: t({ zh: "学会以后", en: "After the basics" }),
      paragraphs: [
        t({
          zh: "学会了象棋，再学国际象棋会快很多：很多棋子是「亲戚」。[中国象棋和国际象棋有什么区别](/xiangqi-vs-chess)用一张表讲清楚了，国际象棋的规则在[这里](/rules/chess)，带孩子学国际象棋看[少儿国际象棋入门](/chess-for-kids)。",
          en: "Once xiangqi clicks, chess comes quickly — many of the pieces are relatives. [Xiangqi vs chess](/xiangqi-vs-chess) sets out the differences in one table, the [chess rules](/rules/chess) are here, and [chess for kids](/chess-for-kids) is the twin of this guide.",
        }),
        t({
          zh: "春节快到了？[春节和孩子下象棋](/lunar-new-year)里有家庭活动和中文学校的课堂流程。棋子的名字、读音和英文叫法，见[象棋棋子一览](/rules/xiangqi/pieces)；学象棋到底有什么好处，研究怎么说，见[下棋对孩子的好处](/benefits-of-chess)。孩子想知道开局头几步怎么走，有一页[象棋开局入门](/openings/xiangqi)，口诀和陷阱都讲了。",
          en: "Lunar New Year coming up? Our [Lunar New Year activities](/lunar-new-year) page has ideas for families and a ready-made classroom plan. The pieces' names, with pinyin and English, are on [xiangqi pieces](/rules/xiangqi/pieces); what research says chess and xiangqi do for children is on [benefits of chess for kids](/benefits-of-chess). Ready for the first moves? [Xiangqi openings](/openings/xiangqi) explains the old sayings and the common traps.",
        }),
      ],
    },
    /** 快问快答 (quick-answers.tsx): only facts this page already states. */
    quick: [
      {
        q: t({
          zh: "不认识汉字能学象棋吗？",
          en: "Can a child learn xiangqi without reading Chinese?",
        }),
        a: t({
          zh: "能。课程每一步都有配音，棋子上的字一开始当成图案记就行。英文版网站的棋子也保留汉字，和实物棋子一样。",
          en: "Yes. Every step of our lessons is read aloud, and the characters on the pieces work fine as pictures at first. The English site keeps the characters on the pieces, as on a physical set.",
        }),
      },
      {
        q: t({
          zh: "孩子执红还是执黑？",
          en: "Should my child play Red or Black?",
        }),
        a: t({
          zh: "刚开始让孩子执红。象棋红方先走，孩子会觉得自己是主角。",
          en: "Let your child play Red at the start. Red moves first in xiangqi, which feels good.",
        }),
      },
      {
        q: t({
          zh: "孩子最容易在哪个子上卡住？",
          en: "Which xiangqi pieces do kids find hardest?",
        }),
        a: t({
          zh: "多半是马和炮。马先直走一格、再斜走一格，第一步的点上有子就过不去（蹩马腿）；炮平时像车，吃子却必须正好隔一个子。",
          en: "Usually the Horse and the Cannon. The Horse goes one point straight, then one diagonally, and is blocked if that first point is taken; the Cannon moves like a Chariot but captures only by jumping exactly one piece.",
        }),
      },
      {
        q: t({
          zh: "爷爷奶奶在国内，孩子在国外，能一起下吗？",
          en: "Can grandparents in China play with a child abroad?",
        }),
        a: t({
          zh: "能。在首页创建房间，选象棋，把链接或房间号发过去，对方打开就能坐下，不用注册。浏览器是中文的长辈看到中文界面，快捷语也按各自的语言显示。",
          en: "Yes. Open a room on the home page, pick xiangqi and send the link or room code; whoever opens it sits down opposite you, no account needed. Grandparents whose browser is in Chinese see the site in Chinese, and quick phrases show up in each player's own language.",
        }),
      },
      {
        q: t({
          zh: "先学象棋还是先学国际象棋？",
          en: "Should kids learn xiangqi or chess first?",
        }),
        a: t({
          zh: "哪个先都行：很多棋子是「亲戚」，学会一种，另一种会快很多。两种棋的区别见[象棋和国际象棋](/xiangqi-vs-chess)。",
          en: "Either works: many of the pieces are relatives, so the second game comes quickly once the first clicks. [Xiangqi vs chess](/xiangqi-vs-chess) sets out the differences.",
        }),
      },
    ],
  },
} satisfies Dictionary;

export default xiangqiForKidsPage;
