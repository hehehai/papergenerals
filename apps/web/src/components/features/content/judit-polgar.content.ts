import { type Dictionary, t } from "intlayer";

/**
 * /players/judit-polgar 朱迪特·波尔加与传奇女子国际象棋手 (project threads/91.md).
 * Written for young learners, parents, and chess beginners. Main facts
 * cross-checked against at least two sources (World Chess Hall of Fame,
 * Wikipedia, PGN Mentor); Polgár vs. Kasparov (Moscow 2002) and both 「试一试」
 * puzzles verified with our rules engine and Stockfish.
 * Data: src/content/players/judit-polgar.ts.
 */
const juditPolgarPage = {
  key: "judit-polgar-page",
  content: {
    meta: {
      title: t({
        zh: "朱迪特·波尔加：最强女棋手与女子世界冠军",
        en: "Judit Polgár: Best Female Chess Player",
      }),
      description: t({
        zh: "认识史上最强女棋手朱迪特·波尔加（2735 分、世界第 8），回放她 2002 年胜卡斯帕罗夫名局与两道战术题，速览谢军、侯逸凡、居文君等棋后。",
        en: "Meet Judit Polgár (peak 2735, World No. 8), who beat Kasparov and Carlsen, plus legends from Menchik to Ju Wenjun — with a 2002 replay and 2 puzzles.",
      }),
      ogAlt: t({
        zh: "朱迪特·波尔加与传奇女子国际象棋手的棋盘故事",
        en: "Judit Polgár and legendary female chess players on the board",
      }),
    },
    title: t({
      zh: "朱迪特·波尔加与传奇女子国际象棋手",
      en: "Judit Polgár and the legends of women's chess",
    }),
    lead: t({
      zh: "**公认史上最强的女子国际象棋手是匈牙利特级大师朱迪特·波尔加（Judit Polgár）——她是历史上唯一突破 2700 分（最高 2735 分）、冲进公开世界排名前十（最高第 8 名）并打进公开世界冠军赛决赛阶段的女棋手。**她一生从未参加过女子世界冠军赛，而是从小选择直接挑战公开赛场的顶尖高手，先后击败过卡斯帕罗夫、卡尔森等 11 位世界冠军。这一页带你走进波尔加的成长故事，回放她 2002 年击败世界第一卡斯帕罗夫的经典名局，亲手走两步她下过的精彩绝杀，再认识从门契克到谢军、侯逸凡、居文君的传奇女子世界冠军。",
      en: "**Judit Polgár of Hungary is widely regarded as the strongest female chess player of all time — the only woman to cross a 2700 FIDE rating (peaking at 2735), break into the world top 10 (reaching No. 8), and compete in the final stage of an open World Chess Championship.** She never played for the Women's World Championship, choosing instead to test herself in open tournaments against the strongest players on earth and defeating 11 current or former world champions, including Garry Kasparov and Magnus Carlsen. On this page, you can read her story, replay her historic 2002 win over Kasparov, try two real checkmates from her games, and meet the legendary Women's World Champions from Vera Menchik to Ju Wenjun.",
    }),
    art: {
      queen: t({
        zh: "彩铅手绘插图：戴着金色王冠、披着红斗篷的卡通白皇后立于阶梯顶端，周围闪着金星，象征勇闯公开赛世界前十",
        en: "Colored-pencil illustration of a cheerful white chess queen in a golden crown and red cape standing proudly atop a stone staircase",
      }),
      desk: t({
        zh: "彩铅手绘插图：温馨木书桌上的国际象棋盘、杯里的三支彩色铅笔、一叠笔记本与白皇后旁的小王冠，象征家庭学棋氛围",
        en: "Colored-pencil illustration of a cozy wooden study desk with a chessboard, three colored pencils in a cup, notebooks, and a tiny crown",
      }),
      crowns: t({
        zh: "彩铅手绘插图：六枚戴王冠的卡通棋子与橄榄枝花环围着金色奖杯，象征历代女子国际象棋世界冠军的传承",
        en: "Colored-pencil illustration of six crowned chess pieces woven in a laurel wreath around a golden trophy, celebrating women's world champions",
      }),
    },
    whyStrongest: {
      heading: t({
        zh: "为什么朱迪特·波尔加被公认为史上最强女棋手？",
        en: "Why is Judit Polgár called the strongest female chess player ever?",
      }),
      paragraphs: [
        t({
          zh: "在国际象棋里，几乎所有顶级赛事都是男女同场的「公开赛」，并不存在「男子专属赛事」；另外国际棋联（FIDE）也单独设立了女子组比赛，用来鼓励更多女生参与。波尔加之所以被棋坛公认为史上最强，是因为她直接把标尺放在了公开赛的世界最顶层。",
          en: "In chess, top tournaments are open to everyone regardless of gender — there are no men-only events — while FIDE also runs separate women's competitions to encourage more girls and women to play. Polgár stands alone in history because she measured herself directly against the open world elite.",
        }),
        t({
          zh: "看几组至今无人打破的纪录就能明白她有多强：**2005 年 7 月**，她的国际棋联等级分达到生涯最高的 **2735 分**，至今仍是唯一跨越 2700 分超级特级大师门槛的女棋手；2004 至 2005 年间，她稳居公开世界排名前十，最高排到 **世界第 8**；从 1989 年 1 月（当时才 12 岁）一直到 2015 年 3 月，她连续 **26 年**蝉联女子等级分世界第一。",
          en: "A few records that still stand tell the story: in **July 2005**, she reached a peak FIDE rating of **2735**, remaining the only woman to cross the 2700 super-grandmaster mark; in 2004–2005 she reached **No. 8** in the overall world rankings; and from January 1989 (at age 12) until March 2015, she held the No. 1 women's rating for **26 consecutive years**.",
        }),
        t({
          zh: "她为什么不打女子世界冠军赛？其实她并非完全没下过女子赛——1988 年（12 岁）和 1990 年（14 岁），她和两位姐姐代表匈牙利出战女子奥林匹克团体赛，两次把苏联队拉下马夺得金牌。那之后她便再也没参加过女子专属赛事。她常说，女棋手只要同样认真训练、敢和最强的对手过招，完全可以站在同一张棋桌前竞争。2005 年 9 月，她成为史上唯一打进公开世界冠军赛八人决赛（阿根廷圣路易斯）的女棋手；2021 年入选世界国际象棋名人堂，2024 年 9 月更获颁国际棋联百年奖（FIDE 100 Award）「百年最佳女棋手」。",
          en: "Why did she skip the Women's World Championship? She did play two Women's Chess Olympiads alongside her sisters for Hungary — winning team gold in 1988 (age 12) and 1990 (age 14) — and never entered a women-only event again. She believed women could compete on equal terms if they trained just as seriously against the toughest opposition. In September 2005 she became the only woman to play in the eight-player FIDE World Chess Championship finals in San Luis, Argentina; she was inducted into the World Chess Hall of Fame in 2021 and received the FIDE 100 Award in September 2024 as the best female player of the past century.",
        }),
      ],
    },
    family: {
      heading: t({
        zh: "波尔加三姐妹是怎么练出来的？15 岁打破费舍尔纪录有多难？",
        en: "How did the Polgár sisters train — and how did Judit break Fischer's record at 15?",
      }),
      paragraphs: [
        t({
          zh: "朱迪特 1976 年 7 月 23 日生在匈牙利布达佩斯。她的父亲拉兹洛·波尔加（László Polgár）是一位教育心理学家，坚信「天才是培养出来的，而不是天生的」。他和妻子克拉拉决定在家教育三个女儿——大姐苏珊（Susan）、二姐索菲亚（Sofia）和小妹朱迪特，把国际象棋当作每天专注练习的主课，同时教她们外语和世界语。",
          en: "Judit was born on 23 July 1976 in Budapest, Hungary. Her father, László Polgár, was an educational psychologist who believed that “geniuses are made, not born.” Together with his wife Klára, he homeschooled their three daughters — Susan, Sofia, and Judit — using chess as their daily craft alongside languages and Esperanto.",
        }),
        t({
          zh: "这套家庭培养实验结出了惊人的成果：三姐妹全部成为国际象棋大师，大姐苏珊在 1991 年成为史上第三位女子特级大师，并在 1996 年夺得女子世界冠军；二姐索菲亚在 1989 年罗马公开赛连赢多位特级大师轰动棋坛；而从小在旁边「偷看」姐姐下棋的朱迪特，天赋和冲劲更是惊人。",
          en: "The family project produced remarkable results: all three sisters became chess masters. Eldest sister Susan became the third woman to earn the open Grandmaster title in 1991 and won the Women's World Championship in 1996; middle sister Sofia stunned the chess world with a runaway win against grandmasters in Rome in 1989; and youngest sister Judit, who first grew curious by watching her sisters train, went further than anyone had imagined.",
        }),
        t({
          zh: "1989 年 1 月，**12 岁**的朱迪特冲进国际棋联公开世界前 100 名（第 55 位）。**1991 年 12 月**，她赢得匈牙利全国冠军赛，以 **15 岁 4 个月零 28 天**拿到公开特级大师（GM）资格，一举打破了传奇棋王鲍比·费舍尔（15 岁 6 个月零 1 天）保持了整整 **33 年**的纪录。虽然之后 [国际象棋神童](/players/chess-prodigies) 们又把最年轻特级大师的年龄压进了 12 岁半，但波尔加至今仍是**历史上唯一打破男女总纪录的女棋手**。",
          en: "In January 1989, at **age 12**, Judit entered the FIDE overall top 100 (at No. 55). In **December 1991**, she won the Hungarian National Championship to qualify for the open Grandmaster (GM) title at **15 years, 4 months, and 28 days** — breaking Bobby Fischer's 33-year-old record (15 years, 6 months, 1 day) by about a month. Younger [chess prodigies](/players/chess-prodigies) have since pushed the mark under 12 and a half, yet Polgár remains the **only woman ever to hold the overall youngest-GM record**.",
        }),
      ],
      championsNoteTitle: t({
        zh: "她击败过 11 位世界冠军——包括卡斯帕罗夫和卡尔森",
        en: "11 world champions defeated — including Kasparov and Carlsen",
      }),
      championsNote: [
        t({
          zh: "在整个职业生涯里，波尔加在慢棋或快棋赛中先后击败过 **11 位**现任或前任国际象棋世界冠军：卡斯帕罗夫、卡尔森、卡尔波夫、克拉姆尼克、斯帕斯基、斯梅斯洛夫、托帕洛夫、阿南德、波诺马廖夫、哈利夫曼和卡西姆扎诺夫。",
          en: "Across classical and rapid play, Polgár defeated **11** current or former world champions: Garry Kasparov, Magnus Carlsen, Anatoly Karpov, Vladimir Kramnik, Boris Spassky, Vasily Smyslov, Veselin Topalov, Viswanathan Anand, Ruslan Ponomariov, Alexander Khalifman, and Rustam Kasimdzhanov.",
        }),
        t({
          zh: "除了 2002 年击败卡斯帕罗夫之外，**2012 年 11 月**在墨西哥城快棋赛上，已经 36 岁的波尔加执黑力克当时等级分 2848、高居世界第一的 **马格努斯·卡尔森（Magnus Carlsen）**，又一次证明了自己横跨两代棋王的顶尖实力。",
          en: "Ten years after beating Kasparov, in **November 2012** at a rapid tournament in Mexico City, a 36-year-old Polgár played Black and defeated reigning World No. 1 **Magnus Carlsen** (then rated 2848) — proving her firepower across two generations of champions.",
        }),
      ],
    },
    game: {
      heading: t({
        zh: "经典名局：2002 年波尔加怎么击败世界第一卡斯帕罗夫？",
        en: "Classic game: How did Judit Polgár beat World No. 1 Garry Kasparov in 2002?",
      }),
      paragraphs: [
        t({
          zh: "2002 年 9 月，莫斯科举行了星光熠熠的「俄罗斯对世界联队」快棋对抗赛（每方 25 分钟加每步 10 秒）。第 5 轮，26 岁的朱迪特·波尔加执白迎战当时高居世界第一、等级分 2838 的加里·卡斯帕罗夫。早些年卡斯帕罗夫曾轻视女子棋手，而在这盘棋之前，国际象棋历史上还**从来没有哪位女棋手在正式比赛里赢过现任世界第一**。",
          en: "In September 2002, Moscow hosted the star-studded Russia vs. Rest of the World rapid match (25 minutes plus 10 seconds per move). In Round 5, 26-year-old Judit Polgár had the White pieces against Garry Kasparov, the reigning World No. 1 rated 2838. Kasparov had once made dismissive remarks about women in chess, and **no female player had ever defeated a reigning World No. 1 in competitive play**.",
        }),
        t({
          zh: "卡斯帕罗夫执黑选了以坚固著称的西班牙开局柏林防御，第 8 回合双方就把皇后兑掉了——看起来像一盘平淡的残局。但波尔加一步步把黑王死死钉在棋盘中央，耐心地打开线路，让双车顺着开放路线杀进黑方腹地。第 30 回合 **30. Re6!** 切入六线后，黑方的防线开始全面松动；第 39 回合 **39. Rcc7** 把双车并排摆上七线（国际象棋里著名的「双车占七线」），黑方七线兵阵土崩瓦解（已少一兵且 a7 兵也守不住）、黑王无处可逃，卡斯帕罗夫在第 42 回合认输。这场胜利也帮助世界联队以 52 比 48 赢得对抗赛。",
          en: "Kasparov chose the rock-solid Berlin Defense in the Ruy Lopez, and queens came off as early as move 8 — usually a sign of a quiet endgame. Yet Polgár kept Kasparov's king stranded in the center, patiently pried open lines, and aimed both rooks at his camp. After **30. Re6!** invaded the sixth rank, Black's defense started to crumble; by **39. Rcc7** her rooks stood side by side on the seventh rank, and with his seventh-rank pawns collapsing (already a pawn down and about to lose a7) and his king trapped, Kasparov resigned on move 42. The win helped the Rest of the World take the match 52–48.",
        }),
      ],
      figureAlt: t({
        zh: "2002 年波尔加对卡斯帕罗夫第 30 回合前局面：白车准备切入 e6 发动入侵",
        en: "Polgár vs. Kasparov (2002) before move 30: White's rook prepares to invade on e6",
      }),
      figureCaption: t({
        zh: "第 30 回合前：皇后早早兑掉，但黑王还在中心，波尔加准备走出 30. Re6 抢占六线主动权。",
        en: "Before move 30: even without queens, Black's king is caught in the middle and Polgár is ready to invade with 30. Re6.",
      }),
      replayAlt: t({
        zh: "2002 年莫斯科快棋赛朱迪特·波尔加执白胜卡斯帕罗夫完整棋谱回放（共 42 回合）",
        en: "Interactive replay of Judit Polgár vs. Garry Kasparov, Moscow 2002 (42 moves, 1–0)",
      }),
      replayCaption: t({
        zh: "朱迪特·波尔加（白）胜 加里·卡斯帕罗夫（黑），莫斯科「俄罗斯对世界联队」快棋赛，2002 年 9 月（42 回合，1–0）。点击下方按钮也能从任意局面和电脑接着下。",
        en: "Judit Polgár (White) vs. Garry Kasparov (Black), Russia vs. Rest of the World rapid, Moscow, September 2002 (42 moves, 1–0). You can also continue against the computer from any position.",
      }),
      after: t({
        zh: "新手看这盘棋最容易学到一点：**哪怕皇后早就换掉了，只要把对手的王困在中间、让自己的车抢占开放路线和第七横线，照样能打出漂亮进攻。**想看更多经典对局，可以去 [世界名局合集](/games) 慢慢回放。",
        en: "A great takeaway for beginners: **even after queens are traded, trapping the opponent's king in the center and doubling rooks on open files and the seventh rank can win the game.** For more classics, browse our [famous games collection](/games).",
      }),
    },
    tryIt: {
      heading: t({
        zh: "试一试：走两步波尔加下过的精彩绝杀",
        en: "Try it: Two real checkmates from Judit Polgár's games",
      }),
      intro: t({
        zh: "波尔加不仅擅长残局缠斗，更以凌厉的弃子攻王闻名棋坛。下面两道题都来自她真实的国际比赛对局，已经用国际象棋引擎核对过——轮到你替波尔加走出制胜杀招！",
        en: "Polgár was just as famous for fearless king attacks as for endgame precision. Both puzzles below come from her real tournament games and have been checked with Stockfish — step into her shoes and find the winning checkmate!",
      }),
      puzzles: {
        "polgar-oviedo": {
          title: t({
            zh: "第 1 题：16 岁波尔加的牵制绝杀（一步杀）",
            en: "Puzzle 1: 16-year-old Polgár's pinned-pawn checkmate (mate in 1)",
          }),
          prompt: t({
            zh: "黑先，一步将死白王。",
            en: "Black to move and checkmate in 1.",
          }),
          intro: t({
            zh: "1992 年西班牙奥维耶多快棋赛，刚成为最年轻特级大师不久的朱迪特·波尔加执黑刚用弃车（22...Rxb3 23. axb3 Qxb3）砸开了白王的护盾。注意黑格象在 f6 悄悄钉住了白方的 b2 兵——现在轮到黑方，一步将死白王！",
            en: "At the 1992 Oviedo rapid tournament, shortly after becoming the youngest grandmaster in history, Judit Polgár (playing Black) just sacrificed her rook (22...Rxb3 23. axb3 Qxb3) to break open White's king shelter. Notice Black's bishop on f6 pinning the b2 pawn — find the mate in one!",
          }),
          alt: t({
            zh: "1992 年奥维耶多快棋赛波尔加执黑局面：白王在 a1、b2 兵被黑方 f6 象牵制，黑后在 b3，轮到黑方一步将死",
            en: "Rentero Lechuga vs. Judit Polgár (1992): White's king is on a1 with the b2 pawn pinned by Black's f6 bishop, Black's queen is on b3, Black to mate in one",
          }),
          hint: t({
            zh: "白方的 b2 兵正被你 f6 上的象钉死在斜线上，根本动不了——放心把黑后推到 a3 贴脸将军！",
            en: "White's b2 pawn is pinned to the king by your f6 bishop and cannot capture — slide your queen right next to the king on a3!",
          }),
          answer: t({
            zh: "**24...Qa3#**。看起来白方能用 b2 兵吃掉黑后，其实 b2 兵被黑方 f6 上的象死死 [牵制](/tactics/chess/pin) 在斜线上，一动就会露出 a1 的白王；同时 d3 的黑象封住了 b1 和 c2，白王无路可逃。",
            en: "**24...Qa3#**. It looks like the b2 pawn can capture the queen, but that pawn is [pinned](/tactics/chess/pin) to the a1 king by Black's bishop on f6, while the d3 bishop covers b1 and c2 — clean checkmate!",
          }),
        },
        "polgar-chilingirova": {
          title: t({
            zh: "第 2 题：12 岁波尔加弃后后的底线绝杀（两步杀）",
            en: "Puzzle 2: 12-year-old Polgár's back-rank finish after a queen sacrifice (mate in 2)",
          }),
          prompt: t({
            zh: "白先，两步将死黑王。",
            en: "White to move and checkmate in 2.",
          }),
          intro: t({
            zh: "1988 年希腊塞萨洛尼基女子奥赛（波尔加三姐妹帮匈牙利夺得金牌的那届比赛），**12 岁**的朱迪特执白对阵奇林吉罗娃，豪迈地走出弃后 **17. Qxf8+!**，黑方实战直接认输。假设黑王应以 **17...Kxf8** 吃掉白后，看看白方怎么两步将死黑王！",
            en: "At the 1988 Thessaloniki Chess Olympiad (where the Polgár sisters won gold for Hungary), **12-year-old** Judit sacrificed her queen with **17. Qxf8+!** against Pavlina Chilingirova, and Black resigned on the spot. Suppose Black captures with **17...Kxf8** — find White's unique mate in two!",
          }),
          alt: t({
            zh: "1988 年 12 岁波尔加对奇林吉罗娃局面：白方刚弃后，黑王在 f8，白象在 g5、白车在 e1，轮到白方两步将死",
            en: "12-year-old Judit Polgár vs. Chilingirova (1988): Black's king is on f8, White has a bishop on g5 and rook on e1, White to mate in two",
          }),
          hint: t({
            zh: "先用白象去 h6 将军，把黑王逼回角落 g8；然后把 e1 的白车一路冲上底线！",
            en: "First check with the bishop on h6 to push the king back to g8, then send your e1 rook all the way to the back rank!",
          }),
          answer: t({
            zh: "**18. Bh6+ Kg8 19. Re8#**。白象先去 h6 将军，黑王无路可走只能退回 g8；紧接着白车直冲 e8，正好有 h6 的白象看住退路，形成漂亮的底线绝杀。",
            en: "**18. Bh6+ Kg8 19. Re8#**. The bishop check on h6 forces the king back to g8, and the rook delivers a clean back-rank checkmate on e8 while the bishop seals off the escape squares.",
          }),
        },
      },
      hintLabel: t({ zh: "提示", en: "Hint" }),
      answerLabel: t({ zh: "答案", en: "Answer" }),
    },
    champions: {
      heading: t({
        zh: "除了波尔加，历史上还有哪些传奇女子世界冠军？",
        en: "Beyond Polgár: Who are the other legendary Women's World Champions?",
      }),
      intro: t({
        zh: "从 1927 年国际棋联设立女子世界冠军赛至今，近一百年里走出了三位不同时代的标杆群体：孤身闯入大师赛场的门契克、称霸苏联时期的两位格鲁吉亚传奇，以及 1991 年后开启中国时代的三代棋后。",
        en: "Since FIDE launched the Women's World Chess Championship in 1927, nearly a century of history has been shaped by three iconic eras: pioneer Vera Menchik, the Georgian titans of the Soviet era, and the Chinese champions who have led the game since 1991.",
      }),
      columns: {
        name: t({ zh: "棋手", en: "Player" }),
        years: t({ zh: "夺冠年份", en: "Championship years" }),
        titles: t({ zh: "夺冠次数", en: "Titles" }),
        highlight: t({ zh: "历史地位与亮点", en: "Why she is remembered" }),
      },
      rows: {
        menchik: {
          name: t({
            zh: "薇拉·门契克（Vera Menchik）",
            en: "Vera Menchik",
          }),
          years: t({
            zh: "1927–1944（1927、1930、1931、1933、1935、1937×2、1939）",
            en: "1927–1944 (1927, 1930, 1931, 1933, 1935, 1937×2, 1939)",
          }),
          titles: t({ zh: "8 次", en: "8 titles" }),
          highlight: t({
            zh: "史上首位女子世界冠军，在位 17 年未曾失手；同时是首位常年参加顶级公开大师赛的女棋手，击败过未来世界冠军尤伟等名将，棋坛戏称输给她的男大师加入了「门契克俱乐部」。",
            en: "The first and longest-reigning Women's World Champion (17 years unbeaten as champion), and the first woman to compete regularly in elite open tournaments — masters she defeated, including future World Champion Max Euwe, were jokingly inducted into the “Vera Menchik Club.”",
          }),
        },
        gaprindashvili: {
          name: t({
            zh: "诺娜·加普林达什维利（Nona Gaprindashvili）",
            en: "Nona Gaprindashvili",
          }),
          years: t({
            zh: "1962、1965、1969、1972、1975",
            en: "1962, 1965, 1969, 1972, 1975",
          }),
          titles: t({ zh: "5 次", en: "5 titles" }),
          highlight: t({
            zh: "来自格鲁吉亚的进攻型棋手，统治女子棋坛 16 年；**1978 年**成为历史上第一位获得国际棋联男女通用特级大师（GM）称号的女棋手。",
            en: "An aggressive Georgian attacking player who held the crown for 16 years; in **1978**, she became the first woman in history awarded the open FIDE Grandmaster (GM) title.",
          }),
        },
        chiburdanidze: {
          name: t({
            zh: "玛雅·齐布尔达尼泽（Maia Chiburdanidze）",
            en: "Maia Chiburdanidze",
          }),
          years: t({
            zh: "1978、1981、1984、1986、1988",
            en: "1978, 1981, 1984, 1986, 1988",
          }),
          titles: t({ zh: "5 次", en: "5 titles" }),
          highlight: t({
            zh: "1978 年以 **17 岁**击败加普林达什维利夺冠，保持「最年轻女子世界冠军」纪录长达 32 年；1984 年成为史上第二位女子特级大师，九次随队夺得女子奥赛金牌。",
            en: "Defeated Gaprindashvili in 1978 at **age 17**, holding the youngest Women's World Champion record for 32 years; became the second female GM in 1984 and won nine Women's Olympiad team golds.",
          }),
        },
        xieJun: {
          name: t({ zh: "谢军（Xie Jun）", en: "Xie Jun" }),
          years: t({
            zh: "1991、1993、1999、2000",
            en: "1991, 1993, 1999, 2000",
          }),
          titles: t({ zh: "4 次", en: "4 titles" }),
          highlight: t({
            zh: "1991 年在马尼拉击败齐布尔达尼泽，成为**亚洲及中国首位女子世界冠军**与亚洲首位女子特级大师，终结了苏联棋手长达 41 年的垄断；也是首位同时在对抗赛制和淘汰赛制下夺冠的棋手，2019 年入选世界国际象棋名人堂。",
            en: "Defeated Chiburdanidze in Manila in 1991 to end 41 years of Soviet dominance, becoming the **first Asian and Chinese Women's World Champion** and first Asian female GM; the first player to win under both match and knockout formats, and a 2019 World Chess Hall of Fame inductee.",
          }),
        },
        houYifan: {
          name: t({ zh: "侯逸凡（Hou Yifan）", en: "Hou Yifan" }),
          years: t({
            zh: "2010、2011、2013、2016",
            en: "2010, 2011, 2013, 2016",
          }),
          titles: t({ zh: "4 次", en: "4 titles" }),
          highlight: t({
            zh: "以 **14 岁 6 个月**成为史上最年轻的女子特级大师（GM），**16 岁**成为史上最年轻的女子世界冠军；2015 年 3 月等级分冲到 **2686 分**，高居女子历史第二，仅次于波尔加。",
            en: "Became the youngest female open GM ever at **14 years, 6 months** and the youngest Women's World Champion at **16**; reached **2686** in March 2015 — the second-highest rating by a woman in chess history, behind only Polgár.",
          }),
        },
        juWenjun: {
          name: t({ zh: "居文君（Ju Wenjun）", en: "Ju Wenjun" }),
          years: t({
            zh: "2018（5 月）、2018（11 月）、2020、2023、2025",
            en: "2018 (May), 2018 (Nov), 2020, 2023, 2025",
          }),
          titles: t({ zh: "5 次", en: "5 titles" }),
          highlight: t({
            zh: "现任五届女子世界冠军！2018 年首夺棋后桂冠后四次成功卫冕，包括 **2025 年 4 月**以 6½ 比 2½ 击败谭中怡拿下第五冠，追平加普林达什维利与齐布尔达尼泽的五冠纪录。",
            en: "The reigning five-time Women's World Champion: after first winning the crown in May 2018, she defended it four times — including a 6½–2½ win over Tan Zhongyi in **April 2025** — tying Gaprindashvili and Chiburdanidze with five titles.",
          }),
        },
      },
      noteTitle: t({
        zh: "为什么表里没有朱迪特·波尔加？",
        en: "Why isn't Judit Polgár in the Women's World Champions table?",
      }),
      note: [
        t({
          zh: "因为朱迪特从未参加过女子世界冠军赛，她把全部精力都放在了公开赛场。有趣的是，她的**大姐苏珊·波尔加**参加了 1996 年女子世界冠军对抗赛并击败谢军夺冠，让波尔加家族同样把名字刻进了女子世界冠军史册。",
          en: "Because Judit chose never to enter the Women's World Championship, focusing entirely on open competition. Her **eldest sister Susan Polgár** did compete and won the Women's World Championship in 1996, putting the Polgár family name on that trophy as well.",
        }),
      ],
    },
    lessons: {
      heading: t({
        zh: "学棋的孩子，能从波尔加身上学到哪 3 件事？",
        en: "What 3 lessons can young players learn from Judit Polgár?",
      }),
      intro: t({
        zh: "普通家庭不需要复制波尔加家的全职练棋，但她在棋盘内外留下的三种态度，对每一个正在学棋的孩子和家长都很受用。",
        en: "No family needs to turn chess into a full-time homeschool project — yet three habits from Judit Polgár's career can help any young player enjoy the game and grow faster.",
      }),
      items: {
        ceiling: {
          title: t({
            zh: "1. 别提前给自己设限",
            en: "1. Don't set an early ceiling",
          }),
          badge: t({
            zh: "敢和更强的对手下",
            en: "Welcome tougher opponents",
          }),
          text: t({
            zh: "波尔加从小就不相信「女生下不过男生」的偏见。孩子学棋时也一样：输给更强的对手并不可怕，每一盘让你动脑筋的棋，都在悄悄拉高你的上限。",
            en: "Polgár refused to accept the idea that girls could not match the strongest players. For kids learning chess, losing to a stronger opponent is never wasted — tough games stretch your thinking the fastest.",
          }),
        },
        tactics: {
          title: t({
            zh: "2. 敢于进攻，更要算清每一步",
            en: "2. Attack boldly, calculate carefully",
          }),
          badge: t({ zh: "每天练几道小战术", en: "Build tactical vision" }),
          text: t({
            zh: "波尔加最让世界冠军头疼的，是她敏锐的弃子和战术嗅觉——那来自每天大量的战术题积累。想练出这种眼光，可以从 [国际象棋基础战术](/tactics/chess) 和每天几道 [每日一题](/puzzles) 开始。",
            en: "World champions feared Polgár's sharp sacrifices and tactical eye, built through years of daily puzzle solving. You can train the same habit with our [chess tactics guide](/tactics/chess) and a few [daily puzzles](/puzzles).",
          }),
        },
        joy: {
          title: t({
            zh: "3. 把热爱留在输赢之外",
            en: "3. Keep the joy beyond trophies",
          }),
          badge: t({
            zh: "让棋盘变成游乐场",
            en: "Make the board a playground",
          }),
          text: t({
            zh: "2014 年退役后，波尔加担任过匈牙利国家男队主教练，还创办了波尔加国际象棋基金会和全球国际象棋节，把棋盘变成孩子的「国际象棋宫殿（Chess Palace）」游戏课堂。对孩子来说，长期喜欢下棋远比一时的输赢更珍贵。",
            en: "After retiring in 2014, Polgár coached Hungary's national men's team and founded the Judit Polgár Chess Foundation and Global Chess Festival, turning chess into a playful learning world for kids. Loving the game lasts much longer than any single trophy.",
          }),
        },
      },
    },
    quick: [
      {
        q: t({
          zh: "史上最强的女子国际象棋手是谁？",
          en: "Who is the best female chess player of all time?",
        }),
        a: t({
          zh: "匈牙利特级大师朱迪特·波尔加（Judit Polgár）。她是历史上唯一突破 2700 分（最高 2735 分）、进入公开世界排名前十（最高第 8 名）并连续 26 年稳居女子世界第一的棋手，2024 年获国际棋联评为百年最佳女棋手。",
          en: "Hungary's Judit Polgár. She is the only woman in chess history to cross 2700 (peaking at 2735), break into the world top 10 (reaching No. 8), and hold the women's No. 1 spot for 26 consecutive years. FIDE named her the best female player of the past 100 years in 2024.",
        }),
      },
      {
        q: t({
          zh: "为什么朱迪特·波尔加从未拿过女子世界冠军？",
          en: "Why did Judit Polgár never win the Women's World Championship?",
        }),
        a: t({
          zh: "因为她主动选择不参加女子世界冠军赛。除了 1988 年和 1990 年和姐姐代表匈牙利参加女子奥赛并两次夺金外，她整个职业生涯都只参加男女同场的公开赛事，并在 2005 年打进了公开世界冠军赛决赛阶段。",
          en: "Because she chose never to enter it. Apart from winning two Women's Olympiad gold medals for Hungary with her sisters in 1988 and 1990, she competed exclusively in open tournaments — and qualified for the open World Chess Championship finals in 2005.",
        }),
      },
      {
        q: t({
          zh: "波尔加赢过卡斯帕罗夫和卡尔森吗？",
          en: "Did Judit Polgár ever beat Garry Kasparov or Magnus Carlsen?",
        }),
        a: t({
          zh: "两位都赢过。2002 年 9 月在莫斯科快棋赛上，她执白击败了当时世界第一卡斯帕罗夫（史上首次有女棋手击败现任世界第一）；2012 年 11 月在墨西哥城快棋赛上，她又执黑击败了当时世界第一卡尔森。",
          en: "Yes, both. In September 2002 she beat reigning World No. 1 Garry Kasparov in rapid chess in Moscow — the first time a woman beat a reigning World No. 1 in competitive play — and in November 2012 she defeated reigning World No. 1 Magnus Carlsen in rapid chess in Mexico City.",
        }),
      },
      {
        q: t({
          zh: "现任女子国际象棋世界冠军是谁？",
          en: "Who is the current Women's World Chess Champion?",
        }),
        a: t({
          zh: "中国特级大师居文君。她在 2018 年 5 月首夺女子世界冠军，随后在 2018 年 11 月、2020 年、2023 年和 2025 年 4 月四次成功卫冕，成为五届女子世界冠军。",
          en: "China's Ju Wenjun. She first won the Women's World Championship in May 2018 and defended it four times — in November 2018, 2020, 2023, and April 2025 — to become a five-time champion.",
        }),
      },
      {
        q: t({
          zh: "除了波尔加，历史上等级分最高的女棋手是谁？",
          en: "Who is the second-highest-rated female chess player in history?",
        }),
        a: t({
          zh: "中国四届女子世界冠军侯逸凡。她在 2015 年 3 月国际棋联等级分达到 2686 分，终结了波尔加连续 26 年的女子世界第一纪录并此后长期稳居女子世界第一逾十年，也是史上最年轻的女子特级大师（14 岁 6 个月）与最年轻女子世界冠军（16 岁）。",
          en: "China's four-time Women's World Champion Hou Yifan. She reached a peak FIDE rating of 2686 in March 2015 — ending Polgár's 26-year run and holding the women's No. 1 spot for over a decade — and holds the records for youngest female GM (14 years, 6 months) and youngest Women's World Champion (16).",
        }),
      },
    ],
    sources: {
      heading: t({ zh: "资料来源", en: "Sources" }),
      intro: t({
        zh: "这一页的人物年份、等级分、排名与女子世界冠军夺冠次数均至少对照了下面两个来源；2002 年波尔加对卡斯帕罗夫完整棋谱与两道「试一试」杀题均用走法生成器和 Stockfish 核对过。",
        en: "Years, ratings, rankings, and Women's World Championship title counts on this page were checked against at least two of the sources below. Polgár vs. Kasparov (2002) and both puzzles were verified with our rules engine and Stockfish.",
      }),
    },
    next: {
      heading: t({ zh: "接下来看什么", en: "What to read next" }),
      paragraphs: [
        t({
          zh: "想看包括波尔加在内的少年天才故事？去读 [国际象棋神童与最年轻特级大师](/players/chess-prodigies)；喜欢犀利进攻与弃子艺术，也可以看 [米哈伊尔·塔尔](/players/mikhail-tal) 和 19 世纪天才 [保罗·莫菲](/players/paul-morphy)；想关注最新世界棋王之争，看 [2026 国际象棋世界冠军赛](/players/world-chess-championship-2026)。",
          en: "Want more stories of young prodigies, including Judit Polgár at 15? Read [chess prodigies and youngest grandmasters](/players/chess-prodigies), meet attacking legends [Mikhail Tal](/players/mikhail-tal) and [Paul Morphy](/players/paul-morphy), or follow the latest open title match in [World Chess Championship 2026](/players/world-chess-championship-2026).",
        }),
        t({
          zh: "想自己练战术、学进攻？可以逛逛 [国际象棋基础战术](/tactics/chess) 和 [世界名局合集](/games)，或者带孩子从 [少儿国际象棋入门](/chess-for-kids)、[国际象棋入门课](/learn/chess) 开始，再到 [人机对战](/ai) 试试身手。",
          en: "Ready to practice attacking chess yourself? Explore [chess tactics](/tactics/chess) and our [famous games collection](/games), start gently with [chess for kids](/chess-for-kids) or the [chess lesson](/learn/chess), and test your skills when you [play the computer](/ai).",
        }),
      ],
    },
  },
} satisfies Dictionary;

export default juditPolgarPage;
