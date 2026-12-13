import { type Dictionary, t } from "intlayer";

/**
 * /history-of-chess 国际象棋的历史 (project threads/57.md), written for
 * children of 8–15 and the grown-ups reading with them. Every historical
 * fact rests on at least two sources (the table in threads/57.md; the list
 * is src/content/history-chess.ts); legends are called legends, and the
 * questions historians still argue about (where chess began, where the new
 * queen first appeared, whether chess and xiangqi are related) are told
 * as open questions. Draft, to be reviewed.
 */
const historyChessPage = {
  key: "history-chess-page",
  content: {
    meta: {
      title: t({
        zh: "国际象棋的历史：谁发明的？讲给孩子听",
        en: "Who invented chess? Chess history for kids",
        ja: "チェスの歴史：誰が発明？1500年の物語",
      }),
      description: t({
        zh: "国际象棋是谁发明的？从约 1500 年前印度的恰图兰卡，到波斯、阿拉伯和欧洲，再到「疯狂的后」、世界冠军和电脑。讲给孩子听，附时间轴和出处。",
        en: "Who invented chess? From India's chaturanga to Persia, Europe, the “mad queen”, world champions and Deep Blue: chess history for kids, with sources.",
        ja: "チェスは誰が発明したの？約1500年前のインドのチャトランガからペルシャ・ヨーロッパ、「狂気のクイーン」、世界王者、AIまで、年表と出典付きでやさしく解説します。",
      }),
      ogAlt: t({
        zh: "国际象棋的历史：从恰图兰卡到电脑冠军",
        en: "The history of chess, from chaturanga to computers",
        ja: "チェスの歴史：チャトランガからAI王者まで",
      }),
    },
    title: t({
      zh: "国际象棋的历史：谁发明的？1500 年的故事讲给你听",
      en: "The History of Chess for Kids: Who Invented Chess?",
      ja: "チェスの歴史：誰が発明したの？1500年の物語",
    }),
    lead: t({
      zh: "**国际象棋大约 1500 年前起源于印度**——这是大多数历史学家的看法。那时它叫「恰图兰卡」。后来它传到波斯（今天的伊朗），又跟着阿拉伯人传到北非和西班牙，大约一千年前已经传遍了欧洲。15 世纪末，后和象换上了新走法，棋才变成今天的样子。这一页带你走一遍这 1500 年：古代的后有多弱，英文的「将死」checkmate 是从哪儿来的，第一位世界冠军是谁，电脑怎么学会下棋——还有一盘 500 多年前写在诗里的棋，你可以在棋盘上亲手走一走。",
      en: "**Chess began in India about 1,500 years ago** — that is what most historians think. Back then it was called chaturanga. It traveled to Persia (today's Iran), then with the Arabs to North Africa and Spain, and by about a thousand years ago it had spread all over Europe. Near the end of the 1400s the queen and the bishop got brand-new moves, and the game became the chess we play today. This page walks you through those 1,500 years: how weak the old queen was, where the word “checkmate” comes from, who the first world champion was and how computers learned to play — plus a game from a poem written more than 500 years ago that you can replay yourself.",
      ja: "**チェスは約1500年前のインドで生まれた**——これが多くの歴史家の見解です。当時は「チャトランガ」と呼ばれ、ペルシャ（現在のイラン）を経てアラブ世界から北アフリカ・スペインへ伝わり、約1000年前にはヨーロッパ各地に広まりました。15世紀末にクイーンとビショップの動きが一新され、今のチェスが完成します。このページでは、昔のクイーンがどれほど弱かったか、「チェックメイト」の語源、初代世界王者、AIの歩みまで1500年の歴史をたどり、500年以上前の詩に残された棋譜も盤上で再生できます。",
    }),
    timeline: {
      heading: t({
        zh: "一条时间轴看完 1500 年",
        en: "1,500 years on one timeline",
        ja: "1500年をひと目でたどる年表",
      }),
      intro: t({
        zh: "先看个大概。年代前面写「约」的，是历史学家的估计；每一件事下面都会细讲。",
        en: "Here is the big picture first. A date with “about” is a historian's estimate; each event is explained further down the page.",
        ja: "まずは全体の流れを見てみましょう。「約」と付く年代は歴史家の推定です。各出来事は下の方で詳しく紹介します。",
      }),
      label: t({
        zh: "国际象棋历史时间轴",
        en: "Timeline of the history of chess",
        ja: "チェスの歴史年表",
      }),
      items: {
        india: {
          when: t({ zh: "约 6 世纪", en: "About the 500s", ja: "約6世紀" }),
          title: t({
            zh: "印度：恰图兰卡",
            en: "India: chaturanga",
            ja: "インド：チャトランガ",
          }),
          text: t({
            zh: "最早的祖先。名字的意思是「军队的四个部分」。",
            en: "The oldest known ancestor. Its name means “four parts of an army.”",
            ja: "確認されている最古の祖先。名前は「軍隊の4つの部門」を意味します。",
          }),
          alt: t({
            zh: "彩色铅笔画：一张不分黑白格的 8×8 古棋盘上，站着小象、马、战车、国王和步兵的雕刻棋子，旁边有一盏油灯和一片棕榈叶。",
            en: "Coloured-pencil drawing: carved elephant, horse, chariot, king and foot-soldier pieces on an old 8×8 board with no light and dark squares, beside an oil lamp and a palm leaf.",
            ja: "色鉛筆画：白黒の塗り分けがない古い8×8盤に、象・馬・戦車・王・歩兵の彫刻駒が並び、そばに油ランプとヤシの葉がある。",
          }),
        },
        persia: {
          when: t({ zh: "约 600 年", en: "About 600", ja: "約600年" }),
          title: t({
            zh: "波斯的书里写到了它",
            en: "Persian books mention it",
            ja: "ペルシャの文献に登場",
          }),
          text: t({
            zh: "波斯人叫它「恰特朗」，后来阿拉伯人叫它「沙特兰兹」。",
            en: "Persians called it chatrang; later the Arabs called it shatranj.",
            ja: "ペルシャでは「チャトラング」、のちにアラブ世界では「シャトランジ」と呼ばれました。",
          }),
          alt: t({
            zh: "彩色铅笔画：波斯花地毯上摊开一本画着棋盘的古书，旁边是一张不分黑白格的棋盘，上面有几枚简单的古代棋子，还有一把铜壶和一个石榴。",
            en: "Coloured-pencil drawing: an old book with a painted game board lies open on a Persian carpet, beside a plain one-colour board with a few simple old pieces, a brass jug and a pomegranate.",
            ja: "色鉛筆画：ペルシャ絨毯の上に盤面が描かれた古書が開かれ、隣に単色の盤と簡素な古駒、真鍮の水差しとザクロがある。",
          }),
        },
        arabs: {
          when: t({ zh: "约 10 世纪", en: "By the 900s", ja: "約10世紀" }),
          title: t({
            zh: "传到北非和西班牙",
            en: "On to North Africa and Spain",
            ja: "北アフリカとスペインへ伝播",
          }),
          text: t({
            zh: "跟着阿拉伯世界，传到北非、西班牙和西西里岛。",
            en: "The Arab world carried it to North Africa, Spain and Sicily.",
            ja: "アラブ世界を通じて北アフリカ、スペイン、シチリア島へと広まりました。",
          }),
          alt: t({
            zh: "彩色铅笔画：一艘挂着三角帆的小木船在海上航行，船上装着棋盒、卷起来的棋布和一袋棋子，岸边有棕榈树和马蹄形的石拱门。",
            en: "Coloured-pencil drawing: a small boat with a triangular sail carries a game box, a rolled-up board cloth and a bag of pieces past a palm tree and a horseshoe-shaped stone arch.",
            ja: "色鉛筆画：三角帆の小舟が駒箱や巻いた盤布を載せて海を進み、岸辺にヤシの木と馬蹄形の石アーチが見える。",
          }),
        },
        europe: {
          when: t({ zh: "约 1000 年", en: "About 1000", ja: "約1000年" }),
          title: t({
            zh: "传遍欧洲",
            en: "All over Europe",
            ja: "ヨーロッパ各地に広まる",
          }),
          text: t({
            zh: "瑞士一座修道院留下一首写棋的诗，里面已经有「王后」。",
            en: "A poem from a Swiss monastery already has a “queen.”",
            ja: "スイスの修道院に残る詩には、すでに「クイーン」が登場します。",
          }),
          alt: t({
            zh: "彩色铅笔画：修道院石墙下的书桌上，放着羽毛笔、墨水瓶和一张羊皮纸，旁边是一张两种颜色相间的棋盘，上面有一个戴王冠的「王后」棋子。",
            en: "Coloured-pencil drawing: a monastery desk with a quill, an ink pot and a sheet of parchment, next to a two-coloured board with a little crowned queen piece.",
            ja: "色鉛筆画：修道院の机に羽ペン・インク瓶・羊皮紙が置かれ、隣に二色に塗り分けられた盤と王冠のクイーン駒がある。",
          }),
        },
        lewis: {
          when: t({ zh: "约 12 世纪末", en: "Late 1100s", ja: "約12世紀末" }),
          title: t({
            zh: "刘易斯棋子",
            en: "The Lewis chessmen",
            ja: "ルイス島のチェス駒",
          }),
          text: t({
            zh: "海象牙雕的棋子，1831 年在苏格兰的海边被发现。",
            en: "Walrus-ivory pieces, found on a Scottish island in 1831.",
            ja: "セイウチの牙で彫られた駒群。1831年にスコットランドの島で発見されました。",
          }),
          alt: t({
            zh: "彩色铅笔画：海边沙丘里半埋着一小堆象牙白色的雕刻棋子，有坐在宝座上的国王和王后，还有一个拿盾牌的小卫兵。",
            en: "Coloured-pencil drawing: little ivory-white carved pieces — kings and queens on thrones and a small guard with a shield — half buried in a sand dune by the sea.",
            ja: "色鉛筆画：海辺の砂丘に象牙色の彫刻駒が半分埋もれており、玉座の王と王妃、盾を持つ兵士が見える。",
          }),
        },
        alfonso: {
          when: t({ zh: "1283 年", en: "1283", ja: "1283年" }),
          title: t({
            zh: "《游戏之书》",
            en: "The Book of Games",
            ja: "『ゲームの書』",
          }),
          text: t({
            zh: "西班牙国王阿方索十世让人编的书，有 100 多道棋题。",
            en: "King Alfonso X of Castile's book, with over 100 chess puzzles.",
            ja: "カスティーリャ王アルフォンソ10世が編纂させた書。100問以上の詰チェスを収録。",
          }),
          alt: t({
            zh: "彩色铅笔画：书架上摊开一本装饰华丽的古书，书页上画着一道道棋题的小棋盘，旁边放着一顶金色王冠和一支蜡烛。",
            en: "Coloured-pencil drawing: a richly decorated old book open on a stand, its pages painted with small chess-puzzle boards, beside a golden crown and a candle.",
            ja: "色鉛筆画：書見台に開かれた装飾古書のページに詰チェスの盤面が描かれ、隣に金色の王冠とろうそくがある。",
          }),
        },
        queen: {
          when: t({
            zh: "约 1475–1500 年",
            en: "About 1475–1500",
            ja: "約1475〜1500年",
          }),
          title: t({
            zh: "「疯狂的后」",
            en: "The “mad queen”",
            ja: "「狂気のクイーン」",
          }),
          text: t({
            zh: "后和象换上新走法，棋一下子变快了。",
            en: "The queen and bishop get new moves, and chess speeds up.",
            ja: "クイーンとビショップが新しい動きになり、対局が一気にスピードアップしました。",
          }),
          alt: t({
            zh: "彩色铅笔画：一个笑眯眯的王后棋子在棋盘上飞快地横冲直撞，身后画着长长的直线和斜线箭头，一个象棋子也沿着斜线滑过来。",
            en: "Coloured-pencil drawing: a smiling queen piece dashes across the board with long straight and diagonal arrows behind her, and a bishop slides along a diagonal.",
            ja: "色鉛筆画：笑顔のクイーン駒が縦横斜めの長い矢印を引いて盤面を駆け、ビショップも斜めに滑る。",
          }),
        },
        lucena: {
          when: t({ zh: "约 1497 年", en: "About 1497", ja: "約1497年" }),
          title: t({
            zh: "最早的印刷棋书",
            en: "The oldest printed chess book",
            ja: "現存最古の印刷チェス書",
          }),
          text: t({
            zh: "西班牙人卢塞纳的书，是留到今天最早的印刷版棋书。",
            en: "Lucena's book from Spain is the oldest printed chess book that survives.",
            ja: "スペインのルセナによる書で、現存する最古の印刷されたチェス本です。",
          }),
          alt: t({
            zh: "彩色铅笔画：一台老式木头印刷机，上面刚印好一张棋盘图，旁边是一叠纸和两个上墨用的皮球。",
            en: "Coloured-pencil drawing: an old wooden printing press with a freshly printed chessboard diagram, a stack of paper and two leather ink balls.",
            ja: "色鉛筆画：古い木製印刷機に刷りたての盤面図があり、隣に紙の束とインクを塗る革のタンポンが置かれている。",
          }),
        },
        london: {
          when: t({ zh: "1851 年", en: "1851", ja: "1851年" }),
          title: t({
            zh: "伦敦国际大赛",
            en: "The London tournament",
            ja: "ロンドン国際大会",
          }),
          text: t({
            zh: "第一次请各国高手来比的现代大赛，德国的安德森夺冠。",
            en: "The first modern international tournament; Adolf Anderssen of Germany wins.",
            ja: "各国の強豪を集めた初の近代国際大会。ドイツのアンデルセンが優勝しました。",
          }),
          alt: t({
            zh: "彩色铅笔画：一间老式比赛厅的角落，两张桌子上各有一盘正在下的国际象棋，旁边有煤气灯、一只银奖杯和一串彩色小三角旗。",
            en: "Coloured-pencil drawing: the corner of an old tournament hall with two games in progress, a gas lamp, a small silver trophy and a string of coloured pennants.",
            ja: "色鉛筆画：歴史ある対局場の片隅で2卓のチェス対局が進み、ガス灯と銀のトロフィー、三角旗が飾られている。",
          }),
        },
        champion: {
          when: t({ zh: "1886 年", en: "1886", ja: "1886年" }),
          title: t({
            zh: "第一位世界冠军",
            en: "The first world champion",
            ja: "初代世界王者",
          }),
          text: t({
            zh: "斯坦尼茨赢了楚克尔托特。",
            en: "Wilhelm Steinitz beats Johannes Zukertort.",
            ja: "シュタイニッツがツケルトルトを破り、初の公式世界王者となりました。",
          }),
          alt: t({
            zh: "彩色铅笔画：一只围着桂冠的金奖杯，旁边的棋盘上白王站得笔直，桌上还放着一顶高礼帽和一根手杖。",
            en: "Coloured-pencil drawing: a gold trophy in a laurel wreath beside a chessboard where the white king stands tall, with a top hat and a walking cane on the table.",
            ja: "色鉛筆画：月桂冠に囲まれた金のトロフィーと白キングが立つ盤面、そばにシルクハットと杖が置かれている。",
          }),
        },
        fide: {
          when: t({ zh: "1924 年", en: "1924", ja: "1924年" }),
          title: t({
            zh: "国际棋联成立",
            en: "FIDE is founded",
            ja: "国際チェス連盟（FIDE）設立",
          }),
          text: t({
            zh: "在巴黎成立，口号是「我们是一家人」。",
            en: "In Paris, with the motto “We are one family.”",
            ja: "パリで設立。モットーは「私たちはひとつの家族」。",
          }),
          alt: t({
            zh: "彩色铅笔画：一张圆桌上的棋盘被一圈彩色小旗围着，一个兵和一匹马手拉着手，远处是巴黎的铁塔。",
            en: "Coloured-pencil drawing: a chessboard on a round table ringed by little coloured flags, with a pawn and a knight holding hands and a Paris tower in the distance.",
            ja: "色鉛筆画：小旗に囲まれた丸テーブルの盤上でポーンとナイトが手をつなぎ、遠くにパリの塔が見える。",
          }),
        },
        menchik: {
          when: t({ zh: "1927 年", en: "1927", ja: "1927年" }),
          title: t({
            zh: "第一位女子世界冠军",
            en: "The first women's world champion",
            ja: "初代女子世界王者",
          }),
          text: t({
            zh: "维拉·门奇克。",
            en: "Vera Menchik.",
            ja: "ヴェラ・メンチク。",
          }),
          alt: t({
            zh: "彩色铅笔画：一个戴着 1920 年代小圆帽的王后棋子，笑着举起一只金奖杯，旁边是一张棋盘。",
            en: "Coloured-pencil drawing: a smiling queen piece in a little 1920s hat holds up a gold trophy next to a chessboard.",
            ja: "色鉛筆画：1920年代風の帽子をかぶった笑顔のクイーン駒が盤のそばで金トロフィーを掲げている。",
          }),
        },
        turing: {
          when: t({ zh: "约 1950 年", en: "About 1950", ja: "約1950年" }),
          title: t({
            zh: "纸上的下棋程序",
            en: "A chess program on paper",
            ja: "紙と鉛筆のチェスプログラム",
          }),
          text: t({
            zh: "图灵写了下棋程序，没有电脑能运行，就自己用纸笔算。",
            en: "Alan Turing writes one, with no computer to run it, and works it out by hand.",
            ja: "アラン・チューリングがプログラムを考案。動かす機械がなく紙と鉛筆で手計算しました。",
          }),
          alt: t({
            zh: "彩色铅笔画：书桌上铺满了画着箭头和小棋盘草图的纸，旁边有铅笔、橡皮、一杯热茶和一盘国际象棋，没有电脑。",
            en: "Coloured-pencil drawing: a desk covered with papers full of arrows and little board sketches, with a pencil, an eraser, a cup of tea and a chessboard — and no computer.",
            ja: "色鉛筆画：矢印と盤面メモだらけの紙が机に広がり、鉛筆・消しゴム・紅茶・チェス盤はあるがコンピュータはない。",
          }),
        },
        "xie-jun": {
          when: t({ zh: "1991 年", en: "1991", ja: "1991年" }),
          title: t({
            zh: "谢军夺冠",
            en: "Xie Jun wins",
            ja: "謝軍が女子世界王者に",
          }),
          text: t({
            zh: "第一位来自中国、也是第一位来自亚洲的女子世界冠军。",
            en: "The first women's world champion from China, and from Asia.",
            ja: "中国初、そしてアジア初の女子世界王者となりました。",
          }),
          alt: t({
            zh: "彩色铅笔画：一个披着红绸带的王后棋子高高举起金奖杯，旁边有一枝梅花、彩纸和一张棋盘。",
            en: "Coloured-pencil drawing: a queen piece with a red silk sash lifts a gold trophy, with a plum-blossom branch, confetti and a chessboard.",
            ja: "色鉛筆画：赤い絹帯をまとったクイーン駒が金トロフィーを掲げ、そばに梅の枝と紙吹雪、チェス盤がある。",
          }),
        },
        "deep-blue": {
          when: t({ zh: "1997 年", en: "1997", ja: "1997年" }),
          title: t({
            zh: "深蓝赢了世界冠军",
            en: "Deep Blue beats the champion",
            ja: "ディープ・ブルーが世界王者に勝利",
          }),
          text: t({
            zh: "IBM 的电脑以 3.5 比 2.5 赢了卡斯帕罗夫。",
            en: "IBM's computer beats Garry Kasparov 3½–2½.",
            ja: "IBMのコンピュータがカスパロフに3.5対2.5で勝利しました。",
          }),
          alt: t({
            zh: "彩色铅笔画：一台高高的老式蓝色电脑机柜，亮着一排排小灯，旁边小桌上摆着一盘下到一半的国际象棋，对面放着一把空椅子。",
            en: "Coloured-pencil drawing: a tall old blue computer cabinet with rows of little lights beside a small table with a chess game in progress and an empty chair.",
            ja: "色鉛筆画：小さなランプが並ぶ青い大型コンピュータの隣に、対局途中のチェス盤と空の椅子がある。",
          }),
        },
        alphazero: {
          when: t({ zh: "2017 年", en: "2017", ja: "2017年" }),
          title: t({
            zh: "AlphaZero 自学下棋",
            en: "AlphaZero teaches itself",
            ja: "AlphaZero が独学で習得",
          }),
          text: t({
            zh: "只知道规则，自己和自己下，据 DeepMind 说 4 小时就超过了 Stockfish。",
            en: "Knowing only the rules, it played itself and, DeepMind says, passed Stockfish in 4 hours.",
            ja: "ルールだけを学び自己対局を重ね、DeepMind社によれば4時間でStockfishを上回りました。",
          }),
          alt: t({
            zh: "彩色铅笔画：两个一模一样的小机器人隔着棋盘对下，周围一个圆圈箭头，棋盘前放着一个沙漏。",
            en: "Coloured-pencil drawing: two identical little robots play chess against each other inside a looping arrow, with an hourglass in front of the board.",
            ja: "色鉛筆画：同じ姿の小さなロボット2体が循環矢印の中でチェスを対局し、盤の前に砂時計がある。",
          }),
        },
        ding: {
          when: t({ zh: "2023 年", en: "2023", ja: "2023年" }),
          title: t({
            zh: "丁立人成为世界冠军",
            en: "Ding Liren is world champion",
            ja: "丁立人が世界王者に",
          }),
          text: t({
            zh: "第 17 位世界冠军，第一位拿到这个头衔的中国棋手。",
            en: "The 17th world champion, and the first from China.",
            ja: "第17代世界王者。中国出身として初の戴冠です。",
          }),
          alt: t({
            zh: "彩色铅笔画：一个围着红围巾的国王棋子站在棋盘上举起金奖杯，旁边挂着红灯笼，彩纸飞舞。",
            en: "Coloured-pencil drawing: a king piece in a red scarf lifts a gold trophy on a chessboard, with red lanterns and confetti.",
            ja: "色鉛筆画：赤いマフラーのキング駒が盤上で金トロフィーを掲げ、赤い提灯と紙吹雪が舞う。",
          }),
        },
        gukesh: {
          when: t({ zh: "2024 年", en: "2024", ja: "2024年" }),
          title: t({
            zh: "18 岁的世界冠军",
            en: "A champion at 18",
            ja: "18歳の世界王者",
          }),
          text: t({
            zh: "印度的古克什成为历史上最年轻的世界冠军。",
            en: "Gukesh D of India becomes the youngest world champion ever.",
            ja: "インドのグケシュが史上最年少で世界王座に就きました。",
          }),
          alt: t({
            zh: "彩色铅笔画：一个戴着橙色万寿菊花环的小兵棋子，举起一只差不多和它一样大的金奖杯，彩纸飞舞。",
            en: "Coloured-pencil drawing: a small pawn wearing a garland of orange marigolds lifts a gold trophy almost as big as itself, with confetti all around.",
            ja: "色鉛筆画：オレンジ色のマリーゴールドの花輪を掛けたポーン駒が、自分の背丈ほどもある金トロフィーを掲げている。",
          }),
        },
      },
    },
    origin: {
      heading: t({
        zh: "国际象棋是谁发明的？",
        en: "Who invented chess?",
        ja: "チェスは誰が発明したの？",
      }),
      paragraphs: [
        t({
          zh: "**没有人知道发明者的名字。大多数历史学家认为，国际象棋的祖先是古印度的「恰图兰卡」，大约 6 世纪就有人在下了。**",
          en: "**Nobody knows the inventor's name. Most historians think chess grew out of chaturanga, a game played in India by about the 500s.**",
          ja: "**発明者の名前はわかっていません。多くの歴史家は、約6世紀ごろにインドで遊ばれていた「チャトランガ」がチェスの祖先だと考えています。**",
        }),
        t({
          zh: "「恰图兰卡」是梵文，意思是「（军队的）四个部分」：步兵、骑兵、象兵和战车。你看今天的兵、马、象、车，是不是正好对得上？它也是在 8×8 的棋盘上下的，也有一个王，把对方的王困住就赢——这两点，今天的国际象棋还是一样。",
          en: "Chaturanga is a Sanskrit word meaning “the four parts” of an army: foot soldiers, horsemen, elephants and chariots. Look at today's pawns, knights, bishops and rooks — four kinds, just like that army. It was played on an 8×8 board, and you won by trapping the enemy king — just like chess today.",
          ja: "「チャトランガ」はサンスクリット語で軍隊の「4つの部門」（歩兵・騎兵・象兵・戦車）を意味します。今のポーン・ナイト・ビショップ・ルークとぴったり重なりますね。8×8の盤を使い、相手の王を追い詰めたら勝ちという点も現代のチェスと同じです。",
        }),
        t({
          zh: "历史学家是怎么知道的？靠古书。大约 1400 年前（公元 600 年前后），印度和波斯的书里开始提到这种棋。再早就没有可靠的文字记录了，所以「哪一年、哪个人发明的」，谁也说不准。研究棋史最有名的英国学者默里（H. J. R. Murray）在 1913 年的《国际象棋史》里就是这样一本本古书查过来的。",
          en: "How do historians know? From old books. Around 1,400 years ago (about the year 600), Indian and Persian writings start to mention the game. Before that there are no reliable written records, so nobody can say who invented it or in which year. The British historian H. J. R. Murray worked through those old books one by one for his huge “A History of Chess” (1913), still the classic study.",
          ja: "歴史家はどうやってそれを知ったのでしょうか。手がかりは古書です。西暦600年ごろからインドとペルシャの文献にこのゲームが登場し始めます。それ以前には確かな記録がないため、誰が何年に発明したのかは断定できません。チェス史の古典『チェスの歴史』（1913年）を著した英国の学者マレー（H. J. R. Murray）も、こうした古書を1冊ずつ丹念に調べ上げました。",
        }),
      ],
      legendTitle: t({
        zh: "传说：一粒麦子，翻了 64 次",
        en: "A legend: grains of wheat on the chessboard",
        ja: "伝説：1粒の麦を64マスで倍にしたら",
      }),
      legend: [
        t({
          zh: "有个很有名的故事：发明国际象棋的人（有的版本说他叫西萨）把棋献给国王。国王很高兴，问他要什么奖赏。他说：「请在棋盘第一格放 1 粒麦子，第二格放 2 粒，第三格放 4 粒……每一格都比前一格多一倍，放满 64 格就行。」国王笑他要得太少，结果全国的粮仓都不够。",
          en: "There is a famous story: the inventor of chess (some versions call him Sissa) shows the game to a king. The delighted king asks what reward he wants. “Put one grain of wheat on the first square,” he says, “two on the second, four on the third, and keep doubling until all 64 squares are full.” The king laughs at such a small wish — and then finds that all the grain in his kingdom is not enough.",
          ja: "有名な逸話があります。チェスの発明者（シッサと呼ばれることも）が王にこのゲームを献上したところ、喜んだ王が褒美を尋ねました。彼は「1マス目に麦を1粒、2マス目に2粒、3マス目に4粒……と64マス目まで倍々に載せてください」と願います。王は控えめだと笑いましたが、国中の穀物倉を空にしても足りませんでした。",
        }),
        t({
          zh: "**这是传说，不是真事**：它最早出现在几百年后的阿拉伯书里，还有好几个不同的版本。不过里面的数学是真的：64 格加起来一共是 **18,446,744,073,709,551,615** 粒，比全世界一千多年收的小麦还多。拿个计算器，从 1、2、4、8 开始一路翻倍，看看到第几格计算器就装不下了？",
          en: "**This is a legend, not history**: it first turns up in Arabic books written centuries later, in several different versions. The math, though, is real: the 64 squares add up to **18,446,744,073,709,551,615** grains — more wheat than the whole world grows in a thousand years. Grab a calculator and keep doubling from 1, 2, 4, 8… On which square does your calculator run out of room?",
          ja: "**これは史実ではなく伝説です。**数百年後のアラブ文献に複数のバリエーションで初めて現れます。ただし計算は本物で、64マスの合計は **18,446,744,073,709,551,615** 粒——世界中で1000年以上かけて収穫する小麦より多い量です。電卓で1、2、4、8…と倍にしていくと何マス目で桁が溢れるか、ぜひ試してみてください。",
        }),
      ],
    },
    persia: {
      heading: t({
        zh: "英文的「将死」checkmate 是从哪儿来的？",
        en: "Where does the word “checkmate” come from?",
        ja: "「チェックメイト」の語源は？",
      }),
      paragraphs: [
        t({
          zh: "**英文的 checkmate（将死）来自波斯语：国际象棋传到波斯以后，下棋的人攻击对方的王时，要喊一声提醒对方。**后来阿拉伯人把这种棋叫作「沙特兰兹」。（中文的「将军」「将死」是从中国象棋借来的叫法。）",
          en: "**“Checkmate” comes from Persian: after chess reached Persia from India, Persian players began calling out a warning when they attacked the king.** They called the game chatrang; later the Arabs called it shatranj.",
          ja: "**「チェックメイト（checkmate）」はペルシャ語が語源です。**インドからペルシャに伝わったのち、相手の王を攻めるときに声を掛けて知らせる習慣が生まれました。ペルシャでは「チャトラング」、のちのアラブ世界では「シャトランジ」と呼ばれました。",
        }),
        t({
          zh: "要攻击对方的王了，就喊一声「沙！」（Shāh，波斯语的「国王」），意思是「小心你的国王」——就像我们说「将军」。王被将住、又逃不掉，就喊「沙·马特！」（Shāh māt）。英文的 checkmate 就是从它变来的；欧洲很多语言里「国际象棋」这个词，也是从「沙」变来的。",
          en: "When you attacked the enemy king you said “Shāh!” — Persian for “king”, as in “watch your king!” That is our “check.” When the king was attacked and could not escape, you said “Shāh māt!” The English word checkmate grew out of it, and in many European languages the name of the game itself (Schach in German, échecs in French, chess in English) comes from shāh.",
          ja: "相手の王を攻めるときはペルシャ語で「王」を意味する「シャー！（Shāh）」と叫びました（「王手！」にあたります）。王が逃げられなくなったら「シャー・マート！（Shāh māt）」。これが英語の checkmate に変化し、ドイツ語の Schach、フランス語の échecs、英語の chess という名称も shāh に由来します。",
        }),
        t({
          zh: "那「马特」是什么意思？常听人说是「国王死了」。可默里在书里解释，māt 在波斯语里是「没办法了、被打败了」，今天很多词典也这么写（也有人认为它和阿拉伯语的「死了」有关）。所以「将死」更好的理解是：**国王没路可走了**。这也正好合规则——国际象棋里的王从来不会真的被吃掉。",
          en: "So what does māt mean? You'll often hear “the king is dead.” But Murray explains that in Persian māt means “at a loss, helpless, defeated,” and many dictionaries agree (others link it to the Arabic word for “died”). So a better way to say checkmate is **“the king is helpless”** — which fits the rules, because in chess the king is never actually captured.",
          ja: "では māt の意味は何でしょうか。「王は死んだ」とよく言われますが、マレーはペルシャ語の māt を「打つ手がない・敗れた」と説明しており、現代の辞書も多くが同じ解釈です（アラビア語の「死んだ」と結びつける説もあります）。つまりチェックメイトは**「王は逃げ場がない」**という意味で、実際にキングを取らないチェスのルールとも一致します。",
        }),
        t({
          zh: "阿拉伯世界很快爱上了这种棋。大约到 10 世纪，它已经传到了北非、西班牙和意大利的西西里岛——从这里，它很快传遍了整个欧洲。",
          en: "The Arab world took to the game quickly. By the 900s it had spread to North Africa, Spain and the island of Sicily — and from there across the rest of Europe.",
          ja: "アラブ世界ではこのゲームが大流行し、10世紀ごろまでには北アフリカ、スペイン、イタリアのシチリア島へと広まり、そこからヨーロッパ全土に伝わりました。",
        }),
      ],
    },
    europe: {
      heading: t({
        zh: "国际象棋是怎么传到欧洲的？",
        en: "How did chess reach Europe?",
        ja: "チェスはどうやってヨーロッパに広まった？",
      }),
      paragraphs: [
        t({
          zh: "**国际象棋从西班牙和意大利进入欧洲，大约一千年前已经传遍了各国。**",
          en: "**Chess came into Europe through Spain and Italy, and by about the year 1000 it was known all over the continent.**",
          ja: "**チェスはスペインとイタリアを玄関口としてヨーロッパに入り、西暦1000年ごろには各地で知られるようになりました。**",
        }),
        t({
          zh: "欧洲最早写到国际象棋的文字之一，是瑞士艾因西德伦修道院里的一首拉丁文诗，大约写于公元 1000 年前后。诗里说，有些人会把棋盘涂成两种颜色，算起来更方便——原来最早的棋盘是不分黑白格的！诗里也已经有了「王后」（拉丁文 regina）。在波斯和阿拉伯，王旁边那个子叫「菲尔兹」，意思是**大臣、军师**；到了欧洲，它渐渐改叫「王后」——也许是因为它总站在国王身边。",
          en: "One of the oldest European writings about chess is a Latin poem from the monastery of Einsiedeln in Switzerland, from around the year 1000. It says that some players paint their boards in two colors to make the moves easier to follow — so the first boards were not checkered at all! The poem also has a queen (regina in Latin). In Persia and the Arab world, the piece beside the king was the firzan, the king's **counselor or minister**; in Europe it slowly became the queen — perhaps because it always stands beside the king.",
          ja: "ヨーロッパ最古級のチェス文献のひとつが、西暦1000年前後にスイスのアインジーデルン修道院で書かれたラテン語の詩です。詩には「見やすいように盤を二色に塗る人もいる」とあり、最初の盤は市松模様ではなかったことがわかります。また、すでに「王妃（regina）」も登場します。ペルシャやアラブでは王の隣の駒は「フィルザーン（**大臣・軍師**）」でしたが、常に王のそばに立つことからヨーロッパで次第にクイーンと呼ばれるようになりました。",
        }),
        t({
          zh: "**你知道吗？**1831 年，苏格兰刘易斯岛的海边沙丘里，挖出了一大堆古老的棋子。它们大多是用海象牙雕的：国王坐在宝座上，膝上横着剑；王后用手托着脸；车是拿着盾和剑的步兵武士。博物馆的研究者认为，它们大约是 800 多年前（12 世纪后期到 13 世纪初）在挪威做的。今天它们分别放在伦敦的大英博物馆和爱丁堡的苏格兰国家博物馆里。",
          en: "**Did you know?** In 1831 a hoard of old chessmen was dug out of a sand dune on the Isle of Lewis in Scotland. Most are carved from walrus ivory: kings sit on thrones with swords across their knees, queens rest their cheeks on their hands, and the rooks are foot soldiers with shields and swords. Museum experts think they were made in Norway more than 800 years ago, in the late 1100s or early 1200s. Today they are in the British Museum in London and the National Museum of Scotland in Edinburgh.",
          ja: "**豆知識：**1831年、スコットランドのルイス島の砂丘から大量の古いチェス駒が見つかりました。多くはセイウチの牙で彫られ、王は膝に剣を置いて玉座に座り、王妃は頬杖をつき、ルークは盾と剣を持つ歩兵の姿をしています。博物館の研究者は12世紀末〜13世紀初頭にノルウェーで作られたと推定しており、現在は大英博物館とスコットランド国立博物館に収蔵されています。",
        }),
        t({
          zh: "这个故事还有后续：2019 年，一个在爱丁堡人家抽屉里放了几十年的旧棋子，被认出是刘易斯棋子里丢失的一个「车」。1964 年家里的老人只花 5 英镑买下它，拍卖时卖了 73.5 万英镑。",
          en: "And the story isn't over: in 2019 an old chess piece that had sat in a drawer in Edinburgh for decades turned out to be one of the missing Lewis rooks. A grandfather had bought it for £5 in 1964; at auction it sold for £735,000.",
          ja: "この話には続きがあります。2019年、エディンバラの民家の引き出しに何十年も眠っていた古い駒が、失われていたルイス島のルークのひとつと判明。1964年にわずか5ポンドで買われた駒は、オークションで73万5000ポンドで落札されました。",
        }),
        t({
          zh: "1283 年，西班牙卡斯蒂利亚国王阿方索十世让人编了一本《游戏之书》，讲国际象棋、骰子和一种像双陆棋的游戏，画了 100 多道棋题。这是欧洲留下来最早的棋书之一。",
          en: "In 1283 King Alfonso X of Castile, in Spain, had his scribes finish a “Book of Games” about chess, dice and a backgammon-like game, with more than 100 chess puzzles drawn in it — one of the oldest chess books in Europe.",
          ja: "1283年には、スペイン・カスティーリャ王アルフォンソ10世がチェスやサイコロ遊びなどをまとめた『ゲームの書』を編纂させ、100問以上の詰チェスが描かれました。ヨーロッパ現存最古級のチェス書のひとつです。",
        }),
      ],
    },
    oldPieces: {
      heading: t({
        zh: "古代的后和象有多弱？",
        en: "How weak were the old queen and bishop?",
        ja: "昔のクイーンとビショップはどれほど弱かった？",
      }),
      intro: t({
        zh: "**很弱：古代的后每次只能斜走一格，古代的象只能斜着跳两格。**下面四张图两两一组：先是古代，再是今天，棋子都站在同一个格子 d4 上，绿点是它能去的地方。",
        en: "**Very weak: the old queen moved just one square diagonally, and the old bishop could only jump two squares diagonally.** The boards below come in pairs — the old move first, then today's — with the piece on the same square, d4. Green dots show where it can go.",
        ja: "**とても弱かったのです。昔のクイーンは斜めに1マスだけ、昔のビショップは斜めに2マス跳ぶだけでした。**下の4つの盤面は2枚1組（左が昔、右が現代）で、同じ d4 のマスから動ける場所を緑の点で示しています。",
      }),
      figures: {
        "history-old-queen": {
          alt: t({
            zh: "古代的后在 d4，只能去 c3、c5、e3、e5 四个斜对角的格子",
            en: "The old queen on d4 can only reach the four diagonal neighbors c3, c5, e3 and e5",
            ja: "d4の昔のクイーンは斜め隣りのc3・c5・e3・e5の4マスしか動けない",
          }),
          caption: t({
            zh: "古代的后（军师）：只能斜走一格，最多 4 个格子。",
            en: "The old queen (the counselor): one step diagonally — 4 squares at most.",
            ja: "昔のクイーン（軍師）：斜めに1マスだけ（最大4マス）。",
          }),
        },
        "history-new-queen": {
          alt: t({
            zh: "今天的后在 d4，横、竖、斜都能走到底，一共 27 个格子",
            en: "Today's queen on d4 reaches every square along its row, column and diagonals, 27 squares",
            ja: "d4の現代のクイーンは縦・横・斜めの全27マスに動ける",
          }),
          caption: t({
            zh: "今天的后：横、竖、斜走多远都行，这里能去 27 个格子。",
            en: "Today's queen: any distance in any straight line — 27 squares from here.",
            ja: "現代のクイーン：縦・横・斜めにどこまでも（この位置から27マス）。",
          }),
        },
        "history-old-bishop": {
          alt: t({
            zh: "古代的象在 d4，只能斜着跳到 b2、b6、f2、f6，中间有自己的兵也能跳过去",
            en: "The old bishop on d4 jumps to b2, b6, f2 or f6, even over its own pawn on e5",
            ja: "d4の昔のビショップは途中のポーンを飛び越えてb2・b6・f2・f6へ跳ぶ",
          }),
          caption: t({
            zh: "古代的象（大象）：斜着跳两格，中间有子也能跳过去，最多 4 个格子。",
            en: "The old bishop (the elephant): a jump of two squares diagonally, even over a piece — 4 squares at most.",
            ja: "昔のビショップ（象）：途中の駒を飛び越えて斜め2マス（最大4マス）。",
          }),
        },
        "history-new-bishop": {
          alt: t({
            zh: "今天的象在 d4，斜着走多远都行，一共 13 个格子",
            en: "Today's bishop on d4 slides any distance diagonally, 13 squares",
            ja: "d4の現代のビショップは斜め方向に13マス動ける",
          }),
          caption: t({
            zh: "今天的象：斜着走多远都行，这里能去 13 个格子。",
            en: "Today's bishop: any distance diagonally — 13 squares from here.",
            ja: "現代のビショップ：斜めにどこまでも（この位置から13マス）。",
          }),
        },
      },
      paragraphs: [
        t({
          zh: "古代的后（阿拉伯语叫「菲尔兹」）**比马和车都弱**，默里说它只比古代的象强一点点。它只能斜着走，所以一辈子都待在同一种颜色的格子上。想一想：古代的后从 d4 走到 d8，最少要几步？（答案：4 步，比如 d4→c5→d6→c7→d8；今天的后 1 步就到。）",
          en: "The old queen (the firzan) was **weaker than a knight or a rook** — Murray says only a little stronger than the old bishop. Moving only diagonally, it stayed on one color of square its whole life. Can you work out how many moves the old queen needs to get from d4 to d8? (Answer: 4, for example d4–c5–d6–c7–d8. Today's queen needs 1.)",
          ja: "昔のクイーン（フィルザーン）は**ナイトやルークより弱く**、マレーによれば昔のビショップよりわずかに強い程度でした。斜め移動だけなので一生同じ色のマスから出られません。考えてみましょう：昔のクイーンが d4 から d8 へ行くのに最短何手かかるでしょうか？（答え：4手、例 d4→c5→d6→c7→d8。今のクイーンなら1手です。）",
        }),
        t({
          zh: "古代的象，阿拉伯语叫「阿尔菲尔」，意思就是**大象**。它每次斜着跳到第二格，中间有子也不怕，可是一个象一辈子只能到 8 个格子，两个象永远碰不到对方。",
          en: "The old bishop was called the alfil, Arabic for **elephant**. It always jumped exactly two squares diagonally, hopping over anything in between, but each one could only ever visit 8 squares of the board, and the two bishops could never meet.",
          ja: "昔のビショップはアラビア語で**象**を意味する「アルフィル」と呼ばれました。間の駒を飛び越えて斜め2マス先に跳べましたが、1枚のビショップが盤上で到達できるのはたった8マスだけで、2枚のビショップは二度と出会えませんでした。",
        }),
        t({
          zh: "子这么弱，两边的兵要走很久才碰到一起，一盘棋又慢又长，当时的人就嫌它「太慢」。那时的王、车、马、兵和今天差不多——只是兵第一步只能走一格，也还没有王车易位。",
          en: "With pieces this weak, the armies took ages to meet, and players complained the game was slow. The king, rook, knight and pawn moved much as they do today — except that a pawn could only take one step on its first move, and there was no castling yet.",
          ja: "駒がこれほど弱かったため、両軍がぶつかるまで長い時間がかかり、当時の人々も「展開が遅い」と不満を抱いていました。一方、キング・ルーク・ナイト・ポーンの動きは今とほぼ同じでした（ただしポーンの初手2マス前進やキャスリングはまだありませんでした）。",
        }),
      ],
    },
    madQueen: {
      heading: t({
        zh: "「疯狂的后」：棋为什么一下子变快了？",
        en: "Why did chess suddenly get faster? The “mad queen”",
        ja: "「狂気のクイーン」：なぜ急に速くなった？",
      }),
      paragraphs: [
        t({
          zh: "**15 世纪末，后和象突然换上了新走法：后可以横、竖、斜走任意格，象可以斜走任意格。**后从最弱的子之一，一下子变成了全场最强的子。",
          en: "**Near the end of the 1400s the queen and bishop suddenly got new moves: the queen could go any distance in a straight line, the bishop any distance diagonally.** One of the weakest pieces became the strongest one on the board.",
          ja: "**15世紀末、クイーンとビショップの動きが一気に刷新されました。クイーンは縦・横・斜めに何マスでも、ビショップは斜めに何マスでも進めるようになったのです。**最弱クラスだったクイーンは、一夜にして最強の駒になりました。",
        }),
        t({
          zh: "新棋太猛了，人们给它起外号：意大利人叫它「发疯的棋」，法国人叫它「发疯的王后的棋」，西班牙人叫它「王后棋」。老下法很快就没人下了。默里说，新棋取代老棋的速度「快得惊人」：大约 1510 年，意大利和西班牙的大城市已经没人下老棋了；新棋传到德国要晚一些，1536 年还被当成新鲜玩意儿。",
          en: "The new game was so fierce that people gave it nicknames: “mad chess” in Italy, “the mad queen's chess” in France, “the queen's chess” in Spain. The old game vanished fast. Murray called the speed “phenomenal”: by about 1510 nobody in the main towns of Italy and Spain still played it, though the new game reached Germany later and was still a novelty there in 1536.",
          ja: "あまりの激しさに、イタリアでは「狂ったチェス」、フランスでは「狂気のクイーンのチェス」、スペインでは「クイーンのチェス」と呼ばれました。古いルールは急速に廃れ、マレーは「驚くべき速さ」と評しています。1510年ごろにはイタリアやスペインの主要都市で旧ルールは姿を消しましたが、ドイツへの伝播はやや遅れ、1536年時点でもまだ目新しい遊びでした。",
        }),
        t({
          zh: "新走法最早出现在哪儿？**历史学家还没有定论。**默里在 1913 年认为意大利的可能性最大；后来的研究者更重视西班牙瓦伦西亚的一首诗《爱情之棋》，很多人认为新棋最早出现在西班牙。",
          en: "Where did the new moves start? **Historians still don't agree.** Murray, in 1913, thought Italy most likely; later researchers have paid more attention to a poem from Valencia, in Spain, called “Scachs d'amor” (Chess of Love), and many now think the new chess began in Spain.",
          ja: "この新ルールが最初に生まれた場所については、**歴史家の間でも定説がありません。**マレーは1913年にイタリア説を有力と見ましたが、その後の研究ではスペイン・バレンシアの詩『愛のチェス（Scachs d'amor）』が注目され、スペイン発祥と見る学者も増えています。",
        }),
        t({
          zh: "《爱情之棋》是三个瓦伦西亚人合写的诗：两个人「下」一盘棋，第三个人当裁判讲规则，每一步棋都是一段诗。研究者认为它大约写于 1475 年（以前也有人认为是 1497 年）。它是目前已知**最早按新规则下的一盘棋**。研究这首诗的人认为，诗人更在乎故事好看，不一定每一步都挑最好的棋。点下面的棋盘从头回放，留意白方的后：它一路冲进对方阵地，最后一步将死了黑王。",
          en: "“Scachs d'amor” was written by three men from Valencia: two of them “play” a game while the third acts as referee and explains the rules, one verse for every move. Researchers date it to about 1475 (it used to be dated 1497). It is the **oldest known game played with the new rules**. Scholars of the poem think the poets cared more about the story than about finding the best moves. Replay it below and watch White's queen: it charges deep into Black's camp and gives checkmate with the last move.",
          ja: "『愛のチェス』はバレンシアの3人の詩人による共作で、2人が1局を指し、もう1人が審判としてルールを語る構成になっており、1手ごとに1節の詩が詠まれます。制作年は1475年ごろと推定され（以前は1497年説もありました）、**新ルールで指された現存最古の棋譜**です。研究者によれば、詩人たちは最善手よりも物語の面白さを優先したと考えられています。下の盤面で白クイーンの突撃と詰みを見てみましょう。",
        }),
      ],
      replayAlt: t({
        zh: "《爱情之棋》（约 1475 年）的回放棋盘：卡斯特尔维（白）对维尼奥莱斯（黑），21 步将死",
        en: "Replay of the Scachs d'amor game (about 1475): Castellví (White) against Vinyoles (Black), checkmate on move 21",
        ja: "『愛のチェス』（約1475年）の棋譜再生：カステルビ（白）対ビニョレス（黒）、21手で詰み",
      }),
      replayCaption: t({
        zh: "白方：卡斯特尔维　黑方：维尼奥莱斯　瓦伦西亚，约 1475 年",
        en: "White: Francesc de Castellví · Black: Narcís Vinyoles · Valencia, about 1475",
        ja: "白：フランセスク・デ・カステルビ　黒：ナルシス・ビニョレス　バレンシア、約1475年",
      }),
      puzzle: {
        prompt: t({
          zh: "像 1475 年那样，用新的后一步将死",
          en: "Mate in one with the new queen, as in 1475",
          ja: "1475年そのままに、新クイーンで1手詰み",
        }),
        intro: t({
          zh: "这是那盘棋第 21 步之前的局面，轮到白方。古代的后只能斜走一格，在这里连将军都做不到；新的后呢？",
          en: "This is the position before White's 21st move. The old queen, stepping one square diagonally, couldn't even give check here. What can the new queen do?",
          ja: "白の21手目の直前の局面です。斜め1マスしか動けない昔のクイーンでは王手すら掛けられません。新しいクイーンならどう指せるでしょう？",
        }),
        alt: t({
          zh: "《爱情之棋》第 21 步前的局面：白后在 d7，黑王在 f8，轮到白方",
          en: "Scachs d'amor before move 21: White's queen on d7, Black's king on f8, White to move",
          ja: "『愛のチェス』21手目直前の局面：白クイーンがd7、黒キングがf8、白番",
        }),
        hint: t({
          zh: "后直着往前走一格，后面的车正好保护着它。",
          en: "Move the queen one square straight ahead; the rook behind protects her.",
          ja: "クイーンをまっすぐ1マス前に進めましょう。後ろのルークが守っています。",
        }),
        more: t({
          zh: "后走到 d8 将军，d5 的车在后面保护着它，黑王哪儿也去不了。古代的后不能直着走，这一步只有「新后」才走得出来。",
          en: "The queen checks from d8, the rook on d5 guards her from behind, and the black king has nowhere to go. The old queen couldn't move straight ahead at all — only the new queen could play this.",
          ja: "クイーンが d8 に進んで王手。d5 のルークが背後から支えているため黒キングは逃げられません。まっすぐ動けない昔のクイーンには絶対に指せない1手でした。",
        }),
      },
      after: [
        t({
          zh: "新后让对局变短、变激烈，兵走到底线变成后也一下子厉害起来（[兵的升变](/rules/chess/promotion)）。开局一不小心就可能很快被将死，于是有人开始专门研究开局、写书。大约 1497 年，西班牙人卢塞纳出了一本棋书，是留到今天最早的印刷版国际象棋书。",
          en: "With the new queen, games became shorter and sharper, and a pawn reaching the far side and becoming a queen suddenly mattered a lot ([pawn promotion](/rules/chess/promotion)). A careless opening could now be punished within a few moves, so people began to study openings and write books about them. Around 1497 Luis Ramírez de Lucena of Spain published one; it is the oldest printed chess book that survives.",
          ja: "新クイーンの誕生で対局は短く鋭くなり、ポーンが敵陣奥でクイーンに昇格する価値も跳ね上がりました（[プロモーション](/rules/chess/promotion)）。序盤のうっかりが即敗戦につながるため定跡研究が盛んになり、1497年ごろにはスペインのルセナが現存最古の印刷チェス書を刊行します。",
        }),
      ],
    },
    rules: {
      heading: t({
        zh: "王车易位和吃过路兵是怎么来的？",
        en: "Where do castling and en passant come from?",
        ja: "キャスリングとアンパッサンの由来",
      }),
      paragraphs: [
        t({
          zh: "**今天的几条特殊规则，是后来一点点加上的，而且各地一度下法不一样。**",
          en: "**Today's special rules were added bit by bit, and for a long time different places played them differently.**",
          ja: "**現代の特殊ルールは後から少しずつ加わり、長いあいだ地域によって細かな違いがありました。**",
        }),
        t({
          zh: "**兵第一步可以走两格**，是为了让棋快一点。可这样兵就能「溜过」对方兵看着的那一格，于是又加了一条**吃过路兵**来补这个漏洞（[吃过路兵](/rules/chess/en-passant)）。意大利很多地方直到 19 世纪后期才用这条规则。",
          en: "**Letting a pawn move two squares on its first move** made the game faster, but it let a pawn sneak past the square an enemy pawn was watching. **En passant** was added to close that gap ([en passant](/rules/chess/en-passant)). Much of Italy did without it until the late 1800s.",
          ja: "**ポーンの初手2マス前進**は展開を速める工夫でしたが、相手ポーンの利きをすり抜けられる抜け道ができました。それを防ぐために加わったのが**アンパッサン**です（[アンパッサン](/rules/chess/en-passant)）。イタリアの多くでは19世紀後半まで採用されていませんでした。",
        }),
        t({
          zh: "**王车易位**来自中世纪的「王跳」：王第一次走的时候可以跳两格，好快点躲到角落去。后来变成王和车一起换位置，大约 17 世纪才定成今天的样子（[王车易位](/rules/chess/castling)）。",
          en: "**Castling** grew out of the medieval “king's leap”: on its first move the king could jump two squares to hide in a corner sooner. It later became a move of king and rook together and took its present form in about the 1600s ([castling](/rules/chess/castling)).",
          ja: "**キャスリング**は中世の「王の跳躍（初手で王が2マス跳んで隅へ逃げる手）」から発展し、王とルークを同時に動かす現代の形が17世紀ごろに定着しました（[キャスリング](/rules/chess/castling)）。",
        }),
        t({
          zh: "规则统一以后，各国的人才能坐下来比赛。今天的正式规则由国际棋联维护，入门可以看我们的[国际象棋规则](/rules/chess)。",
          en: "Only once the rules were the same everywhere could players from different countries meet in tournaments. Today FIDE looks after the official rules; for a beginner's version see our [chess rules](/rules/chess).",
          ja: "ルールが統一されて初めて、国を越えた大会が開けるようになりました。現在の公式ルールは FIDE が管理しています。基本は[チェスのルール](/rules/chess)で学べます。",
        }),
      ],
    },
    champions: {
      heading: t({
        zh: "第一位世界冠军是谁？",
        en: "Who was the first world chess champion?",
        ja: "初代チェス世界王者は誰？",
      }),
      paragraphs: [
        t({
          zh: "**1886 年，斯坦尼茨在第一届正式的世界冠军赛上赢了楚克尔托特，成为第一位国际象棋世界冠军。**",
          en: "**In 1886 Wilhelm Steinitz beat Johannes Zukertort in the first official World Championship match and became the first world chess champion.**",
          ja: "**1886年、初の公式世界選手権マッチでヴィルヘルム・シュタイニッツがヨハネス・ツケルトルトを破り、初代世界王者となりました。**",
        }),
        t({
          zh: "在那之前，1851 年伦敦办了一场请各国高手来参加的大赛，这是第一次现代的国际比赛，冠军是德国的安德森。也是那一年在伦敦，他下了一盘送掉双车和后、最后用三个小子将死对方的棋，后人叫它「[不朽之局](/games/chess/immortal-game)」。",
          en: "Before that, in 1851, London held a tournament for the best players from different countries — the first modern international tournament — and it was won by Adolf Anderssen of Germany. That same year in London he played a game in which he gave away both rooks and his queen and still mated with three minor pieces: the “[Immortal Game](/games/chess/immortal-game).”",
          ja: "その前史として1851年にロンドンで初の近代国際大会が開かれ、ドイツのアドルフ・アンデルセンが優勝しました。同じ年、彼が両ルークとクイーンを捨てて小駒3枚で詰み上げた対局が「[不朽のゲーム](/games/chess/immortal-game)」です。",
        }),
        t({
          zh: "1924 年，各国的棋协在巴黎成立了**国际棋联**（FIDE），口号是拉丁文 Gens una sumus，意思是「我们是一家人」。今天的世界冠军赛、等级分和正式规则都归它管。",
          en: "In 1924 national chess federations founded **FIDE** in Paris, with the Latin motto “Gens una sumus”, “We are one family.” Today it runs the World Championship, the ratings and the official rules.",
          ja: "1924年には各国の連盟がパリで**国際チェス連盟（FIDE）**を設立。ラテン語のモットー Gens una sumus は「私たちはひとつの家族」を意味し、現在も世界選手権・レーティング・公式ルールを統括しています。",
        }),
        t({
          zh: "女子世界冠军从 1927 年开始评，第一位冠军是**维拉·门奇克**，她也赢过不少男子高手。1991 年，中国棋手**谢军**成为女子世界冠军，是第一位来自中国、也是第一位来自亚洲的女子世界冠军。",
          en: "The Women's World Championship began in 1927, and its first champion, **Vera Menchik**, also beat many of the top men. In 1991 **Xie Jun** of China became women's world champion, the first from China and the first from Asia.",
          ja: "女子世界選手権は1927年に始まり、初代王者**ヴェラ・メンチク**は男子の強豪たちも数多く破りました。1991年には中国の**謝軍**が中国初・アジア初の女子世界王者となっています。",
        }),
        t({
          zh: "2023 年，中国棋手**丁立人**成为国际象棋的第 17 位世界冠军，也是第一位拿到这个头衔的中国棋手。2024 年，18 岁的印度棋手**古克什**赢了丁立人，成为历史上最年轻的世界冠军。2026 年底，乌兹别克斯坦的**辛达罗夫**在瑞士日内瓦以 7.5 比 5.5 击败古克什，成为第 19 位无争议世界冠军，详见[2026 国际象棋世界冠军赛](/players/world-chess-championship-2026)。",
          en: "In 2023 **Ding Liren** became the 17th world champion and the first from China. In 2024, 18-year-old **Gukesh D** of India beat him and became the youngest world champion in history. In late 2026, **Javokhir Sindarov** of Uzbekistan beat Gukesh 7.5–5.5 in Geneva to become the 19th undisputed world champion — see our archive of the [2026 World Chess Championship](/players/world-chess-championship-2026).",
          ja: "2023年には中国の**丁立人**が第17代世界王者（中国初）となり、2024年にはインドの18歳**グケシュ**が丁立人を破って史上最年少の世界王者に輝きました。2026年末にはジュネーブでウズベキスタンの**シンダロフ**がグケシュを7.5対5.5で破り、第19代世界王者となりました（詳しくは[2026年チェス世界選手権](/players/world-chess-championship-2026)）。",
        }),
        t({
          zh: "想看高手们的棋？[名局](/games)里有不朽之局、莫菲的[歌剧院对局](/games/chess/opera-game)和 13 岁费舍尔的[世纪之局](/games/chess/game-of-the-century)。",
          en: "Want to see some great games? Our [famous games](/games) include the Immortal Game, Paul Morphy's [Opera Game](/games/chess/opera-game) and 13-year-old Bobby Fischer's [Game of the Century](/games/chess/game-of-the-century).",
          ja: "名手の棋譜を見てみたい方は、[名局選](/games)で不朽のゲーム、モーフィーの[オペラ・ゲーム](/games/chess/opera-game)、13歳フィッシャーの[世紀の一局](/games/chess/game-of-the-century)を再生できます。",
        }),
      ],
    },
    computers: {
      heading: t({
        zh: "电脑是怎么学会下棋的？",
        en: "How did computers learn to play chess?",
        ja: "コンピュータはどうやってチェスを学んだ？",
      }),
      paragraphs: [
        t({
          zh: "**电脑下棋，是从纸和笔开始的。**1940 年代末，英国数学家图灵写了一个下棋程序，可那时还没有能运行它的电脑。他就自己当「电脑」，按程序的规则用纸和笔一步一步算。",
          en: "**Computer chess began with paper and pencil.** In the late 1940s the British mathematician Alan Turing wrote a chess program, but no computer existed that could run it. So he played the computer himself, following his program's rules step by step with pencil and paper.",
          ja: "**コンピュータチェスの始まりは紙と鉛筆でした。**1940年代末、英国の数学者アラン・チューリングがチェスプログラムを書きましたが、当時はそれを動かせる計算機がまだなく、自分で紙と鉛筆を使って1手ずつ手順を計算しました。",
        }),
        t({
          zh: "后来电脑越来越快。1996 年，IBM 的「深蓝」第一次在正式比赛里赢了世界冠军卡斯帕罗夫一盘，可整场 6 盘还是输了。1997 年两边再赛 6 盘，深蓝以 3.5 比 2.5 获胜——这是电脑第一次在正式比赛里**赢下整场比赛**，对手是当时的世界冠军。深蓝每秒钟能看 2 亿个局面。",
          en: "Computers kept getting faster. In 1996 IBM's Deep Blue beat world champion Garry Kasparov in one game under normal tournament conditions — but lost the six-game match. In the 1997 rematch it won 3½–2½: the first time a computer beat a reigning world champion **in a whole match**. Deep Blue could look at 200 million positions every second.",
          ja: "やがて計算機が高速化し、1996年にIBMの「ディープ・ブルー」が公式ルールで世界王者カスパロフに1勝を挙げます（6番勝負全体では敗退）。翌1997年の再戦では3.5対2.5で勝利し、コンピュータが現役世界王者に**マッチ全体で勝った初の瞬間**となりました。ディープ・ブルーは毎秒2億局面を読む力を持っていました。",
        }),
        t({
          zh: "2017 年，DeepMind 公司的 AlphaZero 换了一种学法：只告诉它规则，让它自己和自己下，从零学起。DeepMind 说，只练了 4 个小时，它就超过了当时的冠军程序 Stockfish。",
          en: "In 2017 DeepMind's AlphaZero learned in a new way: it was given only the rules and taught itself by playing against itself. DeepMind says that after just 4 hours of training it was already stronger than the champion program of the day, Stockfish.",
          ja: "2017年には DeepMind 社の AlphaZero が新しい学習法を示しました。ルールだけを教えて自己対局を繰り返し、同社によればわずか4時間の学習で当時の最強エンジン Stockfish を上回ったとされています。",
        }),
        t({
          zh: "今天，最强的下棋程序已经比任何人类棋手都强得多，手机上就能用。棋手用它们复盘、找错；我们网站上说「哪步好、哪步不好」，也是用免费的 Stockfish 核对的。网上下棋也成了很多人的日常：据国际棋联估计，现在全世界平均每天要下 6000 多万盘棋。想试试？可以[和电脑下一盘](/ai)。",
          en: "Today the best chess programs are far stronger than any human, and they run on a phone. Players use them to go over their games and find mistakes; when our pages say a move is good or bad, we check it with the free program Stockfish. Playing online has become part of everyday life too: FIDE estimates that more than 60 million games are played every day. Want to try? [Play the computer](/ai).",
          ja: "現在では最強ソフトがスマホでも動き、棋士たちの振り返りや研究に欠かせません。当サイトで手の善悪を解説するときも無料の Stockfish で検証しています。FIDE の推計では世界で毎日6000万局以上がオンラインで指されています。まずは気軽に[AIと対局](/ai)してみませんか？",
        }),
      ],
    },
    facts: {
      heading: t({
        zh: "你知道吗？国际象棋的五个小知识",
        en: "Did you know? Five fun facts about chess history",
        ja: "知ってる？チェス歴史の5つの豆知識",
      }),
      items: [
        t({
          zh: "**车的英文名 rook 来自波斯语 rukh，一般认为意思是「战车」。**中国象棋里也有车，走法也是横竖直走——这正是很多人觉得两种棋是亲戚的原因之一。",
          en: "**The rook's name comes from the Persian word rukh, usually taken to mean “chariot.”** Xiangqi (Chinese chess) has a chariot too, and it moves the same way — one of the reasons many people think the two games are related.",
          ja: "**ルーク（rook）の語源はペルシャ語の rukh（「戦車」と解されることが多い）。**シャンチーにも縦横に直進する「車」があり、両者が親戚だと言われる理由のひとつです。",
        }),
        t({
          zh: "**象在不同的语言里名字很不一样**：西班牙语现在还叫它 alfil，就是阿拉伯语的「大象」；法语叫它 fou，意思是「小丑」；英语叫它 bishop，「主教」。",
          en: "**The bishop has very different names in different languages**: Spanish still calls it alfil, from the Arabic for “elephant”; in French it is fou, the “jester”; in English it became the bishop.",
          ja: "**ビショップは言語によって呼び名がさまざま：**スペイン語では今もアラビア語の「象」由来の alfil、フランス語では「道化師」を意味する fou、英語では「司教」の bishop と呼ばれます。",
        }),
        t({
          zh: "**白后放白格、黑后放黑格。**有一句拉丁文口诀 servat regina colorem，意思是「王后守着自己的颜色」。",
          en: "**The white queen starts on a white square and the black queen on a black one.** There's an old Latin rhyme for it: “servat regina colorem”, “the queen keeps her color.”",
          ja: "**白クイーンは白マス、黒クイーンは黒マスに置く。**ラテン語には「王妃は自分の色を守る（servat regina colorem）」という覚え言葉があります。",
        }),
        t({
          zh: "**最早的棋盘不分黑白格**：大约一千年前，欧洲才有人把格子涂成两种颜色，为的是好算、好看清。",
          en: "**The first chessboards weren't checkered**: Europeans began coloring the squares in two colors around a thousand years ago, to make the moves easier to follow.",
          ja: "**最初のチェス盤は市松模様ではなかった：**見やすくするために2色に塗り分ける工夫は、約1000年前のヨーロッパで広まりました。",
        }),
        t({
          zh: "**古代的后一辈子只走一种颜色的格子**，因为它只能斜着走一格——就像今天的象一样。",
          en: "**The old queen spent her whole life on one color of square**, because she could only step diagonally — just like a bishop today.",
          ja: "**昔のクイーンは一生同じ色のマスしか踏めなかった：**斜めに1マスしか動けなかったため、現代のビショップと同じ制約がありました。",
        }),
      ],
    },
    cousins: {
      heading: t({
        zh: "国际象棋和中国象棋是亲戚吗？",
        en: "Are chess and xiangqi related?",
        ja: "チェスとシャンチーは親戚？",
      }),
      paragraphs: [
        t({
          zh: "**大多数学者认为有关系，但谁先谁后，到今天还没有定论。**",
          en: "**Most scholars think so, but which came first is still not settled.**",
          ja: "**多くの学者は関係があると考えていますが、どちらが先かは現在も決着していません。**",
        }),
        t({
          zh: "两种棋有很多相像的地方：都有王（帅、将）、车、马、象（相）、兵（卒）；车的走法一样，马也都走「日」字（只是中国象棋的马会被「蹩腿」）。**大多数研究棋史的学者认为**，两种棋都来自古印度的那种棋；也有学者认为这一家棋的源头在中国，甚至反过来影响了印度。现在的证据还不够下结论，详细的故事可以看[中国象棋的历史](/history-of-xiangqi#related)。",
          en: "The two games have a lot in common: both have a king (called the general in xiangqi), chariots or rooks, horses or knights, elephants and soldiers; the rook and chariot move the same way, and the horse and knight both move in an L shape (though the xiangqi horse can be blocked). **Most chess historians** think both grew from that early Indian game; a few scholars think the family began in China and even influenced India. The evidence isn't strong enough to settle it. The full story is on our [history of xiangqi](/history-of-xiangqi#related) page.",
          ja: "王（帥・将）・車・馬・象（相）・兵（卒）といった駒構成や、車の直進、馬のL字移動（シャンチーは途中の駒に遮られる）など共通点は豊富です。**棋史研究者の多く**は古代インドの共通の祖先から分岐したと考えますが、中国起源説を唱える研究者もいます。現時点の史料だけでは結論が出ていません。詳しくは[シャンチーの歴史](/history-of-xiangqi#related)をご覧ください。",
        }),
        t({
          zh: "想知道两种棋今天到底有哪些不同，看[中国象棋和国际象棋有什么区别](/xiangqi-vs-chess)。",
          en: "For how the two games differ today, see [xiangqi vs chess](/xiangqi-vs-chess).",
          ja: "現代のルールの違いは[シャンチーとチェスの違い](/xiangqi-vs-chess)にまとめています。",
        }),
      ],
    },
    /** 快问快答: only facts this page states. */
    quick: [
      {
        q: t({
          zh: "国际象棋是谁发明的？",
          en: "Who invented chess?",
          ja: "チェスは誰が発明したの？",
        }),
        a: t({
          zh: "没有人知道发明者的名字。大多数历史学家认为，它起源于大约 1500 年前印度的「恰图兰卡」；发明者西萨和麦粒的故事是传说。",
          en: "Nobody knows the inventor's name. Most historians think chess grew out of chaturanga, played in India about 1,500 years ago; the tale of the inventor and the grains of wheat is a legend.",
          ja: "発明者の名前は不明です。多くの歴史家は、約1500年前にインドで遊ばれた「チャトランガ」が起源だと考えています。シッサと麦粒の話は伝説です。",
        }),
      },
      {
        q: t({
          zh: "国际象棋有多少年历史了？",
          en: "How old is chess?",
          ja: "チェスにはどれくらいの歴史があるの？",
        }),
        a: t({
          zh: "大约 1500 年。最早可靠的文字记录在公元 600 年前后的印度和波斯古书里；今天后和象的走法，是 15 世纪末才有的。",
          en: "About 1,500 years. The oldest reliable mentions are in Indian and Persian writings from around the year 600; today's queen and bishop moves date only from the late 1400s.",
          ja: "約1500年です。確かな文献記録は西暦600年前後のインドとペルシャに現れ、現代のクイーンとビショップの動きは15世紀末に生まれました。",
        }),
      },
      {
        q: t({
          zh: "checkmate（将死）是什么意思？",
          en: "What does “checkmate” mean?",
          ja: "チェックメイト（checkmate）の意味は？",
        }),
        a: t({
          zh: "它来自波斯语 Shāh māt。常被说成「国王死了」，但很多学者认为更准确的意思是「国王没办法了、被打败了」。",
          en: "It comes from the Persian Shāh māt. It is often translated “the king is dead,” but many scholars think it really means “the king is helpless” or “defeated.”",
          ja: "ペルシャ語の Shāh māt に由来します。「王は死んだ」と訳されがちですが、多くの学者は「王は打つ手がない・敗れた」が本来の意味だと考えています。",
        }),
      },
      {
        q: t({
          zh: "后为什么是国际象棋里最强的子？",
          en: "Why is the queen the strongest chess piece?",
          ja: "なぜクイーンが一番強い駒なの？",
        }),
        a: t({
          zh: "因为 15 世纪末的一次改革。在那之前，后每次只能斜走一格，比马和车都弱；改革后它横、竖、斜都能走任意格，人们叫这种新棋「疯狂的后」。",
          en: "Because of a change in the late 1400s. Before it, the queen moved just one square diagonally and was weaker than a knight or rook; afterwards she could move any distance in any straight line, and people nicknamed the new game “mad queen” chess.",
          ja: "15世紀末のルール改革によるものです。それ以前は斜め1マスだけの弱い駒でしたが、縦横斜めに何マスでも動けるようになり「狂気のクイーン」と呼ばれました。",
        }),
      },
      {
        q: t({
          zh: "第一位国际象棋世界冠军是谁？",
          en: "Who was the first world chess champion?",
          ja: "初代チェス世界王者は誰？",
        }),
        a: t({
          zh: "斯坦尼茨。他在 1886 年第一届正式的世界冠军赛上赢了楚克尔托特。第一位女子世界冠军是 1927 年的维拉·门奇克。",
          en: "Wilhelm Steinitz, who beat Johannes Zukertort in the first official World Championship match in 1886. The first women's world champion was Vera Menchik, in 1927.",
          ja: "ヴィルヘルム・シュタイニッツです。1886年の初の公式世界選手権でツケルトルトに勝ちました。初代女子世界王者は1927年のヴェラ・メンチクです。",
        }),
      },
      {
        q: t({
          zh: "电脑是什么时候第一次赢世界冠军的？",
          en: "When did a computer first beat the world chess champion?",
          ja: "コンピュータが初めて世界王者に勝ったのはいつ？",
        }),
        a: t({
          zh: "1996 年深蓝第一次赢了卡斯帕罗夫一盘，但整场比赛输了；1997 年它以 3.5 比 2.5 赢下 6 盘的整场比赛，这是电脑第一次赢下和世界冠军的比赛。",
          en: "Deep Blue first won a single game against Garry Kasparov in 1996 but lost that match; in 1997 it beat him 3½–2½ over six games, the first time a computer won a match against a reigning world champion.",
          ja: "1996年にディープ・ブルーがカスパロフから1勝を挙げましたがマッチは敗戦。翌1997年に6番勝負を3.5対2.5で制し、初めて現役世界王者にマッチ勝利しました。",
        }),
      },
      {
        q: t({
          zh: "国际象棋的规则是什么时候变成今天这样的？",
          en: "When did chess get its modern rules?",
          ja: "現代のチェスルールはいつ固まったの？",
        }),
        a: t({
          zh: "大约 1475–1500 年，后和象换上了今天的走法；兵第一步走两格、吃过路兵和王车易位是后来陆续加上的，王车易位大约 17 世纪才定型，意大利一些地方到 19 世纪后期才统一规则。",
          en: "The queen and bishop got today's moves around 1475–1500; the pawn's two-step, en passant and castling came later — castling took its present form around the 1600s, and parts of Italy only fell into line in the late 1800s.",
          ja: "クイーンとビショップの動きは1475〜1500年ごろに生まれ、ポーンの2マス前進・アンパッサン・キャスリングが後から定着しました（キャスリングは17世紀ごろ、イタリアの一部では19世紀後半に統一）。",
        }),
      },
    ],
    sources: {
      heading: t({ zh: "出处", en: "Sources", ja: "出典・参考文献" }),
      intro: t({
        zh: "这一页的主要史实，我们都至少对照了下面两个来源（原文都是英文）。只有一个来源的地方，正文写明了是谁说的；历史学家还在争论的，也写明了。那盘 1475 年的棋，着法对照了维基百科和比尔·沃尔的文章，再用网站下棋用的走法生成器逐步检查过。",
        en: "The main facts on this page were checked against at least two of the sources below. Where only one source says something, the text says who said it; where historians still disagree, it says that too. The moves of the 1475 game follow Wikipedia and Bill Wall's article and were checked move by move with the move generator our games run on.",
        ja: "このページの主な史実は、以下の英語文献から少なくとも2つ以上を照合しています。単独の資料のみに基づく箇所はその出典名を明記し、学界で議論が続く点もそのまま記しました。1475年の棋譜は Wikipedia と Bill Wall の記事を照合のうえ、当サイトのルールエンジンで全手順を検証しています。",
      }),
    },
    next: {
      heading: t({
        zh: "接下来",
        en: "What to read next",
        ja: "次に読むおすすめ",
      }),
      paragraphs: [
        t({
          zh: "想自己下一盘？先看[国际象棋规则](/rules/chess)，或者跟着[国际象棋入门课](/learn/chess)一步一步学，再[和电脑下一盘](/ai)。给孩子的入门顺序在[少儿国际象棋入门](/chess-for-kids)。",
          en: "Want to play? Start with the [chess rules](/rules/chess) or the step-by-step [chess lesson](/learn/chess), then [play the computer](/ai). The order we suggest for children is in [chess for kids](/chess-for-kids).",
          ja: "自分で指してみたくなったら、[チェスのルール](/rules/chess)や[チェス入門レッスン](/learn/chess)で基本を学び、[AIと対局](/ai)してみましょう。お子さま向けの学び方は[子ども向けチェス入門](/chess-for-kids)にまとめています。",
        }),
        t({
          zh: "也想知道中国象棋的故事？看[中国象棋的历史](/history-of-xiangqi)。想听 12 岁特级大师和 18 岁世界冠军的童年故事，看[国际象棋神童](/players/chess-prodigies)；想了解 19 世纪开局大师的传奇，读[保罗·莫菲](/players/paul-morphy)。想看今天的棋子各值几分，看[棋子价值](/chess-piece-values)。",
          en: "Curious about the other chess family? Read the [history of xiangqi](/history-of-xiangqi). For stories of 12-year-old grandmasters and 18-year-old world champions, meet the [chess prodigies](/players/chess-prodigies), or read about 19th-century opening legend [Paul Morphy](/players/paul-morphy). And to see what each piece is worth today, see [chess piece values](/chess-piece-values).",
          ja: "シャンチーの歩みも気になる方は[シャンチーの歴史](/history-of-xiangqi)へ。12歳のグランドマスターや18歳の世界王者の物語は[チェス神童たち](/players/chess-prodigies)、19世紀の名手は[ポール・モーフィー](/players/paul-morphy)、各駒の点数は[駒の価値](/chess-piece-values)をご覧ください。",
        }),
      ],
    },
    hintLabel: t({ zh: "提示", en: "Hint", ja: "ヒント" }),
    answerLabel: t({ zh: "答案", en: "Answer", ja: "答え" }),
  },
} satisfies Dictionary;

export default historyChessPage;
