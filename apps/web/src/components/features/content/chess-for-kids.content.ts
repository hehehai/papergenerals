import { type Dictionary, t } from "intlayer";

/**
 * /chess-for-kids 少儿国际象棋入门 (docs/内容页开发.md; project
 * threads/35.md). The chess twin of /xiangqi-for-kids: when to start (no
 * magic age — our rule of thumb, said so; the only outside fact is that
 * US Chess runs national championships from kindergarten up), what to
 * learn first (the order of our 20-step lesson), a mate-in-one board,
 * practising at home, where kids get stuck, and a learning path. Site
 * features as the code does them. Draft, to be reviewed.
 */
const chessForKidsPage = {
  key: "chess-for-kids-page",
  content: {
    meta: {
      title: t({
        zh: "少儿国际象棋入门：孩子怎么学国际象棋",
        en: "Chess for kids: how to teach children chess",
        ja: "子ども向けチェス入門：教え方と練習のコツ",
      }),
      description: t({
        zh: "孩子几岁可以学国际象棋？先学什么、家长怎么陪练、孩子常卡在哪些规则上，附一步杀小题和免费学习路线：配音课程、每日一题、打印速查表。",
        en: "What age can kids learn chess? What to teach first, how to practise at home, the rules kids get stuck on, a mate-in-one puzzle and a free learning path.",
        ja: "子どもは何歳からチェスを始められる？教える順番、家庭での練習法、つまずきやすいルールを1手詰め問題と無料学習ロードマップつきでやさしく解説。",
      }),
      ogAlt: t({
        zh: "少儿国际象棋入门：家长和老师的陪练指南",
        en: "Chess for kids: a guide for parents and teachers",
        ja: "子ども向けチェス入門：保護者・先生のためのガイド",
      }),
    },
    title: t({
      zh: "少儿国际象棋入门：孩子怎么学下国际象棋",
      en: "Chess for Kids: How to Teach Children to Play Chess",
      ja: "子ども向けチェス入門：親子で楽しく覚えよう",
    }),
    lead: t({
      zh: "**简单说：**国际象棋（台湾叫西洋棋）先认棋盘和六种棋子，一次学一两个；会走了再学「将军」「将死」和三条特别规则（王车易位、吃过路兵、升变），然后做几道一步杀小题，最后完整地下一盘。每次十几二十分钟就够，大人陪着下、多说说为什么。这一页按我们免费的[国际象棋入门课](/learn/chess)的顺序，写给想带孩子学棋的家长和老师——你自己不会下也没关系。",
      en: "**In short:** meet the board and the six pieces a couple at a time, then learn check, checkmate and the three special rules (castling, en passant, promotion), solve a few mate-in-one puzzles, and play a whole game. Short sessions are plenty, with a grown-up playing along and talking about the moves. This guide follows the order of our free [chess lesson](/learn/chess) and is written for parents and teachers — you don't need to play chess yourself.",
      ja: "**まずはここから：**盤と6種類の駒を1〜2個ずつ覚え、チェック・チェックメイトと3つの特別ルール（キャスリング・アンパッサン・プロモーション）、1手詰めを少し解いてから1局指します。1回10〜20分で十分。大人がチェス未経験でも大丈夫です。無料の[チェス入門レッスン](/learn/chess)の順にまとめました。",
    }),
    startFigure: {
      alt: t({
        zh: "国际象棋的开局局面：白方在下，黑方在上，每方 16 个子",
        en: "The chess starting position: White at the bottom, Black at the top, 16 pieces each",
        ja: "チェスの初期配置：下が白、上が黒、各16枚の盤面",
      }),
      caption: t({
        zh: "开局时的棋盘：右下角是白格，后站在和自己同色的格子上",
        en: "The starting position: a light square in the right-hand corner, and each queen on her own colour",
        ja: "初期配置：右下は白マス、クイーンは自分の駒と同じ色のマスに置きます",
      }),
    },
    age: {
      heading: t({
        zh: "孩子几岁可以学国际象棋？",
        en: "What age can kids learn chess?",
        ja: "何歳から始められる？",
      }),
      paragraphs: [
        t({
          zh: "**没有一个标准年龄。**下面这几个信号比年龄更重要：孩子分得清横、竖、斜；能安静地坐十几分钟；输了虽然难过，但愿意再来一盘。",
          en: "**There is no magic age.** These signs matter more than a birthday: your child can tell straight from diagonal, can sit with a game for ten or fifteen minutes, and is sad after losing but still wants another go.",
          ja: "**決まった年齢はありません。**「縦・横・斜めがわかる」「10〜15分ほど座っていられる」「負けて悔しくてももう1回やりたがる」の3つが目安です。",
        }),
        t({
          zh: "我们的经验是：四五岁的孩子可以先玩「认棋子、摆棋盘」和下面说的小游戏；能坐得住、能接受输赢以后，再下完整的一盘。这只是经验，不是研究结论：有的孩子早一点，有的晚一点，都很正常。很小的孩子也确实能下比赛——美国棋联每年的[全国分年级锦标赛](https://new.uschess.org/k12-2026-championships)就从 K（幼儿园）年级开始分组——但那是少数，不用和别人比。",
          en: "Our rule of thumb (experience, not a research finding): four- and five-year-olds can enjoy naming the pieces, setting up the board and the mini-games below; whole games come once they can sit still and cope with losing. Some children get there earlier, some later, and both are fine. Very young children do play real tournaments — US Chess runs its [national grade championships](https://new.uschess.org/k12-2026-championships) from kindergarten up — but that's a small group, and nobody needs to keep pace with it.",
          ja: "経験上の目安（研究結果ではありません）として、4〜5歳は駒の名前当てや並べっこ、下のミニゲームから始め、落ち着いて勝負を受け止められるようになってから1局指すのがおすすめです。米国チェス連盟の[全国学年別選手権](https://new.uschess.org/k12-2026-championships)には幼稚園部門もありますが、周りと比べる必要はありません。",
        }),
        t({
          zh: "认字不多也没关系。课程的每一步都有小老师配音，走错了网站会说出原因；棋子的名字可以先当成图案记。",
          en: "Reading isn't required either: every step of our lesson is read aloud by the little teachers, and a wrong move is explained on screen.",
          ja: "文字がまだ読めなくても大丈夫。レッスンは音声つきで進み、反則手の理由も画面で説明されます。",
        }),
      ],
    },
    order: {
      heading: t({
        zh: "先学什么：跟着课程的顺序",
        en: "What to teach first: the order of our lesson",
        ja: "教える順番：レッスンの流れに沿って",
      }),
      intro: t({
        zh: "我们的[国际象棋入门课](/learn/chess)一共 20 步，每一步都有讲解、练习或小测验。顺序是这样安排的，在家或在课堂上也可以照着来：",
        en: "Our [chess lesson](/learn/chess) has 20 short steps, each with an explanation, a practice board or a quiz. Here is the order, and why — it works at the kitchen table or in a classroom too:",
        ja: "[チェス入門レッスン](/learn/chess)は全20ステップ。ご家庭や教室でも次の順で進めると無理なく覚えられます。",
      }),
      steps: [
        t({
          zh: "**认识棋盘**：64 个格子、深浅相间，[摆棋](/learn/chess?step=setup)的时候记住「右下角是白格」「后站在同色格」。",
          en: "**The board**: 64 squares, light and dark. When you [set up](/learn/chess?step=setup), remember “light on the right” and “the queen on her own colour”.",
          ja: "**盤を知る**：64マスの白黒の盤面。[並べ方](/learn/chess?step=setup)は「右下は白マス」「クイーンは自分の色」が合言葉です。",
        }),
        t({
          zh: "**六种棋子，一次一两个**：先学走直线的[王](/learn/chess?step=king)和[车](/learn/chess?step=rook)，再学斜着走的[象](/learn/chess?step=bishop)，把两种合起来就是[后](/learn/chess?step=queen)；然后是会跳的[马](/learn/chess?step=knight)，最后是规矩最多的[兵](/learn/chess?step=pawn)。马和兵最难，可以多玩几天。",
          en: "**Six pieces, one or two at a time**: start with the straight movers, the [king](/learn/chess?step=king) and [rook](/learn/chess?step=rook), then the diagonal [bishop](/learn/chess?step=bishop); put them together and you have the [queen](/learn/chess?step=queen). Then the jumping [knight](/learn/chess?step=knight), and finally the [pawn](/learn/chess?step=pawn), which has the most rules. Knights and pawns take longest, so give them a few days.",
          ja: "**6種類の駒を少しずつ**：まず直線に動く[キング](/learn/chess?step=king)と[ルーク](/learn/chess?step=rook)、次に斜めの[ビショップ](/learn/chess?step=bishop)、両方を合わせた[クイーン](/learn/chess?step=queen)。そのあと跳ぶ[ナイト](/learn/chess?step=knight)、最後にルールの多い[ポーン](/learn/chess?step=pawn)へ。ナイトとポーンはゆっくり覚えましょう。",
        }),
        t({
          zh: "**三条特别规则**：[王车易位](/learn/chess?step=castling)、[吃过路兵](/learn/chess?step=en-passant)和[升变](/learn/chess?step=promotion)。吃过路兵最绕，孩子一时记不住也没关系，等下棋时碰到再讲。",
          en: "**Three special rules**: [castling](/learn/chess?step=castling), [en passant](/learn/chess?step=en-passant) and [promotion](/learn/chess?step=promotion). En passant is the trickiest; if it doesn't stick, come back to it when it turns up in a game.",
          ja: "**3つの特別ルール**：[キャスリング](/learn/chess?step=castling)・[アンパッサン](/learn/chess?step=en-passant)・[プロモーション](/learn/chess?step=promotion)。アンパッサンは実戦で出たときに振り返るくらいで大丈夫です。",
        }),
        t({
          zh: "**将军和应将**：什么是[将军](/learn/chess?step=check)，[被将军了怎么办](/learn/chess?step=escape)：王走开、挡住，或者吃掉将军的子。",
          en: "**Check, and getting out of it**: what [check](/learn/chess?step=check) is and [the three ways out](/learn/chess?step=escape) — move the king, block, or capture the attacker.",
          ja: "**チェックと逃げ方**：[チェック](/learn/chess?step=check)の意味と[3つの対処法](/learn/chess?step=escape)（逃げる・合駒する・取る）を学びます。",
        }),
        t({
          zh: "**怎么算赢、怎么算和**：[将死](/learn/chess?step=checkmate)就赢；对方没被将军却无路可走，是[逼和](/learn/chess?step=stalemate)——和棋，不是赢。",
          en: "**Winning and drawing**: [checkmate](/learn/chess?step=checkmate) wins; leaving the other king with no legal move while not in check is [stalemate](/learn/chess?step=stalemate) — a draw, not a win.",
          ja: "**勝ちと引き分け**：[チェックメイト](/learn/chess?step=checkmate)で勝ち。チェックされていないのに合法手がない状態は[ステイルメイト](/learn/chess?step=stalemate)で引き分けです。",
        }),
        t({
          zh: "**一步杀小练习**：三道题，用[车](/learn/chess?step=drill-1)、后、马各将死一次。",
          en: "**Mate-in-one puzzles**: three of them, mating with a [rook](/learn/chess?step=drill-1), a queen and a knight.",
          ja: "**1手詰め練習**：[ルーク](/learn/chess?step=drill-1)・クイーン・ナイトで1問ずつ詰みを体験します。",
        }),
        t({
          zh: "**毕业实战**：和[教学电脑](/learn/chess?step=graduation)下一盘，赢了就能拿到可以写名字的毕业证书。",
          en: "**The graduation game**: a game against the [teaching computer](/learn/chess?step=graduation). Win it and you get a certificate with your name on it.",
          ja: "**卒業対局**：[練習用AI](/learn/chess?step=graduation)に1勝すると、名前入りの修了証がもらえます。",
        }),
      ],
      after: t({
        zh: "每一条规则也写在[国际象棋规则](/rules/chess)里，配了图，适合大人先看一遍；也可以打印一张[一页纸速查表](/printables/chess-cheat-sheet)放在棋盘旁边。",
        en: "Every rule is also written out with diagrams on our [chess rules](/rules/chess) page — handy for a grown-up to read first — and you can print a [one-page cheat sheet](/printables/chess-cheat-sheet) to keep by the board.",
        ja: "全ルールは図解つきの[チェスのルール](/rules/chess)で確認できます。盤の横に置ける[1枚ルール早見表](/printables/chess-cheat-sheet)も印刷できます。",
      }),
    },
    puzzle: {
      heading: t({
        zh: "试一试：一步将死",
        en: "Try it: checkmate in one move",
        ja: "試してみよう：1手詰め",
      }),
      intro: t({
        zh: "学完车的走法，就能做这道题。白方先走，只要一步就能将死黑王。点白车，再点它要去的格子；走错了，棋盘会告诉你为什么。",
        en: "Once a child knows how the rook moves, this one is fair game. White to move and mate in one. Tap the white rook, then the square it should go to; a wrong try tells you what went wrong.",
        ja: "ルークの動きがわかれば解ける問題です。白番で1手詰め。白いルークをタップして移動先を選んでみてください。間違えても理由が表示されます。",
      }),
      prompt: t({
        zh: "白先，一步杀",
        en: "White to move, mate in one",
        ja: "白番・1手詰め",
      }),
      alt: t({
        zh: "一步杀小题：白车在 d1，黑王在 g8，被自己的三个兵挡在底线",
        en: "Mate-in-one puzzle: the white rook on d1, the black king on g8 behind its own three pawns",
        ja: "1手詰め問題：d1の白ルークと、自分のポーン3枚に前をふさがれたg8の黒キング",
      }),
      hint: t({
        zh: "黑王前面被自己的兵堵住了。让车冲到最后一行。",
        en: "The black king is boxed in by its own pawns. Send the rook to the last row.",
        ja: "黒キングは自分のポーンにふさがれて前に出られません。ルークを一番奥の段へ進めましょう。",
      }),
      hintLabel: t({ zh: "提示", en: "Hint", ja: "ヒント" }),
      answerLabel: t({ zh: "答案", en: "Answer", ja: "答え" }),
      more: t({
        zh: "这一招叫「底线杀」，新手最常赢、也最常输的一种杀法。还想做？[国际象棋基本杀法](/checkmates/chess)有更多杀法，[每日一题](/puzzles)每天一道新题。",
        en: "This is a back-rank mate — one of the most common ways beginners win, and lose. Want more? Our [basic chess checkmates](/checkmates/chess) page has more patterns, and the [daily puzzles](/puzzles) bring a new one every day.",
        ja: "これは「バックランクメイト」と呼ばれる定番の詰みです。もっと練習したいときは[チェスの詰み筋](/checkmates/chess)や[今日の1問](/puzzles)へどうぞ。",
      }),
    },
    sections: [
      {
        id: "practise",
        heading: t({
          zh: "在家怎么一起练",
          en: "How to practise together at home",
          ja: "家庭での練習のコツ",
        }),
        paragraphs: [
          t({
            zh: "**短一点，常一点。**每次十几二十分钟，比周末一口气下两个小时更容易坚持。在孩子还想玩的时候停下，下次会更想来。",
            en: "**Little and often.** Ten or twenty minutes a few times a week beats a two-hour marathon. Stop while your child still wants more, and they'll come back keen.",
            ja: "**短く、こまめに。**週末に2時間続けるより、1回10〜20分を週に数回のほうが長続きします。「もう少しやりたい」くらいで終えましょう。",
          }),
          t({
            zh: "**先玩小游戏，不一定每次都下整盘。**「兵的大战」：每人只摆八个兵，谁先让一个兵走到对面最后一行谁赢——兵怎么走、怎么吃一下就学会了。「马的旅行」：棋盘上只放一个马，数一数它从角落跳到对角要几步。「车抓兵」：一个车对几个兵，看车能不能在兵冲到底以前把它们吃光。",
            en: "**Mini-games count — not every session needs a whole game.** **Pawn wars**: only the eight pawns each, and the first to get one to the far row wins; how pawns move and capture sinks in fast. **Knight's tour**: one knight on the board — how many jumps from one corner to the opposite one? **Rook hunt**: a rook against a few pawns — can it catch them all before one gets through?",
            ja: "**ミニゲームも効果的。**ポーン8枚ずつだけで一番奥を目指す「ポーン合戦」、ナイト1枚で反対の角まで何手で行けるか数える遊び、ルーク1枚で数枚のポーンを止めるゲームなら、駒の動きがすぐ身につきます。",
          }),
          t({
            zh: "**让孩子执白。**白方先走，孩子会觉得自己是主角。刚开始大人可以少摆几个子（比如不要后），这叫「让子」；孩子赢得多了，再慢慢把子加回来。一直故意输，孩子很快就会发现。",
            en: "**Let your child play White.** White moves first, which feels good. At the start, play without some of your pieces — leaving out your queen is a common handicap — and put them back as your child starts winning. Losing on purpose every time is something kids spot quickly.",
            ja: "**最初は子どもを白（先手）に。**わざと負け続けると子どもはすぐ気づきます。大人はクイーンを外すなど「駒落ち」で調整し、勝てるようになったら戻しましょう。",
          }),
          t({
            zh: "**边下边说。**大人走棋时说出来：「我的象要去吃你的马了，你看见了吗？」孩子走之前，养成问一句的习惯：「对方下一步能吃我什么？」——这一句话能少丢很多子。",
            en: "**Think out loud.** Say what you're doing: “My bishop wants to take your knight — did you see it?” Before each of their moves, help your child ask one question: “What can my opponent take next?” That single habit saves a lot of pieces.",
            ja: "**声に出しながら指す。**「ビショップでナイトを狙うよ」と伝え、子どもには指す前に「相手は次に何を取れるかな？」と聞く習慣をつけると、うっかりミスがぐっと減ります。",
          }),
          t({
            zh: "**夸具体的地方。**「你那步马同时攻击了王和车，真好」比「你真聪明」更有用，孩子知道下次该怎么做。",
            en: "**Praise the move, not the kid.** “Your knight attacked the king and the rook at once — great!” tells your child what to do again; “you're so smart” doesn't.",
            ja: "**具体的な手をほめる。**「頭いいね」よりも「ナイトでキングとルークを同時に攻めたね！」と伝えると次につながります。",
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
            ja: "**AIと対戦**：[AI対戦](/ai)は4段階の強さがあり、待った・ヒント・自動保存に対応。チャットがなくブラウザ内で動くので1人練習に安心です。まずは入門レベルから。",
          }),
          t({
            zh: "**和家人下**：在[首页](/)点「创建房间」，选国际象棋，再把链接、房间号或二维码发给对方，对方打开就能坐到你对面，不用注册。开房间时把「公开到房间列表」关掉（它默认是打开的），就只有拿到链接的人能进来。聊天、观战这些设置，在[家长指南](/for-parents)里写得更细。",
            en: "**Against family**: on the [home page](/) choose “New room”, pick chess and send the link, room code or QR code — whoever opens it sits down opposite you, no account needed. Switch off “Show in the room list” when you create the room (it starts switched on) so only people with the link can join. Our [parents' guide](/for-parents) explains chat, spectators and the other settings.",
            ja: "**家族と対局**：[トップページ](/)の「ルームを作る」からチェスを選び、リンクやQRコードを送るだけで登録不要で対局できます。「ルーム一覧に公開する」（初期値はオン）をオフにすると知り合いだけ入れます。詳細は[保護者ガイド](/for-parents)へ。",
          }),
          t({
            zh: "**离开屏幕**：打印一套[纸棋盘和棋子](/printables)，剪下来就能在桌上下，还有涂色页和证书。",
            en: "**Off the screen**: print a [paper board and pieces](/printables), cut them out and play on the table — there are coloring pages and certificates too.",
            ja: "**画面を離れて**：[無料プリント教材](/printables)で盤と駒を印刷すればテーブルの上でも遊べます。ぬりえや表彰状もあります。",
          }),
        ],
      },
    ],
    trouble: {
      heading: t({
        zh: "孩子常卡住的地方",
        en: "Where kids get stuck",
        ja: "よくあるつまずきと対策",
      }),
      items: [
        {
          problem: t({
            zh: "马总是走错",
            en: "The knight keeps going wrong",
            ja: "ナイトの動きをよく間違える",
          }),
          fix: t({
            zh: "把 L 形拆成两步说：先直走两格，再拐一格。马能跳过任何子，没有中国象棋那样的「蹩马腿」。还有个小窍门：马每走一步，脚下格子的颜色都会变。看[马](/rules/chess#knight)那一节的图。",
            en: "Split the L in two: two squares straight, then one to the side. Knights jump over anything. A neat trick: every knight move lands on the other colour. See the diagram in the [knight section](/rules/chess#knight).",
            ja: "「2マス直進＋1マス横」と2段階に分けましょう。他の駒を飛び越えられ、必ず今のマスと反対の色に着地するのがコツです。図解は[ナイトのルール](/rules/chess#knight)へ。",
          }),
        },
        {
          problem: t({
            zh: "兵怎么不能往前吃？",
            en: "“Why can't my pawn take straight ahead?”",
            ja: "「ポーンが前の駒を取れないのはなぜ？」",
          }),
          fix: t({
            zh: "兵是唯一一个「走」和「吃」不一样的子：直着走，斜着吃。前面被挡住，它就动不了。可以和孩子玩「兵的大战」，几盘下来就记住了。看[兵](/rules/chess#pawn)。",
            en: "The pawn is the only piece that moves one way and captures another: straight ahead to move, diagonally to capture. Blocked in front, it's stuck. A few games of pawn wars fix this for good. See the [pawn](/rules/chess#pawn).",
            ja: "ポーンだけは「まっすぐ進んで斜めに取る」駒です。目の前をふさがれると進めません。「ポーン合戦」を数回遊ぶとすぐ慣れます。詳しくは[ポーンのルール](/rules/chess#pawn)へ。",
          }),
        },
        {
          problem: t({
            zh: "不知道为什么不能王车易位",
            en: "“Why can't I castle?”",
            ja: "「キャスリングできないのはなぜ？」",
          }),
          fix: t({
            zh: "通常是五个条件里少了一个：王或车已经动过、中间有子、正在被将军、王要经过或落脚的格子被攻击。[王车易位](/rules/chess/castling)一页把五个条件列得很清楚，还配了图；在课程和「试一试」里走错了，网站也会说出原因。",
            en: "Usually one of the five conditions is missing: the king or rook has moved, something is in between, the king is in check, or it would pass through or land on an attacked square. Our [castling](/rules/chess/castling) page lists all five with diagrams, and in our lessons and puzzles the site tells you the reason for an illegal move.",
            ja: "キングかルークが動いた・間に駒がある・チェック中・通過／到着マスが狙われている、のいずれかです。5条件は[キャスリング解説](/rules/chess/castling)に図解があり、レッスンでも理由が表示されます。",
          }),
        },
        {
          problem: t({
            zh: "快赢了，却变成和棋",
            en: "Winning, then suddenly a draw",
            ja: "勝ちそうなのに引き分けになった",
          }),
          fix: t({
            zh: "多半是逼和：对方的王没被将军，却一步都走不了。多子的时候，每一步先看看对方还有没有棋可走。看[逼和](/rules/chess/stalemate)一页的三个常见陷阱。",
            en: "Almost always stalemate: the other king isn't in check but has no move. When you're way ahead, check each time that your opponent still has a move. See the three common traps on our [stalemate](/rules/chess/stalemate) page.",
            ja: "ほとんどがステイルメイトです。大きく優勢なときほど、相手に動けるマスが残っているか確認しましょう。詳しくは[ステイルメイト解説](/rules/chess/stalemate)へ。",
          }),
        },
        {
          problem: t({
            zh: "后一出来就被吃",
            en: "The queen comes out — and gets lost",
            ja: "クイーンを早く出して取られてしまう",
          }),
          fix: t({
            zh: "后最值钱（9 分），太早出来容易被对方的小子追着打。先出马和象，再动后。为什么后这么值钱，看[棋子价值](/chess-piece-values)。",
            en: "The queen is worth the most (9 points), and if she comes out too early the small pieces chase her around. Knights and bishops first, then the queen. Why she's worth so much: [piece values](/chess-piece-values).",
            ja: "クイーンは最も価値が高い（9点）ため、早すぎると相手の駒に追われてしまいます。先にナイトとビショップを出しましょう。詳しくは[駒の価値](/chess-piece-values)へ。",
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
            ja: "自然なことです。終局後に「よかった1手」を一緒に見つけたり、大人の負け話を話してあげましょう。AI対戦なら「待った」が使えて気楽です。",
          }),
        },
      ],
    },
    path: {
      heading: t({
        zh: "推荐学习路线",
        en: "A learning path",
        ja: "おすすめの学習ステップ",
      }),
      intro: t({
        zh: "全部免费、不用注册，按这个顺序走就行：",
        en: "All free, no account needed — just go in this order:",
        ja: "すべて無料・登録不要で、この順に進められます。",
      }),
      steps: [
        t({
          zh: "**学规则**：上一遍[国际象棋入门课](/learn/chess)（20 步，有配音），规则记不住就翻[国际象棋规则](/rules/chess)。",
          en: "**Learn the rules**: take the [chess lesson](/learn/chess) (20 steps, read aloud); look things up on the [chess rules](/rules/chess) page.",
          ja: "**ルールを覚える**：音声つきの[チェス入門レッスン](/learn/chess)（全20ステップ）と[チェスのルール](/rules/chess)。",
        }),
        t({
          zh: "**学将死**：[基本杀法](/checkmates/chess)里每种杀法都有一道题，再学会[学者杀](/checkmates/chess/scholars-mate)怎么防，和[王车杀单王](/endgames/chess/king-and-rook)。",
          en: "**Learn to checkmate**: the [basic checkmates](/checkmates/chess) each come with a puzzle; then learn how to stop [Scholar's mate](/checkmates/chess/scholars-mate) and how to mate with [king and rook](/endgames/chess/king-and-rook).",
          ja: "**詰みを学ぶ**：[基本の詰み筋](/checkmates/chess)や[スカラーズメイト対策](/checkmates/chess/scholars-mate)、[キングとルークの詰み](/endgames/chess/king-and-rook)。",
        }),
        t({
          zh: "**学赢子**：看[战术](/tactics/chess)和[双攻](/tactics/chess/fork)（也叫捉双），按[棋子价值](/chess-piece-values)算算换子划不划算。",
          en: "**Learn to win pieces**: read about [tactics](/tactics/chess) and [the fork](/tactics/chess/fork), and use the [piece values](/chess-piece-values) to judge trades.",
          ja: "**駒得を学ぶ**：[チェスの戦術](/tactics/chess)や[フォーク](/tactics/chess/fork)を知り、[駒の価値](/chess-piece-values)で交換を判断。",
        }),
        t({
          zh: "**学会多赢棋**：[国际象棋怎么赢](/chess-strategy-for-beginners)里有 10 个好习惯，还有一张可以打印的「走棋前想三件事」小卡片。",
          en: "**Win more games**: [how to win at chess](/chess-strategy-for-beginners) has 10 good habits and a printable card of three questions to ask before every move.",
          ja: "**勝ち方を身につける**：[初心者向けチェス戦略](/chess-strategy-for-beginners)の10の習慣をチェック。",
        }),
        t({
          zh: "**天天练一点**：[每日一题](/puzzles)每天一道，做对了会记下连续天数。",
          en: "**A little every day**: one [daily puzzle](/puzzles) a day, with a streak to keep.",
          ja: "**毎日1問**：[今日の1問](/puzzles)で連続記録をのばしましょう。",
        }),
        t({
          zh: "**真的下**：[和电脑下](/ai)，或者开个房间和家人下；开局怎么走看[开局入门](/openings/chess)。",
          en: "**Play for real**: [the computer](/ai) or a family room; for the first moves, see [chess openings](/openings/chess).",
          ja: "**実戦で指す**：[AI対戦](/ai)や家族ルームで対局。序盤は[チェスの定跡入門](/openings/chess)へ。",
        }),
        t({
          zh: "**看名局**：17 步的[歌剧院对局](/games/chess/opera-game)最适合孩子看，更多在[名局](/games)。听不懂的词查[术语表](/chess-terms)。",
          en: "**Watch famous games**: the 17-move [Opera Game](/games/chess/opera-game) is perfect for kids; there are more under [famous games](/games). Unknown words? Check the [glossary](/chess-terms).",
          ja: "**名局を楽しむ**：17手で終わる[オペラゲーム](/games/chess/opera-game)が子どもに人気です。用語は[用語集](/chess-terms)へ。",
        }),
      ],
    },
    next: {
      heading: t({
        zh: "也想学中国象棋？",
        en: "Curious about Chinese chess?",
        ja: "将棋やシャンチーも気になる？",
      }),
      paragraphs: [
        t({
          zh: "会了国际象棋，再学中国象棋会快很多：很多棋子是「亲戚」。给孩子的象棋入门在[少儿象棋入门](/xiangqi-for-kids)，两种棋的区别在[这一页](/xiangqi-vs-chess)。孩子想听国际象棋 1500 年的故事（古代的后只能走一格！），看[国际象棋的历史](/history-of-chess)。",
          en: "Once chess clicks, xiangqi comes quickly — many pieces are relatives. Our [xiangqi for kids](/xiangqi-for-kids) guide is the twin of this page, and [xiangqi vs chess](/xiangqi-vs-chess) sets out the differences. For the 1,500-year story of chess (the old queen could only move one square!), read [the history of chess](/history-of-chess).",
          ja: "チェスを覚えると、共通点の多いシャンチーや将棋もスムーズに楽しめます。[子ども向けシャンチー入門](/xiangqi-for-kids)や[将棋とチェスの違い](/shogi-vs-chess)もぜひご覧ください。",
        }),
        t({
          zh: "给家长的更多建议（屏幕时间、网站的安全设置）在[家长指南](/for-parents)；下棋对孩子有什么好处、研究怎么说，见[下棋对孩子的好处](/benefits-of-chess)；想给孩子讲讲天才少年的故事，看[国际象棋神童](/players/chess-prodigies)。",
          en: "More for parents — screen time and the site's safety settings — is in our [parents' guide](/for-parents); what the research says chess does for children is on [benefits of chess for kids](/benefits-of-chess); and for inspiring stories of young grandmasters, read [chess prodigies](/players/chess-prodigies).",
          ja: "スクリーンタイムや安全設定は[保護者ガイド](/for-parents)、研究に基づく教育的効果は[チェスが子どもにもたらす効果](/benefits-of-chess)にまとめています。",
        }),
      ],
    },
    /** 快问快答 (quick-answers.tsx): only facts this page already states. */
    quick: [
      {
        q: t({
          zh: "四岁的孩子能学国际象棋吗？",
          en: "Can a 4-year-old learn chess?",
          ja: "4歳でもチェスを始められますか？",
        }),
        a: t({
          zh: "可以先玩起来：认棋子、摆棋盘、玩「兵的大战」这样的小游戏。能坐得住、能接受输赢以后，再下完整的一盘。这是我们的经验，不是研究结论。",
          en: "They can start playing: naming the pieces, setting up the board and mini-games like pawn wars. Whole games come once they can sit still and cope with losing. That's our experience, not a research finding.",
          ja: "はい。駒の名前当てや「ポーン合戦」などのミニゲームから楽しめます。1局通して指すのは落ち着いて座れるようになってからで大丈夫です（経験上の目安です）。",
        }),
      },
      {
        q: t({
          zh: "孩子不认字能学吗？",
          en: "Does my child need to read to learn chess?",
          ja: "文字が読めなくても学べますか？",
        }),
        a: t({
          zh: "能。课程的每一步都有小老师配音，走错了网站会说出原因。",
          en: "No. Every step of our lesson is read aloud by the little teachers, and a wrong move is explained on screen.",
          ja: "はい。レッスンは音声つきで進み、反則手の理由も画面に表示されます。",
        }),
      },
      {
        q: t({
          zh: "家长自己不会下，能教孩子吗？",
          en: "Can I teach chess if I don't play myself?",
          ja: "親がチェスを知らなくても教えられますか？",
        }),
        a: t({
          zh: "能。大人先看一遍[国际象棋规则](/rules/chess)，再陪孩子一起上[入门课](/learn/chess)，边走边学就够了。",
          en: "Yes. Read our [chess rules](/rules/chess) first, then take the [lesson](/learn/chess) together with your child and learn as you go.",
          ja: "はい。先に[チェスのルール](/rules/chess)をざっと読み、お子さんと一緒に[入門レッスン](/learn/chess)を進めるだけで十分です。",
        }),
      },
      {
        q: t({
          zh: "每次练多久合适？",
          en: "How long should a kids' chess session be?",
          ja: "1回の練習時間はどれくらいが目安？",
        }),
        a: t({
          zh: "十几二十分钟就够，一周几次，比周末一口气下两个小时更容易坚持。在孩子还想玩的时候停下。",
          en: "Ten or twenty minutes a few times a week is plenty, and easier to keep up than a two-hour session. Stop while your child still wants more.",
          ja: "1回10〜20分を週に数回が目安です。「もう少しやりたい」くらいで終えると長続きします。",
        }),
      },
      {
        q: t({
          zh: "要不要故意输给孩子？",
          en: "Should I let my child win?",
          ja: "わざと負けてあげたほうがいいですか？",
        }),
        a: t({
          zh: "不要每次都故意输，孩子很快会发现。可以让子：比如大人不摆后，孩子赢得多了再把子加回来。",
          en: "Not every time — kids spot it quickly. Give a handicap instead: play without your queen, say, and put pieces back as your child starts winning.",
          ja: "毎回わざと負けるのはおすすめしません。子どもはすぐ気づきます。クイーンを外すなど「駒落ち」で調整しましょう。",
        }),
      },
      {
        q: t({
          zh: "孩子执白还是执黑？",
          en: "Should my child play White or Black?",
          ja: "子どもは白と黒のどちらを持つべき？",
        }),
        a: t({
          zh: "刚开始让孩子执白。白方先走，孩子会觉得自己是主角。",
          en: "Let your child play White at the start. White moves first, which feels good.",
          ja: "最初は白（先手）がおすすめです。先に動かせるので楽しく取り組めます。",
        }),
      },
    ],
  },
} satisfies Dictionary;

export default chessForKidsPage;
