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
        ja: "子ども向けシャンチー入門：覚え方と練習法",
      }),
      description: t({
        zh: "孩子几岁可以学象棋？先学什么、家长怎么陪练、和电脑和家人怎么下、常见的卡壳怎么办。附免费的配音课程、一步杀小题和打印棋盘。",
        en: "When can kids start xiangqi (Chinese chess)? What to learn first, how to practise together, playing the computer and family, and fixes for common trouble.",
        ja: "子どもは何歳からシャンチー（中国象棋）を始められる？学ぶ順番、親子の練習法、AIや家族との対局、つまずき対策を1手詰め問題と無料教材つきで解説。",
      }),
      ogAlt: t({
        zh: "少儿象棋入门：家长和老师的陪练指南",
        en: "Xiangqi for kids: a guide for parents and teachers",
        ja: "子ども向けシャンチー入門：保護者・先生のためのガイド",
      }),
    },
    title: t({
      zh: "少儿象棋入门：孩子怎么学象棋",
      en: "Xiangqi for Kids: How Children Learn Chinese Chess",
      ja: "子ども向けシャンチー入門：親子で楽しく覚えよう",
    }),
    lead: t({
      zh: "**简单说：**先认棋盘和七种棋子，一次学一两个；会走了再学「将军」和「将死」，然后做几道一步杀小题，最后完整地下一盘。每次十几二十分钟就够，大人陪着下、多说说为什么。这一页按我们[新手课程](/learn/xiangqi)的顺序，写给想带孩子学象棋的家长和中文学校老师。",
      en: "**In short:** meet the board and the seven pieces a couple at a time, then learn check and checkmate, solve a few mate-in-one puzzles, and play a whole game. Short sessions are plenty, with a grown-up playing along and talking through the moves. This guide follows the order of our free [xiangqi lessons](/learn/xiangqi) and is written for parents and teachers of young beginners — no xiangqi background needed on your side either.",
      ja: "**まずはここから：**盤と7種類の駒を1〜2個ずつ覚え、王手と詰み、1手詰め問題を少し解いてから1局指します。1回10〜20分で十分。大人がルールを知らなくても大丈夫です。無料の[シャンチー入門レッスン](/learn/xiangqi)の順にまとめました。",
    }),
    startFigure: {
      alt: t({
        zh: "中国象棋的开局局面：红方在下，黑方在上，中间是楚河汉界",
        en: "The xiangqi starting position: Red at the bottom, Black at the top, the river across the middle",
        ja: "シャンチーの初期配置：下が赤、上が黒、中央に河がある盤面",
      }),
      caption: t({
        zh: "开局时的棋盘：32 个棋子都站在线的交叉点上",
        en: "The starting position: all 32 pieces stand on the points where lines cross",
        ja: "初期配置：32枚の駒はすべて線の交点に置きます",
      }),
    },
    age: {
      heading: t({
        zh: "几岁可以开始？",
        en: "What age can kids start?",
        ja: "何歳から始められる？",
      }),
      paragraphs: [
        t({
          zh: "**没有一个标准年龄。**下面这几个信号比年龄更重要：孩子能分清上下左右和「斜着走」；能安静地坐十几分钟；输了虽然难过，但愿意再来一盘。",
          en: "**There is no magic age.** These signs matter more than a birthday: your child can tell straight from diagonal, can sit with a game for ten or fifteen minutes, and is sad after losing but still wants another go.",
          ja: "**決まった年齢はありません。**「まっすぐと斜めの違いがわかる」「10〜15分ほど座っていられる」「負けて悔しくてももう1回やりたがる」の3つが目安です。",
        }),
        t({
          zh: "我们的经验是：四五岁的孩子可以先玩「认棋子、摆棋盘」这样的小游戏；能坐得住、能接受输赢以后，再下完整的一盘。这只是经验，不是研究结论：有的孩子早一点，有的晚一点，都很正常。",
          en: "As a rule of thumb (ours, not a research finding), four- and five-year-olds can enjoy naming the pieces and setting up the board; whole games come once they can sit still and cope with losing. Some children get there earlier, some later, and both are fine.",
          ja: "経験上の目安（研究結果ではありません）として、4〜5歳は駒の名前当てや並べっこから始め、落ち着いて勝負を受け止められるようになってから1局通して指すのがおすすめです。早い子もゆっくりな子も自然です。",
        }),
        t({
          zh: "认字不多也没关系。课程的每一步都有小老师配音，棋子的样子也可以先当成图案记。中文学校的孩子还能顺便认识帅、车、马、炮这些字。",
          en: "Children who can't read Chinese can still learn: every step of our lessons is read aloud by the little teachers, and the characters on the pieces work fine as pictures at first. On the English site the pieces keep their characters (帅, 车, 马…), as on a physical set.",
          ja: "漢字が読めなくても大丈夫です。レッスンは音声つきで進み、駒の漢字（帥・車・馬・砲など）も最初は絵のように覚えられます。日本の将棋と同じ漢字が多く、親しみやすいのも特徴です。",
        }),
      ],
    },
    order: {
      heading: t({
        zh: "先学什么：跟着课程的顺序",
        en: "What to learn first: the order of our lessons",
        ja: "学ぶ順番：レッスンの流れに沿って",
      }),
      intro: t({
        zh: "我们的[中国象棋新手课程](/learn/xiangqi)一共 19 步，每一步都有讲解、练习或小测验。顺序是这样安排的，在家或在课堂上也可以照着来：",
        en: "Our [xiangqi lessons](/learn/xiangqi) have 19 short steps, each with an explanation, a practice board or a quiz. Here is the order, and why. It works at the kitchen table or in a classroom too:",
        ja: "[シャンチー入門レッスン](/learn/xiangqi)は全19ステップ。ご家庭や教室でも次の順番で進めるとスムーズです。",
      }),
      steps: [
        t({
          zh: "**认识棋盘**：线的交叉点、中间的[河](/learn/xiangqi?step=river)、两边的九宫。先让孩子数一数：9 条竖线、10 条横线。",
          en: "**The board**: pieces sit on the points, the [river](/learn/xiangqi?step=river) runs across the middle, and each side has a palace. Let your child count the lines: 9 up and down, 10 across.",
          ja: "**盤を知る**：駒は線の交点に置きます。中央に[河](/learn/xiangqi?step=river)、双方の陣地に「九宮」があります。縦9本・横10本の線を一緒に数えてみましょう。",
        }),
        t({
          zh: "**七种棋子，一次一两个**：[帅](/learn/xiangqi?step=general)和[仕](/learn/xiangqi?step=advisor)只在九宫里走，[相](/learn/xiangqi?step=elephant)不能过河，[马走日](/learn/xiangqi?step=horse)，[车](/learn/xiangqi?step=chariot)走直线，[炮](/learn/xiangqi?step=cannon)隔一个子打，[兵](/learn/xiangqi?step=soldier)过河以后能横走。马和炮最难，可以多玩几天。",
          en: "**The seven pieces, one or two at a time**: the [General](/learn/xiangqi?step=general) and [Advisors](/learn/xiangqi?step=advisor) stay in the palace, the [Elephants](/learn/xiangqi?step=elephant) never cross the river, the [Horse](/learn/xiangqi?step=horse) moves like a little hook, the [Chariot](/learn/xiangqi?step=chariot) zooms along lines, the [Cannon](/learn/xiangqi?step=cannon) jumps to capture and the [Soldier](/learn/xiangqi?step=soldier) can step sideways after the river. The Horse and the Cannon take longest, so give them a few days.",
          ja: "**7種類の駒を少しずつ**：[帥](/learn/xiangqi?step=general)と[仕](/learn/xiangqi?step=advisor)は九宮の中だけ、[相](/learn/xiangqi?step=elephant)は河を越えられません。[馬](/learn/xiangqi?step=horse)は桂馬のように跳び、[車](/learn/xiangqi?step=chariot)は縦横無尽、[砲](/learn/xiangqi?step=cannon)は駒を1つ飛び越えて取り、[兵](/learn/xiangqi?step=soldier)は河を越えると横にも進めます。馬と砲は少し難しいのでゆっくり覚えましょう。",
        }),
        t({
          zh: "**将军和应将**：什么是[将军](/learn/xiangqi?step=check)，[被将军了怎么办](/learn/xiangqi?step=escape)，还有[将帅不能见面](/learn/xiangqi?step=flying)。",
          en: "**Check and getting out of it**: what [check](/learn/xiangqi?step=check) is, [how to escape](/learn/xiangqi?step=escape), and why the two [Generals may never face each other](/learn/xiangqi?step=flying).",
          ja: "**王手と逃げ方**：[王手](/learn/xiangqi?step=check)の意味と[かわし方](/learn/xiangqi?step=escape)、[帥と将が向かい合えないルール](/learn/xiangqi?step=flying)を学びます。",
        }),
        t({
          zh: "**怎么算赢**：[将死](/learn/xiangqi?step=checkmate)，以及象棋里特别的一条——[困毙](/learn/xiangqi?step=stalemate)，没有棋可走也算输。",
          en: "**How to win**: [checkmate](/learn/xiangqi?step=checkmate), and a xiangqi special: a side with [no legal move loses](/learn/xiangqi?step=stalemate) too.",
          ja: "**勝ち方**：[詰み](/learn/xiangqi?step=checkmate)と、シャンチー特有のルール——[指せる手がなくなっても負け（困斃）](/learn/xiangqi?step=stalemate)を覚えます。",
        }),
        t({
          zh: "**一步杀小练习**：三道题，用[车](/learn/xiangqi?step=drill-1)、马和炮、双车各将死一次。",
          en: "**Mate-in-one puzzles**: three of them, mating with a [Chariot](/learn/xiangqi?step=drill-1), with Horse and Cannon, and with two Chariots.",
          ja: "**1手詰め練習**：[車](/learn/xiangqi?step=drill-1)・馬と砲・双車の3問で詰みの感覚をつかみます。",
        }),
        t({
          zh: "**毕业实战**：和[教学电脑](/learn/xiangqi?step=graduation)下一盘，赢了就能拿到可以写名字的毕业证书。",
          en: "**The graduation game**: a whole game against the [teaching computer](/learn/xiangqi?step=graduation). Win it and you get a certificate with your name on it.",
          ja: "**卒業対局**：[練習用AI](/learn/xiangqi?step=graduation)に1勝すると、名前入りの修了証がもらえます。",
        }),
      ],
      after: t({
        zh: "每一步的规则也写在[中国象棋规则](/rules/xiangqi)里，配了图，适合大人先看一遍。",
        en: "Every rule is also written out, with diagrams, on our [xiangqi rules](/rules/xiangqi) page — handy for a grown-up to read first.",
        ja: "ルール全体は図解つきの[シャンチーのルール](/rules/xiangqi)にまとめてあります。保護者の方の予習にも便利です。",
      }),
    },
    puzzle: {
      heading: t({
        zh: "试一试：一步将死",
        en: "Try it: checkmate in one move",
        ja: "試してみよう：1手詰め",
      }),
      intro: t({
        zh: "学完车的走法，就能做这道题。红方先走，只要一步就能将死黑将。点红车，再点它要去的地方；走错了，棋盘会告诉你为什么。",
        en: "Once a child knows how the Chariot moves, this one is fair game. Red to move and mate in one. Tap a red Chariot, then tap where it should go; a wrong try tells you what went wrong.",
        ja: "車の動きがわかれば解ける1問です。赤の手番で1手詰め。赤い車をタップして移動先を選んでみてください。間違えても理由が表示されます。",
      }),
      prompt: t({
        zh: "红先，一步杀",
        en: "Red to move, mate in one",
        ja: "赤番・1手詰め",
      }),
      alt: t({
        zh: "一步杀小题：一个红车已经封住黑将前面的横线，另一个红车在远处的竖线上",
        en: "Mate-in-one puzzle: one red Chariot already seals the row in front of the black General; the other is far away",
        ja: "1手詰め問題：1枚の赤車が黒将の前の段をふさぎ、もう1枚の赤車が遠くの筋にいる局面",
      }),
      hint: t({
        zh: "黑将已经不能往前走了。让远处那个车一路冲到底线。",
        en: "The General can't step forward any more. Send the far Chariot all the way to the back row.",
        ja: "黒将はもう前に出られません。遠くの車を一気に一番奥の段まで進めましょう。",
      }),
      hintLabel: t({ zh: "提示", en: "Hint", ja: "ヒント" }),
      answerLabel: t({ zh: "答案", en: "Answer", ja: "答え" }),
      more: t({
        zh: "还想做？[象棋基本杀法](/checkmates/xiangqi)有 10 招杀法，每招一道题，这道就是其中的「双车错」。",
        en: "Want more? Our [basic xiangqi checkmates](/checkmates/xiangqi) page has ten patterns with a puzzle each; this one is “Double Chariots”.",
        ja: "もっと解きたいときは、10の基本パターンを学べる[シャンチーの詰み筋](/checkmates/xiangqi)へ。この問題は「双車錯」です。",
      }),
    },
    sections: [
      {
        id: "practise",
        heading: t({
          zh: "家长怎么陪练",
          en: "How to practise together",
          ja: "親子での練習のコツ",
        }),
        paragraphs: [
          t({
            zh: "**短一点，常一点。**每次十几二十分钟，比周末一口气下两个小时更容易坚持。在孩子还想玩的时候停下，下次会更想来。",
            en: "**Little and often.** Ten or twenty minutes a few times a week beats a two-hour marathon. Stop while your child still wants more, and they will come back keen.",
            ja: "**短く、こまめに。**週末に2時間続けるより、1回10〜20分を週に数回のほうが長続きします。「もう少しやりたい」くらいで終えるのがコツです。",
          }),
          t({
            zh: "**让孩子执红。**红方先走，孩子会觉得自己是主角。刚开始大人可以少摆几个子，比如不要两个车，这在象棋里叫「让子」；孩子赢得多了，再慢慢把子加回来。",
            en: "**Let your child play Red.** Red moves first, which feels good. At the start, play with fewer pieces yourself — leaving out your two Chariots is one way to give a handicap — and put them back as your child starts winning.",
            ja: "**最初は子どもを赤（先手）に。**先に指せると楽しくなります。大人は車を外すなど「駒落ち」で調整し、子どもが勝てるようになったら少しずつ戻しましょう。",
          }),
          t({
            zh: "**边下边说。**大人走棋时说出来：「我的马要跳过来吃你的炮了」。孩子走错了，先问「你想让它去哪里？」，再一起看看为什么不行。",
            en: "**Think out loud.** Say what you're doing: “My Horse is going to jump over and take your Cannon.” When your child makes an illegal move, ask “Where did you want it to go?” before explaining why it can't.",
            ja: "**声に出しながら指す。**「馬で砲を取りに行くよ」と狙いを口にすると考え方が伝わります。反則手が出たら「どこに行きたかった？」と聞いてから一緒に確認しましょう。",
          }),
          t({
            zh: "**玩小游戏，不一定每次都下整盘。**比如每人只摆五个兵，兵怎么走就怎么吃，看谁先让一个兵走到对方最后一条线；或者摆一个马，让孩子数一数它能跳到几个点。",
            en: "**Mini-games count.** Set up only the five Soldiers each (they capture the way they move) and race to get one to the other side's last line; or put one Horse on the board and count how many points it can reach.",
            ja: "**ミニゲームも立派な練習。**兵を5枚ずつだけ並べて一番奥を目指す競争や、馬を1枚置いて跳べる場所を数える遊びも効果的です。",
          }),
          t({
            zh: "**夸具体的地方。**「你那步炮打得好，隔着马吃到了车」比「你真聪明」更有用，孩子知道下次该怎么做。",
            en: "**Praise the move, not the kid.** “Nice — your Cannon jumped the Horse to win a Chariot!” tells your child what to do again; “you're so smart” doesn't.",
            ja: "**具体的な手をほめる。**「頭いいね」よりも「馬を飛び越えて砲で車を取れたね！」と具体的に伝えると、次につながります。",
          }),
        ],
      },
      {
        id: "computer-family",
        heading: t({
          zh: "和电脑下、和家人下",
          en: "Playing the computer, and playing family",
          ja: "AI対戦と家族対局",
        }),
        paragraphs: [
          t({
            zh: "**和电脑下**：[人机对战](/ai)有新手、普通、高手、大师四个难度，可以悔棋、要提示，没下完的那一盘会自动保存。电脑在浏览器里思考，不用联网，也没有聊天，适合孩子一个人练。先从「新手」开始。",
            en: "**Against the computer**: [play the computer](/ai) at four levels (Beginner, Normal, Expert, Master), take moves back and ask for hints; an unfinished game is saved for next time. The computer thinks inside the browser, with no network needed and no chat, so it is a good way to practise alone. Start with Beginner.",
            ja: "**AIと対戦**：[AI対戦](/ai)は4段階の強さがあり、待った・ヒント・自動保存に対応。ブラウザ内で動くためチャットもなく、1人練習に安心です。まずは入門レベルから。",
          }),
          t({
            zh: "**和家人下**：在[首页](/)点「创建房间」，选中国象棋，再把链接、房间号或二维码发给对方，对方打开就能坐到你对面，不用注册。爷爷奶奶在国内也能一起下：他们的浏览器是中文，打开链接看到的就是中文页面；快捷短语（「你好！」「好棋！」）也会按各自的语言显示。在微信里打不开，就点右上角选「在浏览器打开」；国内网速可能慢一点。",
            en: "**Against family**: on the [home page](/) choose “New room”, pick xiangqi and send the link, room code or QR code. Whoever opens it sits down opposite you, with no account needed. It works across countries: grandparents whose browser is in Chinese see the site in Chinese, and the quick phrases (“Hi!”, “Nice move!”) show up in each player's own language. If the link won't open inside WeChat, tap the menu at the top right and choose “Open in browser”; the site may load a little slower in mainland China.",
            ja: "**家族と対局**：[トップページ](/)で「ルームを作る」からシャンチーを選び、リンクやQRコードを送るだけで登録不要で対局できます。離れた祖父母とも画面はそれぞれの言語で表示され、定型文も自動翻訳されます。",
          }),
          t({
            zh: "**只和认识的人下**：开房间时把「公开到房间列表」关掉（它默认是打开的），这样只有拿到链接或房间号的人才能进来。房间里的聊天、观战这些设置，在[给家长的说明](/for-parents)里写得更细。",
            en: "**Only people you know**: when you create a room, switch off “Show in the room list” (it starts switched on), so only people with the link or code can join. Our [guide for parents](/for-parents) explains chat, spectators and the other room settings.",
            ja: "**知り合いだけで遊ぶ**：ルーム作成時に「ルーム一覧に公開する」（初期値はオン）をオフにすると、リンクを知る人だけが入れます。詳しい安全設定は[保護者ガイド](/for-parents)をご覧ください。",
          }),
          t({
            zh: "**离开屏幕**：打印一套[纸棋盘和棋子](/printables)，剪下来就能在桌上下，还有涂色页和证书。",
            en: "**Off the screen**: print a [paper board and pieces](/printables), cut them out and play on the table — there are coloring pages and certificates too.",
            ja: "**画面を離れて**：[無料プリント教材](/printables)で盤と駒を印刷して切り抜けば、テーブルの上でも遊べます。ぬりえや表彰状もあります。",
          }),
        ],
      },
    ],
    trouble: {
      heading: t({
        zh: "常见的卡壳，怎么办",
        en: "Common sticking points",
        ja: "よくあるつまずきと対策",
      }),
      items: [
        {
          problem: t({
            zh: "马总是走错",
            en: "The Horse keeps going wrong",
            ja: "馬の動きをよく間違える",
          }),
          fix: t({
            zh: "把「日」字拆成两步说：先直走一格，再斜走一格。再说清楚「蹩马腿」：先走的那一格有子挡着，马就跳不过去。规则页的[马](/rules/xiangqi#horse)那一节有图。",
            en: "Split the move in two: one point straight, then one point diagonally outwards. Then explain the block: if the first point is taken, the Horse can't go that way (players call it “hobbling the horse's leg”). The [Horse section](/rules/xiangqi#horse) of the rules has a diagram.",
            ja: "「1マスまっすぐ＋1マス斜め」の2段階に分けて伝えましょう。最初の1マスに駒があると進めない（足止め）ことも一緒に説明すると理解しやすいです。図解は[馬のルール](/rules/xiangqi#horse)へ。",
          }),
        },
        {
          problem: t({
            zh: "炮吃不到子",
            en: "The Cannon won't capture",
            ja: "砲での取り方がわからない",
          }),
          fix: t({
            zh: "炮平时和车一样走，吃子时却必须隔着一个子（叫「炮架」）跳过去，中间不多不少正好一个。可以摆一个炮、一个炮架、一个目标，让孩子自己找。看[炮](/rules/xiangqi#cannon)。",
            en: "The Cannon moves like a Chariot but captures only by jumping exactly one piece, called its screen. Set up a Cannon, one screen and a target, and let your child find the capture. See the [Cannon](/rules/xiangqi#cannon).",
            ja: "砲はふだん車と同じ動きですが、駒を取るときだけ「ちょうど1枚」飛び越えます。砲・台になる駒・狙う駒の3つだけ並べて探す練習がおすすめです。詳しくは[砲のルール](/rules/xiangqi#cannon)へ。",
          }),
        },
        {
          problem: t({
            zh: "不知道为什么不能走",
            en: "“Why can't I move there?”",
            ja: "「どうしてここに行けないの？」と聞く",
          }),
          fix: t({
            zh: "常见的原因有：送将（走完以后自己的将会被对方吃掉）、[将帅见面](/rules/xiangqi#flying-general)、相过河或者象眼被塞住、仕出九宫。在课程和「试一试」里走错了，网站会说出原因，大人不用自己去查。",
            en: "Usually it's one of these: the move would leave your own General in check, the [two Generals would face each other](/rules/xiangqi#flying-general), an Elephant tried to cross the river or its centre point is blocked, or an Advisor tried to leave the palace. In our lessons and puzzles the site tells you the reason for an illegal move, so you don't have to look it up.",
            ja: "多くは自玉の王手放置、[帥と将の対面](/rules/xiangqi#flying-general)、相の越河や進路のふさがり、仕の九宮外への移動です。レッスンや問題ではサイトが自動で理由を表示してくれます。",
          }),
        },
        {
          problem: t({
            zh: "输了就哭",
            en: "Tears after losing",
            ja: "負けると泣いてしまう",
          }),
          fix: t({
            zh: "很正常。下完一起「复盘」，找出一步孩子下得好的棋；大人也可以说说自己输棋的时候。和电脑下时可以悔棋，压力小一些。",
            en: "Completely normal. After the game, look back together and find one good move your child made; tell them about games you lost, too. Against the computer, take-backs are allowed, which takes the pressure off.",
            ja: "自然なことです。終局後に「よかった1手」を一緒に見つけたり、大人の負け話を話してあげましょう。AI対戦なら「待った」が使えるので気楽に練習できます。",
          }),
        },
        {
          problem: t({
            zh: "下到一半没兴趣了",
            en: "Losing interest halfway",
            ja: "途中で飽きてしまう",
          }),
          fix: t({
            zh: "换个玩法：做一道[杀法小题](/checkmates/xiangqi)、画一套自己的棋子（[棋子工坊](/workshop)），或者干脆约好「下到第一次吃掉车就停」。",
            en: "Change the game: solve a [checkmate puzzle](/checkmates/xiangqi), draw your own set of pieces in the [Piece Workshop](/workshop), or agree to stop at the first captured Chariot.",
            ja: "気分転換に[詰み問題](/checkmates/xiangqi)を1問だけ解いたり、[駒アトリエ](/workshop)でオリジナル駒を描いたり、「最初に車を取ったら終わり」と短く区切ってみましょう。",
          }),
        },
      ],
    },
    next: {
      heading: t({
        zh: "学会以后",
        en: "After the basics",
        ja: "基本を覚えたら",
      }),
      paragraphs: [
        t({
          zh: "学会了象棋，再学国际象棋会快很多：很多棋子是「亲戚」。[中国象棋和国际象棋有什么区别](/xiangqi-vs-chess)用一张表讲清楚了，国际象棋的规则在[这里](/rules/chess)，带孩子学国际象棋看[少儿国际象棋入门](/chess-for-kids)。",
          en: "Once xiangqi clicks, chess comes quickly — many of the pieces are relatives. [Xiangqi vs chess](/xiangqi-vs-chess) sets out the differences in one table, the [chess rules](/rules/chess) are here, and [chess for kids](/chess-for-kids) is the twin of this guide.",
          ja: "シャンチーに慣れるとチェスや将棋もぐっと覚えやすくなります。[シャンチーとチェスの違い](/xiangqi-vs-chess)や[チェスのルール](/rules/chess)、[子ども向けチェス入門](/chess-for-kids)もあわせてどうぞ。",
        }),
        t({
          zh: "春节快到了？[春节和孩子下象棋](/lunar-new-year)里有家庭活动和中文学校的课堂流程。棋子的名字、读音和英文叫法，见[象棋棋子一览](/rules/xiangqi/pieces)；学象棋到底有什么好处，研究怎么说，见[下棋对孩子的好处](/benefits-of-chess)。孩子想知道开局头几步怎么走，有一页[象棋开局入门](/openings/xiangqi)，口诀和陷阱都讲了。",
          en: "Lunar New Year coming up? Our [Lunar New Year activities](/lunar-new-year) page has ideas for families and a ready-made classroom plan. The pieces' names, with pinyin and English, are on [xiangqi pieces](/rules/xiangqi/pieces); what research says chess and xiangqi do for children is on [benefits of chess for kids](/benefits-of-chess). Ready for the first moves? [Xiangqi openings](/openings/xiangqi) explains the old sayings and the common traps.",
          ja: "春節の時期には[春節に親子で楽しむシャンチー](/lunar-new-year)に家族向けアイデアと授業プランがあります。ボードゲームの教育的効果は[ボードゲームが子どもにもたらす効果](/benefits-of-chess)にまとめました。",
        }),
      ],
    },
    /** 快问快答 (quick-answers.tsx): only facts this page already states. */
    quick: [
      {
        q: t({
          zh: "不认识汉字能学象棋吗？",
          en: "Can a child learn xiangqi without reading Chinese?",
          ja: "漢字が読めなくてもシャンチーを学べますか？",
        }),
        a: t({
          zh: "能。课程每一步都有配音，棋子上的字一开始当成图案记就行。英文版网站的棋子也保留汉字，和实物棋子一样。",
          en: "Yes. Every step of our lessons is read aloud, and the characters on the pieces work fine as pictures at first. The English site keeps the characters on the pieces, as on a physical set.",
          ja: "はい。レッスンは音声つきで進み、駒の漢字も最初は絵のように覚えられます。日本語版でも実物と同じ漢字駒で遊べます。",
        }),
      },
      {
        q: t({
          zh: "孩子执红还是执黑？",
          en: "Should my child play Red or Black?",
          ja: "子どもは赤と黒のどちらを持つべき？",
        }),
        a: t({
          zh: "刚开始让孩子执红。象棋红方先走，孩子会觉得自己是主角。",
          en: "Let your child play Red at the start. Red moves first in xiangqi, which feels good.",
          ja: "最初は赤（先手）がおすすめです。先に指せるので子どもも楽しく取り組めます。",
        }),
      },
      {
        q: t({
          zh: "孩子最容易在哪个子上卡住？",
          en: "Which xiangqi pieces do kids find hardest?",
          ja: "子どもがつまずきやすい駒はどれですか？",
        }),
        a: t({
          zh: "多半是马和炮。马先直走一格、再斜走一格，第一步的点上有子就过不去（蹩马腿）；炮平时像车，吃子却必须正好隔一个子。",
          en: "Usually the Horse and the Cannon. The Horse goes one point straight, then one diagonally, and is blocked if that first point is taken; the Cannon moves like a Chariot but captures only by jumping exactly one piece.",
          ja: "馬と砲です。馬は直進1マス＋斜め1マスで最初のマスに駒があると進めないルールがあり、砲は移動は車と同じでも駒を取るときだけちょうど1枚飛び越えます。",
        }),
      },
      {
        q: t({
          zh: "爷爷奶奶在国内，孩子在国外，能一起下吗？",
          en: "Can grandparents in China play with a child abroad?",
          ja: "離れた家族や祖父母ともオンラインで対局できますか？",
        }),
        a: t({
          zh: "能。在首页创建房间，选象棋，把链接或房间号发过去，对方打开就能坐下，不用注册。浏览器是中文的长辈看到中文界面，快捷语也按各自的语言显示。",
          en: "Yes. Open a room on the home page, pick xiangqi and send the link or room code; whoever opens it sits down opposite you, no account needed. Grandparents whose browser is in Chinese see the site in Chinese, and quick phrases show up in each player's own language.",
          ja: "はい。トップページでルームを作りリンクやルーム番号を送るだけで登録不要で対局できます。画面や定型文もそれぞれの言語で表示されます。",
        }),
      },
      {
        q: t({
          zh: "先学象棋还是先学国际象棋？",
          en: "Should kids learn xiangqi or chess first?",
          ja: "シャンチーとチェス、どちらから始めるべき？",
        }),
        a: t({
          zh: "哪个先都行：很多棋子是「亲戚」，学会一种，另一种会快很多。两种棋的区别见[象棋和国际象棋](/xiangqi-vs-chess)。",
          en: "Either works: many of the pieces are relatives, so the second game comes quickly once the first clicks. [Xiangqi vs chess](/xiangqi-vs-chess) sets out the differences.",
          ja: "どちらでも大丈夫です。共通点が多いので、1つ覚えるともう1つもすぐ慣れます。違いは[シャンチーとチェスの違い](/xiangqi-vs-chess)へ。",
        }),
      },
    ],
  },
} satisfies Dictionary;

export default xiangqiForKidsPage;
