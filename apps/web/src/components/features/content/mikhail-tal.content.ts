import { type Dictionary, t } from "intlayer";

/**
 * /players/mikhail-tal 米哈伊尔·塔尔：「里加魔术师」与弃子攻杀艺术
 * (project threads/93.md). Written for kids learning chess, parents, and
 * beginners. Historical facts checked against at least two sources (World
 * Chess Hall of Fame, Chess.com, Wikipedia, Wikiquote, PGN Mentor); Botvinnik–
 * Tal 1960 Game 6, Tal–Smyslov 1959 Candidates, and both 「试一试」 puzzles
 * verified with Stockfish (threads/93.md).
 * Data: src/content/players/mikhail-tal.ts.
 */
const mikhailTalPage = {
  key: "mikhail-tal-page",
  content: {
    meta: {
      title: t({
        zh: "米哈伊尔·塔尔：里加魔术师与弃子攻杀",
        en: "Mikhail Tal: Magician from Riga & Games",
      }),
      description: t({
        zh: "认识「里加魔术师」、第 8 届国际象棋世界冠军米哈伊尔·塔尔：详解真弃子与战术弃子的区别，附 1959 年弃后名局完整回放与两道塔尔风格攻杀题。",
        en: "Meet Mikhail Tal, the Magician from Riga and 8th World Chess Champion: why he sacrificed pieces, a 1959 Smyslov game replay, and 2 puzzles.",
      }),
      ogAlt: t({
        zh: "米哈伊尔·塔尔：里加魔术师与国际象棋弃子攻杀棋盘讲解",
        en: "Mikhail Tal: the Magician from Riga and chess sacrifices on the board",
      }),
    },
    title: t({
      zh: "米哈伊尔·塔尔：「里加魔术师」与弃子攻杀艺术",
      en: "Mikhail Tal: the Magician from Riga and the art of the sacrifice",
    }),
    lead: t({
      zh: "**米哈伊尔·塔尔（Mikhail Tal，1936–1992）是国际象棋第 8 届世界冠军，来自拉脱维亚首都里加。他被称为「里加魔术师」（The Magician from Riga），因为他在棋盘上总能走出让人意想不到的弃子攻杀——看似白白送掉一匹马、一只车甚至皇后，却在几步之后把对手的王围得水泄不通。**这一页会用新手也能听懂的话，讲清楚「为什么少一个子反而能赢」，带你完整回放他 1959 年弃后击败前世界冠军斯梅斯洛夫的名局，再亲手走出两道塔尔的经典杀招。",
      en: "**Mikhail Tal (1936–1992) was the eighth World Chess Champion, born in Riga, Latvia. Chess fans call him “the Magician from Riga” because of his fearless piece sacrifices — giving up a knight, a rook, or even his queen to tear open the enemy king's shelter.** This guide explains in plain language why giving away material can actually help you win, replays Tal's thrilling 1959 queen-sacrifice victory over former World Champion Vasily Smyslov, and lets you try two real Tal tactics yourself.",
    }),
    art: {
      hat: t({
        zh: "彩铅手绘插图：倾斜的深棕色魔术师高帽系着红丝带，帽口飞出星光与活跃的白马白皇后，呼应里加魔术师美誉",
        en: "Colored-pencil illustration of a magician's top hat bursting with golden stars as a spirited white knight and queen leap out",
      }),
      forest: t({
        zh: "彩铅手绘插图：一盏暖黄色铜提灯照亮幽深彩铅松林里蜿蜒的黑白棋格小路，呼应深入幽暗森林的经典比喻",
        en: "Colored-pencil illustration of a glowing golden brass lantern lighting a winding checkered path through a cozy pine forest",
      }),
      scale: t({
        zh: "彩铅手绘插图：金色天平一端托着一只小木车，另一端因闪亮王冠与红金进攻火花而沉下，比喻弃子换取主动权",
        en: "Colored-pencil illustration of a golden balance scale where a small rook is outweighed by a radiant crown and attacking sparks",
      }),
    },
    story: {
      heading: t({
        zh: "米哈伊尔·塔尔是谁？从里加少年到 23 岁世界冠军",
        en: "Who was Mikhail Tal? From Riga to World Champion at 23",
      }),
      paragraphs: [
        t({
          zh: "1936 年 11 月 9 日，米哈伊尔·塔尔出生在拉脱维亚的里加。他从小热爱阅读、记忆力惊人，七八岁跟着父亲和里加少年宫的老师学棋后，很快就迷上了把局面搅得热火朝天的进攻型下法。不到二十岁，他已经从队里的最后一台一路冲到拉脱维亚冠军。",
          en: "Mikhail Tal was born in Riga, Latvia, on 9 November 1936. A lively reader with a sharp memory, he learned chess as a boy and quickly fell in love with bold, imaginative attacks. Within a few years he climbed from the bottom board of his youth team to become Latvian Champion.",
        }),
        t({
          zh: "1957 年，年仅 20 岁的塔尔在高手云集的苏联全国锦标赛中夺冠，国际棋联破格直接授予他特级大师（GM）称号。短短三年后，1960 年他在莫斯科以 **12.5 比 8.5** 击败老牌世界冠军米哈伊尔·鲍特维尼克，以 **23 岁** 成为当时史上最年轻的世界冠军——这项纪录一直保持了 25 年，直到 1985 年才被 22 岁的卡斯帕罗夫打破（如今纪录属于 2024 年 18 岁夺冠的古克什，更多少年传奇可以看[国际象棋神童](/players/chess-prodigies)）。",
          en: "In 1957, at just 20 years old, Tal won the fierce USSR Championship and FIDE awarded him the Grandmaster title on the spot. Only three years later, in Moscow in 1960, he defeated reigning champion Mikhail Botvinnik **12½–8½** to become the **8th World Chess Champion** at age **23** — the youngest in history at the time, a record that stood for 25 years until Garry Kasparov won at 22 in 1985 (and later Gukesh Dommaraju at 18 in 2024; meet them on our [chess prodigies](/players/chess-prodigies) page).",
        }),
        t({
          zh: "1961 年复赛，准备极其充分的鲍特维尼克以 13 比 8 夺回王冠。此后几十年里，塔尔一直受到健康问题的困扰，但他从不找借口，也从未放弃对国际象棋的热爱：他一生六次夺得苏联全国冠军、八次代表苏联出战国际象棋奥林匹克团体赛并全部拿下团体金牌，还在 1973 至 1974 年创造了惊人的 **95 盘正式比赛不败纪录**，直到 1988 年 51 岁时仍力压卡斯帕罗夫和卡尔波夫夺得世界超快棋锦标赛冠军。",
          en: "In the 1961 rematch, a superbly prepared Botvinnik won the crown back 13–8. Although Tal faced lifelong health struggles, he never made excuses and never lost his joy at the board: he won a record-tying six Soviet Championships, earned eight team gold medals at the Chess Olympiad, put together an astonishing **95-game unbeaten streak** in 1973–1974, and even won the 1988 World Blitz Championship at age 51 ahead of Kasparov and Karpov.",
        }),
      ],
      columns: {
        year: t({ zh: "年份", en: "Year" }),
        event: t({ zh: "里程碑", en: "Milestone" }),
        note: t({ zh: "发生了什么", en: "What happened" }),
      },
      rows: {
        birth: {
          year: t({ zh: "1936", en: "1936" }),
          event: t({ zh: "出生于里加", en: "Born in Riga" }),
          note: t({
            zh: "11 月 9 日生于拉脱维亚里加，小名「米沙」（Misha），后来获称「里加魔术师」。",
            en: "Born 9 November in Riga, Latvia; nicknamed “Misha,” and later “the Magician from Riga.”",
          }),
        },
        ussr57: {
          year: t({ zh: "1957", en: "1957" }),
          event: t({
            zh: "首夺苏联冠军并获 GM",
            en: "First USSR title & GM",
          }),
          note: t({
            zh: "20 岁夺得苏联全国锦标赛冠军，成为当时最年轻的苏联冠军，国际棋联同年授予特级大师称号。",
            en: "Won the USSR Championship at age 20 (youngest at the time) and was awarded the Grandmaster title by FIDE.",
          }),
        },
        candidates59: {
          year: t({ zh: "1959", en: "1959" }),
          event: t({
            zh: "赢下候选人赛",
            en: "Won the Candidates",
          }),
          note: t({
            zh: "在南斯拉夫候选人赛 28 轮豪取 20 分（16 胜 8 和 4 负），包括对 16 岁费舍尔的 4 战全胜。",
            en: "Scored 20/28 (+16 −4 =8) in Yugoslavia, including a 4–0 sweep against 16-year-old Bobby Fischer.",
          }),
        },
        wcc60: {
          year: t({ zh: "1960", en: "1960" }),
          event: t({
            zh: "第 8 届世界冠军",
            en: "8th World Champion",
          }),
          note: t({
            zh: "在莫斯科以 12.5–8.5（6 胜 2 负 13 和）击败鲍特维尼克，23 岁登顶世界棋王。",
            en: "Defeated Mikhail Botvinnik 12½–8½ (+6 −2 =13) in Moscow at age 23 to claim the world crown.",
          }),
        },
        rematch61: {
          year: t({ zh: "1961", en: "1961" }),
          event: t({
            zh: "世界冠军复赛",
            en: "Championship rematch",
          }),
          note: t({
            zh: "复赛 8–13 不敌鲍特维尼克，但塔尔坦然称赞对手的备战，此后继续活跃世界一线三十年。",
            en: "Lost the return match 8–13 to Botvinnik, credited his rival's preparation, and remained a feared elite player for decades.",
          }),
        },
        streak73: {
          year: t({ zh: "1973–1974", en: "1973–1974" }),
          event: t({
            zh: "95 盘不败纪录",
            en: "95-game unbeaten streak",
          }),
          note: t({
            zh: "1973 年 10 月至 1974 年 10 月连续 95 盘正式比赛不败（46 胜 49 和），刷新了自己此前 86 盘的纪录；该纪录保持逾 40 年，后由丁立人（100 盘）与卡尔森（125 盘）超越。",
            en: "Went 95 competitive games without a loss (46 wins, 49 draws) from October 1973 to October 1974, breaking his own 86-game streak — a mark that stood for over 40 years until Ding Liren (100) and Magnus Carlsen (125).",
          }),
        },
        blitz88: {
          year: t({ zh: "1988", en: "1988" }),
          event: t({
            zh: "世界超快棋冠军",
            en: "World Blitz Champion",
          }),
          note: t({
            zh: "51 岁在加拿大圣约翰夺得世界超快棋锦标赛冠军，同场对手包括卡斯帕罗夫和卡尔波夫。",
            en: "Won the World Blitz Championship in Saint John, Canada at age 51 in a field featuring Kasparov and Karpov.",
          }),
        },
      },
      quoteTitle: t({
        zh: "关于塔尔名言的史实说明",
        en: "A quick fact-check on Tal's famous quotes",
      }),
      quoteNote: [
        t({
          zh: "很多棋书和文章里流传着一句极具画面感的话：「**你必须把对手带进一片幽深漆黑的森林，在那里 2 + 2 = 5，而走出来的路只够一个人通过。**」这句话非常传神地概括了塔尔的风格（例如 2012 年米勒与施托尔策合著的《米哈伊尔·塔尔的魔术与战术》就引用过它），但目前在塔尔本人的著作中并未找到确切的一手出处，属于棋坛广为流传的「归于塔尔名下的说法」。",
          en: "You may have heard a vivid saying often attributed to Tal: **“You must take your opponent into a deep, dark forest where 2 + 2 = 5, and the path leading out is only wide enough for one.”** It captures his style wonderfully (and appears in books such as Karsten Müller and Raymund Stolze's *The Magic and Tactics of Mikhail Tal*, 2012), but historians have not confirmed it in Tal's own writings — so it is best treated as a widely circulated attribution.",
        }),
        t({
          zh: "而在塔尔本人撰写的自传《米哈伊尔·塔尔的生平与对局》（*The Life and Games of Mikhail Tal*）中，他确实亲笔写下过一句同样热血的话：「**执白下棋如果一开始就想求和，在某种程度上简直是对国际象棋的犯罪。**」",
          en: "What Tal *did* definitely write in his own autobiography, *The Life and Games of Mikhail Tal*, is just as spirited: **“To play for a draw, at any rate with White, is to some degree a crime against chess.”**",
        }),
      ],
    },
    sacrifices: {
      heading: t({
        zh: "塔尔为什么总爱「弃子」？真弃子与战术弃子的区别",
        en: "Why did Tal love sacrifices? Real vs. tactical sacrifices",
      }),
      paragraphs: [
        t({
          zh: "刚开始学国际象棋时，老师都会教你背[棋子价值表](/chess-piece-values)：兵 1 分、马和象 3 分、车 5 分、后 9 分。照这个算法，白白送掉一匹 3 分的马或者 9 分的皇后，岂不是亏大了？",
          en: "When you first learn chess, you memorize [chess piece values](/chess-piece-values): pawn 1, knight and bishop 3, rook 5, queen 9. By that math, giving away a 3-point knight or a 9-point queen looks like a terrible mistake.",
        }),
        t({
          zh: "塔尔看棋的秘密在于：**只有真正参与战斗的棋子才算数！**如果对手的车、象还睡在底线没出来，而你用弃掉一个子的代价，瞬间打开线路、抢到先手（主动权），把自己的后、车、马、象全部压到对方王的门口——虽然账面上你少一个子，但在真正的战场上，你是「多打少」。",
          en: "Tal's secret was simple: **pieces only count when they are actually playing!** If three of your opponent's pieces are still asleep on the back rank, giving up one piece to rip open lines and grab the initiative can mean you are attacking their king with *more* active pieces than they have defending it.",
        }),
        t({
          zh: "国际象棋里把弃子分成两种：**假弃子（战术弃子）**和**真弃子（场面弃子）**。新手先学会第一种，再欣赏第二种，就不会把「弃子」误解成「乱送子」：",
          en: "Chess coaches divide sacrifices into two kinds: **tactical (pseudo) sacrifices** and **real (intuitive) sacrifices**. Learning the difference keeps daring attacks from turning into blunders:",
        }),
      ],
      columns: {
        aspect: t({ zh: "对比项", en: "What to compare" }),
        tactical: t({
          zh: "假弃子（战术弃子）",
          en: "Tactical (pseudo) sacrifice",
        }),
        real: t({
          zh: "真弃子（场面弃子）",
          en: "Real (intuitive) sacrifice",
        }),
      },
      rows: {
        goal: {
          aspect: t({ zh: "核心目的", en: "Main goal" }),
          tactical: t({
            zh: "几步之内就能靠强制手段将死对手，或者把子力连本带利赢回来。",
            en: "Force checkmate or win the material back with interest within a few moves.",
          }),
          real: t({
            zh: "换取长期的主动权、开放线路和混乱局面，不一定马上有必杀。",
            en: "Trade material for long-term initiative, open lines, and a chaotic attack with no immediate forced win.",
          }),
        },
        payoff: {
          aspect: t({ zh: "多久见效", en: "How fast it pays off" }),
          tactical: t({
            zh: "非常快，通常 2–5 步就能看到明确结果。",
            en: "Fast — usually pays off clearly within 2 to 5 moves.",
          }),
          real: t({
            zh: "较慢，往往要缠斗十几步，不断给对手出难题。",
            en: "Slower — the pressure can last 10 or more moves, forcing the defender to solve puzzle after puzzle.",
          }),
        },
        calculation: {
          aspect: t({ zh: "怎么验证", en: "How to check it" }),
          tactical: t({
            zh: "可以一步一步算清：每步将军、吃子、[双攻（捉双）](/tactics/chess/fork)都有确切答案。",
            en: "You can calculate every forcing check, capture, and [fork](/tactics/chess/fork) to the end.",
          }),
          real: t({
            zh: "分支太多，人类很难算到头，更多依靠直觉、进攻感觉和实战压力。",
            en: "Too many branches to calculate to the end — relies on intuition, piece activity, and practical pressure.",
          }),
        },
        example: {
          aspect: t({ zh: "塔尔代表作", en: "Classic Tal example" }),
          tactical: t({
            zh: "1959 年对斯梅斯洛夫的 **19.Qxf7!**（下方完整回放）与对本科的 **30.Rh8+!**。",
            en: "**19.Qxf7!** vs. Smyslov (1959, replayed below) and **30.Rh8+!** vs. Benko (1959).",
          }),
          real: t({
            zh: "1960 年世界冠军赛第 6 局对鲍特维尼克的 **21...Nf4!?**（见下方棋图）。",
            en: "**21...Nf4!?** vs. Botvinnik in Game 6 of the 1960 World Championship (diagram below).",
          }),
        },
        beginners: {
          aspect: t({ zh: "适合新手学吗？", en: "Good for beginners?" }),
          tactical: t({
            zh: "**非常适合！**能直接锻炼[基础战术](/tactics/chess)和算棋习惯。",
            en: "**Yes — start here!** It directly trains [chess tactics](/tactics/chess) and clean calculation.",
          }),
          real: t({
            zh: "**先欣赏、少硬搬。**等算清基本战术再尝试，避免变成无脑送子。",
            en: "**Admire first, copy carefully.** Build solid tactical habits before trying purely intuitive sacrifices.",
          }),
        },
      },
      figureAlt: t({
        zh: "1960 年世界冠军赛第 6 局鲍特维尼克对塔尔第 21 回合黑方走 21...Nf4 弃马前的局面，箭头从 h5 指向 f4",
        en: "Botvinnik vs. Tal, 1960 World Championship Game 6, right before Black's knight sacrifice 21...Nf4, with an arrow from h5 to f4",
      }),
      figureCaption: t({
        zh: "1960 年世界冠军赛第 6 局：塔尔执黑走到这里，果断把 h5 的马跳进 f4（21...Nf4!?），白送一匹马撕开白王防线。",
        en: "1960 World Championship Game 6: Tal (Black) leaps into f4 with 21...Nf4!?, sacrificing a full knight to rip open White's kingside.",
      }),
      after: t({
        zh: "这步 **21...Nf4!?** 是国际象棋史上最著名的「真弃子」之一：当时莫斯科赛场里的观众看得太过激动，掌声和议论声大到裁判不得不把两位棋手请到后台房间继续下完这盘棋。塔尔后来幽默地评价这步棋「之所以好，是因为其他走法都不太行」。用今天的 Stockfish 复盘，白方其实在第 25 回合有一条极难发现的防守路（25.Bxf3!）可以保住优势；但在真正的赛场钟声下，连以冷静著称的世界冠军鲍特维尼克也走出了失误（25.Rxb2?），瞬间被塔尔掀翻。这就是塔尔式真弃子的魔力——**他把最难的防守考题，留给了时钟滴答作响的对手。**",
        en: "That move — **21...Nf4!?** — is one of the most famous real sacrifices in chess history. The Moscow crowd grew so excited that the arbiters had to move both players to a quiet back room to finish the game! Tal later joked that the move was “good, in that all other continuations are bad.” Modern Stockfish reveals that White actually had a narrow, computer-like defense four moves later (25.Bxf3!) to stay on top — yet under real tournament clock pressure, even the famously methodical Botvinnik stumbled with 25.Rxb2? and lost. That was Tal's magic: **giving his opponent the hardest test in the room while the clock was ticking.**",
      }),
    },
    game: {
      heading: t({
        zh: "塔尔最值得新手回放的攻杀名局是哪一盘？",
        en: "Which Tal game should beginners replay first?",
      }),
      paragraphs: [
        t({
          zh: "如果想亲眼感受「里加魔术师」怎么把大胆想象和精准计算合二为一，最适合新手从头看到尾的短局，是 **1959 年候选人赛第 8 轮，米哈伊尔·塔尔执白胜前世界冠军瓦西里·斯梅斯洛夫（26 回合）**。",
          en: "To see how the Magician from Riga combined wild imagination with razor-sharp calculation, the best short game for beginners to replay from move 1 is **Mikhail Tal vs. former World Champion Vasily Smyslov, 1959 Candidates Tournament (Round 8, Bled, 26 moves)**.",
        }),
        t({
          zh: "这盘棋的节奏像过山车一样痛快：塔尔先用王车长易位把所有大子指向黑王，第 14 回合（**14.Qh4!**）直接不管白格象、主动弃象引诱黑后跑去边路贪吃；随后白方马和后双双杀到黑王身边。经 Stockfish 逐手核验，从第 14 回合到第 18 回合，双方每一手都走得惊人精准、局面完全均势——直到黑方在第 18 回合下出看似自然的 **18...Nf6?**（电脑指出本来需要走 18...Bc7 苦守），塔尔立刻抓住了那个决定胜负的瞬间！",
          en: "The game races along like a roller coaster. Tal castles queenside, aims every piece at Black's king, and on move 14 (**14.Qh4!**) leaves his bishop hanging to lure Black's queen away from the defense. Checked move by move with Stockfish, both sides played remarkably accurate chess from moves 14 to 18, keeping the battle dead even — until Black played the natural-looking **18...Nf6?** (missing the defensive 18...Bc7), handing Tal the exact tactical opening he had been waiting for.",
        }),
      ],
      figureAlt: t({
        zh: "1959 年候选人赛塔尔对斯梅斯洛夫第 19 回合白方走 19.Qxf7 弃后前的局面，箭头从 h5 指向 f7",
        en: "Tal vs. Smyslov, 1959 Candidates Tournament, right before White's queen sacrifice 19.Qxf7!, with an arrow from h5 to f7",
      }),
      figureCaption: t({
        zh: "第 19 回合：黑方刚走 18...Nf6?，塔尔立刻亮出全场唯一制胜招——19.Qxf7!! 主动弃后！",
        en: "Move 19: right after 18...Nf6?, Tal unleashes the only winning move on the board — the queen sacrifice 19.Qxf7!!",
      }),
      replayAlt: t({
        zh: "1959 年候选人赛塔尔对斯梅斯洛夫 26 回合完整交互棋盘回放",
        en: "Interactive 26-move replay board of Mikhail Tal vs. Vasily Smyslov (1959 Candidates)",
      }),
      replayCaption: t({
        zh: "米哈伊尔·塔尔 执白胜 瓦西里·斯梅斯洛夫，1959 年候选人赛（布莱德），26 回合（1–0）。点击步数回放，或点下方按钮从任意局面和电脑接着下。",
        en: "Mikhail Tal (White) vs. Vasily Smyslov (Black), 1959 Candidates Tournament (Bled), 26 moves (1–0). Step through the moves or click below to play on against the computer from any position.",
      }),
      after: t({
        zh: "为什么 **19.Qxf7!!** 让前世界冠军斯梅斯洛夫无计可施？因为黑车如果立刻吃后（19...Rxf7），就会离开底线让 d8 失守，白方直接走 **20.Rxd8+!** 即可三步底线绝杀（20...Ne8 21.Rxe8+ Rf8 22.Rxf8#）。实战中斯梅斯洛夫不敢立刻吃后，只好先用 **19...Qa1+ 20.Kd2** 把皇后躲开一步再吃白后（**20...Rxf7**），却正好撞上塔尔早就准备好的 **21.Nxf7+ Kg8 22.Rxa1**——白马吃车带将军抢到先手，让 a1 黑后没空逃跑，白方不仅吃回皇后，还用马换掉黑车并顺手赢回一兵，净赚半子（一车换一象的优势）！从第 19 回合到第 22 回合，双方的每一手都是 Stockfish 的第一推荐着法。走到第 26 回合 **26.Bd4**，黑方大势已去，斯梅斯洛夫认输。想看更多经典的弃子短局，还可以翻看[国际象棋名局赏析](/games)。",
        en: "Why was **19.Qxf7!!** unstoppable? If Black's rook captures the queen immediately (19...Rxf7), it abandons the back rank and White forces checkmate in 3 with **20.Rxd8+! Ne8 21.Rxe8+ Rf8 22.Rxf8#**. Smyslov instead tried **19...Qa1+ 20.Kd2 Rxf7**, hoping to save his own queen first, but ran straight into Tal's calculated reply: **21.Nxf7+ Kg8 22.Rxa1**! Capturing the rook with check gains a vital tempo so Black's queen on a1 has no time to escape — White wins the queen right back and emerges ahead a full exchange in a completely winning endgame. Stockfish confirms every single move from 19.Qxf7 to 22...Kxf7 was the engine's top choice for both sides. After **26.Bd4**, Smyslov resigned. For more classic attacking miniatures, browse our [famous games collection](/games).",
      }),
    },
    tryIt: {
      heading: t({
        zh: "试一试：走出塔尔式的弃子攻杀！",
        en: "Try it: find two Tal-style sacrifices",
      }),
      intro: t({
        zh: "下面两道题都来自塔尔在 **1959 年候选人赛** 的真实对局——正是那届比赛把他送上了世界冠军赛的舞台。两道题都由你执白先走，也经过 Stockfish 严格验证：别害怕送出大子，先算清将军、吃子和强制应手！",
        en: "Both puzzles below come from Tal's real games in the **1959 Candidates Tournament** — the very event that launched him to the World Championship match. You play White in both, and both are verified with Stockfish. Don't be afraid to give up a big piece, as long as you calculate the checks!",
      }),
      hintLabel: t({ zh: "提示", en: "Hint" }),
      answerLabel: t({ zh: "答案", en: "Answer" }),
      puzzles: {
        "tal-benko-rh8": {
          title: t({
            zh: "第 1 题：弃车引离，两步绝杀（塔尔 对 本科，1959）",
            en: "Puzzle 1: Rook sacrifice, mate in 2 (Tal vs. Benko, 1959)",
          }),
          prompt: t({
            zh: "白先，两步将死黑王。",
            en: "White to move and checkmate in 2.",
          }),
          intro: t({
            zh: "黑王被困在 f8，但 g7 的黑象挡住了白马去 h7 将杀的路线。怎样用一只车把黑象「骗」走？",
            en: "Black's king is boxed in on f8, and White's knight would love to jump to h7 — except the black bishop on g7 guards that square. How can your rook lure the bishop away?",
          }),
          alt: t({
            zh: "1959 年塔尔对本科第 30 回合白先局面：白车在 h6、白后在 g6、白马在 g5，黑王在 f8、黑象在 g7",
            en: "Tal vs. Benko (1959) before move 30: White rook on h6, queen on g6, knight on g5 against Black king on f8 and bishop on g7",
          }),
          hint: t({
            zh: "把 h6 的白车直接冲到底线 h8 将军！黑方只有一步合法应手。",
            en: "Throw the rook on h6 all the way to h8 with check! Black has only one legal reply.",
          }),
          answer: t({
            zh: "**30. Rh8+! Bxh8 31. Nh7#**。弃车把 g7 的黑象引到 h8 后，h7 格彻底失去防守，白马一跳即成绝杀（白后封锁 f7/g7/e8，e1 车封锁 e7）。Stockfish 验证这是全场唯一的两步杀。实战中本科看到 30.Rh8+ 当场认输。",
            en: "**30. Rh8+! Bxh8 31. Nh7#**. Sacrificing the rook drags the bishop from g7 to h8, leaving h7 completely unguarded. The knight lands with checkmate while the queen and e1 rook seal every escape square. Stockfish confirms this is the only mate in 2; Benko resigned on the spot after 30.Rh8+.",
          }),
        },
        "tal-smyslov-puzzle": {
          title: t({
            zh: "第 2 题：塔尔弃后，先手赢半子（塔尔 对 斯梅斯洛夫，1959）",
            en: "Puzzle 2: Tal's queen sacrifice (Tal vs. Smyslov, 1959)",
          }),
          prompt: t({
            zh: "白先，走出塔尔的弃后杀招并把优势兑现！",
            en: "White to move — unleash Tal's queen sacrifice and win material!",
          }),
          intro: t({
            zh: "回到上面名局最激动人心的第 19 回合。黑后在 a2 虎视眈眈，你的皇后在 h5、马在 h6。走哪一步既敢弃后，又能连本带利把黑后抓回来？",
            en: "Jump back into move 19 of the Smyslov game above. Black's queen sits on a2, while your queen on h5 and knight on h6 hover over Black's king. Which daring queen move wins material by force?",
          }),
          alt: t({
            zh: "1959 年塔尔对斯梅斯洛夫第 19 回合白先局面：白后在 h5、白马在 h6、白象在 c3，黑后在 a2、黑王在 h8",
            en: "Tal vs. Smyslov (1959) before move 19: White queen on h5, knight on h6, bishop on c3 against Black queen on a2 and king on h8",
          }),
          hint: t({
            zh: "大胆用白后吃掉 f7 兵！躲开黑后将军后，再用马吃掉 f7 的黑车并带将军抢先手，逼黑王挪步后顺手用 d1 车吃掉 a1 的黑后。",
            en: "Capture the f7 pawn with your queen! After stepping your king to d2, capture the black rook on f7 with check to gain a tempo — Black's king must move, leaving the queen on a1 for your d1 rook.",
          }),
          answer: t({
            zh: "**19. Qxf7! Qa1+ 20. Kd2 Rxf7 21. Nxf7+ Kg8 22. Rxa1**。这是一次教科书级的「假弃子（战术弃子）」：白方先送出皇后（若黑方立刻 19...Rxf7，白方 20.Rxd8+! 即可三步底线绝杀）；实战中黑方被迫先将军再吃后，白方用 21.Nxf7+ 直接吃车带将军抢先手，让黑后没空逃跑，下一手 22.Rxa1 吃回黑后的同时净赚半子（一车换一象）。Stockfish 显示 19.Qxf7 是全场唯一大优制胜着法，其他走法都只能均势。",
            en: "**19. Qxf7! Qa1+ 20. Kd2 Rxf7 21. Nxf7+ Kg8 22. Rxa1**. A textbook tactical sacrifice: if Black takes the queen right away (19...Rxf7), White forces a back-rank checkmate in 3 with 20.Rxd8+!. Instead Black checks first, and White plays 21.Nxf7+ to capture the rook with check and gain a vital tempo — leaving Black's queen on a1 no time to escape before 22.Rxa1 wins it back, coming out a clean exchange ahead. Stockfish confirms 19.Qxf7 is the only winning move; every other line is roughly equal.",
          }),
        },
      },
    },
    pitfalls: {
      heading: t({
        zh: "新手学塔尔最容易踩的 2 个坑是什么？",
        en: "What are the 2 biggest traps when beginners copy Tal?",
      }),
      intro: t({
        zh: "很多孩子看完塔尔的棋局热血沸腾，下一盘就想把马和后往对方脸上扔——结果三步就输光了子力。塔尔之所以是魔术师，不只是因为他「敢弃」，更因为他**先算清、再出手**。模仿塔尔时，一定避开下面这两个坑：",
        en: "After watching Tal's games, many kids feel inspired to throw their knight or queen at the enemy king right away — and end up losing a piece for nothing. Tal was a magician not just because he was brave, but because he **calculated before he leaped**. Watch out for these two traps:",
      }),
      items: {
        "no-calc": {
          title: t({
            zh: "坑 1：只靠运气「无脑乱送子」",
            en: "Trap 1: “Hope-chess” sacrifices without calculation",
          }),
          badge: t({
            zh: "先算将军、吃子与牵制",
            en: "Check forcing moves first",
          }),
          text: t({
            zh: "如果送掉一个子后，你没有紧接着的将军、吃子或[牵制（钉住）](/tactics/chess/pin)，对手只要稳稳吃掉、再顺手防一步，你就白亏一个大子。每次想弃子前，先问自己一句：「**对手吃掉之后，我下一手有什么强制威胁？**」答不上来，就先别送。",
            en: "If giving away a piece leaves you with no follow-up check, capture, or [pin](/tactics/chess/pin), your opponent simply takes it and keeps an extra piece. Before any sacrifice, ask yourself: **“If they take it, what is my exact forcing threat next?”** If you don't see one, hold your piece.",
          }),
        },
        "no-dev": {
          title: t({
            zh: "坑 2：家里棋子还没出门就单枪匹马猛冲",
            en: "Trap 2: Attacking before your army is awake",
          }),
          badge: t({
            zh: "先出子、王安全，再点火",
            en: "Develop & castle before attacking",
          }),
          text: t({
            zh: "回头看上面塔尔对斯梅斯洛夫那盘棋：他在第 14 回合弃象之前，早就完成了王车易位，两个车、两个马、两个象和皇后全部站好了进攻位置。**用两三个子单挑对手全家，连塔尔也赢不了**；先把子力都开出来、安顿好自己的王，弃子攻杀才会有威力。",
            en: "Look back at Tal vs. Smyslov above: before Tal sacrificed on move 14, his king was safely castled and *every single one* of his pieces was aimed at the attack. **Even Tal couldn't win an attack with only two pieces** while the rest stayed home. Develop your army and safeguard your king first.",
          }),
        },
      },
    },
    quick: [
      {
        q: t({
          zh: "为什么米哈伊尔·塔尔被称为「里加魔术师」？",
          en: "Why was Mikhail Tal called “the Magician from Riga”?",
        }),
        a: t({
          zh: "塔尔出生在拉脱维亚首都里加，以天马行空、极具创造力的弃子攻杀闻名棋坛。他总能在看似平静的局面里变出惊人的战术组合，让对手像看魔术一样措手不及，因此赢得「里加魔术师」的美誉。",
          en: "Tal was born in Riga, Latvia, and became famous for dazzling, unexpected piece sacrifices and fierce kingside attacks. His combinations seemed to appear out of thin air like magic tricks, earning him the nickname “the Magician from Riga.”",
        }),
      },
      {
        q: t({
          zh: "米哈伊尔·塔尔什么时候成为世界冠军？击败了谁？",
          en: "When did Mikhail Tal become World Chess Champion, and who did he beat?",
        }),
        a: t({
          zh: "1960 年 5 月，23 岁的塔尔在莫斯科以 12.5 比 8.5 击败米哈伊尔·鲍特维尼克，成为国际象棋第 8 届世界冠军，也是当时史上最年轻的世界冠军。1961 年复赛中鲍特维尼克以 13 比 8 夺回王冠。",
          en: "In May 1960, at age 23, Tal defeated Mikhail Botvinnik 12½–8½ in Moscow to become the eighth World Chess Champion — the youngest ever at the time. Botvinnik won the title back 13–8 in the 1961 rematch.",
        }),
      },
      {
        q: t({
          zh: "用现代电脑（Stockfish）复盘，塔尔的弃子都是「完全正确」的吗？",
          en: "Were Mikhail Tal's sacrifices actually sound according to modern engines?",
        }),
        a: t({
          zh: "不完全是，而这恰恰是塔尔最迷人的地方。他有很多战术弃子（例如 1959 年对斯梅斯洛夫的 19.Qxf7!）在 Stockfish 眼里完全成立、一击必杀；也有一些直觉型「真弃子」（例如 1960 年第 6 局的 21...Nf4!?），电脑能找到极其隐蔽的防守线，但在有时间限制的实战里，人类对手几乎找不到唯一解。",
          en: "Not all of them — and that is part of what makes Tal fascinating. Many of his tactical sacrifices (like 19.Qxf7! vs. Smyslov in 1959) are 100% sound in Stockfish, while some intuitive sacrifices (like 21...Nf4!? in 1960 Game 6) had razor-thin computer defenses that even World Champions could not find over the board under clock pressure.",
        }),
      },
      {
        q: t({
          zh: "塔尔真的创造过 95 盘不败纪录吗？",
          en: "Did Mikhail Tal really have a 95-game unbeaten streak?",
        }),
        a: t({
          zh: "是的。1973 年 10 月 23 日至 1974 年 10 月 16 日，塔尔在正式比赛里连续 95 盘未尝败绩（46 胜 49 和），刷新了自己 1972–1973 年创下的 86 盘纪录。这项纪录在棋坛保持了四十多年，后来才被丁立人（100 盘）和卡尔森（125 盘）超越。",
          en: "Yes. From 23 October 1973 to 16 October 1974, Tal played 95 consecutive competitive games without a loss (46 wins, 49 draws), breaking his own 86-game streak from 1972–1973. The record stood for over four decades before Ding Liren (100) and Magnus Carlsen (125) surpassed it.",
        }),
      },
      {
        q: t({
          zh: "学棋的孩子适合模仿塔尔的进攻风格吗？",
          en: "Should kids learning chess try to play like Mikhail Tal?",
        }),
        a: t({
          zh: "非常适合学习他的**进攻意识和战术眼光**——敢于寻找将军、活跃棋子、不死板怕换子。但一定要记住：先完成出子和王的安全，弃子前先算清对手吃掉之后自己的下一步威胁，不要盲目送子。",
          en: "Yes — his fearless love of active pieces and tactical ideas is inspiring for kids! Just pair that imagination with good habits: develop your pieces, keep your king safe, and always calculate your follow-up threat before sacrificing.",
        }),
      },
    ],
    sources: {
      heading: t({ zh: "资料来源", en: "Sources" }),
      intro: t({
        zh: "本页涉及的生卒年份、1960/1961 世界冠军赛比分、95 盘不败纪录与赛事成绩均至少对照了下面两个来源；「2 + 2 = 5 幽深森林」一句已如实注明为广为流传的归属说法而非一手出处。1959 年塔尔对斯梅斯洛夫全谱、1960 年第 6 局 21...Nf4 局面以及两道「试一试」攻杀题均经走法生成器与 Stockfish 核验。",
        en: "Dates, 1960/1961 World Championship scores, the 95-game unbeaten streak, and tournament records on this page were checked against at least two of the sources below; the “deep, dark forest where 2 + 2 = 5” saying is noted as a widely circulated attribution rather than a confirmed primary quote. Tal vs. Smyslov (1959), Botvinnik vs. Tal (1960 Game 6), and both puzzles were verified with our move generator and Stockfish.",
      }),
    },
    next: {
      heading: t({ zh: "接下来看什么", en: "What to read next" }),
      paragraphs: [
        t({
          zh: "想先把弃子背后的「算账逻辑」打牢？去读[国际象棋棋子价值](/chess-piece-values)、[国际象棋基础战术](/tactics/chess)和[国际象棋基本杀法](/checkmates/chess)。",
          en: "Want to build the foundation behind every smart sacrifice? Read [chess piece values](/chess-piece-values), [chess tactics for beginners](/tactics/chess), and [basic chess checkmates](/checkmates/chess).",
        }),
        t({
          zh: "还想认识更多棋坛传奇？去看看 19 世纪进攻先驱[保罗·莫菲](/players/paul-morphy)、同样以犀利攻杀闻名的[朱迪特·波尔加](/players/judit-polgar)、[国际象棋神童与最年轻特级大师](/players/chess-prodigies)和[国际象棋名局赏析](/games)，或者先跟着[国际象棋入门课](/learn/chess)练好基本功，再去[人机对战](/ai)试试自己的攻杀手气。",
          en: "Ready for more chess legends? Meet 19th-century attacking pioneer [Paul Morphy](/players/paul-morphy), fearless tactician [Judit Polgár](/players/judit-polgar), the [chess prodigies and youngest grandmasters](/players/chess-prodigies), and our [famous games](/games), sharpen your basics in the [chess lesson](/learn/chess), or [play the computer](/ai).",
        }),
      ],
    },
  },
} satisfies Dictionary;

export default mikhailTalPage;
