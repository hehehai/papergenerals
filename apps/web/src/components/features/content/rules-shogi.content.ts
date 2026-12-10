import { type Dictionary, t } from "intlayer";

/**
 * /rules/shogi 日本将棋规则 (docs/内容页开发.md).
 * Trilingual (zh / en / ja) beginner guide: 9x9 board, 8 base pieces &
 * promotions, enemy 3-row promotion zone (optional vs forced), captured
 * piece drops, Nifu & Uchifuzume, 2 engine-verified interactive 「试一试」
 * puzzles, Paper Generals verdict matching packages/game/src/shogi/game.ts,
 * 5 visible quick answers (NO FAQPage JSON-LD), and verified HTTP 200 sources.
 *
 * IMPORTANT: English strings must contain ZERO CJK / kana characters so
 * English glyph subsets stay byte-identical (20636 / 18428 / 5832 B).
 */
const rulesShogiPage = {
  key: "rules-shogi-page",
  content: {
    meta: {
      title: t({
        zh: "日本将棋规则：走法、升变与打入新手指南",
        en: "How to Play Shogi: Rules, Drops & Promotion",
        ja: "将棋のルール初心者入門・覚え方",
      }),
      description: t({
        zh: "给孩子和新手的日本将棋规则全指南：9×9棋盘、8种棋子走法与升变、吃子打入与二步打步诘禁手，配图和两道可交互试一试练习题。",
        en: "How to play shogi for beginners and kids: the 9×9 board, all 8 pieces, promotion in the enemy camp, piece drops, Nifu, and two interactive puzzles.",
        ja: "初心者と子ども向けの将棋ルール完全ガイド。9×9の盤と8種類の駒の動き・成り、取った駒を使う持ち駒ルール、二歩・打ち歩詰めを図解と詰み問題でやさしく解説します。",
      }),
      ogAlt: t({
        zh: "日本将棋规则：手绘9×9棋盘上的五边形棋子与升变、打入图解",
        en: "How to play shogi: pentagonal pieces, promotion and drop diagrams on a hand-drawn 9×9 board",
        ja: "将棋のルール入門：手描き9×9将棋盤での駒の動き・成り・持ち駒の図解",
      }),
    },
    title: t({
      zh: "日本将棋怎么玩：规则、升变与打入新手全指南",
      en: "How to Play Shogi: A Beginner's Guide to Rules, Drops & Promotion",
      ja: "将棋のルール初心者入門：駒の動き・成り・持ち駒の覚え方",
    }),
    lead: t({
      zh: "**一句话先记住：**日本将棋和国际象棋、中国象棋最大的不同只有一条——**你吃掉对方的棋子，不会离开棋盘，而是变成你的「持驹」，以后可以随时重新「打入」棋盘替你作战！**谁先把对方的玉将（王将）将死，谁就获胜。下面用图和两道可以亲手试一试的小题，带你从零学会日本将棋。",
      en: "**Remember one big idea first:** the biggest difference between shogi and chess or xiangqi is that **captured pieces never leave the game — they join your hand and can be dropped back onto the board to fight for you!** Whoever checkmates the enemy king first wins. Below, clear diagrams and two interactive puzzles walk kids, parents, and beginners through every rule.",
      ja: "**最初にいちばん大事なポイント：**将棋がチェスやシャンチーと大きく違うのは、**取った相手の駒を「持ち駒」にして、あとから自分の駒として盤上に「打つ」ことができる**点です！先に相手の玉将（王将）を詰ませた方が勝ちになります。図解と2問の「試してみよう」詰み問題で、初心者でもゼロから覚えられます。",
    }),
    illustrations: {
      komaOrigami: t({
        zh: "手绘彩铅插图：三枚木质五边形日本将棋棋子与折纸鹤",
        en: "Colored-pencil illustration of wooden pentagonal shogi pieces beside a folded origami crane",
        ja: "色鉛筆イラスト：木製の五角形の将棋駒と折り鶴",
      }),
      handDrop: t({
        zh: "手绘彩铅插图：木质驹台与收进手牌区的五边形将棋持驹",
        en: "Colored-pencil illustration of a wooden komadai piece stand with captured shogi pieces",
        ja: "色鉛筆イラスト：木製の駒台と持ち駒の将棋駒",
      }),
    },
    boardSection: {
      id: "board",
      heading: t({
        zh: "棋盘和开局怎么摆？",
        en: "How do you set up the 9×9 shogi board?",
        ja: "将棋盤と初期配置はどう並べる？",
      }),
      paragraphs: [
        t({
          zh: "日本将棋下在 **9×9 = 81 个格子**的棋盘上，棋子放在**格子里**。盘面没有像国际象棋那样的黑白相间颜色，也没有像中国象棋那样的楚河汉界。",
          en: "Shogi is played on a **9 × 9 = 81-square** wooden grid, with pieces standing **inside the squares**. Unlike chess, the squares are all the same warm wood colour, and unlike xiangqi, there is no river across the middle.",
          ja: "将棋は **9×9＝81マス**の盤で行い、駒は**マスの中**に置きます。チェスのような白黒の市松模様や、シャンチーのような中央の「河」はありません。",
        }),
        t({
          zh: "双方棋子都是尖头五边形，不用红黑颜色区分归属，而是看**尖头朝向**：尖头指向对手的，就是你的棋子；尖头指向你的，就是对方的棋子。这样设计正好配合「吃子反用」——吃下对方一枚棋子，调转方向放到手边驹台，它就立刻归你了。",
          en: "All pieces are flat wooden pentagons of the same colour. You tell whose piece is whose by **which way its pointed tip faces**: pieces pointing toward your opponent are yours, and pieces pointing toward you belong to your opponent. That clever shape is why captured pieces can simply be turned around and reused.",
          ja: "先手・後手の駒はどちらも同じ木の色をした五角形で、**尖った先の向き**で敵味方を見分けます。相手側を向いているのが自分の駒、自分側を向いているのが相手の駒です。取った駒の向きをくるっと変えるだけで自分の駒にできる、とても合理的なデザインです。",
        }),
        t({
          zh: "每方开局共有 **20 枚棋子**，摆在靠近自己的三行里：底线从左到右是香、桂、银、金、玉、金、银、桂、香；第二行左边放角行、右边放飞车；第三行整排 9 枚步兵。先走的一方叫**先手**（传统记为黑方），后走的一方叫**后手**（传统记为白方）。",
          en: "Each player starts with **20 pieces** arranged on their nearest three rows: on the back row stand Lance, Knight, Silver, Gold, King, Gold, Silver, Knight, Lance; on the second row stand the Bishop on the left and the Rook on the right; on the third row stand nine Pawns. The first player is called **Sente**, and the second player is called **Gote**.",
          ja: "初期配置は各自**20枚**で、手前の3段に並べます。一番下の段は左から香・桂・銀・金・玉・金・銀・桂・香、2段目は左に角行・右に飛車、3段目に歩兵を9枚並べます。最初に指す方を**先手**、後から指す方を**後手**と呼びます。",
        }),
      ],
    },
    pieces: {
      id: "pieces",
      heading: t({
        zh: "8 种基础棋子怎么走？升变后变成什么？",
        en: "How do all 8 shogi pieces move and promote?",
        ja: "8種類の駒の動きと「成り」の変化は？",
      }),
      intro: t({
        zh: "日本将棋一共有 **8 种基础棋子**。除了**玉将**和**金将**不能升变外，其余 6 种棋子都有**升变面**（翻面后通常用朱红色字体标示）。在纸上谈兵的对局棋盘里，你还可以在**传统汉字**和**国际走法图标**之间一键切换，刚学的新手不用背汉字也能直接上手。",
        en: "Shogi has **8 basic piece types**. Every piece except the **King** and **Gold General** has a **promoted side** with stronger moves. On Paper Generals, you can switch the board between **traditional kanji** and **international movement-dot icons** at any time, so beginners can play right away without memorizing characters first.",
        ja: "将棋の基本の駒は**8種類**です。**玉将**と**金将**以外の6種類は、裏返して強くなる**成り（昇格）**があります。Paper Generals の対局盤では**漢字表記**と**動きの方向がわかるアイコン表記**をワンタップで切り替えられるため、初心者でも迷わず指せます。",
      }),
      caption: t({
        zh: "日本将棋 8 种基础棋子：中/日/英名称、开局数量、基础走法，以及升变后的名称与走法变化。",
        en: "All 8 shogi pieces: English and Japanese names, starting count, basic movement, and promoted form.",
        ja: "将棋の8種類の基本駒：日本語名・英語名、枚数、基本の動き、成った後の動き一覧。",
      }),
      columns: {
        piece: t({
          zh: "棋子（中 / 日 / 英）",
          en: "Piece (EN / Romaji)",
          ja: "駒（日 / 英）",
        }),
        count: t({ zh: "每方数量", en: "Count", ja: "枚数" }),
        move: t({ zh: "基础走法", en: "Basic move", ja: "基本の動き" }),
        promoted: t({
          zh: "升变后（名称与走法）",
          en: "Promoted form & move",
          ja: "成った後（名称と動き）",
        }),
      },
      rows: [
        {
          type: "K",
          name: t({
            zh: "玉将 / 王将（玉・王 / King）",
            en: "King (Osho / Gyokusho)",
            ja: "玉将・王将（King）",
          }),
          count: t({ zh: "1", en: "1", ja: "1" }),
          move: t({
            zh: "前后左右和四个斜角，八个方向各走 1 格。",
            en: "1 square in any of the 8 directions (straight or diagonal).",
            ja: "前後左右と斜めの全8方向に1マスずつ進めます。",
          }),
          promoted: t({
            zh: "不能升变。被将死就输掉整盘棋。",
            en: "Cannot promote. If checkmated, you lose the game.",
            ja: "成れません。詰まされると負けになります。",
          }),
        },
        {
          type: "R",
          name: t({
            zh: "飞车（飛車 / Rook）",
            en: "Rook (Hisha)",
            ja: "飛車（Rook）",
          }),
          count: t({ zh: "1", en: "1", ja: "1" }),
          move: t({
            zh: "前后左右四个直线方向任意格，不能越子。",
            en: "Any number of empty squares vertically or horizontally.",
            ja: "縦横に何マスでも進めます（他の駒は飛び越せません）。",
          }),
          promoted: t({
            zh: "龙王（龍王 / Dragon King）：保留飞车直线走法，再加上四个斜角各走 1 格。",
            en: "Dragon King (Ryu): moves like a Rook plus 1 square diagonally.",
            ja: "龍王（りゅうおう）：飛車の動きに加えて、斜め4方向にも1マス進めます。",
          }),
        },
        {
          type: "B",
          name: t({
            zh: "角行（角行 / Bishop）",
            en: "Bishop (Kaku)",
            ja: "角行（Bishop）",
          }),
          count: t({ zh: "1", en: "1", ja: "1" }),
          move: t({
            zh: "四个斜线方向任意格，不能越子。",
            en: "Any number of empty squares diagonally.",
            ja: "斜め4方向に何マスでも進めます（飛び越し不可）。",
          }),
          promoted: t({
            zh: "龙马（龍馬 / Dragon Horse）：保留角行斜线走法，再加上前后左右各走 1 格。",
            en: "Dragon Horse (Uma): moves like a Bishop plus 1 square straight.",
            ja: "龍馬（りゅうま）：角行の動きに加えて、前後左右にも1マス進めます。",
          }),
        },
        {
          type: "G",
          name: t({
            zh: "金将（金将 / Gold）",
            en: "Gold General (Kin)",
            ja: "金将（Gold）",
          }),
          count: t({ zh: "2", en: "2", ja: "2" }),
          move: t({
            zh: "前、左前、右前、左、右、后共 6 个方向各走 1 格（唯独不能往左后、右后斜退）。",
            en: "1 square straight in any direction, or diagonally forward (6 directions; cannot move diagonally backward).",
            ja: "前後左右と斜め前の6方向に1マスずつ（斜め後ろには動けません）。",
          }),
          promoted: t({
            zh: "不能升变。它是防守玉将和最后一步「头金将死」的主力。",
            en: "Cannot promote. A key defender and the star of close-range checkmates.",
            ja: "成れません。守りの要であり、頭金などの詰め手でも大活躍します。",
          }),
        },
        {
          type: "S",
          name: t({
            zh: "银将（銀将 / Silver）",
            en: "Silver General (Gin)",
            ja: "銀将（Silver）",
          }),
          count: t({ zh: "2", en: "2", ja: "2" }),
          move: t({
            zh: "正前和四个斜角共 5 个方向各走 1 格（不能横走，也不能正后退）。",
            en: "1 square diagonally in any direction, or straight forward (5 directions).",
            ja: "前と斜め4方向の計5方向に1マスずつ（横と真後ろには動けません）。",
          }),
          promoted: t({
            zh: "成银（成銀 / Promoted Silver）：走法变得与金将完全相同。",
            en: "Promoted Silver (Narigin): moves exactly like a Gold General.",
            ja: "成銀（なりぎん）：金将とまったく同じ動きになります。",
          }),
        },
        {
          type: "N",
          name: t({
            zh: "桂马（桂馬 / Knight）",
            en: "Knight (Keima)",
            ja: "桂馬（Knight）",
          }),
          count: t({ zh: "2", en: "2", ja: "2" }),
          move: t({
            zh: "向前两格再往左或右跳一格（只有前方两个落点），是全场唯一能越子的棋子，没有蹩马腿。",
            en: "Jumps two squares forward and one square left or right (forward only). The only piece that jumps over others.",
            ja: "前に2マス進み、左右どちらか1マスへ跳ねます。唯一、他の駒を飛び越せます。",
          }),
          promoted: t({
            zh: "成桂（成桂 / Promoted Knight）：走法变得与金将完全相同。",
            en: "Promoted Knight (Narikei): moves exactly like a Gold General.",
            ja: "成桂（なりけい）：金将とまったく同じ動きになります。",
          }),
        },
        {
          type: "L",
          name: t({
            zh: "香车（香車 / Lance）",
            en: "Lance (Kyosha)",
            ja: "香車（Lance）",
          }),
          count: t({ zh: "2", en: "2", ja: "2" }),
          move: t({
            zh: "只能笔直向前走任意格，不能后退，也不能横走或越子。",
            en: "Any number of empty squares straight forward only.",
            ja: "真前にだけ何マスでも進めます（後退・横移動・飛び越し不可）。",
          }),
          promoted: t({
            zh: "成香（成香 / Promoted Lance）：走法变得与金将完全相同。",
            en: "Promoted Lance (Narikyo): moves exactly like a Gold General.",
            ja: "成香（なりきょう）：金将とまったく同じ動きになります。",
          }),
        },
        {
          type: "P",
          name: t({
            zh: "步兵（歩兵 / Pawn）",
            en: "Pawn (Fu)",
            ja: "歩兵（Pawn）",
          }),
          count: t({ zh: "9", en: "9", ja: "9" }),
          move: t({
            zh: "每次只能正向前走 1 格，走法与吃子方向完全一样（不像国际象棋那样斜着吃）。",
            en: "1 square straight forward to both move and capture (unlike chess pawns, it never captures diagonally).",
            ja: "真前に1マスだけ進み、そのまま前の駒を取ります（チェスと違い斜め取りはありません）。",
          }),
          promoted: t({
            zh: "と金（成步 / Tokin）：走法变得与金将完全相同，威力大增。",
            en: "Tokin (Promoted Pawn): moves exactly like a Gold General — a huge upgrade!",
            ja: "と金（ときん）：金将とまったく同じ動きになり、一気に強力な駒に変わります。",
          }),
        },
      ],
    },
    promotion: {
      id: "promotion",
      heading: t({
        zh: "什么是「敌阵三行升变」？什么时候可选、什么时候强制？",
        en: "How does promotion work in the enemy camp?",
        ja: "「成り」のルールは？任意と強制の違いは？",
      }),
      paragraphs: [
        t({
          zh: "离你最远的三行（也就是对手开局摆满棋子的那三行），叫做**敌阵**。只要一枚可以升变的棋子，在这一步中**走进敌阵**、**在敌阵内部移动**，或者**从敌阵里走出去**，都可以选择把它翻面升变。",
          en: "The three rows farthest from you — where your opponent's pieces started — are the **promotion zone** (the enemy camp). Whenever an eligible piece **enters**, **moves inside**, or **leaves** those three rows, you may flip it over to promote it.",
          ja: "相手側の奥3段（初期配置で相手の駒が並んでいたエリア）を**敵陣**と呼びます。成れる駒が敵陣に**入ったとき**、**敵陣の中で動いたとき**、または**敵陣から出るとき**に、駒を裏返して「成る」ことができます。",
        }),
        t({
          zh: "**好记的规律：**飞车升变龙王、角行升变龙马（保留原走法再加四格）；而银将、桂马、香车、步兵这四种棋子升变后，**全部都变成和金将一样的走法**！新手只要记住「飞变龙、角变马、其余四个全变金」，一分钟就不会混。",
          en: "**An easy memory trick:** the Rook becomes a Dragon King and the Bishop becomes a Dragon Horse (keeping all their old moves plus four extra squares), while Silver, Knight, Lance, and Pawn **all promote to move like a Gold General**! Once you know how a Gold moves, you already know four promotions.",
          ja: "**カンタンな覚え方：**飛車は龍王、角行は龍馬にパワーアップし、残りの4種類（銀・桂・香・歩）は成ると**すべて金将と同じ動き**になります！金の動きさえ覚えれば、4つの成り駒も一気にマスターできます。",
        }),
        t({
          zh: "**可选升变 vs 强制升变：**大多数时候，你可以自己决定「升变」还是「不升变」（比如银将有时不升变，为了保留斜后退的能力）。但有三种情况**必须强制升变**，因为不升变的话这枚棋子就再也动不了了：① **步兵**或**香车**走到最底线（第 1 行）；② **桂马**走到倒数第一或倒数第二行（第 1、2 行）。",
          en: "**Optional vs forced promotion:** usually promotion is your choice — for example, a Silver sometimes stays unpromoted to keep its backward diagonal retreat. Promotion is **forced** only when an unpromoted piece would have no legal move left on future turns: a **Pawn** or **Lance** reaching the farthest row, or a **Knight** reaching either of the last two rows.",
          ja: "**任意成りと強制成り：**基本的には「成る／成らない」を自由に選べます（たとえば銀は斜め後ろに下がる力を残すため、あえて成らない場面もあります）。ただし、そのままでは次の一手が動けなくなる場所——**歩・香が一番奥の段（1段目）**、**桂が奥から1〜2段目**に進んだときは**強制的に成る**決まりです。",
        }),
        t({
          zh: "**注意一点：**如果一枚棋子刚从手牌「打入」到敌阵里，**打入的那一步不能立刻升变**；必须等下一回合它在棋盘上再走一步时，才能选择升变。",
          en: "**One detail to watch:** when you **drop** a captured piece directly into the promotion zone from your hand, it **cannot promote on the drop turn**. It may promote only on a later turn when it moves on the board.",
          ja: "**注意点：**持ち駒を敵陣に直接「打った」その手では**すぐには成れません**。次の手番以降に、その駒を盤上で動かしたときに初めて成ることができます。",
        }),
      ],
    },
    drops: {
      id: "drops",
      heading: t({
        zh: "吃子「打入」怎么玩？哪两个禁手一定不能犯？",
        en: "How do piece drops work, and what are Nifu and Uchifuzume?",
        ja: "「持ち駒を打つ」ルールと2つの反則（二歩・打ち歩詰め）は？",
      }),
      paragraphs: [
        t({
          zh: "吃掉对方的棋子后，如果它本来是升变过的（比如龙王或と金），也要先**翻回基础面**（变回飞车或步兵），再放到自己的**驹台**（手牌区）上。轮到你走棋时，你可以选择**走棋盘上的一枚子**，或者**把手牌里的一枚子打入到棋盘上任意一个空格里**（算走了一步）。",
          en: "When you capture an opponent's piece — even a promoted one — it **reverts to its unpromoted side** and waits on your piece stand (komadai). On your turn, instead of moving a piece on the board, you may **drop** one piece from your hand onto almost any empty square, pointing toward your opponent.",
          ja: "相手の駒を取ったら、成っていた駒（龍王やと金など）も**元の面（飛車や歩）に戻して**自分の**駒台**に置きます。自分の手番では、盤上の駒を動かす代わりに、**持ち駒の1枚を盤上の空いているマスに「打つ」**ことができます（それで1手になります）。",
        }),
        t({
          zh: "打入非常自由，甚至可以直接打在对方玉将面前将军！不过，为了防止棋局卡死，关于打入（尤其是**打入步兵**）有三条铁律，其中最著名的两个禁手叫**二步**和**打步诘**：",
          en: "Drops are wonderfully flexible — you can even drop a piece right next to the enemy king to give check! Still, three simple rules keep drops fair, including the two famous forbidden pawn drops: **Nifu** and **Uchifuzume**:",
          ja: "持ち駒はとても自由で、相手玉の目の前に打っていきなり王手することもできます！ただし、駒を打つとき（特に**歩を打つとき**）には次の3つの反則ルールがあり、なかでも**二歩**と**打ち歩詰め**は必ず覚えておきたい基本です。",
        }),
        t({
          zh: "1. **二步（Nifu）禁手：**同一条竖线（同一列）上，你不能同时拥有两枚**未升变的己方步兵**。如果第 5 列已经有你的一枚步兵，就不能再把步兵打进第 5 列（但如果那枚步兵已经升变成「と金」，则不算未升变步兵，就可以再打入新步兵）。",
          en: "1. **Nifu (Two Pawns):** you may never drop a Pawn onto a column (file) that already contains one of your own **unpromoted** Pawns. If your Pawn on that column has already promoted into a Tokin, dropping a new Pawn on that column is allowed.",
          ja: "1. **二歩（にふ）の禁止：**同じ縦の列（筋）に、自分の**成っていない歩**を2枚並べることは反則です。たとえば5筋に自分の歩があるときは、5筋に新しい歩を打てません（すでに「と金」に成っていれば打てます）。",
        }),
        t({
          zh: "2. **打步诘（Uchifuzume）禁手：**不能靠**从手牌打入一枚步兵**直接把对方一步将死。注意区别：打入步兵「将军」但对方还能躲或吃，是合法的；把棋盘上原本就有的步兵「往前走一步」将死对方（突步诘），也是合法的；打入**金将**或其它子一步将死更是完全合法的。",
          en: "2. **Uchifuzume (Drop Pawn Mate):** you may not deliver immediate checkmate by **dropping a Pawn** from your hand. Dropping a Pawn to give non-checkmate check is legal, pushing a Pawn already on the board to checkmate is legal, and dropping a Gold or any other piece to checkmate is completely legal.",
          ja: "2. **打ち歩詰め（うちふづめ）の禁止：**持ち駒の**歩を打って即座に相手玉を詰ませる**のは反則です。なお、歩を打って王手するだけ（相手が逃げられる・取れる）や、盤上の歩を1マス進めて詰ます「突き歩詰め」、金将など歩以外の駒を打って詰ます手はすべて合法です。",
        }),
        t({
          zh: "3. **无路可走的位置不能打：**不能把步兵或香车打入最底线，也不能把桂马打入最后两行，因为它们落在那里一步都走不了。",
          en: "3. **No dead-end drops:** you cannot drop a Pawn or Lance on the farthest row, or a Knight on either of the last two rows, because they would have no legal move from there.",
          ja: "3. **行き所のない駒打ちの禁止：**歩・香を相手陣の一番奥の段に打ったり、桂馬を奥から1〜2段目に打つことはできません（次に動けなくなるため）。",
        }),
      ],
    },
    puzzles: {
      id: "try-it",
      heading: t({
        zh: "试一试：亲手走出将棋最经典的两招一步将死",
        en: "Try it: two classic one-move shogi checkmates",
        ja: "試してみよう：将棋の基本1手詰め2問",
      }),
      intro: t({
        zh: "光看规则不如亲手走两步！下面两道题都由本站将棋走法引擎严格校验，有且只有一步唯一正解。先点驹台上的棋子（或棋盘上的棋子），再点目标格子试试看。",
        en: "Rules click fastest when you play them! Both puzzles below are checked by our shogi move generator and have a single unique one-move checkmate. Tap a piece in your hand or on the board, then tap its target square.",
        ja: "ルールは実際に指してみると一気に身につきます！下の2問は当サイトの将棋エンジンで検証済みの「唯一解の1手詰め」です。持ち駒や盤上の駒をタップして、詰みを見つけてみましょう。",
      }),
      items: {
        atamakin: {
          title: t({
            zh: "练习 1：打入「头金」一步将死",
            en: "Puzzle 1: Drop a Head Gold (Atamakin) for checkmate",
            ja: "第1問：基本の「頭金（あたまきん）」で1手詰め",
          }),
          prompt: t({
            zh: "先手（你在下方）驹台里有一枚**金将**，棋盘上 5三（5c）的步兵正守着 5二（5b）格。点下面驹台里的「金」，把它打在后手玉将的正前方（5二 / 5b），看看对方为什么无处可逃！",
            en: "You are Sente (bottom) with a **Gold General** in hand, and your Pawn on 5c guards square 5b. Tap the Gold in your hand rack below and drop it right in front of Gote's King (5b)!",
            ja: "先手番（下側）で、持ち駒に**金将**があります。5三（5c）の歩が5二（5b）のマスを支えています。下の駒台から「金」を選び、相手玉の真正面（5二 / 5b）に打ってみましょう！",
          }),
          answer: t({
            zh: "5二金打（G*5b）——「头金」将死！5三的步兵护着金将，对方玉将既不能吃金，两侧又被香车和金将封死。",
            en: "G*5b (Head Gold / Atamakin)! Your Pawn on 5c protects the Gold, and Gote's King has no escape square.",
            ja: "▲5二金打（頭金）で詰み！5三の歩が金を支えており、後手玉は金を取れず逃げ場所もありません。",
          }),
          caption: t({
            zh: "打入头金一步将死：先点下方驹台中的「金」，再点 5二 格。",
            en: "Head Gold drop mate in 1: tap the Gold in the hand rack below, then tap square 5b.",
            ja: "頭金の1手詰め：下の駒台の「金」をタップし、5二に打ってください。",
          }),
        },
        dragon: {
          title: t({
            zh: "练习 2：飞车升变「龙王」一步将死",
            en: "Puzzle 2: Promote the Rook to a Dragon King for checkmate",
            ja: "第2問：飛車を「龍王」に成って1手詰め",
          }),
          prompt: t({
            zh: "你的**飞车**在 5四（5d），4一（4a）的金将正守着 5一（5a）。把飞车直冲进敌阵走到后手玉将旁边的 **5一（5a）**——弹窗问你要不要升变时，一定要选**升变（龙王）**！想想看：如果不升变，对方玉将会往哪一格逃跑？",
            en: "Your **Rook** stands on 5d while your Gold on 4a guards 5a. Advance the Rook straight into the enemy camp to **5a** right beside Gote's King — and choose **Promote (Dragon King)** when asked! Without promotion, Gote's King would slip away to 6b.",
            ja: "5四（5d）の**飛車**を敵陣の**5一（5a）**（相手玉の隣）へ真っすぐ進め、成るかどうかの選択で必ず**「成る（龍王）」**を選びましょう！4一の金が5一を守っています。成らないと6二へ逃げられてしまいます。",
          }),
          answer: t({
            zh: "5一飛成（5d5a+）——升变龙王后多出斜走 1 格的能力，正好封住 6二 逃路，一步将死！",
            en: "5d5a+ (Promote to Dragon King)! The extra diagonal step covers 6b, completing the checkmate.",
            ja: "▲5一飛成（龍王）で詰み！成って斜め1マスの利きが増えたことで、6二への逃げ道も封じました。",
          }),
          caption: t({
            zh: "升变龙王一步将死：把 5四 飞车直推到 5一 并选择升变。",
            en: "Dragon King promotion mate in 1: move the Rook from 5d to 5a and choose Promote.",
            ja: "龍王の1手詰め：5四の飛車を5一へ進めて「成る」を選んでください。",
          }),
        },
      },
    },
    winDraw: {
      id: "draw",
      heading: t({
        zh: "怎么算赢？千日手和连续王手怎么判？",
        en: "How do you win, and what are Sennichite and perpetual check?",
        ja: "勝敗と千日手・連続王手の千日手はどう判定する？",
      }),
      paragraphs: [
        t({
          zh: "日本将棋里**没有「逼和」**——如果轮到你走棋，无论有没有被将军，只要你一步合法棋都走不了，就算你输（实际对局中，由于可以打入持驹，几乎总是直接将死或认输结束）。",
          en: "Shogi has **no stalemate draw** — if it is your turn and you have no legal move, you lose. In practice, because captured pieces keep returning to the board, games almost always end in checkmate or resignation rather than a draw.",
          ja: "将棋にはチェスのような**「ステイルメイト（引き分け）」がありません**。自分の手番で合法手が1つもなければ負けになります（実戦では持ち駒があるため、ほとんどが詰みか投了で決着します）。",
        }),
        t({
          zh: "如果完全相同的局面（包括棋盘位置、双方持驹和轮走方）重复出现 **4 次**，叫做**千日手（Sennichite）**，在正式比赛里判为和棋（通常会交换先后手重赛）。但如果是某一方靠**连续将军（连续王手）**把局面重复了 4 次，那就**不是和棋**——发起连续将军的一方必须变招，否则直接判负！",
          en: "If the exact same position (board, both players' hands, and side to move) occurs **4 times**, it is called **Sennichite** (repetition draw — in tournaments, players rematch with sides reversed). However, if one side causes the 4-fold repetition through **perpetual check**, it is **not a draw**: the player giving continuous check loses immediately.",
          ja: "盤上の駒配置・双方の持ち駒・手番がまったく同じ局面が**4回**現れると**千日手**となり、引き分け（公式戦では先後を入れ替えて指し直し）になります。ただし、一方が**連続して王手**をかけ続けて4回同一局面になった場合は**連続王手の千日手**と呼ばれ、引き分けではなく**王手をかけた側の反則負け**になります。",
        }),
      ],
      verdict: {
        title: t({
          zh: "纸上谈兵里的将棋规则判定",
          en: "How Paper Generals judges shogi",
          ja: "Paper Generals での将棋ルール判定",
        }),
        items: [
          t({
            zh: "严格拦截**二步**、**打步诘**以及步/香/桂的无路可走打入，走错时会用通俗的话提示原因。",
            en: "Illegal drops (**Nifu**, **Uchifuzume**, and dead-end Pawn/Lance/Knight drops) are blocked automatically with a plain-language explanation.",
            ja: "**二歩**・**打ち歩詰め**・行き所のない駒打ち（歩・香・桂）を自動で防ぎ、理由をわかりやすく表示します。",
          }),
          t({
            zh: "进入、留在或离开敌阵三行时，可选升变会弹出「升变 / 不升变」卡片；走到无路可走的行时自动强制升变。",
            en: "Entering, moving within, or leaving the enemy 3-row camp shows a clear Promote / Keep picker; forced promotions happen automatically.",
            ja: "敵陣3段での任意成りは選択カードを表示し、行き所のない段への移動は自動で強制成りになります。",
          }),
          t({
            zh: "相同局面（含盘面、持驹与行棋方）重复 4 次自动判**千日手和棋**；若由连续将军导致，则自动判**连续将军方负**。",
            en: "A 4-fold repetition (same board, hands, and turn) ends automatically as a **Sennichite draw**; if caused by perpetual check, the checking side loses automatically.",
            ja: "同一局面（盤面・持ち駒・手番）が4回現れると自動で**千日手（引き分け）**となり、連続王手による千日手は**王手側が自動反則負け**になります。",
          }),
          t({
            zh: "与日本主流在线将棋平台一致，单局超过 **256 手**未分胜负时自动判和棋，防止无限拖局。",
            en: "Matching major online shogi servers, a game that reaches **256 plies** without a winner ends automatically in a draw.",
            ja: "日本のオンライン将棋サーバーにならい、**256手**に達しても決着しない場合は自動で引き分け（手数上限による引き分け）になります。",
          }),
        ],
      },
    },
    figures: {
      "shogi-start": {
        alt: t({
          zh: "日本将棋 9×9 棋盘开局摆法图，双方各 20 枚五边形棋子",
          en: "Starting position of shogi on a 9×9 board with 20 pentagonal pieces per side",
          ja: "9×9将棋盤の初期配置図（先手・後手それぞれ20枚の駒）",
        }),
        caption: t({
          zh: "日本将棋开局摆法：9×9 棋盘，双方各 20 枚棋子，尖头指向对手。",
          en: "Shogi starting setup: a 9×9 board, 20 pieces each, with every piece pointing at the opponent.",
          ja: "将棋の初期配置：9×9の盤に各20枚。駒の尖った先が相手側を向きます。",
        }),
      },
      "shogi-promotion-zone": {
        alt: t({
          zh: "日本将棋敌阵三行升变区示意图，绿色标出最上方三行",
          en: "Shogi promotion zone diagram highlighting the top three enemy rows in green",
          ja: "将棋の敵陣3段（成りゾーン）を緑色で示した図解",
        }),
        caption: t({
          zh: "绿色区域为先手的敌阵（最上方三行）：飞车或银将走入、在其中移动或离开时均可升变。",
          en: "Green marks Sente's promotion zone (the top three rows): pieces may promote when entering, moving inside, or leaving.",
          ja: "緑色のエリアが先手の敵陣（上3段）。飛車や銀がここに入る・中で動く・出るときに成れます。",
        }),
      },
      "shogi-drop-nifu": {
        alt: t({
          zh: "日本将棋二步禁手图解：第 5 列已有先手步兵，红叉标出不能再打入步兵的格子",
          en: "Shogi Nifu (two pawns) diagram: a pawn already stands on file 5, so red crosses mark forbidden pawn drops on that file",
          ja: "将棋の二歩の反則図解：5筋にすでに先手の歩があるため、同じ筋への歩打ちに赤いバツ印",
        }),
        caption: t({
          zh: "二步禁手：第 5 列已有未升变的己方步兵，不能再把步兵打在红叉处；蓝点所在的空列可以合法打入。",
          en: "Nifu rule: file 5 already has an unpromoted Sente Pawn (red crosses forbidden); open files like the blue dots are legal drop squares.",
          ja: "二歩の禁止：5筋に未成の歩があるため赤い×のマスには歩を打てません。青い点のような歩のない筋には打てます。",
        }),
      },
    },
    quick: [
      {
        q: t({
          zh: "不会认日文汉字，也能学日本将棋吗？",
          en: "Can I play shogi if I cannot read Japanese kanji?",
          ja: "漢字がまだ読めない子どもでも将棋を覚えられますか？",
        }),
        a: t({
          zh: "完全可以！本站将棋棋盘和驹台支持一键切换「汉字 / 国际图标」样式，国际图标把每枚棋子的走法方向直接画在棋面上，看一眼就知道往哪走，非常适合孩子和零基础新手。",
          en: "Yes! On Paper Generals you can toggle between kanji and international movement-dot icons with one tap. The icons show every piece's legal directions right on the tile, making it easy for kids and beginners.",
          ja: "はい、大丈夫です！当サイトの将棋盤では「漢字」と「動きの方向が見えるアイコン表示」をワンタップで切り替えられるため、漢字を覚える前の子どもでもすぐ遊べます。",
        }),
      },
      {
        q: t({
          zh: "吃掉对方的升变棋子（比如龙王），打入时还能直接是龙王吗？",
          en: "If I capture a promoted piece like a Dragon King, do I drop it as a Dragon King?",
          ja: "相手の龍王やと金など成った駒を取ったら、成ったまま打てますか？",
        }),
        a: t({
          zh: "不能。任何升变棋子被吃掉后都会立刻翻回基础面（龙王变回飞车、と金变回步兵），只能以未升变状态打入；等它以后在棋盘上再移动时才能重新升变。",
          en: "No. Captured promoted pieces always revert to their basic unpromoted side (a Dragon King becomes a Rook, a Tokin becomes a Pawn) and must be dropped unpromoted.",
          ja: "いいえ、成った駒を取ったときは元の面（龍王なら飛車、と金なら歩）に戻ります。打つときも必ず成っていない状態で打ちます。",
        }),
      },
      {
        q: t({
          zh: "步兵升变成「と金」之后，同一列还能再打入一枚步兵吗？",
          en: "Once my Pawn promotes to a Tokin, can I drop another Pawn on that same file?",
          ja: "自分の歩が「と金」に成ったら、同じ筋にもう1枚歩を打てますか？",
        }),
        a: t({
          zh: "可以！二步禁手只限制「未升变的步兵」。只要该列上原来的步兵已经升变成と金，这一列就可以合法打入新的步兵。",
          en: "Yes! Nifu only forbids two unpromoted Pawns on the same column. Once your Pawn has promoted to a Tokin, you are free to drop a fresh Pawn on that file.",
          ja: "はい、打てます！二歩の反則は「成っていない歩」が同じ筋に2枚並ぶことなので、と金になっていれば同じ筋に新しい歩を打てます。",
        }),
      },
      {
        q: t({
          zh: "为什么把步兵往前走一步将死可以，从手牌打入步兵一步将死却不行？",
          en: "Why is pushing a Pawn on the board to checkmate legal, while dropping a Pawn to checkmate is forbidden?",
          ja: "盤上の歩を進めて詰ますのはOKなのに、持ち駒の歩を打って詰ますのが反則なのはなぜ？",
        }),
        a: t({
          zh: "这是日本将棋延续数百年的传统规则（打步诘禁手），目的是让防守方不至于在最后关头被最便宜的步兵凭空「拍死」。记住口诀：**走步杀可以（突步诘），打步杀不行（打步诘）；打金将杀完全可以！**",
          en: "It is a centuries-old shogi tradition (Uchifuzume) that keeps a cheap pawn drop from ending a close defense out of nowhere. Remember: pushing a board pawn to mate is legal, dropping a pawn to mate is illegal, and dropping a Gold or any other piece to mate is always legal.",
          ja: "古くからの将棋の伝統ルール（打ち歩詰め）です。盤上の歩を前に進めて詰ます「突き歩詰め」は合法、持ち駒の歩を打って即詰みさせる「打ち歩詰め」だけ反則、と覚えると迷いません。",
        }),
      },
      {
        q: t({
          zh: "日本将棋、国际象棋和中国象棋有什么区别？我该先学哪一种？",
          en: "How does shogi compare with chess and xiangqi?",
          ja: "将棋はチェスやシャンチーとどう違いますか？",
        }),
        a: t({
          zh: "三种棋都是世界著名的棋类「远亲」，但将棋因为「吃子打入」机制，越到残局越热闹、几乎不会和棋。想一页看清三种棋的棋盘、棋子和规则区别，可以看[世界三大象棋对比](/shogi-vs-chess)。",
          en: "All three are distant cousins, but shogi's piece-drop rule keeps the endgame lively and makes draws very rare. See our side-by-side guide [Shogi vs Chess vs Xiangqi](/shogi-vs-chess).",
          ja: "3つは遠い親戚のようなボードゲームですが、将棋は「持ち駒」のおかげで終盤まで駒が減らず、引き分けがほとんど起きないのが特徴です。詳しい比較は[将棋とチェス・シャンチーの違い](/shogi-vs-chess)をご覧ください。",
        }),
      },
    ],
    sources: {
      id: "sources",
      heading: t({
        zh: "规则来源与参考",
        en: "Official sources & further reading",
        ja: "公式ルール・参考文献",
      }),
      intro: t({
        zh: "本页规则依据日本将棋连盟公开的入门知识与常见问题整理，并与本站 `packages/game` 将棋引擎逐条核对。",
        en: "The rules on this page follow the Japan Shogi Association's public beginner guides and FAQ, verified move-for-move against our shogi engine.",
        ja: "本ページのルールは日本将棋連盟の公開ガイド・FAQに基づき、当サイトの将棋エンジンと照合して作成しています。",
      }),
      items: {
        jsaKnowledge: t({
          zh: "日本将棋连盟（日本将棋連盟）——将棋基础知识与入门规则",
          en: "Japan Shogi Association (JSA) — Shogi basics and official rules (Japanese)",
          ja: "日本将棋連盟 — 将棋の基礎知識・ルール解説",
        }),
        jsaFaq: t({
          zh: "日本将棋连盟（日本将棋連盟）——常见规则问答（二步、打步诘、千日手）",
          en: "Japan Shogi Association (JSA) — Official rules FAQ (Nifu, Uchifuzume, Sennichite)",
          ja: "日本将棋連盟 — よくある質問（二歩・打ち歩詰め・千日手）",
        }),
        wikiEn: t({
          zh: "维基百科（英文）——Shogi 词条（棋子英文译名与规则综述）",
          en: "Wikipedia — Shogi (overview of rules, piece names, and history)",
          ja: "Wikipedia（英語版）— Shogi（英語表記とルール概要）",
        }),
      },
    },
    next: {
      id: "next",
      heading: t({
        zh: "接下来去哪儿？",
        en: "What to do next",
        ja: "次にやってみよう",
      }),
      paragraphs: [
        t({
          zh: "现在就去[8 节日本将棋互动入门课](/learn/shogi)一步步上手，或直接[和电脑下一盘日本将棋](/ai?variant=shogi)——免费、免注册，有四档难度，还能随时切换汉字和国际走法图标；也可以打开房间邀请朋友一起对弈。",
          en: "Ready to practice? Try our interactive [8-lesson shogi course](/learn/shogi), or [play shogi against the computer](/ai?variant=shogi) for free — four difficulty levels, no account needed, and one-tap switching between kanji and icon pieces.",
          ja: "まずは[8回完結の将棋入門レッスン](/learn/shogi)で手を動かしながら覚えるのもおすすめです。さっそく[AIと将棋を対局](/ai?variant=shogi)してみましょう！登録不要・無料で4段階の難易度から選べ、漢字とアイコン表示の切り替えにも対応しています。",
        }),
        t({
          zh: "如果你还会下国际象棋或中国象棋，推荐读一读[世界三大象棋对比：将棋 vs 国际象棋 vs 中国象棋](/shogi-vs-chess)；想系统学另外两种棋，也可以逛逛[国际象棋入门课](/learn/chess)和[中国象棋入门课](/learn/xiangqi)。",
          en: "Already know chess or xiangqi? Read [Shogi vs Chess vs Xiangqi](/shogi-vs-chess) to see how all three compare, or explore our interactive [chess lessons](/learn/chess) and [xiangqi lessons](/learn/xiangqi).",
          ja: "チェスやシャンチーも気になる方は[将棋とチェス・シャンチーの違い比較](/shogi-vs-chess)がおすすめです。あわせて[チェス入門レッスン](/learn/chess)や[シャンチー入門レッスン](/learn/xiangqi)もチェックしてみてください。",
        }),
      ],
    },
  },
} satisfies Dictionary;

export default rulesShogiPage;
