import { type Dictionary, t } from "intlayer";

/**
 * /players/world-chess-championship-2026 (project threads/72.md): a kid- and
 * parent-friendly guide to the 2026 FIDE World Chess Championship between
 * Gukesh Dommaraju and Javokhir Sindarov in Geneva.
 *
 * Chinese and English are written separately in the tone of Paper Generals
 * (docs/多语言开发.md), with matching links across both languages.
 */
const wcc2026 = {
  key: "wcc-2026-page",
  content: {
    meta: {
      title: t({
        zh: "2026国际象棋世界冠军赛：辛达罗夫夺冠",
        en: "World Chess Championship 2026 Results",
      }),
      description: t({
        zh: "2026 国际象棋世界冠军赛完整赛果档案：辛达罗夫 7.5 比 5.5 击败古克什夺冠，含 13 局比分表、赛制解读、选手故事与第 6 局弃车回放。",
        en: "2026 World Chess Championship archive: Javokhir Sindarov beat Gukesh 7.5–5.5 in Geneva. Full 13-game scoreboard, stories, Game 6 replay, and puzzle.",
      }),
      ogAlt: t({
        zh: "纸上谈兵：2026 国际象棋世界冠军赛——辛达罗夫 7.5 比 5.5 击败古克什夺冠",
        en: "Paper Generals: 2026 World Chess Championship — Sindarov defeats Gukesh 7.5–5.5",
      }),
    },
    title: t({
      zh: "2026 国际象棋世界冠军赛：辛达罗夫 7.5 比 5.5 夺冠",
      en: "World Chess Championship 2026: Sindarov Beats Gukesh 7.5–5.5",
    }),
    lead: t({
      zh: "2026 年国际象棋世界冠军赛于 11 月 24 日至 12 月 10 日在瑞士日内瓦举行，由 20 岁的卫冕冠军古克什（印度）对阵挑战者辛达罗夫（乌兹别克斯坦）——这是国际象棋历史上最年轻的世界冠军对决。最终辛达罗夫经过 13 盘慢棋以 7.5 比 5.5 获胜，成为国际象棋史上第 19 位无争议世界冠军。",
      en: "Played in Geneva, Switzerland from November 24 to December 10, 2026, the World Chess Championship pitted 20-year-old defending champion Gukesh Dommaraju of India against challenger Javokhir Sindarov of Uzbekistan — the youngest title match in chess history. Sindarov won 7.5–5.5 after 13 classical games to become the 19th undisputed World Chess Champion.",
    }),
    statusBox: {
      title: t({
        zh: "最终赛果档案：辛达罗夫 7.5 比 5.5 击败古克什夺冠",
        en: "Final result: Javokhir Sindarov defeats Gukesh 7.5–5.5",
      }),
      paragraphs: [
        t({
          zh: "全部 13 盘慢棋战罢，**挑战者辛达罗夫以 7.5 比 5.5（3 胜 1 负 9 和）击败卫冕冠军古克什，提前一局锁定冠军**（第 14 局与快棋加赛均无需进行）。12 月 10 日第 13 局弈和后，刚在比赛期间年满 21 岁的辛达罗夫正式成为国际象棋史上第 19 位无争议世界冠军。",
          en: "After 13 classical games, **challenger Javokhir Sindarov defeated defending champion Gukesh Dommaraju 7.5–5.5 (3 wins, 1 loss, 9 draws)**, clinching the title with a game to spare (neither Game 14 nor rapid tiebreaks were needed). After drawing Game 13 on December 10, Sindarov — who turned 21 during the match — became the 19th undisputed World Chess Champion.",
        }),
        t({
          zh: "12 月 12 日，闭幕式在瑞士日内瓦欧洲核子研究中心（CERN）举行。按照国际棋联奖金规则，总奖金 250 万美元中，辛达罗夫获得 145 万美元，古克什获得 105 万美元。",
          en: "The closing ceremony was held on December 12 at CERN's Globe of Science and Innovation in Geneva. Under FIDE's $2.5 million prize structure, Sindarov earned $1,450,000 and Gukesh earned $1,050,000.",
        }),
      ],
    },
    scoreboard: {
      heading: t({
        zh: "全部 13 局最终比分是多少？",
        en: "What was the final game-by-game score?",
      }),
      intro: t({
        zh: "**辛达罗夫以 7.5 比 5.5 击败古克什，提前一局达到 7.5 分夺冠线。**每赢一盘得 1 分，和棋各得 0.5 分，输棋得 0 分。下面这张记分牌记录了全部 13 盘实战慢棋的结果（单数局辛达罗夫执白，双数局古克什执白；第 14 局因已分胜负未进行）。",
        en: "**Javokhir Sindarov beat Gukesh Dommaraju 7.5–5.5, reaching the 7.5-point winning mark with one game to spare.** A win scores 1 point, a draw 0.5, and a loss 0. Here is the complete game-by-game scoreboard (Sindarov played White in odd games, Gukesh in even games; Game 14 was not required).",
      }),
      tableLabel: t({
        zh: "2026 国际象棋世界冠军赛 14 局比分表",
        en: "2026 World Chess Championship 14-game scoreboard",
      }),
      playerCol: t({ zh: "棋手", en: "Player" }),
      scoreCol: t({ zh: "总分", en: "Points" }),
      sindarovName: t({
        zh: "辛达罗夫（乌兹别克斯坦）",
        en: "Javokhir Sindarov (UZB)",
      }),
      gukeshName: t({
        zh: "古克什（印度）",
        en: "Gukesh Dommaraju (IND)",
      }),
      targetNote: t({
        zh: "赛前等级分：辛达罗夫 2782（世界第 4），古克什 2710（世界第 26）。夺冠线：7.5 分。",
        en: "Pre-match FIDE ratings: Sindarov 2782 (World No. 4), Gukesh 2710 (World No. 26). Target to win: 7.5 points.",
      }),
      funFact: t({
        zh: "**开赛小花絮：**11 月 22 日在日内瓦万国宫举行的开幕式上，主办方把两个用**瑞士巧克力**做的大号骑士棋子藏在棋钟里用来抽签决定黑白。辛达罗夫抽到了单数局执白先走！",
        en: "**Opening-ceremony fun fact:** At the Palace of Nations in Geneva on November 22, organizers hid two giant knights made of **Swiss chocolate** inside chess clocks to draw colors. Sindarov drew White for Game 1.",
      }),
      scheduleNote: t({
        zh: "**赛程与转折回顾：**前 4 局双方连和；第 5 局（47 回合）和第 6 局（25 回合精彩弃车）辛达罗夫连下两城，建立 4 比 2 领先。随后第 7 至第 10 局再现四连和，古克什在第 11 局执黑苦战 68 回合拿下个人首胜，把比分追至 5 比 6。但就在次日（12 月 8 日）21 岁生日当天，辛达罗夫执黑 33 回合立刻回敬一胜将比分扩大到 7 比 5，并在 12 月 10 日第 13 局顶住古克什的反扑激战 69 回合弈和，提前一局夺冠。",
        en: "**How the match unfolded:** After four draws, Sindarov won Games 5 (47 moves) and 6 (his 25-move rook sacrifice) to lead 4–2. Four more hard-fought draws followed (Games 7–10) before Gukesh broke through with Black in a 68-move Game 11 to pull within 6–5. The very next day — December 8, his 21st birthday — Sindarov struck right back with Black in 33 moves for 7–5, then held a tense 69-move draw in Game 13 on December 10 to clinch the title with a game to spare.",
      }),
    },
    howItWorks: {
      heading: t({
        zh: "世界冠军赛是怎么比的？",
        en: "How does the World Chess Championship work?",
      }),
      paragraphs: [
        t({
          zh: "**世界冠军赛不是几十个人混战的大赛，而是两位顶尖高手面对面下最多 14 盘慢棋的「一对一马拉松」。**2026 年的比赛地点在瑞士日内瓦郊区科洛尼的马丁·博德默基金会（一座收藏古老手稿的博物馆），这也是世界冠军赛自 2004 年以来首次回到瑞士。",
          en: "**The World Chess Championship is not a crowded tournament — it is a one-on-one marathon of up to 14 classical games between two players.** The 2026 match was hosted at the Fondation Martin Bodmer, a rare-books museum in Cologny near Geneva — the first world title match in Switzerland since 2004.",
        }),
        t({
          zh: "**每盘棋能下好几个小时。**双方一开始各有 120 分钟走完前 40 步；走过第 40 步后，每人再加 30 分钟，并且从第 41 步起每走一步加 30 秒。一盘紧张的冠军赛往往要下四五个小时，非常考验耐心和体力。",
          en: "**Each game can last four or five hours.** Both players start with 120 minutes for the first 40 moves. After move 40, each clock gets 30 extra minutes, plus 30 seconds added after every move from move 41 onward.",
        }),
        t({
          zh: "**前 40 步不许握手言和。**为了让观众看到真刀真枪的对攻，国际棋联（FIDE）规定：在黑方走完第 40 步之前，两位棋手不能自己商量「我们和了吧」——除非棋盘上真的出现三次重复局面或逼和（还不熟国际象棋和棋规则的孩子，可以先看[国际象棋规则](/rules/chess)）。",
          en: "**No early draw offers.** To keep the games fighting, FIDE rules ban players from agreeing to a draw before Black's 40th move. An earlier draw is only allowed by threefold repetition or stalemate (you can review both in our [chess rules guide](/rules/chess)).",
        }),
        t({
          zh: "**先拿 7.5 分就提前结束；打成 7 比 7 就要加赛快棋。**本届比赛辛达罗夫在第 13 局就凑够 7.5 分，所以第 14 局和原定 12 月 12 日的快棋加赛都没有派上用场（若 14 局战平，则会先下 4 盘每方 15 分钟的快棋，还平再下更短的快棋与超快棋）。",
          en: "**First to 7.5 points wins right away; a 7–7 tie goes to rapid tiebreaks.** Because Sindarov reached 7.5 points in Game 13, neither Game 14 nor the rapid tiebreaks scheduled for December 12 were needed (a 7–7 tie would have triggered four 15-minute rapid games, followed by shorter rapid and blitz rounds if still level).",
        }),
        t({
          zh: "**总奖金 250 万美元。**每赢一盘慢棋直接拿走 20 万美元，剩下的奖金由两人平分；本届 4 盘分出胜负的棋局里辛达罗夫赢了 3 盘、古克什赢了 1 盘，最终两人分别拿到 **145 万美元**和 **105 万美元**。",
          en: "**The total prize fund was $2.5 million.** Each classical win paid $200,000, with the remaining fund split evenly — so with three wins to Gukesh's one, Sindarov earned **$1,450,000** and Gukesh earned **$1,050,000**.",
        }),
      ],
    },
    players: {
      heading: t({
        zh: "两位 20 岁主角是谁？古克什与辛达罗夫",
        en: "Who are the two 20-year-old players?",
      }),
      intro: t({
        zh: "**开赛这一天，两位棋手都只有 20 岁——这是 1886 年首届正式世界冠军赛以来最年轻的对决。**他们都在 12 岁就拿到了特级大师（GM）称号，成长路线却各有精彩（想认识更多少年天才，可以接着看[国际象棋神童与最年轻特级大师](/players/chess-prodigies)）。",
        en: "**Both players were 20 years old when Game 1 began — making this the youngest title match since the first official championship in 1886.** Both became Grandmasters at age 12, yet their paths to Geneva look remarkably different (meet more young stars on our [chess prodigies page](/players/chess-prodigies)).",
      }),
      cards: {
        gukesh: {
          role: t({
            zh: "2026 卫冕冠军 · 印度",
            en: "2026 Defending Champion · India",
          }),
          name: t({
            zh: "古克什（Gukesh Dommaraju）",
            en: "Gukesh Dommaraju",
          }),
          facts: [
            t({
              zh: "出生：2006 年 5 月 29 日（印度金奈）",
              en: "Born: May 29, 2006 (Chennai, India)",
            }),
            t({ zh: "学棋年龄：7 岁", en: "Started chess: age 7" }),
            t({
              zh: "特级大师：12 岁 7 个月 17 天（2019 年 1 月）",
              en: "Grandmaster: age 12 years, 7 months, 17 days (Jan 2019)",
            }),
            t({
              zh: "夺冠纪录：18 岁击败丁立人，史上最年轻统一世界冠军",
              en: "Milestone: beat Ding Liren at 18 to become the youngest undisputed world champion",
            }),
          ],
          story: [
            t({
              zh: "很多孩子以为世界冠军一定是三四岁就抱起棋盘的，但古克什 **7 岁才第一次学国际象棋**。他从小极其专注，短短五年多就在 2019 年 1 月成了特级大师。",
              en: "Many kids assume a world champion must start at age three, yet Gukesh **did not learn chess until he was 7**. With intense focus and love for calculation, he earned the Grandmaster title just five and a half years later.",
            }),
            t({
              zh: "2024 年 12 月，18 岁的古克什在新加坡第 14 局险胜中国棋手丁立人（7.5 比 6.5），成为国际象棋史上第 18 位、也是最年轻的统一世界冠军（详见[国际象棋的历史](/history-of-chess#champions)）。",
              en: "In December 2024 in Singapore, 18-year-old Gukesh beat China's Ding Liren 7.5–6.5 in the final classical game to become the 18th — and youngest undisputed — world champion (see [the history of chess](/history-of-chess#champions)).",
            }),
            t({
              zh: "不过，捧起冠军奖杯之后并不总是一帆风顺。2025 到 2026 年，古克什经历了一段明显的状态低谷，等级分从巅峰的 2794 降到赛前的 2710，成了罕见的「以弱者身份卫冕的冠军」。但他在赛前平静地说：「我不是来守住什么的，我是来重新赢一次的。」对学棋的孩子来说，这本身就是很棒的一课：哪怕是世界冠军，也会遇到连输和低谷，关键是敢不敢重新坐回棋盘前。",
              en: "Wearing the crown has not been easy. Through 2025 and early 2026 Gukesh hit a tough slump, sliding from a peak rating of 2794 to 2710 and entering Geneva as the underdog. Even so, he told reporters before Game 1: “I don't think I'm here to defend anything... I'm here to win it all over again.” For young players, that is a great lesson: even world champions hit rough patches, and courage means sitting back down at the board.",
            }),
          ],
        },
        sindarov: {
          role: t({
            zh: "2026 新科世界冠军 · 乌兹别克斯坦",
            en: "2026 World Champion · Uzbekistan",
          }),
          name: t({
            zh: "辛达罗夫（Javokhir Sindarov）",
            en: "Javokhir Sindarov",
          }),
          facts: [
            t({
              zh: "出生：2005 年 12 月 8 日（乌兹别克斯坦塔什干）",
              en: "Born: December 8, 2005 (Tashkent, Uzbekistan)",
            }),
            t({
              zh: "学棋年龄：4 岁半（爷爷启蒙）",
              en: "Started chess: age 4½ (taught by his grandfather)",
            }),
            t({
              zh: "特级大师：12 岁 10 个月 8 天（2018 年 10 月）",
              en: "Grandmaster: age 12 years, 10 months, 8 days (Oct 2018)",
            }),
            t({
              zh: "战绩里程碑：2025 世界杯冠军、2026 候选人赛不败夺冠、第 19 位无争议世界冠军",
              en: "Milestones: 2025 World Cup winner, unbeaten 2026 Candidates winner, 19th undisputed World Champion",
            }),
          ],
          story: [
            t({
              zh: "辛达罗夫的启蒙老师是他的爷爷——乌兹别克斯坦棋协副主席，同时也是一位会写侦探小说的作家。四岁半学会走子以后，辛达罗夫常在家里和同样学棋的弟弟切磋，2018 年 10 月以 12 岁 10 个月零 8 天成为当时史上第二年轻的特级大师（巧的是，三个月后古克什就以不到三个月之差刷新了这项纪录！）。",
              en: "Sindarov learned the moves at age four and a half from his grandfather, vice president of Uzbekistan's chess federation and a detective novelist. He grew up with three younger brothers—one of whom, Islombek, plays chess too—and in October 2018 became the second-youngest Grandmaster in history, a mark Gukesh edged past less than three months later!",
            }),
            t({
              zh: "他先帮乌兹别克斯坦队拿下了 2022 年和 2026 年两届奥林匹克团体金牌。接着，他迎来爆发的一年：2025 年 11 月，19 岁的他在印度果阿战胜中国名将韦奕，成为史上最年轻的国际棋联世界杯冠军。",
              en: "After helping Uzbekistan win team gold at the 2022 and 2026 Chess Olympiads, Sindarov put together a breakout year. In November 2025, at age 19, he beat Wei Yi in Goa to become the youngest winner of the FIDE World Cup.",
            }),
            t({
              zh: "不到五个月后，他在 2026 年塞浦路斯世界冠军候选人赛上以**不败战绩（14 轮 10 分）提前一轮夺冠**，成为历史上第一位闯入统一世界冠军赛的乌兹别克斯坦棋手。赛前他等级分升至 2782、世界第 4，最终在日内瓦以 7.5 比 5.5 击败古克什（还在 21 岁生日当天拿下关键的第 12 局），加冕国际象棋史上第 19 位无争议世界冠军——他敏锐又敢于弃子进攻的棋风，在第 6 局体现得淋漓尽致。",
              en: "Less than five months later, he won the 2026 Candidates Tournament in Cyprus **unbeaten with 10/14 and a round to spare**, becoming the first player from Uzbekistan to reach an undisputed World Championship match. Arriving in Geneva at World No. 4 (2782), he defeated Gukesh 7.5–5.5 — including a crucial Game 12 win on his 21st birthday — to become the 19th undisputed World Champion, with his sharp attacking style shining brightest in Game 6.",
            }),
          ],
        },
      },
    },
    game6: {
      heading: t({
        zh: "第 6 局发生了什么？25 回合精彩弃车回放",
        en: "What happened in Game 6? A 25-move rook sacrifice",
      }),
      paragraphs: [
        t({
          zh: "**2026 年 11 月 30 日的第 6 局只下了 25 个回合，却已经被多位特级大师称作「载入史册的短局杰作」。**前一天辛达罗夫刚赢下第 5 局取得领先，所有人都以为他这盘执黑会稳稳求和，没想到他一上来就亮出了尖锐的「西西里防御超加速龙式变例」——这是自 1969 年以来，这个开局第一次出现在世界冠军赛的棋盘上！",
          en: "**Played on November 30, 2026, Game 6 lasted just 25 moves — a true championship miniature that grandmasters immediately praised as a future classic.** Having won Game 5 the day before, Sindarov was expected to play safely with Black. Instead he chose the razor-sharp Sicilian Hyperaccelerated Dragon, an opening unseen in a World Championship match since 1969.",
        }),
        t({
          zh: "双方很快走成**异侧王车易位**（黑王藏在王翼短易位，白王藏在后翼长易位——想复习这个规则可以看[王车易位](/rules/chess/castling)）。异侧易位就像两艘战船互相炮击，谁先攻破对方的兵墙，谁就占先机。",
          en: "Both kings quickly castled on opposite sides — Black castled kingside (9...O-O) and White castled queenside (10.O-O-O; see our [castling guide](/rules/chess/castling)). Opposite-side castling almost always sparks a race to see who breaks open the enemy king's shelter first.",
        }),
        t({
          zh: "第 13 回合，全场高潮来了：辛达罗夫想了 13 分钟，走出 **13...Rxf3!**——主动用自己价值 **5 分的车**，去换掉白方价值 **3 分的马**（关于每个子值几分，见[国际象棋棋子分值](/chess-piece-values)）。这在国际象棋里叫「**弃半子**」（exchange sacrifice）。他为什么愿意「亏 2 分」？看下面这张图：",
          en: "On move 13 came the shock of the match. After thinking for 13 minutes, Sindarov played **13...Rxf3!** — deliberately trading his **5-point rook** for White's **3-point knight** (see [chess piece values](/chess-piece-values)). That trade is called an **exchange sacrifice**. Why give up two points of material on purpose? Look at the diagram below:",
        }),
      ],
      sacrificeFigure: {
        alt: t({
          zh: "第 6 局第 13 回合黑方走 13...Rxf3 弃车换马，准备用 d5 兵和 g7 黑格象打开攻势",
          en: "Game 6, move 13: Black plays 13...Rxf3, sacrificing the rook on f3 to unleash the d5 pawn and g7 bishop",
        }),
        caption: t({
          zh: "第 13 回合黑先：辛达罗夫走出 13...Rxf3!（红箭头），用 5 分的车换掉守卫中心和白王前的 3 分马，立刻为 d5 兵推进（橙圈）和 g7 黑格象的长斜线（蓝圈）扫清障碍。Stockfish 核对显示，这步大胆弃车同样是引擎的第一推荐！",
          en: "Move 13, Black to play: Sindarov plays 13...Rxf3! (red arrow), trading his 5-point rook for the knight guarding the center so his d5 pawn (orange ring) can surge forward and his g7 bishop (blue ring) comes alive. Stockfish confirms 13...Rxf3 is tied for the very best move on the board.",
        }),
      },
      replayIntro: t({
        zh: "弃车之后，辛达罗夫紧接着挺兵 **14...d4** 赶走白马，让黑方所有的轻子像潮水一样涌向白王。双方一度势均力敌，但时间紧张的古克什在第 21 回合走了失误 **21.Qe2?**（最佳是把另一只车调到中心 21.Rhe1），第 23 回合又走出决定性的漏着 **23.Qg4??**。点下面的 ▶ 一步步回放整盘第 6 局，你也可以随时点「从这个局面和电脑接着下」亲自体验：",
        en: "Right after the sacrifice, Sindarov pushed **14...d4**, driving White's knight away and aiming every black piece at White's king. The battle stayed balanced for several tense moves until Gukesh, short on time, slipped with **21.Qe2?** (missing 21.Rhe1) and then blundered decisively with **23.Qg4??**. Step through the full 25-move game below — or hit “Play on from here against the computer” at any move:",
      }),
      replayAlt: t({
        zh: "2026 世界冠军赛第 6 局交互棋盘：古克什（白）对辛达罗夫（黑），25 回合 0–1",
        en: "Interactive replay of Game 6, World Chess Championship 2026: Gukesh (White) vs. Sindarov (Black), 0–1 in 25 moves",
      }),
      replayCaption: t({
        zh: "2026 世界冠军赛第 6 局（2026 年 11 月 30 日，日内瓦）：古克什 0–1 辛达罗夫（25 回合）。想看更多载入史册的精彩名局，可以逛逛[名局](/games)。",
        en: "Game 6, World Chess Championship 2026 (November 30, 2026, Geneva): Gukesh 0–1 Sindarov (25 moves). Explore more classic masterpieces in our [famous games](/games) library.",
      }),
      notesHeading: t({
        zh: "这盘棋最值得孩子记住的 3 个关键点",
        en: "Three lessons kids can take from Game 6",
      }),
      notes: [
        t({
          zh: "**子力分值不是死规矩，棋子的「活跃度」同样重要。**13...Rxf3 表面上少了一个车换马（少 2 分），但黑方换掉了白方守卫中心的要害马，唤醒了 g7 大斜线上的黑格象，让白王一直不得安宁。",
          en: "**Piece values are a guide, not an unbreakable law.** Giving up a rook for a knight looks like losing two points, yet removing White's key defender woke up Black's g7 bishop and put White's king under lasting fire.",
        }),
        t({
          zh: "**进攻时，把「还没上场的子」全叫进来。**第 19 到 23 回合，辛达罗夫先后把两匹马（Na5→c4、Nb6→a4）和 a8 车（Rc8）全部调到白王家门口，形成多打少的围攻。",
          en: "**Bring every piece to the party.** Between moves 19 and 23, Sindarov marched both knights and his last rook (Rc8) straight toward White's king, outnumbering the defenders.",
        }),
        t({
          zh: "**时间紧张时最容易看漏战术。**古克什走到第 23 回合时只剩 9 分钟，走出 23.Qg4?? 丢掉了对白王前方的保护，被辛达罗夫两步双马攻破城门（多练[国际象棋战术](/tactics/chess)能帮你更快看穿这类威胁）。",
          en: "**Time trouble creates blunders.** Down to nine minutes on his clock, Gukesh played 23.Qg4??, leaving his king's pawn shield undefended — and Sindarov's knights broke right in (practicing [chess tactics](/tactics/chess) helps you spot attacks like this faster).",
        }),
      ],
    },
    tryIt: {
      heading: t({
        zh: "轮到你了：试一试第 6 局的致胜双马",
        en: "Your turn: play Sindarov's winning knight attack",
      }),
      prompt: t({
        zh: "黑方先走，走出辛达罗夫攻破白王防线的两步棋！",
        en: "Black to move — find the two knight moves that cracked White's king!",
      }),
      intro: t({
        zh: "这是第 6 局第 23 回合白方刚走出漏着 **23.Qg4??** 之后的真实局面。黑方 c4 已经有一匹马压在白王门口，另一匹马还在 b6 待命。**轮到你执黑**：第一步把 b6 马调到哪里，能和队友一起猛攻白王前的 b2 兵？白方用 24.Re2 防守后，你第二步又该吃掉哪个兵？",
        en: "Here is the exact position from Game 6 right after White blundered with **23.Qg4??**. Black already has one knight posted on c4 near White's king, while the second knight waits on b6. **You play Black:** where should the b6 knight jump first to pile pressure onto b2 — and after White answers 24.Re2, which pawn should it capture?",
      }),
      alt: t({
        zh: "第 6 局第 23 回合黑方先走的试一试局面：b6 马可以跳到 a4 配合 c4 马猛攻白王",
        en: "Game 6 move 23 puzzle position: Black to move with the knight on b6 ready to join the attack on White's king",
      }),
      praise: t({
        zh: "太准了！23...Na4! 把第二匹马也调到白王城下（Stockfish 显示这是全场唯一立刻大优的着法），24...Naxb2! 撕开白王前的兵盾——注意必须用 a4 马吃而不能用 c4 马吃，否则白方有 25.Bb5! 抽打黑后把局面拉回均势！下一回合古克什就认输了。",
        en: "Spot on! 23...Na4! brings the second knight straight to White's king (Stockfish's only overwhelmingly winning move), and 24...Naxb2! rips open the king's shield — it has to be the a4 knight, because 24...Ncxb2? lets White counter with 25.Bb5! attacking Black's queen and equalizing! Gukesh resigned one move later.",
      }),
      hintLabel: t({ zh: "提示", en: "Hint" }),
      answerLabel: t({ zh: "答案", en: "Answer" }),
      hint: t({
        zh: "看看 b6 的黑马：跳到边格 a4，就能和 c4 上的另一匹黑马双马夹击白王前的 b2 兵，让白方防不胜防。",
        en: "Look at the black knight on b6: jumping to the rim square a4 teams up with the knight on c4 to double-attack the b2 pawn in front of White's king.",
      }),
      after: t({
        zh: "实战中，24...Naxb2! 之后，古克什试着走 **25.Bxc4** 换子，辛达罗夫用后吃回 **25...Qxc4**，既直接瞄准 e2 白车，又配合 c8 车和 b2 马威胁吃 c2 将杀白王。面对无可挽回的局面，古克什握手认输。走完这道题，你可以点棋盘下面的「从这个局面和电脑接着下」，亲自把黑方的胜利下完！",
        en: "In the actual game, after 24...Naxb2!, Gukesh tried 25.Bxc4, and Sindarov recaptured **25...Qxc4**, attacking the rook on e2 while teaming up with the c8 rook and b2 knight to threaten checkmate on c2. With no defense left, Gukesh resigned. Try pressing “Play on from here against the computer” below the board to finish off the attack yourself!",
      }),
    },
    quick: [
      {
        q: t({
          zh: "2026 年国际象棋世界冠军赛谁赢了、最终比分是多少？",
          en: "Who won the 2026 World Chess Championship, and what was the final score?",
        }),
        a: t({
          zh: "乌兹别克斯坦挑战者辛达罗夫（Javokhir Sindarov）以 7.5 比 5.5 击败卫冕冠军古克什（3 胜 1 负 9 和），在第 13 局提前一局锁定冠军，成为国际象棋史上第 19 位无争议世界冠军；第 14 局和快棋加赛都无需进行。",
          en: "Uzbekistan's Javokhir Sindarov defeated defending champion Gukesh Dommaraju 7.5–5.5 (3 wins, 1 loss, 9 draws), clinching the title in Game 13 with a game to spare to become the 19th undisputed World Chess Champion. Neither Game 14 nor rapid tiebreaks were needed.",
        }),
      },
      {
        q: t({
          zh: "2026 年国际象棋世界冠军赛在哪里举行、什么时候比完？",
          en: "Where and when was the 2026 World Chess Championship held?",
        }),
        a: t({
          zh: "比赛在瑞士日内瓦郊区科洛尼的马丁·博德默基金会举行。11 月 24 日下第 1 局，12 月 10 日第 13 局决出冠军，闭幕式于 12 月 12 日在日内瓦欧洲核子研究中心（CERN）举行。",
          en: "It was held at the Fondation Martin Bodmer in Cologny, Geneva, Switzerland. Game 1 began on November 24, 2026, the match concluded on December 10 after Game 13, and the closing ceremony took place on December 12 at CERN in Geneva.",
        }),
      },
      {
        q: t({
          zh: "为什么说这是历史上最年轻的世界冠军赛？",
          en: "Why is this the youngest World Chess Championship in history?",
        }),
        a: t({
          zh: "因为开赛当天，卫冕冠军古克什（生于 2006 年 5 月）和挑战者辛达罗夫（生于 2005 年 12 月）都只有 20 岁，刷新了 1886 年首届正式世界冠军赛以来双方年龄最小的历史纪录。比赛期间的 12 月 8 日，辛达罗夫在自己 21 岁生日当天赢下了关键的第 12 局。",
          en: "When Game 1 started, both defending champion Gukesh (born May 2006) and challenger Sindarov (born December 2005) were 20 years old — the youngest pair to ever contest a world title match since 1886. Sindarov turned 21 on December 8, the very day he won the pivotal Game 12.",
        }),
      },
      {
        q: t({
          zh: "250 万美元总奖金最后怎么分配？",
          en: "How was the $2.5 million prize fund split?",
        }),
        a: t({
          zh: "按照国际棋联规则，每赢一盘慢棋直接奖励 20 万美元，剩余奖金由两人平分。本届比赛辛达罗夫赢 3 盘、古克什赢 1 盘，剩余 170 万美元平分后，辛达罗夫共获 145 万美元，古克什获 105 万美元。",
          en: "Under FIDE rules, each classical win earned $200,000 and the remaining fund was split evenly. With three wins for Sindarov and one for Gukesh, the remaining $1.7 million was divided equally — giving Sindarov $1,450,000 and Gukesh $1,050,000.",
        }),
      },
      {
        q: t({
          zh: "第 6 局里大家常说的「弃半子」是什么意思？",
          en: "What is the “exchange sacrifice” everyone talks about in Game 6?",
        }),
        a: t({
          zh: "国际象棋里，一只车大约值 5 分，一匹马或一只象大约值 3 分。主动用车去换对方的马或象（表面亏 2 分），就叫「弃半子」（exchange sacrifice）。辛达罗夫走 13...Rxf3 就是为了换掉白方守卫中心的马，让自己的黑格象和兵线彻底活起来。",
          en: "In chess, a rook is worth about 5 points and a knight or bishop about 3 points. Voluntarily trading a rook for a knight or bishop is called an exchange sacrifice. With 13...Rxf3, Sindarov gave up those two points to eliminate a key defender and unleash his dark-squared bishop and center pawns.",
        }),
      },
      {
        q: t({
          zh: "孩子刚学国际象棋，想看懂世界冠军赛该从哪开始？",
          en: "My child is new to chess — where should we start so they can enjoy the match?",
        }),
        a: t({
          zh: "只要会走六个棋子、懂王车易位，就能跟着看懂大半精彩瞬间！建议先花 15 分钟上我们的[国际象棋入门课](/learn/chess)，再对照[国际象棋棋子分值](/chess-piece-values)理解为什么弃车那么震撼，最后去[和电脑下一盘](/ai)练手。",
          en: "Once a child knows how the six pieces move and how castling works, they can enjoy the big moments! Start with our free 15-minute [chess lesson](/learn/chess), check [chess piece values](/chess-piece-values) to see why sacrifices are exciting, and then [play the computer](/ai).",
        }),
      },
    ],
    sources: {
      heading: t({
        zh: "资料与棋谱出处",
        en: "Sources and game records",
      }),
      intro: t({
        zh: "本页的赛制、赛程、选手成长经历和全部 13 局最终赛果，均对照国际棋联（FIDE）官方赛报、ChessBase 与维基百科等多个公开来源核实；第 6 局棋谱与 Lichess 官方直播 PGN 逐着校对，并用网站走法生成器检查合法性、用 Stockfish 核对棋理好坏。",
        en: "Match rules, schedule, player biographies, and the final 13-game results were verified against multiple public sources including official FIDE reports, ChessBase, and Wikipedia. The Game 6 score was verified move by move against the official Lichess FIDE broadcast PGN, checked for legality by our rules engine, and evaluated with Stockfish.",
      }),
    },
    next: {
      heading: t({ zh: "接下来看什么", en: "What to explore next" }),
      paragraphs: [
        t({
          zh: "想认识更多像古克什、辛达罗夫一样十几岁就震撼棋坛的少年高手？去读[国际象棋神童与最年轻特级大师](/players/chess-prodigies)，或翻看[国际象棋的历史](/history-of-chess)了解历代世界冠军的故事。",
          en: "Want to meet more teenagers who shook up the chess world like Gukesh and Sindarov? Read [Chess Prodigies & Youngest Grandmasters](/players/chess-prodigies), or trace past champions in [the history of chess](/history-of-chess).",
        }),
        t({
          zh: "想看更多可以一步步回放的经典棋局？逛逛[名局](/games)。手痒想自己下一盘？可以上[国际象棋入门课](/learn/chess)，或直接[和电脑下一盘](/ai)（免费、不用注册）。",
          en: "Ready for more interactive classics? Browse our [famous games](/games). Want to play yourself? Try our [beginner chess lesson](/learn/chess) or [play against the computer](/ai) — free, with no account needed.",
        }),
      ],
    },
  },
} satisfies Dictionary;

export default wcc2026;
