import { type Dictionary, t } from "intlayer";

/**
 * /players/paul-morphy 保罗·莫菲：现代国际象棋开局法则之父 (project threads/92.md).
 * Written for children learning chess, parents, and beginners. Main facts
 * cross-checked against Wikipedia, World Chess Hall of Fame, Chess.com, PGN
 * Mentor, and Edward Winter's Chess Notes; Louis Paulsen vs. Paul Morphy (1857)
 * and both 「试一试」 puzzles verified with our move generator and Stockfish.
 * Data: src/content/players/paul-morphy.ts.
 */
const paulMorphyPage = {
  key: "paul-morphy-page",
  content: {
    meta: {
      title: t({
        zh: "保罗·莫菲：现代开局法则之父",
        en: "Paul Morphy: Father of Modern Openings",
      }),
      description: t({
        zh: "认识 19 世纪国际象棋天才保罗·莫菲：学他 3 条黄金开局原则，回放 1857 年弃后名局，再挑战两道 Stockfish 验过的妙手题。",
        en: "Meet Paul Morphy, the chess genius behind modern opening principles: his 1858 European tour, 3 golden rules, 1857 queen sacrifice, and 2 puzzles.",
      }),
      ogAlt: t({
        zh: "保罗·莫菲：1857 年弃后名局与现代国际象棋开局法则",
        en: "Paul Morphy: the 1857 queen sacrifice and modern chess opening principles",
      }),
    },
    title: t({
      zh: "保罗·莫菲：现代国际象棋开局法则之父",
      en: "Paul Morphy: Father of Modern Chess Openings",
    }),
    lead: t({
      zh: "**保罗·莫菲（Paul Morphy，1837–1884）是 19 世纪最耀眼的美国国际象棋天才。他一生认真参加正式比赛的时间加起来不到两年，却横扫了美国和欧洲几乎所有顶尖高手，被后世世界冠军费舍尔、卡斯帕罗夫奉为「现代国际象棋开局法则的奠基人」。**今天每个学棋的孩子都会背的「快出子、占中心、早易位」，正是莫菲在一百六十多年前用一盘盘行云流水的快胜示范给全世界的。",
      en: "**Paul Morphy (1837–1884) was the brightest American chess genius of the 19th century. His serious tournament and match career lasted less than two years, yet he swept aside almost every top master in America and Europe — and later World Champions Bobby Fischer and Garry Kasparov hailed him as the forefather of modern chess.** The three opening habits every beginner learns today — develop fast, control the center, and castle early — are the exact principles Morphy demonstrated over 160 years ago.",
    }),
    art: {
      ship: t({
        zh: "彩铅手绘插图：复古木帆船扬起白帆乘风破浪，甲板上载着棋盘与白马，象征莫菲 1858 年渡海远征欧洲",
        en: "Colored-pencil illustration of a vintage wooden sailing ship riding blue waves with a chessboard and white knight on deck",
      }),
      opening: t({
        zh: "彩铅手绘插图：斜放的迷你棋盘上白马和白象冲向发光中心格，白王安心躲在城堡车盾后面，图解三条黄金开局原则",
        en: "Colored-pencil illustration of a knight and bishop leaping toward glowing center squares while a white king shelters behind a rook",
      }),
      opera: t({
        zh: "彩铅手绘插图：红绒金边的复古歌剧院包厢、轻搭的丝带与棋盘上方微光悬浮的棋子，呼应歌剧院名局与蒙眼盲棋传奇",
        en: "Colored-pencil illustration of a crimson velvet opera box with a draped blindfold ribbon and luminous chess pieces floating above a board",
      }),
    },
    story: {
      heading: t({
        zh: "保罗·莫菲是谁？他为何不到两年就征服了棋坛？",
        en: "Who was Paul Morphy, and how did he conquer chess in under two years?",
      }),
      paragraphs: [
        t({
          zh: "1837 年 6 月 22 日，保罗·莫菲出生在美国路易斯安那州新奥尔良一个富裕又有音乐和棋艺氛围的家庭。他的叔父欧内斯特·莫菲回忆说，家里没人正式教过保罗下棋——小莫菲是看着爸爸和叔父对弈自学成才的，有一次还当场指出了大人以为是和棋的局面里的赢法（不过传记作者弗雷德里克·埃奇对这则童年逸事表示存疑）。无论怎么起步，到了 12 岁那年（1850 年），匈牙利大师约翰·勒文塔尔造访新奥尔良，竟在棋盘上输给了这个孩子。",
          en: "Paul Morphy was born on June 22, 1837, in New Orleans, Louisiana, into a cultivated family where Sunday gatherings often featured music and chess. According to his uncle Ernest Morphy, nobody formally taught Paul the rules — he learned simply by watching his father and uncle play, and once pointed out a winning line in a game they had called a draw (though his biographer Frederick Edge doubted that anecdote). Either way, by age 12 in 1850, Morphy was already strong enough to beat visiting Hungarian master Johann Löwenthal.",
        }),
        t({
          zh: "让人意外的是，莫菲并没有把童年全部泡在棋盘上。1850 年之后他专心读书，1857 年 4 月从路易斯安那大学（今杜兰大学）法学院毕业，拿到了法学学位。因为当时还没满 21 岁、按规定不能执业当律师，正好闲下来的莫菲接受邀请，北上纽约参加 1857 年首届美国国际象棋大会。20 岁的他在 16 人淘汰赛里势如破竹，决赛以 **5 胜 1 负 2 和**击败德国裔强手路易斯·保尔森夺冠，一战成名。",
          en: "Surprisingly, Morphy stepped back from chess during his school years to focus on his studies. He earned his law degree from the University of Louisiana (now Tulane University) in April 1857 — still too young to practice law. With time on his hands, the 20-year-old accepted an invitation to the First American Chess Congress in New York. He tore through the 16-player knockout tournament and defeated German-born star Louis Paulsen **+5 -1 =2** in the final.",
        }),
        t({
          zh: "1858 年，莫菲横渡大西洋远征欧洲，本想挑战当时英国棋坛的领袖霍华德·斯汤顿（现代国际象棋「斯汤顿样式」棋子就是以他命名的）。但斯汤顿年事渐高，正忙于编纂莎士比亚全集，两人最终没能下成正式对抗赛。于是莫菲在伦敦和巴黎逐一迎战欧洲各路名将：正式对抗赛 **+9 -3 =2** 击败勒文塔尔，**+5 -2 =1** 击败常驻巴黎的德国职业高手丹尼尔·哈维茨，又在 1858 年 12 月与当时公认的欧洲第一高手、德国大师阿道夫·安德森交手，以 **+7 -2 =2** 大获全胜！",
          en: "In 1858 Morphy sailed to Europe hoping to challenge England's leading master, Howard Staunton (whose name lives on in the standard Staunton chess set). Staunton was past his prime and busy editing Shakespeare, so their match never happened. Instead, Morphy took on Europe's finest across London and Paris: he defeated Johann Löwenthal **+9 -3 =2**, beat Paris resident professional Daniel Harrwitz **+5 -2 =1**, and in December 1858 crushed Germany's Adolf Anderssen — widely viewed as Europe's strongest player — by **+7 -2 =2**.",
        }),
        t({
          zh: "在巴黎期间，莫菲还多次蒙着眼睛同时与 8 名棋手下盲棋并轻松取胜；也在巴黎意大利歌剧院的包厢里，随手下出了史上最有名的教学短局——[歌剧院对局](/games/chess/opera-game)。那时国际象棋还没有设立正式世界冠军赛（正式世界冠军从 1886 年斯坦尼茨开始），但欧美棋界已经一致把 21 岁的莫菲尊为「世界棋王」。",
          en: "While in Paris, Morphy also amazed crowds by playing eight opponents at once while blindfolded, and tossed off the most famous teaching game in chess history inside a Paris opera box — [the Opera Game](/games/chess/opera-game). No official World Chess Championship existed yet (the formal title began with Wilhelm Steinitz in 1886), yet players on both sides of the Atlantic hailed the 21-year-old as the world's best.",
        }),
      ],
      columns: {
        year: t({ zh: "年份", en: "Year" }),
        event: t({ zh: "里程碑", en: "Milestone" }),
        detail: t({ zh: "发生了什么", en: "What happened" }),
      },
      rows: {
        birth: {
          year: t({ zh: "1837", en: "1837" }),
          event: t({ zh: "生于新奥尔良", en: "Born in New Orleans" }),
          detail: t({
            zh: "6 月 22 日出生在充满音乐与象棋氛围的法裔与西班牙裔家庭，年少观棋即显露过人天赋。",
            en: "Born June 22 into a musical, chess-loving family; showed remarkable talent as a young boy.",
          }),
        },
        lowenthal: {
          year: t({ zh: "1850", en: "1850" }),
          event: t({ zh: "12 岁击败大师", en: "Beats a master at 12" }),
          detail: t({
            zh: "匈牙利大师约翰·勒文塔尔到访新奥尔良，12 岁的莫菲与他交手并拿下胜利。",
            en: "Visiting Hungarian master Johann Löwenthal plays 12-year-old Morphy and loses.",
          }),
        },
        congress: {
          year: t({ zh: "1857", en: "1857" }),
          event: t({
            zh: "首届全美棋赛夺冠",
            en: "Wins 1st American Congress",
          }),
          detail: t({
            zh: "20 岁在纽约决赛以 +5 -1 =2 击败保尔森夺冠，第 6 局走出流传千古的 17...Qxf3!! 弃后名局。",
            en: "Wins the New York knockout at age 20, beating Louis Paulsen +5 -1 =2 including the 17...Qxf3!! queen sacrifice.",
          }),
        },
        europe: {
          year: t({ zh: "1858", en: "1858" }),
          event: t({ zh: "远征欧洲横扫名将", en: "Sweeps Europe" }),
          detail: t({
            zh: "在伦敦和巴黎连胜勒文塔尔（+9 -3 =2）、哈维茨（+5 -2 =1）和安德森（+7 -2 =2），留下[歌剧院对局](/games/chess/opera-game)与 8 盘盲棋传奇。",
            en: "Defeats Löwenthal (+9 -3 =2), Harrwitz (+5 -2 =1), and Anderssen (+7 -2 =2), plays [the Opera Game](/games/chess/opera-game), and wins 8-board blindfold exhibitions.",
          }),
        },
        retire: {
          year: t({ zh: "1859", en: "1859" }),
          event: t({
            zh: "22 岁急流勇退",
            en: "Steps back at age 22",
          }),
          detail: t({
            zh: "凯旋回到美国后宣布不再参加不让子的正式比赛，只愿在让子条件下下友谊赛，希望专心从事律师工作。",
            en: "Returns home a hero and announces he will play no more serious even matches, hoping to build a career in law.",
          }),
        },
        legacy: {
          year: t({ zh: "1884", en: "1884" }),
          event: t({ zh: "「骄傲与哀伤」", en: "“Pride and Sorrow”" }),
          detail: t({
            zh: "7 月 10 日在新奥尔良去世，年仅 47 岁；卡斯帕罗夫称他为「现代国际象棋之父」，费舍尔赞叹他「或许是最精准的棋手」。",
            en: "Dies in New Orleans on July 10 at age 47; remembered by Kasparov as the “forefather of modern chess” and by Fischer as “perhaps the most accurate player who ever lived.”",
          }),
        },
      },
      laterTitle: t({
        zh: "为什么 22 岁就不下大赛了？",
        en: "Why did Morphy step away from serious chess at 22?",
      }),
      laterNote: [
        t({
          zh: "在 19 世纪 50 年代，下棋被视作绅士的业余雅好，而不是体面的职业。莫菲一直想当一名受人尊敬的律师，但随着美国南北战争爆发、加上大家都只记得「棋王莫菲」而不来找他打官司，他的律师事务所始终没能做起来。",
          en: "In the 1850s, chess was viewed as an amateur pastime rather than a respectable profession. Morphy wanted to practice law, but the American Civil War disrupted his plans — and later, people came to see the famous chess celebrity rather than hire a lawyer.",
        }),
        t({
          zh: "离开赛场后，莫菲逐渐淡出公众视野。到了晚年，他的身心健康变差，变得更加孤僻多疑，最终在 1884 年夏天于新奥尔良家中离世，年仅 47 岁。后人既惊叹他短暂而耀眼的巅峰，又惋惜他早早告别棋坛，因此称他为「国际象棋的骄傲与哀伤（The Pride and Sorrow of Chess）」。",
          en: "Away from tournaments, Morphy gradually withdrew from public life. In his later years his mental and physical health declined, and he died at home in New Orleans in July 1884 at age 47. Because his peak was so dazzling and so brief, chess history remembers him as “The Pride and Sorrow of Chess.”",
        }),
      ],
    },
    principles: {
      heading: t({
        zh: "为什么新手学开局都要看莫菲？（3 条黄金开局法则）",
        en: "Why do beginners still learn openings from Morphy? (3 golden rules)",
      }),
      intro: [
        t({
          zh: "很多人以为莫菲赢棋靠的是神秘莫测的「神来之笔」。其实正好相反：19 世纪 50 年代的大多数棋手喜欢开局就贪吃小兵、或者只派一两个子孤军深入，而莫菲比第一任正式世界冠军斯坦尼茨早了整整 25 年，就凭直觉践行了现代**国际象棋开局原则**。",
          en: "Many people assume Morphy won through wild, mysterious tricks. In truth, the opposite happened: while most 1850s masters chased extra pawns or launched lone attacks, Morphy practiced modern **Paul Morphy opening principles** a full quarter-century before Wilhelm Steinitz put them into books.",
        }),
        t({
          zh: "他的秘密武器，其实就浓缩在这 3 条所有新手都能马上用起来的黄金法则里：",
          en: "His secret weapon comes down to three golden rules that any beginner can put to work in their very next game:",
        }),
      ],
      items: {
        develop: {
          title: t({
            zh: "法则一：快速出子，别让大子在家睡觉",
            en: "Rule 1: Develop fast — don't leave pieces asleep at home",
          }),
          badge: t({
            zh: "全军出动，打对手的「少打多」",
            en: "Bring out the whole team",
          }),
          text: t({
            zh: "莫菲开局从不浪费步数去走无用的边兵，也不反复挪动同一个已经出动的棋子。他总是先把双马、双象调到好格子，再把双车连起来。只要你的 5 个子在进攻、对手还有 2 个子困在底线没出来，你就天然多出了「半支军队」，自然会出现漂亮的弃子战术！",
            en: "Morphy rarely wasted opening moves pushing edge pawns or moving the same piece twice. He brought out his knights and bishops first and connected his rooks. When five of your pieces are attacking while two of your opponent's are still stuck on the back rank, you are playing with an extra army — and brilliant tactics appear almost by themselves.",
          }),
          alt: t({
            zh: "1857 年保尔森对莫菲第 16 回合后：黑方后、双车、双象全部活跃，白方 c1 象仍困在原点、a2 车在边缘",
            en: "Paulsen vs. Morphy (1857) after move 16: all of Black's pieces are active while White's c1 bishop is still at home and the a2 rook is sidelined",
          }),
          caption: t({
            zh: "对照看一眼（1857 年实战）：蓝圈里莫菲的全军都已出动，红圈里白方的 c1 象还在家里睡觉，下一步黑方就要弃后总攻了！",
            en: "Look at the contrast (1857 real game): all of Morphy's blue-ringed pieces are in the fight, while White's red-ringed c1 bishop is still asleep — setting up a crushing attack.",
          }),
        },
        center: {
          title: t({
            zh: "法则二：抢占中心，打开进攻线路",
            en: "Rule 2: Control the center and open lines",
          }),
          badge: t({
            zh: "棋盘中间是交通枢纽",
            en: "The center is the chessboard's crossroads",
          }),
          text: t({
            zh: "棋盘正中的 d4、e4、d5、e5 四个格子就像城市的中心广场：马站在中间能管 8 个格，象和车在敞开的中心斜线与直线上能一穿到底。莫菲常常用中心兵抢占地盘，必要时甚至宁愿少一个兵，也要把中心直线打开，让自己的车和象抢先瞄准对方还没安顿好的王。",
            en: "The four central squares — d4, e4, d5, and e5 — are the crossroads of the board. A knight in the center reaches eight squares, and bishops and rooks sweep across open diagonals and files. Morphy fought for the center with pawns and pieces, and would gladly sacrifice a pawn if it opened a central file straight toward an uncastled king.",
          }),
          alt: t({
            zh: "开局中心控制示意图：橙圈标出 d4、e4、d5、e5 中心四格，白方 c3、f3、c4 协力指向中心格",
            en: "Opening center control diagram: orange rings mark d4, e4, d5, and e5, with White's c3, f3, and c4 aimed at the center",
          }),
          caption: t({
            zh: "先把兵、马、象对准中心四格（橙圈），再寻找时机推 d4 打开线路，让车和象畅通无阻。",
            en: "Aim your pawns, knights, and bishops at the four central squares (orange rings), then push d4 to open lines so your rooks and bishops can fly.",
          }),
        },
        castle: {
          title: t({
            zh: "法则三：尽早王车易位，护王又出车",
            en: "Rule 3: Castle early to protect your king and activate a rook",
          }),
          badge: t({
            zh: "一步棋办两件大事",
            en: "Two jobs in a single move",
          }),
          text: t({
            zh: "莫菲把[王车易位](/rules/chess/castling)用到了极致：一步棋既把王藏到安全的角落，又顺手把角落里的车请到中心直线上参战。反过来，只要对手贪吃子忘了易位、把王留在中心 e 线上，莫菲就会立刻把车摆上 e 线或 d 线，发起雷霆一击。",
            en: "Morphy made [castling](/rules/chess/castling) do double duty: in a single move, his king tucked safely into the corner while his rook stepped straight toward the central files. Whenever an opponent delayed castling to grab a pawn, Morphy rushed a rook onto the e-file or d-file and punished the exposed king.",
          }),
          alt: t({
            zh: "王车易位与敞开直线示意图：白王已安全藏在 g1，白车沿敞开的 e 线占据 e1，直接瞄准尚未易位的黑王 e8 并牵制 e4 黑马",
            en: "Castling and open e-file diagram: White's king is safe on g1 while the e1 rook aims straight down the open e-file at Black's uncastled king on e8",
          }),
          caption: t({
            zh: "绿圈的白王安全藏在城堡里，白车顺势占据完全敞开的 e 线，直接瞄准红圈里还没易位的黑王（顺带牵制 e4 的黑马）。",
            en: "White's king is safely tucked away (green ring), and the rook jumps onto the wide-open e-file aiming straight at Black's uncastled king (red ring).",
          }),
        },
      },
      operaBoxTitle: t({
        zh: "想看这 3 条法则 17 步速胜的教科书示范？",
        en: "Want to see all 3 rules win in 17 moves?",
      }),
      operaBoxText: t({
        zh: "保罗·莫菲最有名的[歌剧院对局（Opera Game）](/games/chess/opera-game)本站已经做好了完整逐着回放和两道杀题！那里有莫菲怎么长易位出车、怎么用双象牵制（钉住）黑马、怎么 16.Qb8+! 弃后绝杀的全过程；下面我们在这一页里，带你欣赏莫菲另一盘同样震撼的 1857 年弃后名局。",
        en: "You can replay **Paul Morphy's Opera Game** move by move — with two interactive checkmate puzzles — on our dedicated [Opera Game page](/games/chess/opera-game). Below on this page, we spotlight a different Morphy masterpiece that proves the exact same opening principles from the Black side.",
      }),
    },
    game: {
      heading: t({
        zh: "除了歌剧院名局，莫菲还有哪一盘必看？（1857 年弃后名局）",
        en: "Which other Paul Morphy game is a must-see? (1857 Queen Sacrifice)",
      }),
      paragraphs: [
        t({
          zh: "这盘棋下在 1857 年 11 月纽约首届美国国际象棋大会决赛第 6 局，白方是德国裔强手路易斯·保尔森（Louis Paulsen），黑方是当时只有 20 岁的保罗·莫菲。前 11 回合双方都还平稳，但从第 12 回合起，白方一步步陷入了出子难题：",
          en: "Played in November 1857 during Game 6 of the First American Chess Congress final in New York, this clash pitted strong German-born master Louis Paulsen (White) against 20-year-old Paul Morphy (Black). After a calm opening, White gradually ran into development trouble:",
        }),
        t({
          zh: "白方走 **12.c3** 后，莫菲敏锐地走 **12...Qd3!** 把黑后像钉子一样楔进白方腹地，死死顶住了白方 d2 兵和 c1 象的出路。电脑分析确认，此时白方原本仍大体均势，甚至到第 16 回合若先走 **16.Qa6** 驱赶黑后还有反击机会；真正让白方瞬间崩盘的是 **16.Ra2??**——把车放到边线、放任 c1 象继续睡在家里，Stockfish 判定这一步直接让白方从微优跌入黑方胜势。",
          en: "After **12.c3**, Morphy replied with the sharp **12...Qd3!**, driving the black queen like a wedge into White's camp and cramping White's d2 pawn and c1 bishop. Computer analysis confirms the game was still roughly level here — and on move 16 White even had a fine counterpunch with **16.Qa6**. The real turning point was the blunder **16.Ra2??**: sidelining the rook while leaving the c1 bishop asleep at home instantly swung the position from a slight White edge to a winning Black attack.",
        }),
        t({
          zh: "于是，当白方第 17 回合把白后调去边缘 **17.Qa6** 想兑掉黑后时，莫菲已经把双车、双象、后全部调动到位——他看准白王前唯一防守的 f3 象，轰然走出流传百世的 **17...Qxf3!!** 直接弃掉皇后！白方不得不吃掉黑后，随后黑车和双象排山倒海杀向白王，白方直到认输时，家里那个 c1 象还一步都没走过！",
          en: "When White played **17.Qa6** to chase the queen away, Morphy had every single piece aimed at the white king. He unleashed the immortal **17...Qxf3!!**, sacrificing his queen right in front of White's kingside! White had to capture, and Morphy's rooks and twin bishops swarmed the exposed king. When White resigned on move 28, his c1 bishop had still never moved a single square.",
        }),
      ],
      figureAlt: t({
        zh: "1857 年保尔森对莫菲第 17 回合关键局面：红箭头标出黑后从 d3 吃掉 f3 象的惊天弃后 17...Qxf3!!",
        en: "Paulsen vs. Morphy (1857) move 17: red arrow shows Black's famous queen sacrifice 17...Qxf3!!",
      }),
      figureCaption: t({
        zh: "17...Qxf3!!：白后远在 a6、白象睡在 c1，莫菲果断弃后砸开白王大门。",
        en: "17...Qxf3!! — with White's queen stranded on a6 and the c1 bishop still asleep, Morphy smashes open the kingside.",
      }),
      replayAlt: t({
        zh: "1857 年保尔森对莫菲完整 28 回合对局回放棋盘",
        en: "Interactive replay board of Louis Paulsen vs. Paul Morphy (1857), 28 moves",
      }),
      replayCaption: t({
        zh: "路易斯·保尔森（白）vs 保罗·莫菲（黑），纽约 1857 年决赛第 6 局（0-1）。点 ▶ 逐步回放，重点看第 12 步 Qd3! 与第 17 步 Qxf3!!。",
        en: "Louis Paulsen (White) vs. Paul Morphy (Black), New York 1857 Final Game 6 (0-1). Step through with ▶ and watch 12...Qd3! and 17...Qxf3!!.",
      }),
      after: [
        t({
          zh: "有趣的小彩蛋：后来棋史名家和现代电脑（Stockfish）复盘发现，第 22 回合莫菲走 **22...Bg2+** 已经稳赢，但如果当时走一步安静的 **22...Rg2!**，其实能更快强制将杀！不过在没有棋钟和电脑的 1857 年赛场上，20 岁的莫菲算清 **17...Qxf3!!** 并一路收网，已经足以成为国际象棋史上最著名的弃后杰作之一。",
          en: "A fun detail: later masters and Stockfish noted that on move 22, the quiet **22...Rg2!** would have forced checkmate even faster than Morphy's **22...Bg2+**. Still, finding **17...Qxf3!!** over the board at age 20 in 1857 remains one of the most celebrated queen sacrifices ever played.",
        }),
      ],
    },
    tryIt: {
      heading: t({
        zh: "试一试：像莫菲一样走出制胜妙手！",
        en: "Try it: find Morphy's winning moves",
      }),
      intro: t({
        zh: "光看还不过瘾，下面两道题都来自保罗·莫菲的真实名局，并且都用 Stockfish 核对过唯一明显最佳解。你来执莫菲这一方，亲手走出他的招牌妙手！做完还可以点「从这个局面和电脑接着下」，亲自把胜利收入囊中。",
        en: "Now it's your turn to play as Morphy! Both positions come from his real games and were verified with Stockfish. Find his signature attacking move — then tap “Play on from here” to finish the game against the computer.",
      }),
      hintLabel: t({ zh: "提示", en: "Hint" }),
      answerLabel: t({ zh: "答案", en: "Answer" }),
      puzzles: {
        "paulsen-qxf3": {
          title: t({
            zh: "第 1 题：1857 年全美决赛的惊天弃后（黑先）",
            en: "Puzzle 1: The 1857 Queen Sacrifice (Black to move)",
          }),
          prompt: t({
            zh: "轮到黑方（莫菲）走！白方 c1 象还在家里睡觉，哪一步大胆弃子能立刻撕开白王防线？",
            en: "Black (Morphy) to move! White's c1 bishop is still asleep — which bold sacrifice tears open the white kingside?",
          }),
          intro: t({
            zh: "这是刚才那盘保尔森对莫菲的第 17 回合。别怕丢掉皇后——看看白方 f3 格的象一旦消失，黑方双车双象会多可怕！",
            en: "This is move 17 of Paulsen vs. Morphy. Don't be afraid to give up your queen — imagine how dangerous Black's rooks and bishops become once White's f3 bishop is gone!",
          }),
          alt: t({
            zh: "保尔森对莫菲第 17 回合黑先局面：黑后在 d3，白象在 f3，黑车在 e6 和 e8",
            en: "Paulsen vs. Morphy move 17, Black to move: black queen on d3, white bishop on f3, black rooks on e6 and e8",
          }),
          hint: t({
            zh: "用你的黑后直接吃掉保护白王前的那枚关键白象！",
            en: "Capture the key white bishop guarding the kingside with your queen!",
          }),
          answer: t({
            zh: "**17...Qxf3!!** 白方如果走 18.gxf3，黑方紧接着 18...Rg6+ 19.Kh1 Bh3，白王彻底暴露在黑方双象双车的交叉火力下，无力防守。",
            en: "**17...Qxf3!!** After 18.gxf3 Rg6+ 19.Kh1 Bh3, White's king is trapped in the crossfire of Black's rooks and bishops with no defense.",
          }),
          praise: t({
            zh: "就是这步 17...Qxf3!! 弃后！白王门户大开，接下来 18...Rg6+ 与 Bh3 就能掀起毁灭性总攻。",
            en: "That's 17...Qxf3!! White's kingside shatters, and 18...Rg6+ followed by Bh3 launches an unstoppable attack.",
          }),
        },
        "baucher-rxh6": {
          title: t({
            zh: "第 2 题：1858 年巴黎 8 盘盲棋表演的弃车杀王（白先）",
            en: "Puzzle 2: 1858 Paris Blindfold Rook Sacrifice (White to move)",
          }),
          prompt: t({
            zh: "轮到白方（莫菲，蒙眼下棋！）走两步：先弃车把黑王拉出来，再把另一辆车开到第 3 横线锁死杀网！",
            en: "White (Morphy, playing blindfolded!) to move in 2 steps: sacrifice a rook to drag the black king out, then swing the other rook up to the 3rd rank!",
          }),
          intro: t({
            zh: "1858 年莫菲在巴黎咖啡馆蒙着眼睛同时对阵 8 名棋手，这是他对阵亨利·鲍歇（Henri Baucher）的第 25 回合。白方 h3 车和 d1 车蓄势待发，找出莫菲盲棋算出的致命两步组合！",
            en: "In Paris in 1858, Morphy played eight opponents at once without seeing the boards. Here against Henri Baucher (move 25), White's rooks on h3 and d1 are ready to strike — find Morphy's two-move blindfold combination!",
          }),
          alt: t({
            zh: "1858 年巴黎盲棋莫菲对鲍歇第 25 回合白先局面：白后在 d7，白马在 e6，白车在 h3 和 d1，黑王在 h7",
            en: "Morphy vs. Baucher (Paris blindfold, 1858) move 25, White to move: white queen on d7, knight on e6, rooks on h3 and d1, black king on h7",
          }),
          hint: t({
            zh: "第一步用 h3 的车直接吃掉 h6 的黑兵将军；黑王吃车后，把 d1 的车往前开到 d3，准备到 h3 绝杀！",
            en: "First sacrifice the h3 rook on h6 with check; once the black king captures it, lift the d1 rook to d3 to threaten Rh3#!",
          }),
          answer: t({
            zh: "**25.Rxh6+! Kxh6 26.Rd3!** 黑王被迫走到露天，面对 27.Rh3# 的致命威胁（即使黑方弃象拖延也难逃强制将杀）。实战中黑方走 26...Kh5，随后 27.Qf7+ 就会把黑王一路追杀到底。莫菲是蒙着眼睛算出这一整套组合的！",
            en: "**25.Rxh6+! Kxh6 26.Rd3!** Forced into the open against the threat of 27.Rh3#, Black faces a forced checkmate even with desperate bishop checks. In the game Black played 26...Kh5, and 27.Qf7+ hunted the king down — and Morphy calculated it all blindfolded!",
          }),
          praise: t({
            zh: "太精彩了！25.Rxh6+! Kxh6 26.Rd3! 直接把黑王拉进必杀网，莫菲当年可是蒙着眼睛走出来的。",
            en: "Brilliant! 25.Rxh6+! Kxh6 26.Rd3! drags the black king into a mating net — and Morphy found it blindfolded.",
          }),
        },
      },
    },
    quick: [
      {
        q: t({
          zh: "保罗·莫菲当过正式的国际象棋世界冠军吗？",
          en: "Was Paul Morphy an official World Chess Champion?",
        }),
        a: t({
          zh: "不是正式的，但他是公认的「非正式世界冠军」。国际象棋第一届正式世界冠军赛直到 1886 年才举行（由斯坦尼茨夺冠），但 1858 年莫菲在欧洲横扫安德森等几乎所有顶尖高手后，欧美棋界普遍尊他为当时的世界第一。",
          en: "Not officially, because the first formal World Chess Championship match was only held in 1886 (won by Wilhelm Steinitz). However, after defeating Adolf Anderssen and Europe's other leading masters in 1858, Morphy was universally regarded as the unofficial world champion.",
        }),
      },
      {
        q: t({
          zh: "莫菲为什么 22 岁就不再参加正式棋赛了？",
          en: "Why did Paul Morphy stop playing serious chess at age 22?",
        }),
        a: t({
          zh: "在 19 世纪 50 年代，下棋被看作业余爱好而非正式职业。莫菲 1859 年回到美国后，宣布不再下不让子的正式比赛，希望专心从事律师事业；加上后来南北战争爆发、执业受挫，他从此没有再回到大赛赛场。",
          en: "In the 1850s chess was seen as an amateur pastime rather than a career. Returning to America in 1859, Morphy declared he would play no more serious even matches so he could focus on law — and with the Civil War and a struggling legal practice, he never returned to competitive play.",
        }),
      },
      {
        q: t({
          zh: "新手应该先看莫菲的哪一盘棋？",
          en: "Which Paul Morphy chess game should a beginner study first?",
        }),
        a: t({
          zh: "首选 1858 年的歌剧院对局（Opera Game），只有 17 步，把快速出子、王车易位、牵制（钉住）和弃后将死讲得清清楚楚；看完之后，再看这一页的 1857 年保尔森对莫菲弃后名局，就能体会黑方如何用同样的原则反击。",
          en: "Start with the 1858 Opera Game: it lasts just 17 moves and teaches fast development, castling, pins, and a queen sacrifice mate in crystal-clear style. Follow it with the 1857 Paulsen vs. Morphy game on this page to see the same principles in action with Black.",
        }),
      },
      {
        q: t({
          zh: "莫菲的 3 条开局法则放到今天还管用吗？",
          en: "Do Morphy's 3 opening principles still work in modern chess?",
        }),
        a: t({
          zh: "非常管用！哪怕今天有了超级电脑和浩如烟海的开局定式，快速出子、控制中心、尽早王车易位依然是所有教练教给新手的第一课。只要守住这 3 条，你在大多数业余对局里就不会在开局吃大亏。",
          en: "Absolutely. Even in the age of chess engines and deep opening theory, developing fast, controlling the center, and castling early remain the foundation every coach teaches first. Follow those three habits and you will rarely fall behind in the opening.",
        }),
      },
      {
        q: t({
          zh: "保罗·莫菲真的能蒙着眼睛同时下 8 盘棋吗？",
          en: "Could Paul Morphy really play 8 games of chess blindfolded at once?",
        }),
        a: t({
          zh: "是真的。1858 年在伦敦和巴黎，莫菲多次举办 8 盘盲棋车轮战，不看棋盘、全凭记忆报出着法并轻松赢下大多数对局——这一页的第 2 道「试一试」题，正是他在巴黎 8 盘盲棋表演里走出的真实弃车杀王！",
          en: "Yes. In London and Paris in 1858, Morphy gave famous blindfold simultaneous exhibitions against eight opponents at a time, winning most games without ever looking at a board — Puzzle 2 on this page comes straight from his 1858 Paris blindfold win over Henri Baucher.",
        }),
      },
    ],
    sources: {
      heading: t({ zh: "资料来源", en: "Sources" }),
      intro: t({
        zh: "这一页的生平年份、对抗赛比分与史实细节均对照了下面至少两个可靠来源（如对童年观棋自学逸事的争议也在正文中如实注明）。1857 年保尔森对莫菲与 1858 年莫菲对鲍歇的对局着法均核对过维基百科与 PGN Mentor 对局库，关键着法与两道「试一试」战术题均经走法生成器与 Stockfish 严格验证。",
        en: "Dates, match scores, and biographical facts on this page were cross-checked against at least two of the sources below, with disputed anecdotes noted transparently. Moves for Paulsen vs. Morphy (1857) and Morphy vs. Baucher (1858) were verified against Wikipedia and PGN Mentor, and key evaluations plus both puzzles were checked with our move generator and Stockfish.",
      }),
    },
    next: {
      heading: t({ zh: "接下来看什么", en: "What to read next" }),
      paragraphs: [
        t({
          zh: "还没看过莫菲最著名的 17 步教科书绝杀？立刻去回放[歌剧院对局](/games/chess/opera-game)！想把莫菲的 3 条法则系统用到实战里，接着读[国际象棋开局入门](/openings/chess)和[国际象棋怎么赢：新手 10 个好习惯](/chess-strategy-for-beginners)。",
          en: "Haven't replayed Morphy's most famous 17-move miniature yet? Head straight to [the Opera Game](/games/chess/opera-game)! To put his three opening rules into your own games, read [chess openings for beginners](/openings/chess) and [how to win at chess: 10 beginner strategies](/chess-strategy-for-beginners).",
        }),
        t({
          zh: "喜欢棋坛天才的故事？去认识从卡帕布兰卡到古克什的[国际象棋神童](/players/chess-prodigies)、把弃子攻杀推到极致的[米哈伊尔·塔尔](/players/mikhail-tal)，以及史上最强女子棋手[朱迪特·波尔加](/players/judit-polgar)，或者翻看[国际象棋的历史](/history-of-chess)了解历代世界冠军的传承。手痒了，可以先跟着[国际象棋入门课](/learn/chess)热身，再去[和电脑下一盘](/ai)，或挑战今天的[每日一题](/puzzles#chess)！",
          en: "Enjoy stories of chess legends? Meet more young stars on [chess prodigies](/players/chess-prodigies), daring attacker [Mikhail Tal](/players/mikhail-tal), and trailblazing grandmaster [Judit Polgár](/players/judit-polgar), or trace how chess evolved in [the history of chess](/history-of-chess). Ready to play? Warm up with our [chess lesson](/learn/chess), challenge the computer in [play vs. AI](/ai), or try today's [daily chess puzzle](/puzzles#chess).",
        }),
      ],
    },
  },
} satisfies Dictionary;

export default paulMorphyPage;
