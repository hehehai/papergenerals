import { type Dictionary, t } from "intlayer";

/**
 * /players/chess-prodigies 国际象棋神童与最年轻特级大师 (project threads/73.md).
 * Written for 8–15 year olds and the parents reading with them. Main facts
 * checked against at least two sources (FIDE, Chess.com, World Chess Hall of
 * Fame, Wikipedia); Carlsen vs. Ernst (2004) and both 「试一试」 puzzles
 * checked with chess.js and Stockfish (threads/73-files/engine.md).
 * Data: src/content/players/chess-prodigies.ts.
 */
const chessProdigiesPage = {
  key: "chess-prodigies-page",
  content: {
    meta: {
      title: t({
        zh: "国际象棋神童：最年轻特级大师与世界冠军",
        en: "Chess Prodigies & Youngest Grandmasters",
      }),
      description: t({
        zh: "认识史上最年轻特级大师米什拉（12 岁）与最年轻世界冠军古克什（18 岁）：详解 GM 门槛、六位神童童年故事，附 13 岁卡尔森名局回放与两道杀题。",
        en: "Meet the youngest chess grandmaster (Abhimanyu Mishra, 12) and World Champion (Gukesh, 18), with six prodigy stories, a Carlsen replay, and 2 puzzles.",
      }),
      ogAlt: t({
        zh: "国际象棋神童：最年轻特级大师与世界冠军的棋盘故事",
        en: "Chess prodigies: the youngest grandmasters and champions on the board",
      }),
    },
    title: t({
      zh: "国际象棋神童：最年轻的特级大师与世界冠军",
      en: "Chess prodigies: the youngest grandmasters and champions",
    }),
    lead: t({
      zh: "**史上最年轻的国际象棋特级大师（GM）是美国少年阿比曼尤·米什拉，拿到资格时只有 12 岁 4 个月零 25 天；史上最年轻的世界冠军是印度棋手古克什，18 岁就站上了世界之巅。**从一百多年前看爸爸下棋的卡帕布兰卡，到 2026 年在世界冠军赛隔桌交手的两位 20 岁少年，这一页带你认识国际象棋史上最出名的天才少年，看一盘 13 岁卡尔森的精彩杀局，再亲手走两步小天才下过的绝杀。",
      en: "**The youngest chess grandmaster (GM) in history is Abhimanyu Mishra, who qualified at 12 years, 4 months, and 25 days old — and the youngest World Chess Champion is Gukesh Dommaraju, who won the crown at 18.** From José Raúl Capablanca watching his father play over a century ago to two 20-year-old former prodigies meeting in the 2026 World Championship, this page tells their childhood stories, replays a thrilling game by a 13-year-old Magnus Carlsen, and lets you try two real prodigy checkmates.",
    }),
    whatIsGm: {
      heading: t({
        zh: "什么是国际象棋特级大师（GM）？",
        en: "What is a chess grandmaster (GM)?",
      }),
      paragraphs: [
        t({
          zh: "特级大师（Grandmaster，简称 GM）是国际棋联（FIDE）颁发的最高等级称号——除了世界冠军之外，再没有比它更高的头衔。",
          en: "Grandmaster (GM) is the highest title awarded by FIDE, the world chess federation — apart from World Champion, nothing ranks above it.",
        }),
        t({
          zh: "想通过常规途径拿到 GM 称号，必须同时跨过两道硬门槛：第一，国际棋联等级分曾经达到或超过 **2500 分**；第二，在正式国际比赛里拿到至少 **3 个特级大师序分（GM norm）**，合计至少下满 27 盘棋，且对局表现分达到 2600 以上、对手里包含来自不同国家或地区的称号棋手。按 2022 年 7 月起实施的新规，这 3 个序分里至少有 1 个必须来自大型公开赛、奥林匹克团体赛或同等资格赛。",
          en: "Through the standard path, a player must clear two tough bars: reach a FIDE rating of **2500** or higher, and score **three GM norms** across at least 27 tournament games — performing at a 2600+ level against strong titled opponents from multiple federations. Under rules in place since July 2022, at least one norm must come from a large open Swiss tournament or a major event such as the Chess Olympiad.",
        }),
        t({
          zh: "国际棋联在 1950 年正式设立特级大师称号，男女通用，拿到就是一辈子的荣誉。全世界会下国际象棋的人数以亿计，但历史上拿到过 GM 称号的棋手大约只有两千人。也正因为门槛这么高，一个十二三岁的孩子拿到特级大师，才会让整个棋坛惊叹。",
          en: "FIDE created the GM title in 1950. It is open to all players regardless of gender, and once earned it is kept for life. Out of hundreds of millions of people who know how to play chess, only about 2,000 have ever become grandmasters — which is why a 12-year-old earning the title makes headlines around the world.",
        }),
      ],
    },
    records: {
      heading: t({
        zh: "最年轻特级大师的纪录怎么一步步被刷新？",
        en: "How did the youngest grandmaster record keep falling?",
      }),
      intro: t({
        zh: "从 1950 年的第一位纪录保持者 26 岁，到今天被压进 12 岁半，最年轻特级大师的年龄在七十多年里整整年轻了一半以上。",
        en: "Since 1950, the youngest grandmaster record has dropped from 26 years old to under 12 and a half — cutting the age more than in half in seventy years.",
      }),
      columns: {
        year: t({ zh: "年份", en: "Year" }),
        player: t({ zh: "棋手", en: "Player" }),
        age: t({ zh: "拿到资格时年龄", en: "Age qualified" }),
        note: t({ zh: "为什么特别", en: "Why it stood out" }),
      },
      rows: {
        bronstein: {
          year: t({ zh: "1950", en: "1950" }),
          player: t({
            zh: "大卫·布朗斯坦（苏联）",
            en: "David Bronstein (USSR)",
          }),
          age: t({ zh: "26 岁", en: "26 years" }),
          note: t({
            zh: "国际棋联首批 27 位特级大师里最年轻的一位",
            en: "The youngest of FIDE's first 27 grandmasters",
          }),
        },
        fischer: {
          year: t({ zh: "1958", en: "1958" }),
          player: t({ zh: "鲍比·费舍尔（美国）", en: "Bobby Fischer (USA)" }),
          age: t({ zh: "15 岁 6 个月 1 天", en: "15 yrs, 6 mos, 1 day" }),
          note: t({
            zh: "直接把纪录拉进 16 岁，并且保持了整整 33 年",
            en: "Pulled the record under 16 and held it for 33 years",
          }),
        },
        polgar: {
          year: t({ zh: "1991", en: "1991" }),
          player: t({
            zh: "朱迪特·波尔加（匈牙利）",
            en: "Judit Polgár (Hungary)",
          }),
          age: t({ zh: "15 岁 4 个月 28 天", en: "15 yrs, 4 mos, 28 days" }),
          note: t({
            zh: "比费舍尔快了约一个月，至今仍是唯一打破总纪录的女棋手",
            en: "Beat Fischer's mark by a month — the only woman to hold the overall record",
          }),
        },
        bu: {
          year: t({ zh: "1999", en: "1999" }),
          player: t({ zh: "卜祥志（中国）", en: "Bu Xiangzhi (China)" }),
          age: t({ zh: "13 岁 10 个月 13 天", en: "13 yrs, 10 mos, 13 days" }),
          note: t({
            zh: "历史上第一位不满 14 岁的特级大师",
            en: "The first grandmaster in history under 14 years old",
          }),
        },
        karjakin: {
          year: t({ zh: "2002", en: "2002" }),
          player: t({
            zh: "谢尔盖·卡尔亚金（乌克兰）",
            en: "Sergey Karjakin (Ukraine)",
          }),
          age: t({ zh: "12 岁 7 个月 0 天", en: "12 yrs, 7 mos, 0 days" }),
          note: t({
            zh: "第一位 12 岁特级大师，纪录保持了近 19 年",
            en: "The first 12-year-old GM; held the record for nearly 19 years",
          }),
        },
        mishra: {
          year: t({ zh: "2021", en: "2021" }),
          player: t({
            zh: "阿比曼尤·米什拉（美国）",
            en: "Abhimanyu Mishra (USA)",
          }),
          age: t({ zh: "12 岁 4 个月 25 天", en: "12 yrs, 4 mos, 25 days" }),
          note: t({
            zh: "现行世界纪录，在布达佩斯连打三站拿到序分",
            en: "Current world record, earned across three Budapest tournaments",
          }),
        },
      },
      afterTitle: t({
        zh: "12 岁俱乐部还有谁？",
        en: "Who else joined the 12-year-old GM club?",
      }),
      afterNote: [
        t({
          zh: "截至 2026 年，史上最年轻特级大师榜单前几名挤满了当代少年：除了第一名米什拉（2021），还有 2026 年升上第二名的阿根廷少年 **法乌斯蒂诺·奥罗（Faustino Oro，12 岁 6 个月 26 天）**、第三名卡尔亚金（2002）、第四名 **古克什（12 岁 7 个月 17 天，当年离打破卡尔亚金纪录只差 17 天）**、第五名土耳其少年 **亚厄兹·卡安·埃尔多姆什（Yağız Kaan Erdoğmuş，12 岁 9 个月 29 天，2024）**、第六名 **辛达罗夫（12 岁 10 个月，2018）** 和第七名 **普拉格纳南达（12 岁 10 个月 13 天，2018）**。挪威棋王 **卡尔森** 则是 13 岁 4 个月 27 天（2004）。",
          en: "As of 2026, the top of the all-time youngest GM list is packed with today's teenagers: behind Mishra (2021) come Argentina's **Faustino Oro** (12 years, 6 months, 26 days in 2026), Karjakin (2002), **Gukesh Dommaraju** (12 years, 7 months, 17 days in 2019 — just 17 days shy of Karjakin's record), Turkey's **Yağız Kaan Erdoğmuş** (12 years, 9 months, 29 days in 2024), **Javokhir Sindarov** (12 years and 10 months in 2018), and **R. Praggnanandhaa** (12 years, 10 months, 13 days in 2018). **Magnus Carlsen** earned his GM title at 13 years, 4 months, and 27 days in 2004.",
        }),
        t({
          zh: "在女子棋手中，中国棋手 **侯逸凡** 在 2008 年以 14 岁 6 个月成为史上最年轻的女子特级大师（男子女子通用的 GM 称号，不是女子特级大师 WGM），打破了此前由印度棋手科内鲁和匈牙利棋手波尔加保持的女子年龄纪录。",
          en: "Among female players, China's **Hou Yifan** became the youngest woman ever to earn the full Grandmaster title in 2008 at 14 years and 6 months old, beating the earlier female records set by Humpy Koneru and Judit Polgár.",
        }),
        t({
          zh: "为什么特级大师越来越年轻？电脑引擎、在线棋库和海量国际比赛，让今天的孩子在十岁出头就能见到过去棋手要花十年才能攒齐的局面；不过就像棋界常说的，工具变好了，真正拉开差距的还是每天愿意坐下来思考的耐心。",
          en: "Why are grandmasters getting younger? Chess engines, online databases, and frequent international tournaments let today's kids study in two years what used to take ten. Even so, tools only open the door — steady practice and curiosity still do the real work.",
        }),
      ],
    },
    champion: {
      heading: t({
        zh: "谁是最年轻的国际象棋世界冠军？",
        en: "Who is the youngest World Chess Champion?",
      }),
      paragraphs: [
        t({
          zh: "拿到特级大师只是敲开了顶尖棋坛的大门，真正的最高峰是成为国际象棋世界冠军——这一项的最年轻纪录，现在属于印度的 **古克什（Gukesh Dommaraju）**。",
          en: "Becoming a grandmaster opens the door to elite chess, but winning the World Chess Championship is the summit — and the youngest champion in history is India's **Gukesh Dommaraju**.",
        }),
        t({
          zh: "2024 年 4 月，17 岁的古克什先成为史上最年轻的世界冠军候选人赛冠军；同年 12 月在新加坡，他与卫冕冠军丁立人下满 14 盘慢棋，在第 14 盘抓住对手失误拿下胜利，成为第 18 位国际象棋世界冠军。那天他只有 **18 岁零 6 个月**，把加里·卡斯帕罗夫在 1985 年创下的纪录（22 岁 6 个月）整整提前了四年。",
          en: "In April 2024, at 17, Gukesh became the youngest winner of the Candidates Tournament. Eight months later in Singapore, he went all 14 classical games against defending champion Ding Liren and won the decider to become the 18th World Chess Champion. At **18 years and 6 months**, he broke Garry Kasparov's 1985 record (22 years and 6 months) by four full years.",
        }),
        t({
          zh: "神童时代在 2026 年写下新篇章：在 [2026 年国际象棋世界冠军赛](/players/world-chess-championship-2026) 上，20 岁的卫冕冠军古克什迎战同为 20 岁的乌兹别克斯坦挑战者 **辛达罗夫（Javokhir Sindarov）**——两位曾经在 12 岁就拿下特级大师的天才少年在最高舞台隔桌相对，最终辛达罗夫以 7.5 比 5.5 夺冠，成为第 19 位无争议世界冠军。想了解世界冠军赛一路走来的百余年历史，也可以看看 [国际象棋的历史](/history-of-chess)。",
          en: "The prodigy era reached a new milestone in 2026: in the [2026 World Chess Championship](/players/world-chess-championship-2026), 20-year-old defending champion Gukesh faced 20-year-old challenger **Javokhir Sindarov** of Uzbekistan — two players who both earned their grandmaster titles at age 12 — and Sindarov won 7.5–5.5 to become the 19th undisputed world champion. To see how the championship began back in 1886, read the [history of chess](/history-of-chess).",
        }),
      ],
    },
    stories: {
      heading: t({
        zh: "六位天才少年的童年故事",
        en: "Childhood stories of six famous chess prodigies",
      }),
      intro: t({
        zh: "这些名字听起来都很传奇，但回到童年，他们学棋的起点其实各不相同——有人四五岁摸棋，也有人七八岁才真正爱上它。",
        en: "Their records sound superhuman, yet their childhood starts were surprisingly different — some picked up chess at four, while others did not fall in love with it until seven or eight.",
      }),
      items: {
        gukesh: {
          name: t({
            zh: "古克什（Gukesh Dommaraju）",
            en: "Gukesh Dommaraju",
          }),
          badge: t({
            zh: "12 岁 GM · 18 岁世界冠军",
            en: "GM at 12 · World Champion at 18",
          }),
          text: t({
            zh: "古克什 2006 年生在印度金奈，**7 岁**才在学校课后班开始学棋，在神童里并不算最早。但他算棋极有耐心，很快在 2018 年拿下世青赛 12 岁组冠军，12 岁 7 个月拿到特级大师，18 岁成为史上最年轻的世界冠军。",
            en: "Born in Chennai in 2006, Gukesh did not start chess until **age 7** in an after-school club — later than many prodigies. Calm, deep calculation carried him to the World Under-12 title in 2018, a GM title at 12, and the World Championship at 18.",
          }),
        },
        sindarov: {
          name: t({
            zh: "辛达罗夫（Javokhir Sindarov）",
            en: "Javokhir Sindarov",
          }),
          badge: t({
            zh: "12 岁 GM · 2026 世界冠军",
            en: "GM at 12 · 2026 World Champion",
          }),
          text: t({
            zh: "2005 年生在乌兹别克斯坦塔什干，**4 岁半**跟着爷爷学下棋——爷爷不仅是棋协副主席，还会写侦探小说。辛达罗夫 12 岁 10 个月晋升特级大师，2025 年夺得国际象棋世界杯，随后在 [2026 世界冠军赛](/players/world-chess-championship-2026) 以 7.5 比 5.5 击败古克什，加冕第 19 位无争议世界冠军。",
            en: "Born in Tashkent in 2005, Sindarov learned chess at **four and a half** from his grandfather — a chess federation vice president who also wrote detective novels. He became a GM at 12 years and 10 months, won the 2025 Chess World Cup, and beat Gukesh 7.5–5.5 in the [2026 World Championship](/players/world-chess-championship-2026) to become the 19th undisputed world champion.",
          }),
        },
        carlsen: {
          name: t({ zh: "卡尔森（Magnus Carlsen）", en: "Magnus Carlsen" }),
          badge: t({
            zh: "13 岁 GM · 五届世界冠军",
            en: "GM at 13 · 5-time World Champion",
          }),
          text: t({
            zh: "挪威棋王卡尔森 **5 岁**时爸爸就教过他下棋，可他当时一点也不着迷，更喜欢拼拼图、背世界各国国旗和首都。直到 **8 岁**为了赢过姐姐，他才认真开始摆棋谱，一年之内等级分暴涨一千多分，13 岁成为特级大师，后来五次夺得世界冠军。",
            en: "Magnus Carlsen's father taught him the rules at **age 5**, but Magnus barely cared — he preferred jigsaw puzzles and memorizing country flags and capitals. Around **age 8**, wanting to beat his older sister sparked his obsession. His rating jumped over 1,000 points in a single year, he became a GM at 13, and he went on to win five World Championships.",
          }),
        },
        fischer: {
          name: t({ zh: "费舍尔（Bobby Fischer）", en: "Bobby Fischer" }),
          badge: t({
            zh: "13 岁世纪之局 · 15 岁 GM",
            en: "Game of the Century at 13 · GM at 15",
          }),
          text: t({
            zh: "**6 岁**那年，姐姐琼在街角糖果店买了一副塑料国际象棋，小费舍尔照着盒里的说明书学会了规则。**13 岁**时，他在纽约下出震惊棋坛的弃后名局 [世纪之局](/games/chess/game-of-the-century)；14 岁夺得美国冠军，15 岁半成为当时最年轻的特级大师。",
            en: "At **age 6**, Bobby Fischer learned the rules from the booklet inside a plastic set his older sister Joan bought at a candy store. At **13**, he stunned the chess world with his queen sacrifice in the [Game of the Century](/games/chess/game-of-the-century), won the U.S. Championship at 14, and became the youngest GM in history at 15.",
          }),
        },
        polgar: {
          name: t({ zh: "朱迪特·波尔加（Judit Polgár）", en: "Judit Polgár" }),
          badge: t({
            zh: "15 岁破总纪录 · 史上最强女棋手",
            en: "Broke overall GM record at 15",
          }),
          text: t({
            zh: "匈牙利姑娘朱迪特和两位姐姐在家接受父母的教育实验，每天把下棋当成主课。她 **12 岁**就冲进世界前 100 名并登顶女子世界第一，1991 年以 **15 岁 4 个月**打破费舍尔保持了 33 年的最年轻特级大师纪录，也是史上唯一打进世界前十、突破 2700 分并击败过世界第一卡斯帕罗夫的女棋手——想看她的完整故事和名局，可以读 [朱迪特·波尔加与传奇女棋手](/players/judit-polgar)。",
            en: "Raised in Hungary with her two sisters in their parents' home-education project, Judit treated chess as a daily craft. At **12**, she broke into the world top 100 and became the world's top-rated woman. In 1991, at **15 years and 4 months**, she broke Bobby Fischer's 33-year-old youngest GM record — and remains the only woman to reach the world top 10, cross 2700, and beat a reigning world number one (Garry Kasparov). Read her full story on our [Judit Polgár page](/players/judit-polgar).",
          }),
        },
        capablanca: {
          name: t({
            zh: "卡帕布兰卡（José Raúl Capablanca）",
            en: "José Raúl Capablanca",
          }),
          badge: t({
            zh: "前国际棋联时代神童 · 第三位世界冠军",
            en: "Pre-FIDE prodigy · 3rd World Champion",
          }),
          text: t({
            zh: "1888 年生在古巴哈瓦那。据他自己回忆，**4 岁**看爸爸和朋友下棋就看会了规则，还在一旁提醒爸爸把马走错了。1901 年，离 **13 岁**生日还差两天时，他在正式对抗赛里击败了古巴冠军胡安·科尔索，后来在 1921 年成为第三位国际象棋世界冠军。",
            en: "Born in Havana in 1888, Capablanca lived before FIDE titles existed. In his own telling, he learned the rules at **age 4** just by watching his father play — and even caught his father making an illegal knight move. Two days before his **13th birthday** in 1901, he defeated Cuban champion Juan Corzo in a match, and in 1921 he became the third World Chess Champion.",
          }),
        },
      },
    },
    game: {
      heading: t({
        zh: "看一盘 13 岁少年的名局：卡尔森的连环弃子（2004）",
        en: "Watch a 13-year-old play: Magnus Carlsen's 2004 attack",
      }),
      paragraphs: [
        t({
          zh: "2004 年 1 月，刚满 **13 岁**的卡尔森在荷兰维克安泽参加 Corus C 组比赛，执白迎战荷兰国际大师西普克·恩斯特（Sipke Ernst）。这盘棋只用了 **29 个回合**就以将死结束，帮他拿下了人生第一个特级大师序分，也让评论员开始叫他「国际象棋界的莫扎特」。",
          en: "In January 2004, just past his **13th birthday**, Magnus Carlsen played White against Dutch International Master Sipke Ernst in the Corus C tournament in Wijk aan Zee. The game ended in checkmate in **29 moves**, helped him score his first GM norm, and led writers to call him the “Mozart of chess.”",
        }),
        t({
          zh: "第 17 回合黑方走完 c5 后，白方突然走出 **18. Ng6!**——直接把马送进黑王门前。电脑分析确认，这步弃马正是局面的最佳着法。黑方一旦吃掉这匹马，白后立刻杀进 e6 将军，接着 **21. Bxh6!** 弃象、**22. Rxh6+!** 弃车，把黑王身前的兵城彻底拆空，最后从第 26 回合起连将追杀，一举将死。",
          en: "After Black's 17...c5, Carlsen launched **18. Ng6!** — sacrificing his knight right in front of the black king. Computer analysis confirms it is the best move on the board. Once Black took the knight, White's queen swooped in with check, followed by **21. Bxh6!** and **22. Rxh6+!** to rip away the king's pawn shelter, ending in a forced mating chase.",
        }),
      ],
      figureAlt: t({
        zh: "2004 年卡尔森对恩斯特第 17 回合后局面：白马在 e5 指向 g6 准备弃子攻王",
        en: "Carlsen vs. Ernst (2004) after 17...c5: White's knight on e5 aims at g6 to launch a king-side sacrifice",
      }),
      figureCaption: t({
        zh: "关键瞬间：13 岁的卡尔森在这里走出 18. Ng6!，主动弃马撬开黑王防线",
        en: "The turning point: 13-year-old Carlsen plays 18. Ng6!, sacrificing his knight to crack open Black's king",
      }),
      replayCaption: t({
        zh: "2004 年 1 月 24 日，卡尔森（白，13 岁）胜 恩斯特（黑），29 回合将死。点「下一步」看连环弃子，随时可以点下方链接和电脑接着下。",
        en: "24 January 2004: Magnus Carlsen (White, age 13) vs. Sipke Ernst (Black), checkmate in 29 moves. Step through the sacrifices, or play on against the computer from any move.",
      }),
      replayAlt: t({
        zh: "国际象棋开局局面，2004 年卡尔森对恩斯特的对局从这里开始",
        en: "The chess starting position, where Carlsen vs. Ernst (2004) begins",
      }),
      after: t({
        zh: "想再看一盘同样震撼的 13 岁少年名局？去翻翻费舍尔的 [世纪之局](/games/chess/game-of-the-century)，或者逛逛我们的 [经典名局](/games) 合集。",
        en: "Want another unforgettable game played by a 13-year-old? Replay Bobby Fischer's [Game of the Century](/games/chess/game-of-the-century), or browse all our [famous games](/games).",
      }),
    },
    tryIt: {
      heading: t({
        zh: "试一试：走走小天才的绝杀",
        en: "Try it: play two real prodigy checkmates",
      }),
      intro: t({
        zh: "下面两道题都来自真实比赛，由 13 岁的卡尔森和 10 岁的朱迪特·波尔加亲手下出。每道题都有唯一的强制杀棋——在棋盘上直接走走看！",
        en: "Both puzzles come from real tournament games played by 13-year-old Magnus Carlsen and 10-year-old Judit Polgár. Each has one forced checkmate — try finding it on the board!",
      }),
      puzzles: {
        "carlsen-mate": {
          title: t({
            zh: "第 1 题：13 岁卡尔森的最后一击（一步杀）",
            en: "Puzzle 1: 13-year-old Carlsen's final blow (mate in 1)",
          }),
          prompt: t({
            zh: "白先，一步将死黑王。",
            en: "White to move and checkmate in 1.",
          }),
          intro: t({
            zh: "这就是上面那盘棋的第 29 回合。黑车刚退到 f6 挡住将军，却反而把黑王的退路堵得更死，而 g3 的白车又牢牢封住了整个 g 线。白后落到哪一格，黑王一步也逃不掉？",
            en: "This is move 29 of the game above. Black's rook just stepped to f6 to block the check, crowding the king even more while White's rook on g3 seals off the entire g-file. Which square lets White's queen deliver instant checkmate?",
          }),
          alt: t({
            zh: "2004 年卡尔森对恩斯特第 29 回合前局面：白方后在 f5、车在 g3，轮到白方一步将死",
            en: "Carlsen vs. Ernst (2004) before move 29: White has a queen on f5 and rook on g3, ready to mate in one",
          }),
          hint: t({
            zh: "黑王在 f7，g 线被白车封死。找一格让白后将军，同时盖住 e8、e7、e6 这几条逃生路。",
            en: "The black king on f7 cannot step to the g-file because of the white rook on g3. Look for a queen check on the 7th rank.",
          }),
          answer: t({
            zh: "**29. Qd7#**。白后跳到 d7 将军，白车牢牢封住 g 线，白后封住 e8、e7、e6，f6 和 f8 也被黑方自己的车堵死，而且没有任何黑子能吃掉 d7 的白后。",
            en: "**29. Qd7#**. The queen checks on d7, cutting off every escape square while the rook on g3 guards the g-file — checkmate!",
          }),
        },
        "polgar-mate": {
          title: t({
            zh: "第 2 题：10 岁波尔加的后马绝杀（两步杀）",
            en: "Puzzle 2: 10-year-old Judit Polgár's queen-and-knight mate (mate in 2)",
          }),
          prompt: t({
            zh: "白先，两步将死黑王。",
            en: "White to move and checkmate in 2.",
          }),
          intro: t({
            zh: "1986 年保加利亚阿尔贝纳比赛，**10 岁**的朱迪特·波尔加执白刚刚弃车轰开黑王城堡（1. Rxh7 Rxh7 2. Qxg6+ Kh8）。现在黑王缩在 h8 角落，找出她接下来两步将死黑王的招法！",
            en: "In Albena, Bulgaria (1986), **10-year-old** Judit Polgár had just sacrificed her rook to blast open the corner (1. Rxh7 Rxh7 2. Qxg6+ Kh8). Black's king is trapped on h8 — find her forced mate in two!",
          }),
          alt: t({
            zh: "1986 年 10 岁波尔加对局局面：白后在 g6、白马在 d4，黑王在 h8，轮到白方两步将死",
            en: "10-year-old Judit Polgár (1986): White has a queen on g6 and knight on d4 against Black's king on h8, White to mate in two",
          }),
          hint: t({
            zh: "第一步用白后冲上底线将军，把黑王赶到 g7；第二步让 d4 的白马跳上去将死！",
            en: "First send the queen to the back rank with check to force the king to g7. Then bring the knight from d4 to finish the mate!",
          }),
          answer: t({
            zh: "**1. Qe8+ Kg7 2. Nf5#**。白后先去 e8 将军，黑王只能走到 g7（唯一合法应着）；接着白马跳到 f5 将军，后和马一起把黑王的每一条退路全部封死。",
            en: "**1. Qe8+ Kg7 2. Nf5#**. The queen check on e8 forces the king to g7 (its only legal move), and the knight leaps to f5 for a clean queen-and-knight checkmate.",
          }),
        },
      },
      hintLabel: t({ zh: "提示", en: "Hint" }),
      answerLabel: t({ zh: "答案", en: "Answer" }),
    },
    parents: {
      heading: t({
        zh: "写给家长：孩子学棋，一定要当神童吗？",
        en: "For parents: does your child need to be a prodigy?",
      }),
      paragraphs: [
        t({
          zh: "完全不需要。神童故事听起来很燃，但几乎每一位 12 岁特级大师背后，都是每天数小时的专项训练、私人教练和全家跟着跑国际比赛——绝大多数孩子既不需要、也没必要走这条路。",
          en: "Not at all. Prodigy stories are inspiring, yet nearly every 12-year-old grandmaster trains for hours every day with coaches and travels internationally with full-time family support — a path that almost no child needs to take.",
        }),
        t({
          zh: "就连世界冠军自己的童年也在提醒我们：**起步晚一点没关系，一开始没兴趣也没关系。**古克什 7 岁才第一次摸棋，卡尔森 5 岁学完规则放了整整三年才重新爱上它。对普通家庭来说，下棋最宝贵的不是奖杯和分数，而是孩子愿意坐下来想一步、输了也能笑着说「再来一盘」。",
          en: "Even the champions' own childhoods show there is no rush: **starting later is fine, and taking time to warm up is fine.** Gukesh did not start until age 7, and Carlsen ignored chess for three years after learning the rules at 5. For most families, the real win is a child who enjoys thinking ahead and can smile after a loss and say, “Let's play again.”",
        }),
        t({
          zh: "如果想让孩子开心学棋，不妨把节奏放慢：每次玩 15 到 20 分钟就收手，留一点意犹未尽；夸他「这步想得很仔细」，而不只夸「你赢了」；多陪他下一盘，或者一起在 [人机对战](/ai) 里挑简单难度合作闯关。想看更务实的启蒙步骤，可以读读 [少儿国际象棋入门](/chess-for-kids)；想知道科学证据到底怎么评价下棋的作用，看 [下棋的好处](/benefits-of-chess)。",
          en: "If you want chess to stay fun at home, keep it light: stop after 15 or 20 minutes while your child still wants more, praise careful thinking rather than just winning, and play together — or team up on easy mode to [play the computer](/ai). For a step-by-step home guide, read [chess for kids](/chess-for-kids); for an honest look at what research actually says, see [benefits of chess](/benefits-of-chess).",
        }),
      ],
    },
    quick: [
      {
        q: t({
          zh: "史上最年轻的国际象棋特级大师是谁？",
          en: "Who is the youngest chess grandmaster ever?",
        }),
        a: t({
          zh: "美国棋手阿比曼尤·米什拉（Abhimanyu Mishra）。他在 2021 年 6 月拿到特级大师资格时，只有 12 岁 4 个月零 25 天，打破了卡尔亚金保持近 19 年的纪录。",
          en: "Abhimanyu Mishra of the United States. He qualified for the GM title in June 2021 at 12 years, 4 months, and 25 days old, breaking Sergey Karjakin's nearly 19-year-old record.",
        }),
      },
      {
        q: t({
          zh: "史上最年轻的国际象棋世界冠军是谁？",
          en: "Who is the youngest World Chess Champion?",
        }),
        a: t({
          zh: "印度棋手古克什（Gukesh Dommaraju）。2024 年 12 月他在新加坡战胜丁立人夺冠，年仅 18 岁零 6 个月，比此前的纪录保持者卡斯帕罗夫年轻了四岁。",
          en: "Gukesh Dommaraju of India. He defeated Ding Liren in Singapore in December 2024 at 18 years and 6 months old, beating Garry Kasparov's 1985 record by four years.",
        }),
      },
      {
        q: t({
          zh: "历史上最年轻的女子特级大师（GM）是谁？",
          en: "Who is the youngest female chess grandmaster?",
        }),
        a: t({
          zh: "中国棋手侯逸凡在 2008 年以 14 岁 6 个月拿到男子女子通用的特级大师（GM）称号，是史上最年轻的女特级大师。而匈牙利的朱迪特·波尔加在 1991 年以 15 岁 4 个月打破了当时的男女总纪录。",
          en: "China's Hou Yifan became the youngest female full Grandmaster in 2008 at 14 years and 6 months old. Earlier, Hungary's Judit Polgár broke the overall record (men and women) in 1991 at 15 years and 4 months.",
        }),
      },
      {
        q: t({
          zh: "国际象棋特级大师（GM）需要达到多少分？",
          en: "What rating do you need to become a grandmaster?",
        }),
        a: t({
          zh: "按照国际棋联常规规则，必须曾经达到至少 2500 分的 FIDE 等级分，同时在正式国际比赛里取得 3 个特级大师序分（合计至少 27 盘棋，且至少 1 个来自公开赛或奥赛等规定赛事）。",
          en: "Under FIDE's standard rules, a player must reach a FIDE rating of at least 2500 and earn three GM norms across at least 27 tournament games, with at least one norm from an open tournament or major event.",
        }),
      },
      {
        q: t({
          zh: "成为特级大师以后，会因为退步被取消称号吗？",
          en: "Can a chess grandmaster lose their title?",
        }),
        a: t({
          zh: "正常情况下不会。国际棋联特级大师（GM）是终身称号，哪怕以后等级分掉到 2500 以下也会保留（除非因严重作弊等违规被国际棋联正式撤销）。",
          en: "Not through rating drops. The FIDE Grandmaster title is awarded for life even if a player's rating later falls below 2500 (it can only be revoked for serious misconduct such as cheating).",
        }),
      },
      {
        q: t({
          zh: "孩子七八岁才学国际象棋，会不会太晚？",
          en: "Is age 7 or 8 too late for a child to start chess?",
        }),
        a: t({
          zh: "一点也不晚。世界冠军古克什 7 岁才学棋，五届世界冠军卡尔森 8 岁才真正开始认真练棋；对绝大多数孩子来说，享受思考和坚持下棋远比起步年龄更重要。",
          en: "Not at all. World Champion Gukesh started at 7, and five-time champion Magnus Carlsen did not get serious until 8. For almost every child, enjoying the game matters far more than starting early.",
        }),
      },
    ],
    sources: {
      heading: t({ zh: "资料来源", en: "Sources" }),
      intro: t({
        zh: "这一页的人物年龄、年份和特级大师规则都至少对照了下面两个来源；卡帕布兰卡 4 岁看棋的故事注明了来自他本人回忆。2004 年卡尔森对恩斯特的对局着法对照了 Chess.com 与维基百科，进攻段评估与两道「试一试」杀题均用走法生成器和 Stockfish 核对过。",
        en: "Ages, years, and FIDE title rules on this page were checked against at least two of the sources below; Capablanca's age-4 story is noted as his own telling. Carlsen vs. Ernst (2004) was verified against Chess.com and Wikipedia, and its attacking moves and both puzzles were checked with our move generator and Stockfish.",
      }),
    },
    next: {
      heading: t({ zh: "接下来看什么", en: "What to read next" }),
      paragraphs: [
        t({
          zh: "想看两位昔日 12 岁神童的巅峰对决？去读 [2026 国际象棋世界冠军赛](/players/world-chess-championship-2026)，回放 13 岁费舍尔的 [世纪之局](/games/chess/game-of-the-century)，或者认识 19 世纪天才 [保罗·莫菲](/players/paul-morphy) 与 23 岁凭大胆弃子夺冠的 [米哈伊尔·塔尔](/players/mikhail-tal)。",
          en: "Want to revisit the title match between two former 12-year-old prodigies? Read about the [2026 World Chess Championship](/players/world-chess-championship-2026), replay 13-year-old Bobby Fischer's [Game of the Century](/games/chess/game-of-the-century), or meet 19th-century genius [Paul Morphy](/players/paul-morphy) and daring world champion [Mikhail Tal](/players/mikhail-tal).",
        }),
        t({
          zh: "想自己学招数？先看 [国际象棋基础战术](/tactics/chess) 和 [国际象棋规则](/rules/chess)，或者跟着 [国际象棋入门课](/learn/chess) 一步步练，再去 [人机对战](/ai) 试试手气。",
          en: "Ready to sharpen your own game? Explore [chess tactics](/tactics/chess) and the [chess rules](/rules/chess), try the interactive [chess lesson](/learn/chess), or [play the computer](/ai).",
        }),
      ],
    },
  },
} satisfies Dictionary;

export default chessProdigiesPage;
