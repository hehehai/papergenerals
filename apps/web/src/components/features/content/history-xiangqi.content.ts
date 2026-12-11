import { type Dictionary, t } from "intlayer";

/**
 * /history-of-xiangqi 中国象棋的历史 (project threads/58.md), for children
 * of 8–15 and the grown-ups reading along. Every fact is checked against
 * at least two sources (record: threads/58-files/sources.md); legends are
 * called legends, and the origin question is told with both views. The
 * English words use no Chinese characters except the ones the English
 * handwriting subset already has (帅仕相马车炮兵将士象卒 楚河漢界: docs/
 * 内容页开发.md §3). Draft, to be reviewed.
 */
const historyXiangqiPage = {
  key: "history-xiangqi-page",
  content: {
    meta: {
      title: t({
        zh: "中国象棋的历史：象棋是怎么来的",
        en: "Xiangqi history: how Chinese chess began",
        ja: "シャンチーの歴史：中国将棋の誕生と歩み",
      }),
      description: t({
        zh: "象棋是谁发明的？有多少年历史？写给孩子的中国象棋简史：名字里的「象」、唐朝的老鼠洞故事、宋朝加了炮和河、明清棋谱、楚河汉界和韩信的传说，附时间轴和出处。",
        en: "Who invented Chinese chess, and how old is it? A kids' history of xiangqi, from a Tang-dynasty tale to Song-era cannons, old books, legends and today.",
        ja: "シャンチー（中国将棋）は誰がいつ作った？名前の「象」の意味、唐代のネズミ穴の物語、宋代の炮と河、明清の古譜、楚河漢界と韓信の伝説まで年表と出典付きでやさしく解説。",
      }),
      ogAlt: t({
        zh: "中国象棋的历史：从唐朝的故事到今天的世界比赛",
        en: "The history of xiangqi, from a Tang-dynasty tale to world championships",
        ja: "シャンチーの歴史：唐代の物語から現代の世界大会まで",
      }),
    },
    title: t({
      zh: "中国象棋的历史：写给孩子的象棋故事",
      en: "The History of Xiangqi (Chinese Chess): A Story for Kids",
      ja: "シャンチー（中国将棋）の歴史：やさしく学ぶ物語",
    }),
    lead: t({
      zh: "**象棋不是哪一个人在哪一天发明的：现在能找到的、最早讲到它怎么走的记载出自唐朝（1200 多年前），到宋朝（大约 800 年前）它才长成今天 32 个子、有河有九宫的样子。**下面按时间讲它的故事：名字里的「象」是什么，唐朝一个关于老鼠洞的怪故事，宋朝街上卖的象棋，明清的棋谱，「楚河汉界」和韩信的传说，还有象棋怎么走向世界。哪些是史实、哪些是传说、哪些学者还在争论，我们都会说清楚。",
      en: "**Nobody knows who invented xiangqi (Chinese chess), and it probably wasn't one person: the oldest description of how its pieces moved comes from a story set in China in the year 762, over 1,200 years ago, and the game took today's shape — 32 pieces, a river and two palaces — in the Song dynasty, about 800 years ago.** Below is the story in order: what the name means, a strange tale about a mouse hole, chess sets sold in the street, old books of games, the river and a famous general, and how the game spread around the world. We'll always tell you which parts are history, which are legends, and which experts still argue about.",
      ja: "**シャンチー（中国将棋）は特定の1人が1日で発明したゲームではありません。駒の動きが記された最古の文献は唐代（762年を舞台とする1200年以上前の物語）で、今と同じ32枚の駒・河・九宮がそろったのは宋代（約800年前）です。**名前の「象」の意味、唐代のネズミ穴の不思議な物語、宋代の街頭風景、明清の名譜、「楚河漢界」と韓信の伝説、そして世界大会までを順にたどります。史実・伝説・学界の議論をはっきり分けて解説します。",
    }),
    timeline: {
      heading: t({
        zh: "一张时间轴看懂象棋的历史",
        en: "The history of xiangqi on one timeline",
        ja: "年表でたどるシャンチーの歴史",
      }),
      intro: t({
        zh: "先看一眼大事。点每一站，可以跳到下面讲它的那一节。",
        en: "Here are the big moments first. Tap a stop to jump to the part of the page that tells it.",
        ja: "まずは大きな節目をひと目で確認しましょう。各項目をクリックすると下の詳しい解説へ移動します。",
      }),
      items: {
        chuci: {
          when: t({
            zh: "战国 · 大约 2300 年前",
            en: "About 2,300 years ago",
            ja: "戦国時代 · 約2300年前",
          }),
          title: t({
            zh: "古书里出现「象棋」两个字",
            en: "The word “xiangqi” in an old poem",
            ja: "古書に「象棋」の語が登場",
          }),
          text: t({
            zh: "《楚辞》里写到「象棋」——说的是象牙做的棋子，玩的是另一种游戏「六博」。",
            en: "An old Chinese poem uses the word — but it means ivory game pieces for a different game, liubo.",
            ja: "『楚辞』に「象棋」と書かれていますが、これは別ゲーム「六博」で使う象牙製の駒を指します。",
          }),
          alt: t({
            zh: "彩色铅笔画：一张红黑漆的六博棋盘，上面有几枚长方形的象牙棋子，旁边是六根细长的竹签和一卷竹简。",
            en: "Coloured-pencil drawing: a red and black lacquered liubo board with a few small ivory pieces, six long thin bamboo sticks and a rolled bundle of bamboo slips.",
            ja: "色鉛筆画：赤黒漆塗りの六博盤に長方形の象牙駒が並び、そばに6本の竹箸と巻いた竹簡がある。",
          }),
        },
        xiangjing: {
          when: t({ zh: "569 年 · 北周", en: "AD 569", ja: "569年 · 北周" }),
          title: t({
            zh: "皇帝写了一本《象经》",
            en: "An emperor writes a game book",
            ja: "皇帝が『象経』を著す",
          }),
          text: t({
            zh: "北周武帝的「象戏」和太阳、月亮、星星有关，也不是今天的象棋。",
            en: "Emperor Wu of the Northern Zhou explains his “xiang game” about the sun, moon and stars — not today's xiangqi either.",
            ja: "北周の武帝が説いた「象戯」は太陽・月・星に由来する別の盤上遊戯でした。",
          }),
          alt: t({
            zh: "彩色铅笔画：摊开的竹简上方，画着笑脸的太阳、弯弯的月亮和用虚线连起来的星星，旁边是一块画着圆圈和星点的圆棋盘。",
            en: "Coloured-pencil drawing: an unrolled bamboo-slip book under a smiling sun, a crescent moon and stars joined by dotted lines, beside a round board marked with circles and stars.",
            ja: "色鉛筆画：広げた竹簡の上に笑顔の太陽・三日月・星座が描かれ、横に円形の盤がある。",
          }),
        },
        tang: {
          when: t({
            zh: "762 年 · 唐朝",
            en: "AD 762 · Tang dynasty",
            ja: "762年 · 唐代",
          }),
          title: t({
            zh: "最早讲到马、车、卒怎么走",
            en: "The first moves we can read",
            ja: "馬・車・卒の動きが初登場",
          }),
          text: t({
            zh: "牛僧孺的《玄怪录》里，一个故事写到马斜着走、车只往前冲。",
            en: "A story by Niu Sengru describes a horse that leaps sideways and chariots that only charge forward.",
            ja: "牛僧孺の『玄怪録』の物語に、斜めに跳ぶ馬や前進する車の動きが描かれます。",
          }),
          alt: t({
            zh: "彩色铅笔画：老墙根下的老鼠洞变成了一座小城门，几寸高的小兵、小马和一辆战车从里面列队走出来，旁边点着蜡烛、放着一面鼓。",
            en: "Coloured-pencil drawing: a mouse hole at the bottom of an old wall has become a tiny city gate, and little soldiers, horses and a chariot march out beside a candle and a drum.",
            ja: "色鉛筆画：壁のネズミ穴が小さな城門になり、鎧姿の小兵・馬・戦車がろうそくと太鼓のそばを行進して出てくる。",
          }),
        },
        "northern-song": {
          when: t({
            zh: "北宋 · 大约 950 年前",
            en: "About 950 years ago · Northern Song",
            ja: "北宋 · 約950年前",
          }),
          title: t({
            zh: "棋盘上有了河",
            en: "A river on the board",
            ja: "盤に「河」と「砲」が加わる",
          }),
          text: t({
            zh: "学者程颢写诗说到「河外」的步卒；同时代的司马光写下了隔一个子才能打的「砲」。",
            en: "Cheng Hao writes of soldiers “beyond the river”; Sima Guang writes rules for a catapult that jumps one piece.",
            ja: "程顥の詩に「河外」の歩卒が登場し、同時代の司馬光は1枚飛び越えて取る「砲」のルールを記録しました。",
          }),
          alt: t({
            zh: "彩色铅笔画：一张中间有一条蓝色河的象棋盘，圆片棋子站在线的交叉点上；前面一枚大棋子上画着一架古代的投石机，旁边有一块小石头。",
            en: "Coloured-pencil drawing: a xiangqi board with a blue river across the middle and round pieces on the line crossings; in front, a big piece painted with an old stone-throwing catapult, next to a small stone.",
            ja: "色鉛筆画：中央に青い河のあるシャンチー盤と交点上の丸駒。手前に古代の投石機が描かれた大駒と小石がある。",
          }),
        },
        "southern-song": {
          when: t({
            zh: "南宋 · 大约 800 年前",
            en: "About 800 years ago · Southern Song",
            ja: "南宋 · 約800年前",
          }),
          title: t({
            zh: "基本就是今天的象棋",
            en: "Almost exactly today's game",
            ja: "ほぼ現代のシャンチーが完成",
          }),
          text: t({
            zh: "诗人刘克庄写到 32 个子、大河和炮；杭州街上卖象棋，宫里有象棋高手。",
            en: "The poet Liu Kezhuang counts 32 pieces, a river and cannons; chess sets are sold in the streets of Hangzhou.",
            ja: "詩人・劉克荘が32枚の駒・大河・砲を詠み、都・杭州の街頭ではシャンチーの駒が売られていました。",
          }),
          alt: t({
            zh: "彩色铅笔画：一个挂着红灯笼的小货摊，摊上摆着一摞摞红色和蓝色的圆片象棋子、几个布袋和一篮棋子，头顶有柳枝。",
            en: "Coloured-pencil drawing: a little street stall with a red lantern, piled with stacks of round red and blue xiangqi pieces, little cloth bags and a basket of pieces, under a willow branch.",
            ja: "色鉛筆画：赤い提灯の露店に赤と青の丸いシャンチー駒や布袋が積まれ、頭上に柳の枝が揺れている。",
          }),
        },
        ming: {
          when: t({
            zh: "1570–1632 年 · 明朝",
            en: "1570–1632 · Ming dynasty",
            ja: "1570〜1632年 · 明代",
          }),
          title: t({
            zh: "印出来的棋谱",
            en: "Printed books of games",
            ja: "印刷された名棋譜が登場",
          }),
          text: t({
            zh: "《适情雅趣》《橘中秘》出版，教人怎么开局、怎么杀棋。",
            en: "Books such as The Secrets in the Orange teach openings and checkmates.",
            ja: "『適情雅趣』『橘中秘』が刊行され、定跡や詰みの手筋が広まりました。",
          }),
          alt: t({
            zh: "彩色铅笔画：一本线装书摊开着，书页上印着摆好开局的象棋棋盘图，旁边有一个橘子、一块砚台和一支毛笔。",
            en: "Coloured-pencil drawing: an open thread-bound book printed with a xiangqi board set up for a game, beside an orange, an ink stone and a brush.",
            ja: "色鉛筆画：シャンチーの盤面図が刷られた和綴じ本が開かれ、隣にみかん・硯・筆が置かれている。",
          }),
        },
        qing: {
          when: t({ zh: "清朝", en: "Qing dynasty", ja: "清代" }),
          title: t({
            zh: "《梅花谱》和江湖残局",
            en: "More books and puzzles",
            ja: "『梅花譜』と江湖残局",
          }),
          text: t({
            zh: "《梅花谱》靠手抄流传；「七星聚会」这样的残局题在民间很有名。",
            en: "The Plum Blossom Manual is copied by hand, and tricky endgame puzzles become famous.",
            ja: "『梅花譜』が写本で語り継がれ、「七星聚会」などの詰問題が民間に広まりました。",
          }),
          alt: t({
            zh: "彩色铅笔画：砚台上搁着毛笔，一张纸上正抄着一道象棋残局图，旁边有一本旧线装书和一瓶插着的粉色梅花。",
            en: "Coloured-pencil drawing: a brush on an ink stone and a sheet where a xiangqi endgame diagram is being copied by hand, beside an old stitched book and a vase of pink plum blossom.",
            ja: "色鉛筆画：硯に筆が置かれ、残局図を書き写した紙のそばに古い綴じ本と梅の花瓶がある。",
          }),
        },
        "1956": {
          when: t({ zh: "1956 年", en: "1956", ja: "1956年" }),
          title: t({
            zh: "第一次全国象棋比赛",
            en: "China's first national championship",
            ja: "第1回全国シャンチー選手権",
          }),
          text: t({
            zh: "杨官璘夺冠；1960 年，15 岁的胡荣华第一次参赛就拿了冠军。",
            en: "Yang Guanlin wins; in 1960 a 15-year-old, Hu Ronghua, wins on his first try.",
            ja: "楊官璘が初代王者に。1960年には15歳の胡栄華が初出場で優勝しました。",
          }),
          alt: t({
            zh: "彩色铅笔画：比赛桌上的大棋盘正下到一半，旁边是一只系着红花的金奖杯，一个戴帽子的小棋子笑着站在奖杯旁。",
            en: "Coloured-pencil drawing: a big xiangqi board mid-game on a tournament table, a gold trophy with a red rosette, and a little smiling piece in a cap standing proudly beside it.",
            ja: "色鉛筆画：対局台の大きな盤面と赤いリボン付きの金トロフィー、その横で帽子をかぶった駒が笑っている。",
          }),
        },
        "1990": {
          when: t({ zh: "1990 年", en: "1990", ja: "1990年" }),
          title: t({
            zh: "第一届世界象棋锦标赛",
            en: "The first World Xiangqi Championship",
            ja: "第1回世界シャンチー選手権",
          }),
          text: t({
            zh: "在新加坡举行，之后大约每两年一次。",
            en: "Held in Singapore, and roughly every two years since.",
            ja: "シンガポールで初開催され、以降おおむね2年ごとに開かれています。",
          }),
          alt: t({
            zh: "彩色铅笔画：一个地球仪和一只金奖杯后面，摆着一盘摆好开局的象棋，上面挂着一串彩色小三角旗。",
            en: "Coloured-pencil drawing: a globe and a gold trophy behind a xiangqi board set up for a game, under a string of coloured pennants.",
            ja: "色鉛筆画：地球儀と金トロフィーの奥に初期配置のシャンチー盤と色とりどりの三角旗がある。",
          }),
        },
        today: {
          when: t({ zh: "今天", en: "Today", ja: "現代" }),
          title: t({
            zh: "网上下棋、电脑帮你复盘",
            en: "Online games and computer helpers",
            ja: "オンライン対局とAI解析",
          }),
          text: t({
            zh: "隔着大洋也能一起下；免费的象棋程序 Pikafish 能告诉你哪步棋好。",
            en: "You can play across oceans, and free programs like Pikafish show which moves are good.",
            ja: "海を越えて対局でき、無料エンジン Pikafish が最善手を教えてくれます。",
          }),
          alt: t({
            zh: "彩色铅笔画：平板电脑和手机的屏幕上是同一盘象棋，一条虚线越过小地球把它们连起来，屏幕上一个小箭头和闪光提示哪步棋好。",
            en: "Coloured-pencil drawing: a tablet and a phone show the same xiangqi game, joined by a dotted arc over a little globe, with a small arrow and a sparkle hinting at a good move.",
            ja: "色鉛筆画：タブレットとスマホに同じ盤面が映り、小さな地球を越えて点線でつながっている。",
          }),
        },
      },
      jump: t({ zh: "看这一节", en: "Read this part", ja: "詳しく読む" }),
    },
    name: {
      heading: t({
        zh: "「象棋」的「象」是大象吗？",
        en: "Does the “xiang” in xiangqi mean elephant?",
        ja: "「象棋」の「象」はゾウのこと？",
      }),
      paragraphs: [
        t({
          zh: "**有可能，但没有人能确定——「象」这个字有好几个意思，研究者给出了好几种说法。**",
          en: "**Maybe — but nobody can be sure, because the word has several meanings and historians have suggested several answers.**",
          ja: "**その可能性もありますが、断定はできません。「象」という漢字には複数の意味があり、研究者もいくつかの説を挙げています。**",
        }),
        t({
          zh: "「象」最早就是大象。后来它还可以指象牙（用大象的牙做的东西），指「图像、样子」（像「形象」「象形字」），也可以指天上的日月星辰（像「天象」）。英国棋史学者 H. J. R. 默里在 1913 年的《国际象棋史》里把这些说法排在一起：**大象棋、象牙棋、天象棋、图像棋**。他自己最赞成「图像棋」——古时候的棋子可能是雕成小人、小马的样子，后来才变成写字的圆片。",
          en: "In Chinese, xiang first meant “elephant”. Later it could also mean ivory (an elephant's tusks), a picture or likeness, and the patterns of the sun, moon and stars in the sky. The British chess historian H. J. R. Murray, in his famous A History of Chess (1913), listed the possible meanings of the name: **the Elephant Game, the Ivory Game, the Astronomical Game and the Figure Game**. He thought “Figure Game” was most likely — the pieces may once have been little carved figures, before they became flat discs with a word on top.",
          ja: "「象」の本来の意味はゾウですが、象牙（ゾウの牙）、姿・かたどり（「形象」「象形」）、さらには星や天体（「天象」）も意味します。英国の棋史家 H. J. R. マレーは1913年の『チェスの歴史』で**「象のゲーム」「象牙のゲーム」「天象のゲーム」「人形（像）のゲーム」**の4説を挙げ、昔は立体彫刻の駒だった名残として「人形のゲーム」説を有力と見ました。",
        }),
        t({
          zh: "**你知道吗？**棋盘上真的有一头「大象」：黑方的「象」（红方叫「相」）走「田」字，不能过河。国际象棋里的「象」（英文叫 Bishop，主教）祖先也是一头大象——大多数学者认为，两种棋的老祖宗、古印度的棋里就有象兵。",
          en: "**Did you know?** There really is an elephant on the board: the Elephant (象 for Black, 相 for Red) moves two points diagonally and can't cross the river. And the chess bishop started out as an elephant too — most historians think both games' early relative, an ancient Indian game, had elephant pieces.",
          ja: "**豆知識：**盤上には実際に「象（紅では相）」という駒があり、田の字の対角に動いて河を越えられません。チェスのビショップも元は象でした。多くの学者は、両者の共通の祖先に象兵の駒があったと考えています。",
        }),
        t({
          zh: "想把七种棋子的名字和来历再看一遍，可以看[象棋棋子一览](/rules/xiangqi/pieces)。",
          en: "For all seven pieces' names and what they mean, see [xiangqi pieces](/rules/xiangqi/pieces).",
          ja: "7種類の駒の名前と役割は[シャンチーの駒一覧](/rules/xiangqi/pieces)にまとめています。",
        }),
      ],
    },
    early: {
      heading: t({
        zh: "两千多年前的「象棋」，是今天的象棋吗？",
        en: "Was the “xiangqi” of 2,000 years ago today's game?",
        ja: "2000年前の「象棋」は今のシャンチー？",
      }),
      paragraphs: [
        t({
          zh: "**名字一样，不一定是同一个游戏。**古书里很早就有「象棋」「象戏」这样的词，可它们说的多半是别的游戏。",
          en: "**Same name, different game.** Very old Chinese books use the words xiangqi and xiangxi (“xiang game”), but they were mostly talking about other games.",
          ja: "**名前が同じでも、同じゲームとは限りません。**古い書物には早くから「象棋」「象戯」という言葉が出ますが、多くは別の遊びを指しています。",
        }),
        t({
          zh: "**战国时期（大约 2300 年前）。**古诗集《楚辞》里有一句「菎蔽象棋，有六簙些」。古人解释说，这里的「象棋」是**象牙做的棋子**，用来玩一种叫「六博」的游戏。六博要掷签子决定怎么走，有点像掷骰子的飞行棋，和象棋很不一样。汉朝的书里也有人说某位贵族闲了就「斗象棋」，可书里没写怎么玩。",
          en: "**About 2,300 years ago**, during China's Warring States period (when several kingdoms fought each other), a poem in the Chu Ci (Songs of the South) mentions xiangqi. An ancient note on the poem explains that it meant **ivory game pieces** for a game called liubo — a game where you threw sticks, a bit like dice, to decide your moves. That is very different from xiangqi. Another old book, the Shuo Yuan, has someone telling a lord that he enjoys “fighting with xiangqi” in his spare time — but it never says how the game was played.",
          ja: "**戦国時代（約2300年前）：**詩集『楚辞』に「象棋」の語が現れますが、古注によればこれは**象牙の駒**を意味し、竹箸を投げて進めるすごろく風の「六博（りくはく）」という別ゲームを指しています。漢代の『説苑』にも「象棋を闘わす」とありますが、遊び方は書かれていません。",
        }),
        t({
          zh: "**北周（569 年，1450 多年前）。**北周武帝写了一本《象经》，还把满朝大臣叫来听他讲。可这种「象戏」的棋子是按**太阳、月亮、星星**起名的，不是车和马。明朝学者方以智说得很干脆：「象棋始于唐」——象棋是从唐朝开始的，北周武帝那个不是今天的象棋。",
          en: "**In AD 569**, Emperor Wu of the Northern Zhou (one of the kingdoms that ruled northern China then) wrote a book about a “xiang game”, and called his officials together to explain it to them. But later books say its pieces were named after **the sun, the moon, the planets and the stars** — not chariots and horses. A Ming-dynasty scholar, Fang Yizhi, put it plainly: xiangqi began in the Tang dynasty, and the emperor's game was not today's xiangqi. Murray agreed.",
          ja: "**北周（569年）：**北周の武帝が『象経』を著して家臣に講じましたが、その「象戯」は車や馬ではなく**太陽・月・星**の名を冠した駒を使う遊びでした。明代の学者・方以智も「象棋は唐に始まる」と明言し、武帝の象戯とは別物だとしています（マレーも同意見です）。",
        }),
        t({
          zh: "这就像「土豆」：在中国大陆说的是马铃薯，在台湾说的却是花生。读古书时看到「象棋」两个字，先别急着高兴，要看看它说的到底是什么。",
          en: "It's a bit like the word “football”: in Britain it means one game, in the United States quite another. When an old book says “xiangqi”, you have to check which game it means.",
          ja: "英語の「フットボール」が英国と米国で別の競技を指すように、古書に「象棋」とあっても中身を確かめる必要があります。",
        }),
      ],
    },
    tang: {
      heading: t({
        zh: "唐朝：一个关于老鼠洞的怪故事",
        en: "The Tang dynasty: a strange tale about a mouse hole",
        ja: "唐代：ネズミ穴の不思議な物語",
      }),
      paragraphs: [
        t({
          zh: "**最早讲到马、车、卒怎么走的，是唐朝人牛僧孺写的一个怪故事。**它收在《玄怪录》里，后来又被宋朝的大书《太平广记》抄了下来。",
          en: "**The oldest description of how the pieces moved is in a ghost story** written by Niu Sengru, a government minister of the Tang dynasty (618–907), China's golden age of poetry, about 1,200 years ago. It was later copied into a huge collection of tales, the Taiping Guangji.",
          ja: "**馬・車・卒の動きを記した最古の資料は、唐代の官僚・牛僧孺が書いた不思議な物語です。**『玄怪録』に収められ、のちに宋代の『太平広記』にも写されました。",
        }),
        t({
          zh: "故事是这样的：一个叫岑顺的书生住进一座没人要的旧宅子。半夜，他听见战鼓咚咚响。墙根下的**老鼠洞变成了一座城门**，城里冲出几百个只有几寸高、穿着盔甲的小兵小马，两支军队摆好了阵。军师喊道：「天马斜飞度三止，上将横行系四方，辎车直入无回翔，六甲次第不乖行」——天马斜着飞，走过三格就停；上将左右走，管着四方；辎车一直往前冲，不能回头；步兵一个挨一个，规规矩矩。鼓一响，两边各有一匹马斜着走了三尺就停下；鼓再响，各有一个步兵横着走了一尺……",
          en: "Here's the story. A young scholar named Cen Shun moves into an empty old house. At midnight he hears war drums. **A mouse hole in the wall turns into a city gate**, and out march hundreds of tiny soldiers and horses in armour, only a few inches tall. Two armies line up. Their adviser calls out the rules of battle: the heavenly horse flies slantwise and stops after three; the general moves sideways and guards all four directions; the chariots charge straight ahead and never turn back; the foot soldiers keep in line. The drum sounds — on each side a horse leaps slantwise three feet and stops. The drum sounds again — a foot soldier steps one foot sideways…",
          ja: "物語はこうです。書生の岑順が空き家に住みつくと、真夜中に陣太鼓が響き、壁際の**ネズミ穴が城門に変わって**鎧姿の小さな兵や馬が何百も現れました。軍師が「天馬は斜めに飛んで三で止まり、上将は横に動いて四方を守り、輜車は直進して戻らず、歩兵は順を乱さず進む」と布陣を命じ、太鼓に合わせて馬が斜めに跳び、歩兵が1歩進みます……。",
        }),
        t({
          zh: "后来家里人在屋里往下挖，挖到八九尺深，原来下面是一座古墓，里面有一副棋盘，上面摆满了金铜做的小马。大家这才明白：岑顺每天晚上看的「打仗」，就是**象戏**。故事最后说，这事发生在宝应元年，也就是公元 762 年。",
          en: "In the end his family digs down into the floor of his room and finds an ancient tomb. Inside is a game board covered with little horses of gold and bronze. Only then do they understand: the battles Cen Shun watched every night were a game of **xiangxi**. The story says it all happened in the year 762.",
          ja: "のちに家の床を掘り返すと古墓が現れ、金銅製の小さな馬が並ぶ盤が見つかりました。毎晩見ていた戦は**象戯**だったのです。物語の舞台は宝応元年（西暦762年）と記されています。",
        }),
        t({
          zh: "**这是一篇小说，不是真事。**可写小说的人要让读者看得懂，所以它告诉我们：那时候的人已经熟悉一种有将、马、车、步兵的棋。马斜着走，和今天的「马走日」很像；车却只能往前，不能后退，和今天不一样；军师念的四句规则里也没有炮（打仗时倒是写到石头乱飞，后人对唐朝的棋里有没有炮看法不一）。后人常把这种棋叫「宝应象棋」。德国棋史学者巴纳沙克（Peter Banaschak）也认为，《玄怪录》是讲象棋的第一份真正的史料。",
          en: "**It's a made-up story, not a real event.** But a writer wants readers to follow along, so it tells us that people then already knew a game with a general, horses, chariots and foot soldiers. The horse moved slantwise, much like today's horse; the chariot could only go forward, unlike today's; and the adviser's rules don't mention a cannon (stones do fly during the battle, so historians argue about whether the Tang game had one). The German chess historian Peter Banaschak calls this book the first real source on xiangqi.",
          ja: "**これは史実ではなくフィクションです。**しかし読者が理解できる前提で書かれているため、当時すでに将・馬・車・歩兵を使う盤上遊戯が知られていたことがわかります。馬は斜めに跳ぶ点で現代に近く、車は前進のみで現代と異なり、軍師の四句に「炮」は出てきません（合戦場面に石が飛ぶ描写があるため、唐代に炮があったかは見解が分かれます）。ドイツの棋史家ペーター・バナシャクも、本書をシャンチーに関する最初の確かな史料と評価しています。",
        }),
      ],
    },
    song: {
      heading: t({
        zh: "宋朝：炮来了，河也有了",
        en: "The Song dynasty: cannons, a river and 32 pieces",
        ja: "宋代：炮と河、そして32枚の駒",
      }),
      paragraphs: [
        t({
          zh: "**到了宋朝，象棋差不多长成了今天的样子，而且成了大人小孩、街头宫里都爱玩的游戏。**",
          en: "**In the Song dynasty (960–1279), about 750 to 1,050 years ago, xiangqi grew into almost exactly today's game — and everyone, from street sellers to the emperor's court, played it.**",
          ja: "**宋代（960〜1279年）に入るとシャンチーはほぼ現代の姿になり、宮中から庶民の街頭まで広く親しまれました。**",
        }),
        t({
          zh: "**北宋（大约 950 年前）。**学者程颢写过一首《象戏》诗：「车马尚存周战法……中军八面将军重，河外尖斜步卒轻」——诗里有按古代打法走的车和马，有坐镇中军、最要紧的将军，还有「河外」的步卒。棋盘上已经有了**河**。和程颢同时代的司马光（就是小时候砸缸救人的那位）照着象戏改编过一种七个人一起玩的「七国象戏」，里面就有「**砲**」。他写的规则是：前面隔着一个棋子才能打；一个都不隔，或者隔了两个，都不能打——和今天的炮一模一样。那时的砲不是用火药的大炮，而是**抛石头的投石机**，所以写成石字旁。很多人这样解释炮为什么要「隔子打」：石头是从别人头顶上飞过去的。",
          en: "**About 950 years ago**, the scholar Cheng Hao wrote a poem called “The Xiang Game”: the chariots and horses still fight in the old way, the general sits in the middle where he matters most, and there are foot soldiers “beyond the river”. **There is a river on the board.** Sima Guang, a famous statesman of the same time (Chinese children know him from a story about smashing a water jar to save a friend), made up a seven-player “Seven Kingdoms” version of the game, and it has a **catapult** piece. His rule: it may strike only if exactly one piece stands in between — not none, not two — just like today's cannon. It threw stones rather than firing gunpowder, which is why one old way of writing its name contains the sign for “stone”. Many people explain the jump this way: the stone flies over everyone's heads!",
          ja: "**北宋（約950年前）：**学者・程顥の詩『象戯』に「河外」の歩卒が詠まれており、盤上に**河**が登場しています。同時代の政治家・司馬光は7人用の「七国象戯」を考案し、「**砲**」のルールを「前に1枚駒を隔てて初めて取れる（0枚でも2枚でも不可）」と記しました——現代の炮とまったく同じです。当時の砲は火薬の大砲ではなく**投石機**だったため石偏で書かれ、頭上を越えて石を飛ばす様子になぞらえられます。",
        }),
        t({
          zh: "**南宋（大约 800 年前）。**诗人刘克庄写了一首《象弈》，里面说「屹然两国立，限以大河界」「三十二子者，一一具变态」「远砲勿虚发」——两个国家隔着一条大河对峙，**32 个子**各有各的变化，远处的炮别乱放。32 个子、一条河、会打炮，和今天一模一样。",
          en: "**About 800 years ago**, the poet Liu Kezhuang wrote “Playing Xiangqi”: two kingdoms stand facing each other, **divided by a great river**; **thirty-two pieces**, each with its own tricks; and “don't fire the far cannon for nothing”. Thirty-two pieces, a river and cannons — just like the game you play today.",
          ja: "**南宋（約800年前）：**詩人・劉克荘の詩『象弈』には、大河を挟んで両国が対峙し、**32枚の駒**と遠距離の砲が活躍する様子が詠まれています。駒数・河・砲のすべてが現代と一致しています。",
        }),
        t({
          zh: "**你知道吗？**南宋的都城临安（今天的杭州）热闹极了。周密的《武林旧事》记下了临安的样子：街上的小买卖里有卖「象棋」的，就挤在卖风筝、卖弹弓的中间。书里还有一份「棋待诏」名单（棋待诏原是陪皇帝下棋的棋手的称号），注明下象棋的有十位，其中一位名字后面写着「女流」——她叫**沈姑姑**，是位女棋手。",
          en: "**Did you know?** The Southern Song capital, Lin'an (today's Hangzhou), was a bustling city. A book about it, Old Stories of Wulin (Wulin is an old name for Hangzhou), lists what was sold in its streets: chess sets, right next to kites and slingshots. The same book has a list of “chess attendants” — a title once given to players who played with the emperor. Ten of them are marked as xiangqi players, and one is marked “woman”: **Aunt Shen**.",
          ja: "**豆知識：**南宋の都・臨安（現在の杭州）の賑わいを記した『武林旧事』では、凧やパチンコと並んで路上でシャンチーの駒が売られていたことがわかります。さらに宮廷棋士の名簿にはシャンチーの名手が10名記され、そのうち1人は女性棋士の**沈姑姑**でした。",
        }),
        t({
          zh: "南宋末年陈元靓编的《事林广记》里，留下了现在能看到的最早的完整象棋棋谱。棋盘上每个点、每条线是怎么回事，可以看[象棋规则](/rules/xiangqi)。",
          en: "And a Southern Song encyclopedia by Chen Yuanjing, the Shilin Guangji, preserves the oldest complete xiangqi games we still have. For how the board and pieces work today, see the [xiangqi rules](/rules/xiangqi).",
          ja: "南宋末期の百科全書『事林広記』には、現存最古の完全なシャンチー棋譜が収められています。現代の盤面とルールは[シャンチーのルール](/rules/xiangqi)をご覧ください。",
        }),
      ],
    },
    books: {
      heading: t({
        zh: "明清：把好棋写进书里",
        en: "Ming and Qing: the great books of xiangqi",
        ja: "明・清代：名棋譜の時代",
      }),
      paragraphs: [
        t({
          zh: "**明朝和清朝，高手们把开局、杀法和残局写成书，叫「棋谱」，一代代传下来。**",
          en: "**In the Ming (1368–1644) and Qing (1644–1912) dynasties, strong players wrote their best ideas down in books, and those books are still read today.**",
          ja: "**明代（1368〜1644年）と清代（1644〜1912年）には、名手たちが序盤定跡や詰み筋をまとめた棋譜書を著し、今も読み継がれています。**",
        }),
        t({
          zh: "明朝的《适情雅趣》（1570 年）是一部大全，开局、中局、残局都有。最有名的是《**橘中秘**》，明朝朱晋桢编，1632 年刊印，专讲「当头炮」怎么进攻。清朝王再越的《**梅花谱**》最有名的一部分，教后走的一方用「屏风马」对付当头炮，还能反过来赢棋。它一直靠手抄流传，到 1917 年才印成书。这两本合称「橘梅」。当头炮和屏风马今天怎么下，见[象棋开局入门](/openings/xiangqi)。",
          en: "The Shiqing Yaqu (1570) collected openings, middle games and endings in one big volume. The most famous book is **The Secrets in the Orange** (Juzhong Mi), put together by Zhu Jinzhen and printed in 1632; it teaches the attack with a cannon in the middle. In the Qing dynasty, Wang Zaiyue's **Plum Blossom Manual** became famous for showing how the second player can meet the central cannon with the “screen horses” defence — and still win. It was copied by hand for about two hundred years before it was printed in 1917. Players still call the two books “the Orange and the Plum”. Murray wrote in 1913 that The Secrets in the Orange was still a standard book. How the central cannon and the screen horses are played today is on [xiangqi openings](/openings/xiangqi).",
          ja: "明代の『適情雅趣』（1570年）は序盤から終盤まで網羅した大著で、最も有名な『**橘中秘**』（朱晋楨編・1632年刊）は「当頭炮」の攻めを体系化しました。続く清代の王再越による『**梅花譜**』は、後手が「屏風馬」で当頭炮を受け止めて反撃する戦法を示し、約200年ものあいだ写本で伝わって1917年に刊行されました。この2冊は「橘梅」と並び称されます。現代の指し方は[シャンチーの序盤入門](/openings/xiangqi)をご覧ください。",
        }),
        t({
          zh: "**为什么叫「橘中秘」？**唐朝的《玄怪录》里还有一个故事：四川巴邛有户人家，霜降后摘下两个特别大的橘子，剖开一看，每个橘子里都坐着两个白胡子老头在下**象戏**。一个老头笑着说：「橘中之乐，不减商山」——在橘子里下棋，快乐不比神仙差。从宋朝起，诗人就用「橘中戏」代指下象棋（刘克庄那首诗的第三句就是「君看橘中戏」），书名里的「橘中」用的很可能就是这个典故。",
          en: "**Why an orange?** Another Tang-dynasty tale tells of a family who picked two huge oranges after the first frost. When they cut them open, inside each one sat **two old men with white beards, playing xiangxi**! One of them said that playing inside an orange was as much fun as living with the immortals. From the Song dynasty on, poets called xiangqi “the game in the orange” — Liu Kezhuang's poem uses those very words in its first lines — and that's very likely where the book's name comes from.",
          ja: "**なぜ「橘（みかん）の中」？**『玄怪録』の別の話に、大きなみかんを割ると中で**白ひげの老人2人が象戯を指していた**という逸話があります。「橘の中の楽しみは仙人にも劣らない」と老人が笑ったことから、宋代以降「橘中戯」はシャンチーの雅称となり、書名の由来になったと考えられます。",
        }),
        t({
          zh: "想看看古谱里的棋有多厉害？《橘中秘》的第一局就在我们的名局里：[《橘中秘》弃马局](/games/xiangqi/juzhongmi-horse-sacrifice)，红方故意送一匹马，13 个回合就用重炮将死了黑方，可以一步步回放。",
          en: "Want to see one of these old games? The very first game in The Secrets in the Orange is in our collection: [the Horse Sacrifice](/games/xiangqi/juzhongmi-horse-sacrifice), where Red gives away a horse on purpose and checkmates with two cannons in 13 moves. You can replay it step by step.",
          ja: "『橘中秘』の冒頭局は当サイトの[『橘中秘』棄馬局](/games/xiangqi/juzhongmi-horse-sacrifice)で1手ずつ再生できます。紅が馬を捨てて13手で双炮による詰みを決める鮮やかな手順です。",
        }),
        t({
          zh: "清朝民间还流行一种「江湖残局」：摆出一个看起来很简单的局面，跟路人打赌。「七星聚会」「野马操田」「蚯蚓降龙」「千里独行」被叫作四大名局，收在《百局象棋谱》等书里，到今天还有人研究。",
          en: "In the Qing dynasty, street players set up tricky endgame puzzles that looked easy and challenged passers-by to solve them for a bet. Four of them — with names like “Seven Stars Gathering” and “The Earthworm Tames the Dragon” — became so famous that people still study them today.",
          ja: "清代には街頭で一見簡単そうな終盤局面を並べて勝負を挑む「江湖残局」も流行しました。「七星聚会」「野馬操田」「蚯蚓降龍」「千里独行」の四大名局は今も研究され続けています。",
        }),
      ],
    },
    river: {
      heading: t({
        zh: "「楚河汉界」是怎么来的？韩信发明了象棋吗？",
        en: "Where does the river come from — and did General Han Xin invent xiangqi?",
        ja: "「楚河漢界」の由来と韓信の伝説",
      }),
      paragraphs: [
        t({
          zh: "**棋盘中间的「楚河汉界」说的是一段真实的历史；可「韩信发明象棋」只是传说。**",
          en: "**The words on the river recall real history; the idea that General Han Xin invented the game is only a legend.**",
          ja: "**盤中央の「楚河漢界」は実在の歴史に由来しますが、「韓信がシャンチーを発明した」という話は伝説です。**",
        }),
        t({
          zh: "**史实：**秦朝灭亡以后，项羽的楚国和刘邦的汉国争天下。据《史记·项羽本纪》，两边打累了，约定「中分天下，割鸿沟以西者为汉，鸿沟而东者为楚」——以一条叫「鸿沟」的运河为界，西边归汉，东边归楚。那是公元前 203 年。后来刘邦打赢了，建立了汉朝。象棋棋盘中间的河常写着「楚河　汉界」，借的就是这段故事。",
          en: "**History:** About 2,200 years ago, after China's first empire (the Qin) fell, two leaders fought to rule the country: Xiang Yu of the state of Chu and Liu Bang of the state of Han. According to the Records of the Grand Historian, in 203 BC they agreed to split the land along a canal called the Hong Canal — the west for Han, the east for Chu. Liu Bang won in the end and founded the Han dynasty. That is why the river on a xiangqi board is often labelled 楚河 漢界, “Chu River, Han Border”.",
          ja: "**史実：**秦の滅亡後、楚の項羽と漢の劉邦が天下を争いました。『史記』によれば紀元前203年、両軍は「鴻溝」という運河を境に西を漢、東を楚として天下を二分する約束を結びました（のちに劉邦が勝利し漢王朝を開きます）。盤中央に記される「楚河 漢界」はこの楚漢戦争の故事にちなみます。",
        }),
        t({
          zh: "**传说：**民间流传，汉朝大将韩信被关进牢里，想写兵书又不让写，就发明了一种「纸上谈兵」的游戏教狱卒玩，这就是象棋。「韩信发明象棋」的说法流传很久，18 世纪就有欧洲人把它记进了书里；1998 年还有一位学者李大卫（David H. Li）写书，认为韩信在公元前 204 到前 203 年的冬天发明了象棋的雏形。可是**没有任何古书或文物能证明**：讲到象棋怎么走的最早记载，比韩信晚了将近一千年。研究棋史的学者巴纳沙克说，这个说法「几乎没有任何根据」。所以我们说它是传说。",
          en: "**Legend:** A popular story says that Han Xin, a brilliant general who helped Liu Bang win, invented xiangqi while locked in prison, to teach his guards a game of war on paper. Europeans were already writing down that Han Xin invented the game in the 1700s, and in 1998 a writer named David H. Li published a book arguing that Han Xin created an early form of the game in the winter of 204–203 BC. But **no old book or object proves it**: the first account of how the pieces moved comes almost a thousand years after Han Xin. The chess historian Peter Banaschak said the idea is “based on virtually nothing”. So we call it a legend.",
          ja: "**伝説：**漢の名将・韓信が獄中で兵法を伝えるためにシャンチーを考案したという話が広く知られ、18世紀の欧州文献にも記され、1998年には David H. Li が紀元前204〜203年冬の成立説を唱えました。しかし**裏付ける古書や遺物は一切なく**、駒の動きを記した最古の記録は韓信より約1000年も後です。棋史家バナシャクも「ほぼ根拠がない」と評しており、伝説として扱うのが妥当です。",
        }),
        t({
          zh: "**你知道吗？**「楚河汉界」这四个字写在棋盘上，可能比你想的晚得多。有资料说（张展《象棋人生》引古棋谱收藏家刘国斌的考证），这四个字是 20 世纪二三十年代才出现在棋盘上的。默里 1913 年的书里也写着，那时棋盘中间的河一般是空着的。不过这方面的研究还不多，只能说「可能」。",
          en: "**Did you know?** The words on the river may be much newer than you'd think. A collector of old xiangqi books, Liu Guobin, found that they only appeared on boards in the 1920s or 1930s, and Murray wrote in 1913 that the river was usually left blank. There's little research on this, so treat it as a “maybe”.",
          ja: "**豆知識：**盤に「楚河漢界」の4文字を記す習慣は意外に新しい可能性があります。古譜収集家・劉国斌の考証では1920〜30年代からとされ、マレーの1913年の著書にも当時の河は通常無地だったとあります（研究例が少ないため「可能性」にとどめます）。",
        }),
      ],
    },
    related: {
      heading: t({
        zh: "象棋和国际象棋是亲戚吗？谁更早？",
        en: "Is xiangqi related to chess — and which came first?",
        ja: "シャンチーとチェスは親戚？どちらが先？",
      }),
      paragraphs: [
        t({
          zh: "**大多数研究棋史的学者认为它们是亲戚，都和古印度的一种棋有关；但谁先谁后，到今天还没有定论。**",
          en: "**Most chess historians think they are relatives, both linked to an old game from India — but which came first is still not settled.**",
          ja: "**多くの棋史研究者は、両者は古代インドのゲームにつながる親戚関係にあると考えますが、どちらが先かにはまだ結論が出ていません。**",
        }),
        t({
          zh: "两种棋长得很像：都有王（帅、将）、车、马、象、兵，都要把对方的王将死。**大多数学者认为**（默里 1913 年就这么写，今天的百科也这么写）：两种棋的老祖宗是古印度的「恰图兰卡」，最早的可靠记载在大约 1400–1500 年前；它往西经过波斯传到阿拉伯和欧洲，变成国际象棋；往东传到中国，和中国的棋盘、围棋走在线上的习惯结合，变成了象棋。",
          en: "The two games look alike: both have a king (the General), chariots (rooks), horses (knights), elephants and foot soldiers, and both are won by checkmating the king. **The view of most historians** — Murray wrote it in 1913, and encyclopedias say it today — is that both descend from chaturanga, a game recorded in India about 1,400 to 1,500 years ago. Travelling west through Persia, it became chess; travelling east to China, it met Chinese boards and the habit (from the game of Go) of playing on the lines, and became xiangqi.",
          ja: "王（帥・将）・車・馬・象・兵を備え、相手の王を詰ませて勝つ点はよく似ています。**通説では**（マレーの1913年の著書から現代の事典まで）、約1400〜1500年前のインドの「チャトランガ」が西のペルシャ・欧州へ伝わってチェスになり、東の中国へ伝わって囲碁の交点に置く習慣などと結びつきシャンチーになったとされます。",
        }),
        t({
          zh: "**也有不同的看法。**英国学者李约瑟在 1962 年提出，棋类可能起源于中国古代用来占卜、观察天象的游戏；美国学者 David H. Li（中文常译作李大卫）认为，象棋在楚汉相争时就有了，还反过来传到了印度。批评的学者说，这些想法缺少古书和文物上的证据。",
          en: "**Some disagree.** In 1962 the British scholar Joseph Needham suggested that chess-like games grew out of ancient Chinese games used to tell the future and follow the stars. David H. Li argued that xiangqi already existed in the time of Han Xin, more than 2,200 years ago, and travelled to India, not the other way round. Critics answer that these ideas lack evidence from old texts or objects.",
          ja: "**異論もあります。**英国の学者ジョゼフ・ニーダムは1962年に古代中国の占星・占いの遊びを起源とする説を提唱し、David H. Li は韓信の時代に中国で生まれてインドへ伝わったと主張しました。ただし批判的な研究者は、これらには古文献や考古資料の裏付けが乏しいと指摘しています。",
        }),
        t({
          zh: "**我们能确定的**：现在找到的、提到恰图兰卡的可靠记载（大约 600 年前后），比最早讲到象棋怎么走的记载（762 年那个故事）早一百多年。可「记载更早」不等于「游戏更早」——很多游戏在被人写下来之前，已经玩了很久。所以诚实的回答是：**还不知道**。两种棋今天有哪些不一样，可以看[象棋和国际象棋的区别](/xiangqi-vs-chess)；国际象棋这一边的故事，在[国际象棋的历史](/history-of-chess)里。",
          en: "**What we can say for sure:** the earliest reliable mentions of chaturanga (around the year 600) are about 150 years older than the first description of xiangqi's moves (the story set in 762). But an older record doesn't prove an older game — people often play a game for a long time before anyone writes it down. So the honest answer is: **we don't know yet**. To see how the two games differ today, read [xiangqi vs chess](/xiangqi-vs-chess); for chess's side of the story, see [the history of chess](/history-of-chess).",
          ja: "**確かな事実として**、チャトランガの最古級の記録（西暦600年ごろ）は、シャンチーの駒の動きを記した最古の物語（762年）より約150年古いのですが、記録が古いからといって遊び自体の誕生が先とは限りません。したがって正直な答えは**「まだわからない」**です。現代の比較は[シャンチーとチェスの違い](/xiangqi-vs-chess)、チェス側の歩みは[チェスの歴史](/history-of-chess)をご覧ください。",
        }),
      ],
    },
    modern: {
      heading: t({
        zh: "近现代：从街头走到世界赛场",
        en: "Modern times: from street corners to world championships",
        ja: "近現代：街角から世界の舞台へ",
      }),
      paragraphs: [
        t({
          zh: "**一百年来，象棋有了全国比赛、世界比赛，现在还能在网上和电脑一起下。**",
          en: "**In the last hundred years xiangqi gained national and world championships — and now you can play it online and study it with computers.**",
          ja: "**この100年でシャンチーは全国大会や世界選手権が整備され、いまやオンライン対局やAI研究の時代を迎えています。**",
        }),
        t({
          zh: "1956 年，下棋被正式算作一项体育运动。同一年年底，北京举行了第一届全国象棋锦标赛，冠军是广东的杨官璘。1960 年，上海一个 15 岁的少年**胡荣华**第一次参加全国比赛就拿了冠军，到 1979 年一共拿了十次全国冠军（有一次是和杨官璘并列），人称「十连霸」。今天的大师们下的棋，可以看我们的名局：[李智屏对吕钦](/games/xiangqi/li-zhiping-vs-lu-qin)。",
          en: "In 1956, board games were officially recognised as a sport in China, and that December the first national xiangqi championship was held in Beijing; the winner was Yang Guanlin from Guangdong. In 1960 a 15-year-old from Shanghai, **Hu Ronghua**, won the national title the very first time he played — and by 1979 he had won it ten times (once shared with Yang Guanlin). To see how modern masters play, try our famous game [Li Zhiping vs Lü Qin](/games/xiangqi/li-zhiping-vs-lu-qin).",
          ja: "1956年に中国で棋類が正式スポーツに認定され、同年12月の第1回全国シャンチー選手権で広東の楊官璘が優勝。1960年には上海の15歳・**胡栄華**が初出場で頂点に立ち、1979年まで10連覇（うち1回は楊官璘と同時優勝）を成し遂げました。現代の名局は[李智屏 対 呂欽](/games/xiangqi/li-zhiping-vs-lu-qin)で鑑賞できます。",
        }),
        t({
          zh: "象棋也走出了中国。1990 年，第一届世界象棋锦标赛在新加坡举行，之后大约每两年一次；2008 年北京第一届世界智力运动会、2010 年广州亚运会和 2023 年杭州亚运会都有象棋比赛。欧洲很多国家也有自己的象棋协会。",
          en: "Xiangqi has travelled far beyond China. The first World Xiangqi Championship was held in Singapore in 1990, and roughly every two years since. Xiangqi was part of the first World Mind Sports Games in Beijing in 2008 and of the Asian Games in Guangzhou (2010) and Hangzhou (2023). Many European countries now have their own xiangqi associations.",
          ja: "シャンチーは中国を越えて世界へ広がりました。1990年にシンガポールで第1回世界シャンチー選手権が開かれて以来おおむね2年ごとに開催され、2008年世界マインドスポーツ大会や2010年広州・2023年杭州アジア大会でも正式競技となりました。欧州各国にも連盟があります。",
        }),
        t({
          zh: "今天，住在不同国家的爷爷和孙子也能在网上下一盘。电脑也成了好老师：免费开源的象棋程序 **Pikafish**（从国际象棋程序 Stockfish 改过来的）和「**象棋云库**」能告诉你一步棋好不好。我们网站说「这步棋好不好」时，用的就是它们。想马上下一盘，可以[和电脑下](/ai)。",
          en: "Today a grandparent and grandchild in different countries can play a game online. Computers have become good teachers too: the free, open-source program **Pikafish** (built from the chess program Stockfish) and the **chessdb.cn** cloud library can tell you whether a move is good. When our site says a move is good or bad, that's what we check with. Want to play now? [Play the computer](/ai).",
          ja: "今では離れた国に住む祖父母と孫でもオンラインで対局できます。オープンソースの **Pikafish**（Stockfish ベース）やクラウド定跡 **chessdb.cn** も強力な教師となり、当サイトの手の善悪解説でもこれらで検証しています。今すぐ[AIと対局](/ai)してみましょう。",
        }),
      ],
    },
    fun: {
      heading: t({
        zh: "几个有趣的小知识",
        en: "Fun facts",
        ja: "シャンチーの豆知識",
      }),
      items: [
        {
          id: "red-first",
          title: t({
            zh: "红方一直是先走的吗？",
            en: "Has Red always moved first?",
            ja: "昔からずっと紅（赤）が先手だったの？",
          }),
          text: t({
            zh: "不一定。历史上谁先走，不同时候、不同地方习惯不一样。默里在 1913 年的书里记了一条当时的规矩：大家都喜欢红色，所以**选了红的一方，就要把先走让给对方**。今天的正式比赛一般是红方先走，[规则页](/rules/xiangqi)讲了怎么开局。",
            en: "Not always! Who moves first has changed over time and from place to place. Murray, in 1913, recorded a custom of his day: red was everyone's favourite colour, so **whoever took Red gave up the first move**. In modern tournaments Red generally moves first; the [rules page](/rules/xiangqi) shows how a game starts.",
            ja: "実はいつもそうではありませんでした。時代や地域で習慣が異なり、マレーの1913年の記録には「縁起の良い赤を皆が好むため、**赤を選んだ側は相手に先手を譲る**」という当時の慣習が残っています。現代の公式戦では紅が先手です（[ルール解説](/rules/xiangqi)）。",
          }),
        },
        {
          id: "flying-general",
          title: t({
            zh: "帅和将为什么不能见面？",
            en: "Why can't the two Generals face each other?",
            ja: "なぜ「帥」と「将」は向かい合えないの？",
          }),
          text: t({
            zh: "老规矩里有一招叫「**飞将**」：要是帅和将在同一条竖线上、中间一个子都没有，轮到走的一方可以让自己的将「飞」过整个棋盘，直接把对方吃掉。所以今天的规则干脆说：**不能走成两个将帅照面**（见[规则](/rules/xiangqi#flying-general)）。民间俗话「王不见王」就是从这里来的。高手还会利用这条规则让帅帮忙抓将，叫「[白脸将](/checkmates/xiangqi#bai-lian-jiang)」，下面可以试一试。",
            en: "An old rule called the “**flying general**” says that if the two Generals stand on the same line with nothing between them, the player to move may send their General flying across the board to capture the other one. So today's rule simply says **you may never leave the two Generals facing each other** (see [the rule](/rules/xiangqi#flying-general)). Good players even use it to let their own General help — a mate called the “[white-faced general](/checkmates/xiangqi#bai-lian-jiang)”. Try it below.",
            ja: "古いルールの「**飛将**」では、帥と将が同じ縦線上で間に駒なく向かい合うと、手番の側が盤を飛び越えて相手の王を直接取れました。そのため現代では**王同士を向かい合わせる手を禁止**しています（[王見王のルール](/rules/xiangqi#flying-general)）。上級者はこれを活かして自分の王で相手の逃げ道を塞ぐ「[白臉将](/checkmates/xiangqi#bai-lian-jiang)」を使います。下で試してみましょう。",
          }),
        },
        {
          id: "neighbours",
          title: t({
            zh: "邻居们的「象棋」长什么样？",
            en: "What do the neighbours' versions look like?",
            ja: "お隣の国の「将棋・象棋」はどんな姿？",
          }),
          text: t({
            zh: "**越南**的 cờ tướng（意思是「将军的棋」）和中国象棋几乎一样，棋子上也常写汉字。**朝鲜半岛**的「韩国象棋」（韩文写作 장기，读作 janggi）是从象棋变来的：棋盘也是 9×10，可中间**没有河**，帅、将一开始站在九宫正中间，棋子是八角形的，两个王上常写着「漢」和「楚」。**日本将棋**差别更大：棋盘 9×9，吃掉的子还能放回棋盘给自己用。将棋和象棋是什么关系，学者说法不一：有人认为它经过中国或朝鲜传到日本，也有人认为它更接近东南亚（比如泰国）的棋。",
            en: "In **Vietnam**, people play cờ tướng (“the general's game”), which is almost the same game as xiangqi; the pieces often still carry Chinese characters. **Korea's** janggi grew out of xiangqi: the board is 9 by 10 too, but there is **no river**, each General starts in the very centre of its palace, the pieces are octagons, and the two Generals are often labelled 漢 (Han) and 楚 (Chu). **Japan's** shogi is more different: a 9 by 9 board, and captured pieces can be dropped back onto the board on your side! How shogi is related to xiangqi is debated: some say it reached Japan through China or Korea, others that it is closer to the chess of Southeast Asia, such as Thailand's.",
            ja: "**ベトナム**の cờ tướng（「将軍の棋」の意）はシャンチーとほぼ同じで、駒にも漢字が使われます。**朝鮮半島**のチャンギ（장기）はシャンチーから発展し、同じ9×10盤ながら**河がなく**、八角形の駒を使い王は九宮の中央に配置され「漢」「楚」と記されます。**日本の将棋**は9×9盤で取った駒を持ち駒として打てるのが大きな特徴です。将棋の伝来経路には中国・朝鮮経由説と東南アジア（タイのマックルック等）近縁説があり、議論が続いています。",
          }),
        },
      ],
    },
    puzzle: {
      heading: t({
        zh: "试一试：让帅帮忙将军",
        en: "Try it: let your General help",
        ja: "試してみよう：帥の利きで詰める",
      }),
      intro: t({
        zh: "「帅和将不能照面」这条老规矩，可以变成你的武器。红方先走，**一步将死黑方**：找一步车的棋，让黑将无路可逃。走错了棋盘会告诉你为什么。",
        en: "The old “Generals may not face each other” rule can be your weapon. Red to move and **checkmate in one**: find the Chariot move that leaves the black General nowhere to go. If you try a wrong move, the board tells you why.",
        ja: "「帥と将は向かい合えない」ルールを攻めに活かしましょう。紅番、**1手詰み**です。黒将の逃げ道を断つ車の1手を見つけてください。",
      }),
      prompt: t({
        zh: "红先，一步杀",
        en: "Red to move, mate in one",
        ja: "紅番・1手詰み",
      }),
      alt: t({
        zh: "试一试：黑将离开了中路，红车在边上，红帅在九宫中间",
        en: "Puzzle: the black General has left the middle line, a red Chariot waits on the edge and the red General sits in its palace",
        ja: "問題図：中央から外れた黒将に対し、紅車が端筋で待ち構え、紅帥が九宮の中央にいる",
      }),
      hint: t({
        zh: "车横着走到黑将那条竖线上；黑将往旁边躲，就和红帅照面了。",
        en: "Slide the Chariot sideways onto the black General's line; if the General steps aside, it would face the red General.",
        ja: "車を横に動かして黒将の縦線に入りましょう。黒将が横に逃げると紅帥と向かい合ってしまいます。",
      }),
      hintLabel: t({ zh: "提示", en: "Hint", ja: "ヒント" }),
      answerLabel: t({ zh: "答案", en: "Answer", ja: "答え" }),
      more: t({
        zh: "这一招和更多杀法，都在[象棋杀法](/checkmates/xiangqi)里。",
        en: "This mate and nine more are on the [xiangqi checkmates](/checkmates/xiangqi) page.",
        ja: "この手筋をはじめとする定番の詰みは[シャンチーの詰み筋](/checkmates/xiangqi)で紹介しています。",
      }),
    },
    quick: [
      {
        q: t({
          zh: "象棋是谁发明的？",
          en: "Who invented xiangqi?",
          ja: "シャンチーは誰が発明したの？",
        }),
        a: t({
          zh: "没有一个确定的发明人。象棋是很多年里一点点变成今天这样的：唐朝有了马、车、卒，宋朝加了炮和河，到南宋基本定型。",
          en: "No single inventor is known. The game changed bit by bit over centuries: horses, chariots and soldiers by the Tang dynasty, then cannons and the river in the Song dynasty, when it took its modern form.",
          ja: "特定の発明者はわかっていません。唐代に馬・車・卒の動きが現れ、宋代に炮と河が加わって南宋ごろに現在の形へ整いました。",
        }),
      },
      {
        q: t({
          zh: "象棋有多少年历史？",
          en: "How old is xiangqi?",
          ja: "シャンチーの歴史は何年くらい？",
        }),
        a: t({
          zh: "讲到象棋走法的最早记载是一个发生在 762 年的故事，距今 1200 多年；今天这样 32 个子、有河的象棋，大约有 800 年了。",
          en: "The oldest account of its moves is a story set in AD 762, more than 1,200 years ago; the modern game with 32 pieces and a river is about 800 years old.",
          ja: "駒の動きを記した最古の物語は762年を舞台としており1200年以上前、32枚・河ありの現代ルールは約800年の歴史があります。",
        }),
      },
      {
        q: t({
          zh: "中国象棋比国际象棋更古老吗？",
          en: "Is Chinese chess older than chess?",
          ja: "シャンチーとチェスはどちらが古いの？",
        }),
        a: t({
          zh: "还没有定论。提到恰图兰卡的可靠记载比讲到象棋走法的记载早一百多年，大多数学者认为两种棋都和它有关；也有学者认为源头在中国。记载早，不等于游戏一定更早。",
          en: "Nobody knows for sure. The first reliable records of chaturanga, the Indian game most historians see as chess's ancestor, are about 150 years older than the first description of xiangqi's moves — but an older record doesn't prove an older game, and some scholars think the family began in China.",
          ja: "定説はまだありません。チャトランガの確かな記録はシャンチーの駒の動きの初出より約150年古いですが、記録の早さがそのまま誕生順とは限らず、中国起源説もあります。",
        }),
      },
      {
        q: t({
          zh: "韩信发明了象棋吗？",
          en: "Did Han Xin invent xiangqi?",
          ja: "韓信がシャンチーを発明したのは本当？",
        }),
        a: t({
          zh: "这是传说。没有古书或文物能证明；讲到象棋走法的最早记载，比韩信晚了将近一千年。",
          en: "That's a legend. No old text or object supports it, and the first account of how the pieces moved comes almost a thousand years after Han Xin.",
          ja: "伝説です。裏付ける文献や遺物はなく、駒の動きが記録に現れるのは韓信より約1000年も後のことです。",
        }),
      },
      {
        q: t({
          zh: "象棋里的炮是什么时候出现的？",
          en: "When was the cannon added to xiangqi?",
          ja: "「炮」の駒はいつ登場したの？",
        }),
        a: t({
          zh: "宋朝。唐朝那个故事里，军师念的规则还没有炮；宋朝的诗和棋书里就有了，规则和今天一样要隔一个子才能打。那时的炮是抛石头的投石机。",
          en: "In the Song dynasty. The rules recited in the Tang story have no cannon; Song poems and game books do, and it already had to jump over exactly one piece to capture. Back then it was a stone-throwing catapult, not a gun.",
          ja: "宋代です。唐代の物語のルールには見られず、宋代の詩や棋書で現代と同じ「1枚飛び越えて取る」投石機（砲）として登場します。",
        }),
      },
      {
        q: t({
          zh: "最有名的象棋古谱是哪几本？",
          en: "What are the most famous old xiangqi books?",
          ja: "有名なシャンチーの古譜は？",
        }),
        a: t({
          zh: "明朝的《橘中秘》（1632 年）和清朝的《梅花谱》，合称「橘梅」；明朝的《适情雅趣》（1570 年）也很有名。",
          en: "The Secrets in the Orange (1632) and the Plum Blossom Manual (Qing dynasty), known together as “the Orange and the Plum”, plus the earlier Shiqing Yaqu (1570).",
          ja: "明代の『橘中秘』（1632年）と清代の『梅花譜』が「橘梅」として特に有名で、明代の『適情雅趣』（1570年）も知られています。",
        }),
      },
      {
        q: t({
          zh: "越南和韩国也下中国象棋吗？",
          en: "Do people in Vietnam and Korea play xiangqi?",
          ja: "ベトナムや韓国でも遊ばれているの？",
        }),
        a: t({
          zh: "越南的 cờ tướng 和中国象棋几乎一样；韩国象棋（장기）是从中国象棋变来的，但棋盘中间没有河，规则也有不同。",
          en: "Vietnam's cờ tướng is almost the same game; Korea's janggi grew out of xiangqi but has no river and some different rules.",
          ja: "ベトナムの cờ tướng はシャンチーとほぼ同じルールです。韓国のチャンギ（장기）はシャンチーから派生しましたが、河がなく細かなルールも異なります。",
        }),
      },
    ],
    sources: {
      heading: t({ zh: "出处", en: "Sources", ja: "出典・参考文献" }),
      intro: t({
        zh: "页面上的每一条史实都至少对照了两个来源；只有一个来源或有争议的，正文里写明了。古书原文都可以在维基文库上读到（繁体字）。",
        en: "Every historical fact on this page was checked against at least two sources; where there was only one, or experts disagree, the text says so. The old Chinese texts can be read on Chinese Wikisource.",
        ja: "このページの史実はすべて少なくとも2つの資料で照合しています。単独資料や学説が分かれる箇所は本文に明記しました。古典の原文は中国語版ウィキソースで閲覧できます。",
      }),
      groups: [
        {
          id: "old",
          title: t({ zh: "古书原文", en: "Old Chinese texts", ja: "古典原文" }),
          items: [
            t({
              zh: "《楚辞·招魂》及王逸注：[楚辞章句·卷九](https://zh.wikisource.org/wiki/%E6%A5%9A%E8%A9%9E%E7%AB%A0%E5%8F%A5_%28%E5%9B%9B%E5%BA%AB%E5%85%A8%E6%9B%B8%E6%9C%AC%29/%E5%8D%B709)；刘向《说苑·善说》：[说苑·卷十一](https://zh.wikisource.org/wiki/%E8%AA%AA%E8%8B%91/%E5%8D%B711)",
              en: "Chu Ci, “Summons of the Soul”, with Wang Yi's commentary: [Chuci Zhangju, ch. 9](https://zh.wikisource.org/wiki/%E6%A5%9A%E8%A9%9E%E7%AB%A0%E5%8F%A5_%28%E5%9B%9B%E5%BA%AB%E5%85%A8%E6%9B%B8%E6%9C%AC%29/%E5%8D%B709); Liu Xiang, Shuo Yuan: [ch. 11](https://zh.wikisource.org/wiki/%E8%AA%AA%E8%8B%91/%E5%8D%B711)",
              ja: "『楚辞・招魂』および王逸注：[楚辞章句 巻九](https://zh.wikisource.org/wiki/%E6%A5%9A%E8%A9%9E%E7%AB%A0%E5%8F%A5_%28%E5%9B%9B%E5%BA%AB%E5%85%A8%E6%9B%B8%E6%9C%AC%29/%E5%8D%B709)、劉向『説苑・善説』：[巻十一](https://zh.wikisource.org/wiki/%E8%AA%AA%E8%8B%91/%E5%8D%B711)",
            }),
            t({
              zh: "《周书·武帝纪》天和四年「帝制象经成」：[周书·卷五](https://zh.wikisource.org/wiki/%E5%91%A8%E6%9B%B8/%E5%8D%B705)；杨慎《丹铅总录》论《象经》：[卷八](https://zh.wikisource.org/wiki/%E4%B8%B9%E9%89%9B%E7%B8%BD%E9%8C%84_%28%E5%9B%9B%E5%BA%AB%E5%85%A8%E6%9B%B8%E6%9C%AC%29/%E5%8D%B708)；方以智《通雅》：[卷三十五](https://zh.wikisource.org/wiki/%E9%80%9A%E9%9B%85_%28%E5%9B%9B%E5%BA%AB%E5%85%A8%E6%9B%B8%E6%9C%AC%29/%E5%8D%B735)",
              en: "Book of Zhou, the emperor finishes his game book in 569: [ch. 5](https://zh.wikisource.org/wiki/%E5%91%A8%E6%9B%B8/%E5%8D%B705); Yang Shen on the book: [Danqian Zonglu, ch. 8](https://zh.wikisource.org/wiki/%E4%B8%B9%E9%89%9B%E7%B8%BD%E9%8C%84_%28%E5%9B%9B%E5%BA%AB%E5%85%A8%E6%9B%B8%E6%9C%AC%29/%E5%8D%B708); Fang Yizhi: [Tongya, ch. 35](https://zh.wikisource.org/wiki/%E9%80%9A%E9%9B%85_%28%E5%9B%9B%E5%BA%AB%E5%85%A8%E6%9B%B8%E6%9C%AC%29/%E5%8D%B735)",
              ja: "『周書・武帝紀』天和四年：[巻五](https://zh.wikisource.org/wiki/%E5%91%A8%E6%9B%B8/%E5%8D%B705)、楊慎『丹鉛総録』：[巻八](https://zh.wikisource.org/wiki/%E4%B8%B9%E9%89%9B%E7%B8%BD%E9%8C%84_%28%E5%9B%9B%E5%BA%AB%E5%85%A8%E6%9B%B8%E6%9C%AC%29/%E5%8D%B708)、方以智『通雅』：[巻三十五](https://zh.wikisource.org/wiki/%E9%80%9A%E9%9B%85_%28%E5%9B%9B%E5%BA%AB%E5%85%A8%E6%9B%B8%E6%9C%AC%29/%E5%8D%B735)",
            }),
            t({
              zh: "牛僧孺《玄怪录·岑顺》，见《太平广记》[卷三百六十九](https://zh.wikisource.org/wiki/%E5%A4%AA%E5%B9%B3%E5%BB%A3%E8%A8%98/%E5%8D%B7%E7%AC%AC369)；胡应麟的评论：《少室山房笔丛》[卷二十四](https://zh.wikisource.org/wiki/%E5%B0%91%E5%AE%A4%E5%B1%B1%E6%88%BF%E7%AD%86%E5%8F%A2_%28%E5%9B%9B%E5%BA%AB%E5%85%A8%E6%9B%B8%E6%9C%AC%29/%E5%8D%B724)",
              en: "Niu Sengru, “Cen Shun”, in the Taiping Guangji, [ch. 369](https://zh.wikisource.org/wiki/%E5%A4%AA%E5%B9%B3%E5%BB%A3%E8%A8%98/%E5%8D%B7%E7%AC%AC369); Hu Yinglin's comment on it: [Shaoshi Shanfang Bicong, ch. 24](https://zh.wikisource.org/wiki/%E5%B0%91%E5%AE%A4%E5%B1%B1%E6%88%BF%E7%AD%86%E5%8F%A2_%28%E5%9B%9B%E5%BA%AB%E5%85%A8%E6%9B%B8%E6%9C%AC%29/%E5%8D%B724)",
              ja: "牛僧孺『玄怪録・岑順』（『太平広記』[巻369](https://zh.wikisource.org/wiki/%E5%A4%AA%E5%B9%B3%E5%BB%A3%E8%A8%98/%E5%8D%B7%E7%AC%AC369)）、胡応麟『少室山房筆叢』[巻二十四](https://zh.wikisource.org/wiki/%E5%B0%91%E5%AE%A4%E5%B1%B1%E6%88%BF%E7%AD%86%E5%8F%A2_%28%E5%9B%9B%E5%BA%AB%E5%85%A8%E6%9B%B8%E6%9C%AC%29/%E5%8D%B724)",
            }),
            t({
              zh: "程颢《象戏》：《二程文集》[卷一](https://zh.wikisource.org/wiki/%E4%BA%8C%E7%A8%8B%E6%96%87%E9%9B%86_%28%E5%9B%9B%E5%BA%AB%E5%85%A8%E6%9B%B8%E6%9C%AC%29/%E5%8D%B701)；刘克庄《象弈一首呈叶潜仲》：《后村集》[卷五](https://zh.wikisource.org/wiki/%E5%BE%8C%E6%9D%91%E9%9B%86_%28%E5%9B%9B%E5%BA%AB%E5%85%A8%E6%9B%B8%E6%9C%AC%29/%E5%8D%B705)；周密《武林旧事》[卷六](https://zh.wikisource.org/wiki/%E6%AD%A6%E6%9E%97%E8%88%8A%E4%BA%8B/%E5%8D%B7%E5%85%AD)",
              en: "Cheng Hao's poem: [Er Cheng Wenji, ch. 1](https://zh.wikisource.org/wiki/%E4%BA%8C%E7%A8%8B%E6%96%87%E9%9B%86_%28%E5%9B%9B%E5%BA%AB%E5%85%A8%E6%9B%B8%E6%9C%AC%29/%E5%8D%B701); Liu Kezhuang's poem: [Houcun Ji, ch. 5](https://zh.wikisource.org/wiki/%E5%BE%8C%E6%9D%91%E9%9B%86_%28%E5%9B%9B%E5%BA%AB%E5%85%A8%E6%9B%B8%E6%9C%AC%29/%E5%8D%B705); Zhou Mi, Old Stories of Wulin: [ch. 6](https://zh.wikisource.org/wiki/%E6%AD%A6%E6%9E%97%E8%88%8A%E4%BA%8B/%E5%8D%B7%E5%85%AD)",
              ja: "程顥『象戯』（『二程文集』[巻一](https://zh.wikisource.org/wiki/%E4%BA%8C%E7%A8%8B%E6%96%87%E9%9B%86_%28%E5%9B%9B%E5%BA%AB%E5%85%A8%E6%9B%B8%E6%9C%AC%29/%E5%8D%B701)）、劉克荘『象弈』（『後村集』[巻五](https://zh.wikisource.org/wiki/%E5%BE%8C%E6%9D%91%E9%9B%86_%28%E5%9B%9B%E5%BA%AB%E5%85%A8%E6%9B%B8%E6%9C%AC%29/%E5%8D%B705)）、周密『武林旧事』[巻六](https://zh.wikisource.org/wiki/%E6%AD%A6%E6%9E%97%E8%88%8A%E4%BA%8B/%E5%8D%B7%E5%85%AD)",
            }),
            t({
              zh: "司马光《古局象棋图》（七国象戏，「前隔一棋，乃可擊物」）：《古今图书集成·艺术典》[第 798 卷](https://zh.wikisource.org/wiki/%E6%AC%BD%E5%AE%9A%E5%8F%A4%E4%BB%8A%E5%9C%96%E6%9B%B8%E9%9B%86%E6%88%90/%E5%8D%9A%E7%89%A9%E5%BD%99%E7%B7%A8/%E8%97%9D%E8%A1%93%E5%85%B8/%E7%AC%AC798%E5%8D%B7)",
              en: "Sima Guang's Seven Kingdoms game (the catapult must jump exactly one piece): [Gujin Tushu Jicheng, Arts, ch. 798](https://zh.wikisource.org/wiki/%E6%AC%BD%E5%AE%9A%E5%8F%A4%E4%BB%8A%E5%9C%96%E6%9B%B8%E9%9B%86%E6%88%90/%E5%8D%9A%E7%89%A9%E5%BD%99%E7%B7%A8/%E8%97%9D%E8%A1%93%E5%85%B8/%E7%AC%AC798%E5%8D%B7)",
              ja: "司馬光『古局象棋図』（七国象戯）：『古今図書集成・芸術典』[第798巻](https://zh.wikisource.org/wiki/%E6%AC%BD%E5%AE%9A%E5%8F%A4%E4%BB%8A%E5%9C%96%E6%9B%B8%E9%9B%86%E6%88%90/%E5%8D%9A%E7%89%A9%E5%BD%99%E7%B7%A8/%E8%97%9D%E8%A1%93%E5%85%B8/%E7%AC%AC798%E5%8D%B7)",
            }),
            t({
              zh: "「橘中戏」的故事（出自《玄怪录》）：《古今图书集成·艺术典》[第 801 卷](https://zh.wikisource.org/wiki/%E6%AC%BD%E5%AE%9A%E5%8F%A4%E4%BB%8A%E5%9C%96%E6%9B%B8%E9%9B%86%E6%88%90/%E5%8D%9A%E7%89%A9%E5%BD%99%E7%B7%A8/%E8%97%9D%E8%A1%93%E5%85%B8/%E7%AC%AC801%E5%8D%B7)；司马迁《史记·项羽本纪》：[卷七](https://zh.wikisource.org/wiki/%E5%8F%B2%E8%A8%98/%E5%8D%B7007)",
              en: "The tale of the old men in the oranges: [Gujin Tushu Jicheng, Arts, ch. 801](https://zh.wikisource.org/wiki/%E6%AC%BD%E5%AE%9A%E5%8F%A4%E4%BB%8A%E5%9C%96%E6%9B%B8%E9%9B%86%E6%88%90/%E5%8D%9A%E7%89%A9%E5%BD%99%E7%B7%A8/%E8%97%9D%E8%A1%93%E5%85%B8/%E7%AC%AC801%E5%8D%B7); Sima Qian, Records of the Grand Historian, the life of Xiang Yu: [ch. 7](https://zh.wikisource.org/wiki/%E5%8F%B2%E8%A8%98/%E5%8D%B7007)",
              ja: "「橘中戯」の逸話：『古今図書集成・芸術典』[第801巻](https://zh.wikisource.org/wiki/%E6%AC%BD%E5%AE%9A%E5%8F%A4%E4%BB%8A%E5%9C%96%E6%9B%B8%E9%9B%86%E6%88%90/%E5%8D%9A%E7%89%A9%E5%BD%99%E7%B7%A8/%E8%97%9D%E8%A1%93%E5%85%B8/%E7%AC%AC801%E5%8D%B7)、司馬遷『史記・項羽本紀』：[巻七](https://zh.wikisource.org/wiki/%E5%8F%B2%E8%A8%98/%E5%8D%B7007)",
            }),
          ],
        },
        {
          id: "scholars",
          title: t({
            zh: "棋史学者",
            en: "Chess historians",
            ja: "棋史研究者",
          }),
          items: [
            t({
              zh: "H. J. R. Murray（默里），A History of Chess（《国际象棋史》），牛津大学出版社，1913 年，第七章「中国、朝鲜和日本的象棋」（第 126 页：那时棋盘中间的河一般空着不写字）：[互联网档案馆全文](https://archive.org/details/AHistoryOfChessHJRMurray)",
              en: "H. J. R. Murray, A History of Chess, Oxford University Press, 1913, chapter VII, “Chess in China, Corea and Japan” (p. 126: the river was then usually left blank): [full text at the Internet Archive](https://archive.org/details/AHistoryOfChessHJRMurray)",
              ja: "H. J. R. Murray『A History of Chess』（オックスフォード大学出版局、1913年）第7章（p.126）：[Internet Archive 全文](https://archive.org/details/AHistoryOfChessHJRMurray)",
            }),
            t({
              zh: "Peter Banaschak（巴纳沙克），对李大卫《象棋的谱系》（The Genealogy of Chess，1998）的书评：[存档](https://web.archive.org/web/20170619073907/http://www.banaschak.net/schach/ligenealogyofchess.htm)",
              en: "Peter Banaschak, a review of David H. Li's The Genealogy of Chess (1998): [archived copy](https://web.archive.org/web/20170619073907/http://www.banaschak.net/schach/ligenealogyofchess.htm)",
              ja: "Peter Banaschak、David H. Li『The Genealogy of Chess』（1998年）書評：[アーカイブ](https://web.archive.org/web/20170619073907/http://www.banaschak.net/schach/ligenealogyofchess.htm)",
            }),
            t({
              zh: "Joseph Needham（李约瑟），Thoughts on the Origin of Chess，1962：[存档](https://web.archive.org/web/20081205033107/http://www.goddesschess.com///chessays/needham1.html)",
              en: "Joseph Needham, “Thoughts on the Origin of Chess”, 1962: [archived copy](https://web.archive.org/web/20081205033107/http://www.goddesschess.com///chessays/needham1.html)",
              ja: "Joseph Needham「Thoughts on the Origin of Chess」（1962年）：[アーカイブ](https://web.archive.org/web/20081205033107/http://www.goddesschess.com///chessays/needham1.html)",
            }),
          ],
        },
        {
          id: "reference",
          title: t({
            zh: "百科和机构",
            en: "Encyclopedias and organisations",
            ja: "事典・関連プロジェクト",
          }),
          items: [
            t({
              zh: "维基百科：[象棋](https://zh.wikipedia.org/wiki/%E8%B1%A1%E6%A3%8B)（历史、棋谱、近现代）、[象棋史](https://zh.wikipedia.org/wiki/%E8%B1%A1%E6%A3%8B%E5%8F%B2)、[橘中秘](https://zh.wikipedia.org/wiki/%E6%A9%98%E4%B8%AD%E7%A7%98)、[梅花谱](https://zh.wikipedia.org/wiki/%E6%A2%85%E8%8A%B1%E8%AD%9C)、[胡荣华](https://zh.wikipedia.org/wiki/%E8%83%A1%E8%8D%A3%E5%8D%8E)、[杨官璘](https://zh.wikipedia.org/wiki/%E6%9D%A8%E5%AE%98%E7%92%98)、[韩信](https://zh.wikipedia.org/wiki/%E9%9F%A9%E4%BF%A1)（民间传说）",
              en: "Chinese Wikipedia: [Xiangqi](https://zh.wikipedia.org/wiki/%E8%B1%A1%E6%A3%8B) (history, books, modern times), [History of xiangqi](https://zh.wikipedia.org/wiki/%E8%B1%A1%E6%A3%8B%E5%8F%B2), [Juzhong Mi](https://zh.wikipedia.org/wiki/%E6%A9%98%E4%B8%AD%E7%A7%98), [Plum Blossom Manual](https://zh.wikipedia.org/wiki/%E6%A2%85%E8%8A%B1%E8%AD%9C), [Hu Ronghua](https://zh.wikipedia.org/wiki/%E8%83%A1%E8%8D%A3%E5%8D%8E), [Yang Guanlin](https://zh.wikipedia.org/wiki/%E6%9D%A8%E5%AE%98%E7%92%98), [Han Xin](https://zh.wikipedia.org/wiki/%E9%9F%A9%E4%BF%A1) (folk legends)",
              ja: "中国語版ウィキペディア：[象棋](https://zh.wikipedia.org/wiki/%E8%B1%A1%E6%A3%8B)、[象棋史](https://zh.wikipedia.org/wiki/%E8%B1%A1%E6%A3%8B%E5%8F%B2)、[橘中秘](https://zh.wikipedia.org/wiki/%E6%A9%98%E4%B8%AD%E7%A7%98)、[梅花譜](https://zh.wikipedia.org/wiki/%E6%A2%85%E8%8A%B1%E8%AD%9C)、[胡栄華](https://zh.wikipedia.org/wiki/%E8%83%A1%E8%8D%A3%E5%8D%8E)、[楊官璘](https://zh.wikipedia.org/wiki/%E6%9D%A8%E5%AE%98%E7%92%98)、[韓信](https://zh.wikipedia.org/wiki/%E9%9F%A9%E4%BF%A1)",
            }),
            t({
              zh: "英文维基百科：[Xiangqi](https://en.wikipedia.org/wiki/Xiangqi)、[History of chess](https://en.wikipedia.org/wiki/History_of_chess)、[Chu–Han Contention](https://en.wikipedia.org/wiki/Chu%E2%80%93Han_Contention)、[Janggi](https://en.wikipedia.org/wiki/Janggi)、[Shogi](https://en.wikipedia.org/wiki/Shogi)、[World Xiangqi Championship](https://en.wikipedia.org/wiki/World_Xiangqi_Championship)、[2008 World Mind Sports Games](https://en.wikipedia.org/wiki/2008_World_Mind_Sports_Games)、[Xiangqi at the 2010 Asian Games](https://en.wikipedia.org/wiki/Xiangqi_at_the_2010_Asian_Games)、[Xiangqi at the 2022 Asian Games](https://en.wikipedia.org/wiki/Xiangqi_at_the_2022_Asian_Games)",
              en: "English Wikipedia: [Xiangqi](https://en.wikipedia.org/wiki/Xiangqi), [History of chess](https://en.wikipedia.org/wiki/History_of_chess), [Chu–Han Contention](https://en.wikipedia.org/wiki/Chu%E2%80%93Han_Contention), [Janggi](https://en.wikipedia.org/wiki/Janggi), [Shogi](https://en.wikipedia.org/wiki/Shogi), [World Xiangqi Championship](https://en.wikipedia.org/wiki/World_Xiangqi_Championship), [2008 World Mind Sports Games](https://en.wikipedia.org/wiki/2008_World_Mind_Sports_Games), [Xiangqi at the 2010 Asian Games](https://en.wikipedia.org/wiki/Xiangqi_at_the_2010_Asian_Games), [Xiangqi at the 2022 Asian Games](https://en.wikipedia.org/wiki/Xiangqi_at_the_2022_Asian_Games)",
              ja: "英語版ウィキペディア：[Xiangqi](https://en.wikipedia.org/wiki/Xiangqi)、[History of chess](https://en.wikipedia.org/wiki/History_of_chess)、[Chu–Han Contention](https://en.wikipedia.org/wiki/Chu%E2%80%93Han_Contention)、[Janggi](https://en.wikipedia.org/wiki/Janggi)、[Shogi](https://en.wikipedia.org/wiki/Shogi)、[World Xiangqi Championship](https://en.wikipedia.org/wiki/World_Xiangqi_Championship)、[2008 World Mind Sports Games](https://en.wikipedia.org/wiki/2008_World_Mind_Sports_Games)、[Xiangqi at the 2010 Asian Games](https://en.wikipedia.org/wiki/Xiangqi_at_the_2010_Asian_Games)、[Xiangqi at the 2022 Asian Games](https://en.wikipedia.org/wiki/Xiangqi_at_the_2022_Asian_Games)",
            }),
            t({
              zh: "[Pikafish](https://github.com/official-pikafish/Pikafish)（开源象棋程序）、[象棋云库](https://www.chessdb.cn/)",
              en: "[Pikafish](https://github.com/official-pikafish/Pikafish) (an open-source xiangqi engine), [chessdb.cn](https://www.chessdb.cn/) (the xiangqi cloud library)",
              ja: "[Pikafish](https://github.com/official-pikafish/Pikafish)（オープンソースエンジン）、[chessdb.cn](https://www.chessdb.cn/)（クラウド定跡）",
            }),
          ],
        },
      ],
    },
    next: {
      heading: t({ zh: "接下来", en: "What next", ja: "次に読むおすすめ" }),
      paragraphs: [
        t({
          zh: "历史读完了，最好玩的是**自己下一盘**：[跟着小老师学象棋](/learn/xiangqi)，从认棋盘开始，一步步学到将死对方；已经会下了，就[和电脑下一盘](/ai)。",
          en: "Now that you know the story, the best part is **playing it yourself**: [learn xiangqi step by step](/learn/xiangqi), from the board to your first checkmate — or, if you already know how, [play the computer](/ai).",
          ja: "歴史を知ったら、いちばん楽しいのは**実際に指してみること**です。[シャンチー入門レッスン](/learn/xiangqi)で盤面から詰みまで一歩ずつ学ぶか、すぐ[AIと対局](/ai)してみましょう。",
        }),
        t({
          zh: "还想多看一点：[象棋规则](/rules/xiangqi)、[象棋棋子一览](/rules/xiangqi/pieces)、[象棋和国际象棋的区别](/xiangqi-vs-chess)、[国际象棋的历史](/history-of-chess)、[中国象棋传奇大师](/players/xiangqi-masters)、[名局](/games)，以及适合全家的[少儿象棋入门](/xiangqi-for-kids)和[春节下象棋](/lunar-new-year)。",
          en: "More to read: [xiangqi rules](/rules/xiangqi), [xiangqi pieces](/rules/xiangqi/pieces), [xiangqi vs chess](/xiangqi-vs-chess), [the history of chess](/history-of-chess), [famous xiangqi masters](/players/xiangqi-masters), [famous games](/games), and for families, [xiangqi for kids](/xiangqi-for-kids) and [Lunar New Year xiangqi](/lunar-new-year).",
          ja: "あわせて読みたい：[シャンチーのルール](/rules/xiangqi)、[シャンチーの駒一覧](/rules/xiangqi/pieces)、[シャンチーとチェスの違い](/xiangqi-vs-chess)、[チェスの歴史](/history-of-chess)、[シャンチー伝説の名手たち](/players/xiangqi-masters)、[名局選](/games)、ご家族向けの[子ども向けシャンチー入門](/xiangqi-for-kids)と[春節とシャンチー](/lunar-new-year)。",
        }),
      ],
    },
  },
} satisfies Dictionary;

export default historyXiangqiPage;
