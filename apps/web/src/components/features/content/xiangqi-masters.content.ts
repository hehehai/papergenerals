import { type Dictionary, t } from "intlayer";

/**
 * /players/xiangqi-masters 中国象棋传奇大师 (project threads/74.md).
 * Written for 8–15 year olds and parents: six undisputed Xiangqi
 * Grandmasters (Yang Guanlin, Hu Ronghua, Lü Qin, Xu Yinchuan, Tang Dan,
 * Wang Linna) plus Vietnam's Lai Ly Huynh winning the 2025 World Xiangqi
 * Championship, an interactive replay of Hu Ronghua's 2000 Fly-Elephant win,
 * and two unique-solution 「试一试」 puzzles.
 * English copy intentionally avoids Han characters so the English glyph
 * font subsets stay byte-identical.
 */
const xiangqiMastersPage = {
  key: "xiangqi-masters-page",
  content: {
    meta: {
      title: t({
        zh: "中国象棋传奇大师：6 位象棋特级大师与棋王",
        en: "Famous Xiangqi Players: 6 Grandmasters",
      }),
      description: t({
        zh: "认识杨官璘、胡荣华、吕钦、许银川、唐丹、王琳娜 6 位象棋特级大师与 2025 世界冠军赖理兄，附胡荣华飞相局回放与 2 道杀法试一试。",
        en: "Meet 6 legendary xiangqi Grandmasters (Yang Guanlin, Hu Ronghua, Lu Qin, Xu Yinchuan, Tang Dan, Wang Linna) and 2025 champion Lai Ly Huynh, with puzzles.",
      }),
    },
    title: t({
      zh: "中国象棋传奇大师：6 位棋王与 2025 世界冠军",
      en: "Famous Xiangqi Players: 6 Chinese Chess Grandmasters",
    }),
    lead: t({
      zh: "中国象棋史上最受尊敬的传奇特级大师包括杨官璘、胡荣华、吕钦、许银川、唐丹和王琳娜，而在 2025 年世界象棋锦标赛上，越南棋手赖理兄的夺冠更为这项古老棋艺掀开了国际化新篇章。往下滑认识他们的故事，还能在棋盘上回放胡荣华的飞相局名局，亲手走两道杀法题。",
      en: "The most famous xiangqi (Chinese chess) players in history include six legendary Grandmasters — Yang Guanlin, Hu Ronghua, Lu Qin, Xu Yinchuan, Tang Dan, and Wang Linna — alongside Vietnam's Lai Ly Huynh, whose 2025 World Championship victory opened a new global chapter for the game. Below, explore their stories, replay a real Hu Ronghua master game, and try two checkmate puzzles on the board.",
    }),
    roster: {
      heading: t({
        zh: "一张卡认识 7 位传奇人物",
        en: "Meet the 7 stars at a glance",
      }),
      intro: t({
        zh: "下面每张卡片都配了一枚代表棋风的手绘棋子——点任意一张卡片，就能直接跳到对应的故事。",
        en: "Each card carries a hand-drawn xiangqi piece that fits that player's style. Tap any card to jump straight to their story.",
      }),
      jump: t({ zh: "读故事", en: "Read story" }),
      items: {
        yang: {
          tag: t({
            zh: "1925–2008 · 4 届全国冠军",
            en: "1925–2008 · 4x National Champion",
          }),
          name: t({
            zh: "杨官璘「南粤棋王」",
            en: "Yang Guanlin — The Southern King",
          }),
          blurb: t({
            zh: "新中国第一位全国冠军，残局功力如魔术，还教出了吕钦和许银川。",
            en: "China's first national champion in 1956, an endgame wizard who later coached Lu Qin and Xu Yinchuan.",
          }),
        },
        hu: {
          tag: t({
            zh: "1945– · 14 届全国冠军",
            en: "1945– · 14x National Champion",
          }),
          name: t({ zh: "胡荣华「胡司令」", en: "Hu Ronghua — Commander Hu" }),
          blurb: t({
            zh: "15 岁夺冠、十连霸、55 岁再登顶，把飞相局和过宫炮下成了艺术。",
            en: "Champion at 15, ten titles in a row, and champion again at 55 — famous for creative openings and blindfold play.",
          }),
        },
        lu: {
          tag: t({
            zh: "1962– · 5 届全国 · 5 届世界冠军",
            en: "1962– · 5x National · 5x World Champion",
          }),
          name: t({
            zh: "吕钦「羊城大帅」",
            en: "Lu Qin — Grand Marshal of Guangzhou",
          }),
          blurb: t({
            zh: "落子快如闪电，中局进攻像出鞘的飞刀，拿过五次世界冠军。",
            en: "Lightning-fast moves and razor-sharp middlegame attacks that won him five World Xiangqi Championships.",
          }),
        },
        xu: {
          tag: t({
            zh: "1975– · 6 届全国 · 3 届世界冠军",
            en: "1975– · 6x National · 3x World Champion",
          }),
          name: t({
            zh: "许银川「许仙」",
            en: "Xu Yinchuan — The Tai Chi Master",
          }),
          blurb: t({
            zh: "18 岁首夺全国冠军，下棋沉稳如打太极，残局功夫号称「鬼魅残功」。",
            en: "National champion at 18, known for calm, balanced play and an uncanny endgame touch called 'Ghost Kung Fu.'",
          }),
        },
        tang: {
          tag: t({
            zh: "1990– · 10 届全国 · 4 届世界冠军",
            en: "1990– · 10x National · 4x World Champion",
          }),
          name: t({
            zh: "唐丹「象棋超级丹」",
            en: "Tang Dan — Super Dan of Xiangqi",
          }),
          blurb: t({
            zh: "10 岁学棋、17 岁登顶，拿下十次全国女子冠军和四次世界女子冠军。",
            en: "Started at age 10, became a national champion at 17, and went on to win 10 national and 4 world women's titles.",
          }),
        },
        wang: {
          tag: t({
            zh: "1980– · 4 届全国 · 2 届世界冠军",
            en: "1980– · 4x National · 2x World Champion",
          }),
          name: t({
            zh: "王琳娜 · 女子大满贯",
            en: "Wang Linna — Women's Grand Slam",
          }),
          blurb: t({
            zh: "17 岁首夺全国女子冠军，集世界、亚洲、全国冠军于一身，棋风犀利果断。",
            en: "National women's champion at 17 and a Grand Slam winner of world, Asian, and national titles with bold attacking style.",
          }),
        },
        lai: {
          tag: t({
            zh: "1990– · 2025 世界冠军",
            en: "1990– · 2025 World Champion",
          }),
          name: t({ zh: "赖理兄（越南）", en: "Lai Ly Huynh (Vietnam)" }),
          blurb: t({
            zh: "2025 年上海第 19 届世锦赛执黑夺冠，成为自 1990 年世锦赛创办以来首位非中国籍男子个人世界冠军。",
            en: "Won the 2025 World Championship in Shanghai with the black pieces — the first non-Chinese men's standard champion since the tournament began in 1990.",
          }),
        },
      },
    },
    grandmaster: {
      heading: t({
        zh: "什么是「象棋特级大师」？",
        en: "What Is a Xiangqi Grandmaster?",
      }),
      paragraphs: [
        t({
          zh: "「象棋特级大师」是中国象棋界最高的技术称号，就像游戏里的最高段位勋章，一旦获得就是终身荣誉。",
          en: "Xiangqi Grandmaster is the highest title a Chinese chess player can earn — like the top rank badge in a sport, kept for life once won.",
        }),
        t({
          zh: "在象棋世界里，有两套并行但都很权威的最高称号。第一套是中国国内的「象棋特级大师」（女子称女子特级大师），1982 年首次授予时全国只有两个人拿到：杨官璘和胡荣华。想拿到这个称号，通常要在竞争极其激烈的全国象棋个人赛夺冠，或在大赛名次和等级分上全部达标。",
          en: "There are two parallel top titles in xiangqi. Inside China, the Chinese Xiangqi Association awards the national Xiangqi Grandmaster title (and Women's Grandmaster). When it was first awarded in 1982, only two players in the country received it: Yang Guanlin and Hu Ronghua. Earning it usually requires winning the fiercely competitive Chinese National Individual Championship or hitting strict top-level tournament benchmarks.",
        }),
        t({
          zh: "第二套是世界象棋联合会（WXF）的国际称号，从高到低分为「国际特级大师（IGM）」「国际大师（IM）」和「棋联大师（FM）」。按世界象棋联合会 2020 年起施行的标准，在每两年一届的世界象棋锦标赛上，男子个人拿到前三名（或两次第四名）、女子个人拿到冠军，就能申请国际特级大师。想先了解象棋是怎么从古代走到今天这些大赛的，可以先翻一翻[中国象棋的历史](/history-of-xiangqi)。",
          en: "Globally, the World Xiangqi Federation (WXF) awards three ranks from highest to lowest: International Grandmaster (IGM), International Master (IM), and Federation Master (FM). Under WXF's 2020 title regulations, finishing in the top three of the men's individual World Xiangqi Championship (or placing fourth twice) or winning the women's world title qualifies a player for IGM. To see how xiangqi grew from ancient boards into global tournaments, visit our [History of Xiangqi](/history-of-xiangqi).",
        }),
      ],
    },
    yang: {
      heading: t({
        zh: "杨官璘（1925–2008）：「南粤棋王」与残局「魔叔」",
        en: "Yang Guanlin (1925–2008): The Southern King and 'Magic Uncle'",
      }),
      paragraphs: [
        t({
          zh: "杨官璘是新中国第一位全国象棋冠军，也是广东象棋一代代名将的领路人。",
          en: "Yang Guanlin was China's very first national xiangqi champion in 1956, and the coach who built the powerhouse Guangdong team.",
        }),
        t({
          zh: "他出生在广东东莞凤岗，6 岁就因下棋厉害闻名乡里，10 岁时大家已经叫他「乡下棋王」。1956 年首届全国象棋锦标赛举办，杨官璘一举夺冠；之后又在 1957 年、1959 年以及 1962 年（与年轻的胡荣华并列）三度登顶，一共拿下 4 次全国个人赛冠军，1982 年成为首批象棋特级大师之一。",
          en: "Born in Fenggang, Dongguan (Guangdong Province), Yang was already famous in his hometown at age 6 and nicknamed the 'Village Chess King' by age 10. He won the inaugural Chinese National Championship in 1956, then won again in 1957, 1959, and 1962 (tied with a teenage Hu Ronghua) for four national titles in total. In 1982, he became one of the first two Xiangqi Grandmasters.",
        }),
        t({
          zh: "棋迷爱叫他「南粤棋王」，也叫他「魔叔」——如果把棋局比作盖房子，杨官璘最厉害的本领是「打地基」和「精装修」。哪怕棋盘上只剩下几个小卒和一两枚大子，他也能算清每一步微小差别，把看似平淡的残局下出魔术般的效果。晚年他执教广东队、编写《弈林新编》等名著，培养出吕钦、许银川等一代名将。",
          en: "Fans called him the 'Southern King' and 'Magic Uncle.' If a game of xiangqi were like building a house, Yang was a master of both solid foundations and fine finishing touches. Even when only a few pawns and one or two big pieces remained on the board, he could squeeze magic out of tiny endgame edges. Later in life he coached Guangdong, edited magazines, wrote classic textbooks, and mentored future world champions Lu Qin and Xu Yinchuan.",
        }),
      ],
    },
    hu: {
      heading: t({
        zh: "胡荣华（1945–）：15 岁夺冠、十连霸的「胡司令」",
        en: "Hu Ronghua (1945–): 'Commander Hu,' Champion at 15 and 55",
      }),
      paragraphs: [
        t({
          zh: "胡荣华拿过 14 次全国象棋个人赛冠军，至今同时保持着「最年轻冠军」和「最年长冠军」两项惊人纪录。",
          en: "Hu Ronghua won the Chinese National Championship an astonishing 14 times — holding the records for both the youngest and the oldest champion in history.",
        }),
        t({
          zh: "1960 年，只有 15 岁的上海少年胡荣华第一次参加全国赛就一鸣惊人夺得冠军。从 1960 年到 1979 年，虽然中间有几年全国赛停办，但他连续十届稳稳把冠军留在手里（其中 1962 年与杨官璘并列），创下棋坛著名的「十连霸」。之后他在 1983、1985、1997 年继续夺冠，2000 年更是以 55 岁高龄第 14 次登顶！棋界敬称他为「胡司令」，1982 年与杨官璘同批获评象棋特级大师。",
          en: "In 1960, at just 15 years old, Shanghai teenager Hu Ronghua entered his very first national championship and won it outright. Between 1960 and 1979 (with pauses in years when the tournament was not held), he won ten consecutive championships in a row (sharing the 1962 title with Yang Guanlin). He added titles in 1983, 1985, and 1997, and then stunned everyone in 2000 by winning his 14th title at age 55! Fans fondly call him 'Commander Hu.'",
        }),
        t({
          zh: "如果说传统高手像按兵法排阵的将军，胡荣华就像一位不按套路出牌的魔术师指挥官。很多过去被认为「太软」「不好用」的冷门开局——比如先手第一步走相的「飞相局」、后手把马藏在侧翼的「反宫马」、以及「过宫炮」——都被他研究出无数新花样，变成了现代象棋的主流武器。他还特别擅长盲棋，不看棋盘就能凭记忆同时和十多位对手下棋。",
          en: "If traditional masters were like generals following a classic manual, Hu Ronghua was a magician-commander who invented new spells. Openings that players once dismissed as too quiet — like the Fly-Elephant Opening (moving an Elephant on move one), the Counter-Palace Horse, and the Cross-Palace Cannon — became modern favorites because of his ideas. He was also famous for blindfold exhibitions, playing up to 14 opponents at once from memory without looking at the boards.",
        }),
      ],
    },
    lu: {
      heading: t({
        zh: "吕钦（1962–）：快如闪电的「羊城大帅」",
        en: "Lu Qin (1962–): The Lightning-Fast 'Grand Marshal of Guangzhou'",
      }),
      paragraphs: [
        t({
          zh: "吕钦是杨官璘的得意门生，拿过 5 次全国个人赛冠军和 5 次世界象棋锦标赛男子个人冠军，以落子飞快、中局凌厉闻名棋坛。",
          en: "Trained by Yang Guanlin, Lu Qin won five Chinese National Championships and five World Xiangqi Championships, famed for his blistering speed and sharp attacks.",
        }),
        t({
          zh: "他出生在广东惠东，年轻时人们叫他「羊城少帅」，后来尊称「羊城大帅」，也因出手快准狠被叫做「小吕飞刀」。1986 年和 1988 年他两度在全国赛夺冠，1990 年在新加坡拿下首届世界象棋锦标赛男子个人冠军，之后又在 1995、1997、2001、2005 年四度称雄世界赛场；国内赛场还在 1999、2003、2004 年再夺三冠。",
          en: "Born in Guangdong, Lu Qin was nicknamed the 'Young Marshal' and later the 'Grand Marshal of Guangzhou.' He won the national championship in 1986, 1988, 1999, 2003, and 2004, and dominated the world stage — winning the very first World Xiangqi Championship in Singapore in 1990, followed by four more world crowns in 1995, 1997, 2001, and 2005.",
        }),
        t({
          zh: "看吕钦下棋，就像看短跑运动员百米冲刺：对手还在想怎么布防，他的车马炮已经呼啸过河、直指九宫。他与同门师弟许银川并称「岭南双雄」，撑起了广东象棋几十年的辉煌。想在棋盘上看看他参与的精彩实战？可以打开本站的[李智屏先胜吕钦（2004 象甲名局）](/games/xiangqi/li-zhiping-vs-lu-qin)，体会强强对话里一步弃炮如何引爆全场。",
          en: "Watching Lu Qin play feels like watching a sprinter blast off the starting blocks: before his opponent finishes setting up a defense, Lu's chariots, horses, and cannons are already storming across the river. Together with his Guangdong teammate Xu Yinchuan, he formed the famous 'Twin Heroes of Lingnan.' You can explore a sharp league battle featuring Lu Qin on our board in [Li Zhiping vs Lu Qin (2004)](/games/xiangqi/li-zhiping-vs-lu-qin).",
        }),
      ],
    },
    xu: {
      heading: t({
        zh: "许银川（1975–）：下棋像打太极的「许仙」",
        en: "Xu Yinchuan (1975–): 'Master Xu' and His Tai Chi Endgames",
      }),
      paragraphs: [
        t({
          zh: "许银川 18 岁就首夺全国冠军，一生拿下 6 次全国个人赛冠军和 3 次世界冠军，以沉稳如太极的棋风和出神入化的残局闻名。",
          en: "Xu Yinchuan won his first national title at 18 and went on to collect six national crowns and three World Championships, celebrated for his calm, Tai Chi-like style.",
        }),
        t({
          zh: "他来自广东惠来，5 岁学棋、11 岁进广东队、1993 年刚满 18 岁便夺得全国冠军晋升特级大师，是继胡荣华之后最年轻的全国冠军。此后他在 1996、1998、2001、2006、2009 年又五次夺冠，并在 1999、2003、2007 年三夺世界象棋锦标赛男子个人冠军。因为年纪轻轻下棋就老练淡定，大家叫他「少年姜太公」，棋迷们更爱称他「许仙」。",
          en: "Born in Huilai, Guangdong, Xu learned xiangqi at age 5 and won the Chinese National Championship in 1993 at 18 — the second youngest ever after Hu Ronghua. He added five more national titles (1996, 1998, 2001, 2006, 2009) and three World Championships (1999, 2003, 2007). Because he stayed calm under pressure even as a teenager, fans called him 'Young Jiang Ziya' (after an ancient wise strategist) and 'Master Xu.'",
        }),
        t({
          zh: "如果说吕钦的棋像迅猛的闪电，许银川的棋就像缓缓推开的太极拳：看着波澜不惊，却把对手的每一条出路悄悄封死。到了子力所剩无几的残局阶段，他总能走出常人想不到的妙手，被棋坛赞为「鬼魅残功」。本站收录了他的经典名局[董旭彬先负许银川（2000 全国个人赛）](/games/xiangqi/dong-xubin-vs-xu-yinchuan)，能看到他如何一步步编织杀网、一锤定音。",
          en: "If Lu Qin's play was lightning, Xu Yinchuan's was Tai Chi: smooth, patient, and seemingly gentle, yet quietly closing every escape route until the opponent has nowhere left to turn. His endgame skill was so famous that fans nicknamed it 'Ghost Kung Fu.' Replay one of his sharpest wins right here on our site in [Dong Xubin vs Xu Yinchuan (2000)](/games/xiangqi/dong-xubin-vs-xu-yinchuan).",
        }),
      ],
    },
    tang: {
      heading: t({
        zh: "唐丹（1990–）：十冠王「象棋超级丹」",
        en: "Tang Dan (1990–): 'Super Dan,' Ten-Time National Champion",
      }),
      paragraphs: [
        t({
          zh: "唐丹是当代女子象棋最具统治力的传奇棋手，截至 2025 年已拿下 10 次全国象棋个人赛女子冠军和 4 次世界象棋锦标赛女子冠军。",
          en: "Tang Dan is the dominant force of modern women's xiangqi, with 10 Chinese National Women's Championships and 4 World Women's Championships through 2025.",
        }),
        t({
          zh: "她出生在安徽巢湖，随父母来到北京后 10 岁才开始学棋——在职业棋手里算是起步较晚的，但她进步神速，14 岁入选北京象棋队，17 岁（2007 年）就夺得全国个人赛女子冠军并晋升女子特级大师。从 2007 年到 2025 年，她在全国赛十次登顶（2007、2010–2013、2016、2018–2020、2025），在世锦赛四度封后（2011、2013、2017、2025），还拿过 2010 年广州亚运会女子象棋金牌。",
          en: "Born in Chaohu, Anhui, and raised in Beijing, Tang Dan did not even start learning xiangqi until age 10 — quite late for a future pro. Yet she joined the Beijing team at 14 and won her first national title at 17 in 2007 to become a Women's Grandmaster. She went on to win ten national crowns (2007, 2010–2013, 2016, 2018–2020, 2025), four World Championships (2011, 2013, 2017, 2025), and the 2010 Asian Games gold medal.",
        }),
        t({
          zh: "因为成绩实在耀眼，棋迷送她绰号「象棋超级丹」。她的棋像一台精准冷静的瞄准镜：计算深、失误极少，而且丝毫不怕硬碰硬。早在 2009 年的一项公开大赛中，她就曾在一天之内连胜两位男子全国冠军、特级大师陶汉明和赵国荣，证明了女孩在象棋盘上一样可以所向披靡。",
          en: "Fans call her 'Super Dan of Xiangqi.' Her style is like a steady precision scope: deep calculation, very few mistakes, and fearless tactics. In a 2009 open tournament, she famously defeated two male national champions and Grandmasters — Tao Hanming and Zhao Guorong — on the very same day, inspiring a whole generation of girls to play xiangqi.",
        }),
      ],
    },
    wang: {
      heading: t({
        zh: "王琳娜（1980–）：女子大满贯与「硬派快攻」",
        en: "Wang Linna (1980–): Women's Grand Slam Attacking Star",
      }),
      paragraphs: [
        t({
          zh: "王琳娜来自黑龙江绥化，是继胡明之后中国女子象棋史上第二位集世界、亚洲、全国锦标赛冠军于一身的「大满贯」棋手。",
          en: "Hailing from Suihua in Heilongjiang Province, Wang Linna became the second woman in Chinese xiangqi history (after Hu Ming) to complete the Grand Slam of world, Asian, and national titles.",
        }),
        t({
          zh: "她 11 岁进入黑龙江省棋院，1997 年刚满 17 岁便一举夺得全国个人赛女子冠军，随后在 2000、2009、2014 年又三度登顶，共获 4 次全国个人赛女子冠军。在国际赛场上，她于 2001 年（与高懿屏并列）和 2015 年两度赢得世界象棋锦标赛女子冠军，还两次拿下亚洲锦标赛冠军；2021 年第十四届全运会上，41 岁的她经历三个半小时鏖战力克唐丹夺冠，展现出惊人的韧性。",
          en: "Wang joined the Heilongjiang chess academy at 11 and won her first Chinese National Women's Championship at 17 in 1997, adding three more in 2000, 2009, and 2014. Internationally, she won two World Xiangqi Championships — in 2001 (tied with Gao Yiping) and 2015 — plus two Asian titles. In 2021, at age 41, she outlasted Tang Dan in a three-and-a-half-hour final to win China's 14th National Games.",
        }),
        t({
          zh: "如果说有些棋手喜欢慢慢磨残局，王琳娜在棋盘上就像一位敢打敢拼的先锋大将。她的中局进攻凶悍果断，擅长在复杂局面里抢先出击，往往让对手措手不及；到了关键大赛，她又能在逆风里稳住阵脚、耐心反击。",
          en: "While some players prefer slow, quiet endgames, Wang Linna plays like a fearless vanguard general. She loves sharp middlegame fights and decisive counterattacks, yet knows how to stay rock-solid and patient when a big championship final stretches for hours.",
        }),
      ],
    },
    world2025: {
      heading: t({
        zh: "2025 世界象棋锦标赛：为什么全世界的象棋越来越热闹？",
        en: "2025 World Xiangqi Championship: Why Is Xiangqi Growing Worldwide?",
      }),
      paragraphs: [
        t({
          zh: "2025 年 9 月在上海举行的第 19 届世界象棋锦标赛上，35 岁的越南棋手赖理兄（Lai Ly Huynh）夺得男子个人冠军，打破了中国棋手自 1990 年以来连续 18 届（35 年）的包揽。",
          en: "In September 2025 at the 19th World Xiangqi Championship in Shanghai, 35-year-old Vietnamese Grandmaster Lai Ly Huynh won the men's individual title — ending China's 35-year, 18-edition winning streak since the tournament began in 1990.",
        }),
        t({
          zh: "这场决赛非常精彩：9 月 27 日，赖理兄执黑迎战 20 岁的中国小将尹昇。尹昇开局攻势猛烈、一度大胆弃炮抢攻，但中局一步疏忽丢了一匹马；经验丰富的赖理兄立刻抓住机会，在残局中一步步把小卒推过河，配合车炮稳稳拿下胜利。此前他在 2023 年世锦赛决赛惜败获得亚军，两年后终于圆梦。",
          en: "The final on September 27 was dramatic. Playing Black against 20-year-old Chinese rising star Yin Sheng, Lai weathered a fierce opening attack — including a daring cannon sacrifice — before Yin slipped in the middlegame and lost a horse. Lai seized the chance, marched his pawns across the river alongside his chariot and cannon, and closed out the win. Having lost the 2023 final in tiebreaks, he finally lifted the trophy two years later.",
        }),
        t({
          zh: "同一届世锦赛上，唐丹夺得个人第四座世锦赛女子冠军奖杯，中国队也拿下男子团体和女子团体双冠，马来西亚、新加坡、中国香港、中华台北、美国、英国等队伍都表现亮眼。在越南，象棋叫做 cờ tướng，街头巷尾和校园里到处都能看到下棋的人；如今从东南亚到欧洲、北美，越来越多不同国家的孩子在棋盘上切磋交流，中国象棋正成为全世界的共同语言。",
          en: "At the very same Shanghai championship, Tang Dan claimed her fourth women's world crown, China won both the men's and women's team titles, and squads from Malaysia, Singapore, Hong Kong, Chinese Taipei, the United States, and Great Britain finished in the top eight. In Vietnam, xiangqi is called co tuong and played everywhere from parks to schools. Seeing champions emerge from more countries is exciting news: xiangqi is becoming a truly global game for kids everywhere.",
        }),
      ],
    },
    game: {
      heading: t({
        zh: "看大师下棋：胡荣华 2000 年飞相局名局回放",
        en: "Watch a Master at Work: Hu Ronghua's 2000 Fly-Elephant Win",
      }),
      intro: t({
        zh: "下面这盘真实对局下于 2000 年 11 月安徽蚌埠全国象棋个人赛第 3 轮——正是 55 岁的胡荣华第 14 次捧起全国冠军奖杯的那一届！胡荣华执红走出他最拿手的「飞相局」（1. 相三进五），对手汤卓光用「右过宫炮」迎战。",
        en: "Replay a real tournament game from Round 3 of the November 2000 Chinese National Championship in Bengbu — the very event where 55-year-old Hu Ronghua won his record 14th title! Playing Red, Hu opens with his trademark Fly-Elephant Opening (1. E3+5) against Tang Zhuoguang's Cross-Palace Cannon.",
      }),
      replayAlt: t({
        zh: "中国象棋开局局面：2000 年全国象棋个人赛胡荣华先胜汤卓光交互回放棋盘",
        en: "Xiangqi starting position for the interactive replay of Hu Ronghua vs Tang Zhuoguang (2000)",
      }),
      replayCaption: t({
        zh: "点「下一步」或「自动播放」一步步看胡荣华怎么用飞相局化解攻势，并在第 42–43 回合走出车七进二、马三退一的精准连杀（电脑 Pikafish 核对为最快必杀路线）。随时可以切 2D / 3D 棋盘，或点下面按钮接着下。",
        en: "Tap Next or Play to watch Hu Ronghua steer his Fly-Elephant opening into a razor-sharp chariot-and-horse finish on moves 42–43 (R7+2, H3-1 — verified by Pikafish as the fastest forced mate). Switch between 3D and 2D boards anytime, or play on against the computer.",
      }),
      highlights: [
        t({
          zh: "第 1 回合「相三进五」：胡荣华把飞相局下得既稳固又有弹性，先守好中路，再看对手的破绽反击。",
          en: "Move 1 (E3+5): Hu's signature Fly-Elephant move strengthens the center first and waits to see how Black commits.",
        }),
        t({
          zh: "第 42–43 回合「车七进二」「马三退一」：红车挺进将军、逼黑士退回九宫中路挡驾，红马随即灵巧回跳织出无解杀网。经 Pikafish 核对，这两步都是全场最快的强制杀棋着法，黑方已无力抵挡，爽快认负。",
          en: "Moves 42–43 (R7+2 and H3-1): Red's chariot slides up to deliver check — forcing Black's advisor back into the center — and the horse steps back to weave an unstoppable mating net. Checked with Pikafish, both moves are the engine's fastest forced-mate choices, and Black resigned on the spot.",
        }),
      ],
    },
    puzzles: {
      heading: t({
        zh: "轮到你了：两道大师风格的杀法「试一试」",
        en: "Your Turn: Two Master-Style Checkmate Puzzles",
      }),
      intro: t({
        zh: "看完传奇大师的故事和胡荣华的实战，来棋盘上亲手走两道杀法吧！第一道热身（一步杀），第二道进阶（两步杀），两道题都只有一个最佳解法，走完还能「和电脑接着下」。",
        en: "Ready to think like a Grandmaster? Try two checkmate puzzles right on the board: a one-move warm-up and a two-move master challenge. Each puzzle has one unique winning solution, and you can switch between 3D and 2D boards anytime.",
      }),
      hintLabel: t({ zh: "提示", en: "Hint" }),
      answerLabel: t({ zh: "答案", en: "Answer" }),
      p1: {
        prompt: t({
          zh: "热身题：红方先走，一步将死（重炮杀）",
          en: "Warm-up: Red to move, checkmate in 1 (Double Cannon)",
        }),
        alt: t({
          zh: "象棋试一试第一题局面：红方双炮一步将死黑将",
          en: "Xiangqi puzzle 1 diagram: Red's two cannons deliver checkmate in one move",
        }),
        hint: t({
          zh: "黑将左右两边被自己的两个士堵住了！把另一门红炮也挪到中路，两门炮排成一条直线试试。",
          en: "Black's own Advisors block the General on both sides! Slide your second Cannon onto the center file in front of the first one so the two Cannons line up straight at the General.",
        }),
      },
      p2: {
        prompt: t({
          zh: "进阶题：红方先走，两步将死（卧槽马配车）",
          en: "Challenge: Red to move, checkmate in 2 (Slot Horse + Chariot)",
        }),
        alt: t({
          zh: "象棋试一试第二题局面：红方车马配合两步将死黑将",
          en: "Xiangqi puzzle 2 diagram: Red's horse and chariot deliver checkmate in two moves",
        }),
        hint: t({
          zh: "注意黑卒挡住了红马往左跳的马腿！先用红马往右上「卧槽」将军，逼黑将走出底线，第二步车就能封死整条横线。",
          en: "Notice the Black pawn blocks one of your Horse's jumps! Leap the Horse up to the slot square to check first, forcing the General off the back line so your Chariot can slide up and checkmate along that row.",
        }),
      },
      more: t({
        zh: "还想多练几招象棋绝杀？去看看[中国象棋十大常见杀法](/checkmates/xiangqi)，或者直接打开[每日一题](/puzzles)每天练一道。",
        en: "Want more checkmate tricks? Explore our [10 essential xiangqi checkmates](/checkmates/xiangqi) or solve a fresh challenge every day in [Daily Puzzles](/puzzles).",
      }),
    },
    quick: [
      {
        q: t({
          zh: "谁拿过最多次中国象棋全国冠军？",
          en: "Who has won the most Chinese National Xiangqi Championships?",
        }),
        a: t({
          zh: "胡荣华一共拿过 14 次全国象棋个人赛男子冠军（1960–1979 十连霸，加上 1983、1985、1997、2000 年），而且他同时保持着最年轻（15 岁）和最年长（55 岁）的夺冠纪录。",
          en: "Hu Ronghua holds the all-time record with 14 men's Chinese National Championships (ten straight titles from 1960 to 1979, plus 1983, 1985, 1997, and 2000), and he is both the youngest (15) and oldest (55) winner ever.",
        }),
      },
      {
        q: t({
          zh: "怎么才能成为「象棋特级大师」？",
          en: "How do you become a Xiangqi Grandmaster?",
        }),
        a: t({
          zh: "在中国国内，棋手通常要夺得全国象棋个人赛冠军或在大赛名次与等级分上达标才能晋升象棋特级大师；在国际上，按世界象棋联合会标准，世锦赛男子个人前三名（或两次第四）或女子个人冠军可申请国际特级大师（IGM）。",
          en: "In China, players normally earn the national Grandmaster title by winning the Chinese National Individual Championship or meeting top-level tournament criteria. Internationally, WXF awards International Grandmaster (IGM) for a top-three men's finish (or two fourth-place finishes) or a women's title at the World Xiangqi Championship.",
        }),
      },
      {
        q: t({
          zh: "大家常说的「岭南双雄」是谁？",
          en: "Who are the 'Twin Heroes of Lingnan'?",
        }),
        a: t({
          zh: "是同属广东象棋队、师从杨官璘的吕钦和许银川。吕钦拿过 5 次全国冠军和 5 次世界冠军，许银川拿过 6 次全国冠军和 3 次世界冠军，一快一稳，成为象棋史上最经典的搭档与对手。",
          en: "They are Guangdong teammates Lu Qin (5 national, 5 world titles) and Xu Yinchuan (6 national, 3 world titles), both mentored by Yang Guanlin. Lu's rapid attacks and Xu's calm endgames made them one of the most celebrated duos in xiangqi history.",
        }),
      },
      {
        q: t({
          zh: "女子象棋谁拿过最多次全国个人赛冠军？",
          en: "Who has won the most Chinese Women's National Xiangqi titles?",
        }),
        a: t({
          zh: "北京队的唐丹（绰号「象棋超级丹」）截至 2025 年已夺得 10 次全国象棋个人赛女子冠军和 4 次世界象棋锦标赛女子冠军，另外黑龙江名将王琳娜也拿过 4 次全国女子冠军和 2 次世界冠军。",
          en: "Tang Dan ('Super Dan') leads the modern era with 10 Chinese Women's National Championships and 4 Women's World Championships through 2025. Fellow Grand Slam star Wang Linna has won 4 national titles and 2 world titles.",
        }),
      },
      {
        q: t({
          zh: "2025 年世界象棋锦标赛是谁拿了冠军？",
          en: "Who won the 2025 World Xiangqi Championship?",
        }),
        a: t({
          zh: "2025 年 9 月在上海举行的第 19 届世界象棋锦标赛上，越南棋手赖理兄（Lai Ly Huynh）战胜中国小将尹昇夺得男子个人冠军，成为 1990 年以来首位非中国籍男子个人世界冠军；中国名将唐丹夺得女子个人冠军，中国队包揽男、女团体冠军。",
          en: "At the 19th World Xiangqi Championship in Shanghai (September 2025), Vietnam's Lai Ly Huynh defeated China's Yin Sheng to win the men's individual crown — the first non-Chinese men's standard champion since 1990. China's Tang Dan won the women's title, and China won both team golds.",
        }),
      },
      {
        q: t({
          zh: "孩子刚开始学象棋，可以从哪位大师的棋看起？",
          en: "Which master's games should kids look at first?",
        }),
        a: t({
          zh: "刚学会走法的小朋友可以先看吕钦和王琳娜的实战，攻防直接、节奏痛快；等熟悉常见杀法后，再看胡荣华的飞相局和许银川的残局，能学到灵活布局与耐心收官。",
          en: "Beginners often enjoy Lu Qin and Wang Linna first because their attacks are direct and easy to follow. Once you know the basic checkmates, studying Hu Ronghua's creative openings and Xu Yinchuan's patient endgames will sharpen your strategy.",
        }),
      },
    ],
    sources: {
      heading: t({ zh: "资料出处", en: "Sources" }),
      intro: t({
        zh: "本页的人物年份、夺冠记录与 2025 世锦赛成绩均对照过至少两个公开来源；胡荣华名局棋谱对照了两个棋谱库并用 Pikafish 核对了收官着法。",
        en: "Every biographical date, championship count, and 2025 World Championship result on this page was checked against at least two public sources; Hu Ronghua's game was cross-checked across two databases and verified with Pikafish.",
      }),
      groups: [
        {
          id: "wxf",
          title: t({
            zh: "世界象棋联合会（WXF）官方文件",
            en: "World Xiangqi Federation (WXF) official records",
          }),
          items: [
            t({
              zh: "[世界象棋锦标赛历届冠军名单（WXF 官网）](https://www.wxf-xiangqi.org/index.php?option=com_content&view=article&id=254&Itemid=318&lang=cn) — 核对吕钦、许银川、唐丹、王琳娜历届世锦赛夺冠年份（含 2001 年王琳娜与高懿屏并列冠军）。",
              en: "[Past World Xiangqi Championship Winners (WXF)](https://www.wxf-xiangqi.org/index.php?option=com_content&view=article&id=254&Itemid=318&lang=cn) — official record of Lu Qin, Xu Yinchuan, Tang Dan, and Wang Linna's world titles (including Wang's shared 2001 title).",
            }),
            t({
              zh: "[《世界象棋联合会棋手技术等级标准》（2020 版 PDF）](https://www.wxf-xiangqi.org/images/WXF_constitution/official_how_to_get_title_chinese.pdf) — 核对国际特级大师（IGM）、国际大师（IM）、棋联大师（FM）授予条件。",
              en: "[WXF Player Title Regulations (2020 PDF)](https://www.wxf-xiangqi.org/images/WXF_constitution/official_how_to_get_title_chinese.pdf) — official criteria for IGM, IM, and FM titles.",
            }),
            t({
              zh: "[2025 第 19 届世界象棋锦标赛成绩册（WXF 官方 PDF）](https://www.wxf-xiangqi.org/images/2025wxf_shanghai2/2025_19th_World_Xiangqi_Championship19.pdf) — 核对 2025 年 9 月 22–27 日上海世锦赛赖理兄、唐丹及团体获奖名单。",
              en: "[19th World Xiangqi Championship Results (2025 Shanghai, WXF PDF)](https://www.wxf-xiangqi.org/images/2025wxf_shanghai2/2025_19th_World_Xiangqi_Championship19.pdf) — official results for Lai Ly Huynh, Tang Dan, and team standings.",
            }),
          ],
        },
        {
          id: "news",
          title: t({
            zh: "新闻报道与百科资料",
            en: "News reports and encyclopedia entries",
          }),
          items: [
            t({
              zh: "[VnExpress International（2025-09-27）：越南棋手赖理兄夺得世界象棋锦标赛冠军](https://e.vnexpress.net/news/sports/other-sports/vietnam-s-lai-ly-huynh-wins-world-xiangqi-championship-breaks-china-s-decades-long-dominance-4944456.html) 与 [Tuoi Tre News（2025-09-26）](https://news.tuoitre.vn/vietnams-lai-ly-huynh-reaches-final-of-world-xiangqi-championship-103250926111120362.htm) — 2025 上海世锦赛决赛细节。",
              en: "[VnExpress International (Sep 27, 2025): Lai Ly Huynh wins World Xiangqi Championship](https://e.vnexpress.net/news/sports/other-sports/vietnam-s-lai-ly-huynh-wins-world-xiangqi-championship-breaks-china-s-decades-long-dominance-4944456.html) and [Tuoi Tre News (Sep 26, 2025)](https://news.tuoitre.vn/vietnams-lai-ly-huynh-reaches-final-of-world-xiangqi-championship-103250926111120362.htm) — 2025 Shanghai final coverage.",
            }),
            t({
              zh: "[新浪体育 / 新华网（2000-11-17）：胡荣华第十四次登顶、王琳娜再夺女子冠军](https://sports.sina.com.cn/o/1895558.shtml) — 核对 2000 年蚌埠全国个人赛成绩与「岭南双雄」称谓。",
              en: "[Xinhua / Sina Sports (Nov 17, 2000): Hu Ronghua wins 14th national title; Wang Linna wins women's title](https://sports.sina.com.cn/o/1895558.shtml) — 2000 Bengbu National Championship report.",
            }),
            t({
              zh: "[搜狐体育（2010-10-24）：唐丹简介](https://sports.sohu.com/20101024/n276347516.shtml) 与 [中国青年网（2021-08-03）：王琳娜摘得第十四届全运会金牌](https://df.youth.cn/dfzl/202108/t20210803_13149931.htm) — 核对唐丹、王琳娜生平与战绩。",
              en: "[Sohu Sports (2010): Tang Dan profile](https://sports.sohu.com/20101024/n276347516.shtml) and [China Youth Online (2021): Wang Linna wins 14th National Games gold](https://df.youth.cn/dfzl/202108/t20210803_13149931.htm).",
            }),
            t({
              zh: "维基百科条目：[杨官璘](https://zh.wikipedia.org/wiki/%E6%9D%A8%E5%AE%98%E7%92%98)、[胡荣华](https://en.wikipedia.org/wiki/Hu_Ronghua)、[吕钦](https://en.wikipedia.org/wiki/L%C3%BC_Qin)、[许银川](https://en.wikipedia.org/wiki/Xu_Yinchuan)、[唐丹](https://en.wikipedia.org/wiki/Tang_Dan)、[王琳娜](https://zh.wikipedia.org/wiki/%E7%8E%8B%E7%90%B3%E5%A8%9C)、[全国象棋个人赛](https://zh.wikipedia.org/wiki/%E5%85%A8%E5%9B%BD%E8%B1%A1%E6%A3%8B%E4%B8%AA%E4%BA%BA%E8%B5%9B) 与 [World Xiangqi Championship](https://en.wikipedia.org/wiki/World_Xiangqi_Championship)。",
              en: "Wikipedia entries: [Yang Guanlin (zh)](https://zh.wikipedia.org/wiki/%E6%9D%A8%E5%AE%98%E7%92%98), [Hu Ronghua](https://en.wikipedia.org/wiki/Hu_Ronghua), [Lu Qin](https://en.wikipedia.org/wiki/L%C3%BC_Qin), [Xu Yinchuan](https://en.wikipedia.org/wiki/Xu_Yinchuan), [Tang Dan](https://en.wikipedia.org/wiki/Tang_Dan), [Wang Linna (zh)](https://zh.wikipedia.org/wiki/%E7%8E%8B%E7%90%B3%E5%A8%9C), [Chinese National Championship (zh)](https://zh.wikipedia.org/wiki/%E5%85%A8%E5%9B%BD%E8%B1%A1%E6%A3%8B%E4%B8%AA%E4%BA%BA%E8%B5%9B), and [World Xiangqi Championship](https://en.wikipedia.org/wiki/World_Xiangqi_Championship).",
            }),
          ],
        },
        {
          id: "games",
          title: t({
            zh: "胡荣华名局棋谱双来源",
            en: "Game record sources (Hu Ronghua vs Tang Zhuoguang, 2000)",
          }),
          items: [
            t({
              zh: "[象棋巫师棋谱仓库（gameid=76）：上海胡荣华先胜深圳汤卓光](https://www.xqbase.com/xqbase/?gameid=76) 与 [东萍象棋网（view_m_7505）](https://www.dpxq.com/hldcg/search/view_m_7505.html) — 全部 85 半回合逐手一致。",
              en: "[xqbase database (gameid=76): Hu Ronghua vs Tang Zhuoguang](https://www.xqbase.com/xqbase/?gameid=76) and [dpxq database (view_m_7505)](https://www.dpxq.com/hldcg/search/view_m_7505.html) — identical across all 85 plies.",
            }),
          ],
        },
      ],
    },
    next: {
      heading: t({ zh: "接下来看什么", en: "Where to go next" }),
      paragraphs: [
        t({
          zh: "想看更多实战名局，去逛逛[世界名局总览](/games)，里面有吕钦和许银川的完整讲解；想了解象棋两千年的来历，看[中国象棋的历史](/history-of-xiangqi)。",
          en: "Ready for more classic battles? Browse our [Famous Games collection](/games) (including full walkthroughs of Lu Qin and Xu Yinchuan), or read the [History of Xiangqi](/history-of-xiangqi).",
        }),
        t({
          zh: "刚入门的小朋友可以先学[中国象棋规则](/rules/xiangqi)和[新手互动教程](/learn/xiangqi)，再打开[中国象棋人机对战](/ai?variant=xiangqi)，用刚学到的飞相局或重炮杀法和电脑切磋一盘！",
          en: "Just starting out? Learn the basics in [Xiangqi Rules](/rules/xiangqi) and our [interactive Xiangqi lessons](/learn/xiangqi), then [play xiangqi against the computer](/ai?variant=xiangqi) to try your own Fly-Elephant opening!",
        }),
      ],
    },
  },
} satisfies Dictionary;

export default xiangqiMastersPage;
