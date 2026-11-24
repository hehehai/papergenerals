import { type Dictionary, t } from "intlayer";

/**
 * /openings/xiangqi 象棋开局入门 (第五批, project threads/64.md). Lines and
 * pictures: src/content/openings/xiangqi.ts (the move lists on the page
 * are written there by our rules; the moves quoted in the paragraphs
 * below are the same, checked by openings-xiangqi.test.ts). Every 「好 /
 * 不好 / 差不多」 was checked with Pikafish and the chessdb.cn cloud book:
 * project threads/64-files/engine.md. Sayings: each one has at least two
 * sources (threads/64-files/sources.md); the rhyme in `rhyme` is ours and
 * says so. English pages show no Chinese characters (names in pinyin).
 * `screenHorses.moves` follow SCREEN_HORSES_LINE two plies at a time.
 * Draft, to be reviewed.
 */
const openingsXiangqiPage = {
  key: "openings-xiangqi-page",
  content: {
    meta: {
      title: t({
        zh: "象棋开局入门：口诀、中炮和屏风马",
        en: "Xiangqi Openings: Chinese Chess First Moves",
      }),
      description: t({
        zh: "象棋开局怎么走？三件事：出车马炮、守中路、不浪费步数。附开局口诀和出处，中炮、屏风马、飞相局、仙人指路的头几步，新手三个坑和两道试一试。",
        en: "Xiangqi openings for beginners: what the first moves should do, old sayings explained, Central Cannon, Screen Horses, Elephant and Pawn openings, traps.",
      }),
      ogAlt: t({
        zh: "象棋开局：手绘棋盘上的中炮对屏风马",
        en: "Xiangqi openings: Central Cannon against Screen Horses on a hand-drawn board",
      }),
    },
    title: t({
      zh: "象棋开局入门：口诀和四种常见开局",
      en: "Xiangqi Openings for Beginners: Chinese Chess First Moves",
    }),
    lead: t({
      zh: "**开局**就是一盘象棋最开始的十来个回合。开局只要做好三件事：把**车、马、炮**快点请出来，**守住中路**，**不浪费步数**。最常见的开局是红方走**中炮**（炮二平五），黑方跳**屏风马**来守。这一页先讲三件事和流传很广的开局口诀，再讲四种常见开局——中炮、屏风马、飞相局、仙人指路——的名字是怎么来的、头几步怎么走，最后看新手最常踩的三个坑，还有两道「试一试」。",
      en: "The **opening** is the first ten or so moves of a game of xiangqi (Chinese chess). A good opening does three things: it brings out the **chariots, horses and cannons**, it **guards the middle**, and it **doesn't waste moves**. The most common start is Red's **Central Cannon**, answered by Black's **Screen Horses**. This page explains the three jobs and some old opening sayings, then four common openings — what their names mean and how the first moves go — and finally three traps beginners fall into, with two puzzles to try.",
    }),
    notationTitle: t({ zh: "怎么看着法", en: "How to read the moves" }),
    notation: t({
      zh: "这一页的着法用中文记谱：「炮二平五」就是二路的炮横着走到五路。线的编号从各自的右手边数起，红方用汉字（一到九），黑方用数字（1 到 9）。「进」是往前走，「退」是往后走，「平」是横着走。",
      en: "Moves on this page are written in WXF notation: “C2.5” means the cannon (C) on line 2 moves across to line 5; “H8+7” means the horse on line 8 jumps forward to line 7; “R1+1” means the chariot on line 1 moves one point forward. The up-and-down lines are numbered 1 to 9 from each player's own right-hand side. Other letters: E = elephant, A = advisor, P = soldier, K = general. “+” means forward, “−” means backward, “.” means sideways. (Some sites write C2=5 instead of C2.5.)",
    }),
    sections: [
      {
        id: "three-jobs",
        heading: t({
          zh: "象棋开局要做哪三件事？",
          en: "What should the first moves do?",
        }),
        paragraphs: [
          t({
            zh: "象棋开局要做三件事：**出大子、守中路、不浪费步数**。会了这三件事，不背棋谱也能把开局下好。",
            en: "The first moves have three jobs: **bring out the big pieces, guard the middle, and don't waste moves**. Get those right and you can play a decent opening without memorising anything.",
          }),
          t({
            zh: "**一、把车、马、炮请出来。**车、马、炮是力气最大的三种子，下棋的人管它们叫「大子」。开局时它们都待在底线和炮位上，还没开始干活。先把炮摆好、把马跳起来，再把车开出来。[车](/rules/xiangqi#chariot)是最强的子，越早出来越好，但要注意先后顺序，下面「坑一」就是顺序弄错的例子。",
            en: "**1. Bring out the chariots, horses and cannons.** These are the three strongest kinds of pieces. At the start they sit on the back line and the cannon points, doing nothing yet. Put a cannon somewhere useful, jump a horse out, then bring a chariot into play. The [chariot](/rules/xiangqi#chariot) is the strongest piece of all, so the sooner it joins in, the better — but mind the order: trap 1 below shows what goes wrong when you don't.",
          }),
          t({
            zh: "**二、守住中路。**将（帅）住在中间的[九宫](/rules/xiangqi#general)里，正中间那条线（五路）正对着它。对方最喜欢把炮摆到中路，隔着中兵瞄着你的老将。所以开局时**至少要有一匹马护住中兵**；士和象先别乱动，它们待在原位，就是老将身边的围墙。",
            en: "**2. Guard the middle.** Your general lives in the [palace](/rules/xiangqi#general), and the middle line (line 5) runs straight at it. The other side loves to put a cannon on that line, aiming through the middle soldier at your general. So **keep at least one horse guarding your middle soldier**, and leave your advisors and elephants where they are for now — they're the general's garden wall.",
          }),
          t({
            zh: "**三、不浪费步数。**双方一人走一步，谁先把子出齐，谁就先动手。同一个子来回走、把老将挪来挪去，都是白白送给对方时间。比如第一步就把帅往上走一步（帅五进一），电脑认为这一步就让红方先走的好处没了，还落后了。",
            en: "**3. Don't waste moves.** You take turns, so whoever gets their pieces out first gets to attack first. Moving the same piece back and forth, or walking the general around, hands your opponent free time. For example, if Red's very first move is to step the general up (K5+1), the computer says Red has thrown away the advantage of moving first and is now behind.",
          }),
          t({
            zh: "这三件事不是规则，是下棋的人总结出来的经验。高手有时候故意不照着走；新手照着走，开局就很少吃大亏。",
            en: "These aren't rules of the game — they're experience handed down by players. Strong players break them on purpose sometimes; beginners who follow them rarely get into trouble early.",
          }),
        ],
      },
      {
        id: "sayings",
        heading: t({
          zh: "象棋开局有哪些口诀？",
          en: "What do the old opening sayings mean?",
        }),
        paragraphs: [
          t({
            zh: "下面几句是棋友中间流传很广的开局口诀和说法，每一句我们都找到了至少两个出处（见页底「出处」）。口诀好记，但不能死记：每句后面写了它说得对的地方，也写了要小心的地方。",
            en: "Chinese players pass on the opening in short sayings. Here are some of the best known — we found each one in at least two places (see Sources at the bottom). Sayings are easy to remember but shouldn't be followed blindly, so after each one we say what it gets right and where to be careful.",
          }),
        ],
      },
      {
        id: "central-cannon",
        heading: t({
          zh: "中炮（当头炮）是什么？",
          en: "What is the Central Cannon?",
        }),
        paragraphs: [
          t({
            zh: "**中炮**就是第一步把炮摆到正中间那条线上：炮二平五（或者炮八平五）。它也叫**当头炮**，因为炮正对着对方的「头」——中卒和后面的老将。",
            en: "In the **Central Cannon**, Red's first move puts a cannon on the middle line: C2.5 (or C8.5, from the other side). Its Chinese name, dāng tóu pào, means “the cannon right at your head”: it points straight at Black's middle soldier and the general behind it.",
          }),
          t({
            zh: "**为什么这样走？**[炮](/rules/xiangqi#cannon)要隔着一个子才能吃子。摆到中路以后，它隔着自己的中兵瞄着黑方的中卒；中卒要是没人保护，红炮就能把它吃掉，直接冲到黑方老将的面前。所以黑方马上就得想办法守中路，红方抢到了主动。",
            en: "**Why play it?** A [cannon](/rules/xiangqi#cannon) captures by jumping over exactly one piece. From the middle line it looks over Red's own middle soldier at Black's middle soldier; if nothing guards that soldier, the cannon can take it and land right in front of Black's general. So Black has to defend the middle straight away, and Red gets to set the pace.",
          }),
          t({
            zh: "**它有多常见？**中炮是最流行的开局。2004 年编成的中国象棋开局编号（ECCO）把开局分成 A 到 E 五大类，其中 B、C、D 三类都是中炮。明朝的古谱[《橘中秘》](/history-of-xiangqi#books)专讲当头炮怎么进攻。",
            en: "**How common is it?** It's the most popular opening of all. The Encyclopedia of Chinese Chess Openings (ECCO, 2004) sorts openings into five groups, A to E — and three of them, B, C and D, are Central Cannon openings. One of the most famous old xiangqi books, [The Secrets in the Orange](/history-of-xiangqi#books) from 1632, is mostly about attacking with it.",
          }),
          t({
            zh: "**电脑怎么看？**在象棋云库和 Pikafish 看来，炮二平五、相三进五、兵七进一、马二进三这几种第一步都差不多好。所以中炮不是唯一正确的开局，它只是最直接、最好学：一上来就让人明白「中路要守」。",
            en: "**What does the computer think?** The chessdb.cn cloud book and the Pikafish engine rate C2.5, E3+5, P7+1 and H2+3 as about equally good first moves. So the Central Cannon isn't the only right start — it's just the most direct and the easiest to learn, because it shows you right away why the middle matters.",
          }),
        ],
      },
      {
        id: "screen-horses",
        heading: t({
          zh: "屏风马怎么对付中炮？",
          en: "How do the Screen Horses stop the Central Cannon?",
        }),
        paragraphs: [
          t({
            zh: "**屏风马**就是黑方把两匹马都跳到中间（马8进7 和 马2进3），一左一右护住中卒，像一扇挡在老将前面的**屏风**，所以叫屏风马。它是对付中炮最常用的办法。",
            en: "With the **Screen Horses** (píng fēng mǎ, also called the Screen Horse Defense), Black jumps both horses in towards the middle (H8+7 and H2+3), one on each side of the middle soldier. A píng fēng is a folding screen, the kind that stands in front of a door: the two horses stand like one in front of Black's general. It's the most popular answer to the Central Cannon.",
          }),
          t({
            zh: "看图：两匹黑马都能跳到中卒的位置（蓝色箭头），红炮要是去吃中卒，马马上就能把红炮吃回来。红方这边，炮、马、车也都出来了——这就是「开局三件事」做好了的样子。",
            en: "Look at the picture: both black horses can jump to the middle soldier's point (blue arrows), so if the red cannon takes that soldier, a horse takes the cannon. Red, meanwhile, has a cannon, a horse and a chariot out — the three jobs, done.",
          }),
          t({
            zh: "**名字和历史。**屏风马很早就有人下，可古人觉得两边都走中炮才是正路，用的人不多。清朝王再越的《梅花谱》专门教后走的一方用屏风马对付当头炮，屏风马从此流行起来；到今天，**中炮对屏风马**仍然是高手比赛里最常见的开局。[象棋的历史](/history-of-xiangqi#books)一页讲了这两本古谱的故事。",
            en: "**Where it comes from.** The Screen Horses are old, but for a long time players thought both sides putting a cannon in the middle was the proper way, so few used them. Then the Qing-dynasty Plum Blossom Manual by Wang Zaiyue showed the second player how to beat the Central Cannon with the Screen Horses, and they caught on. **Central Cannon against Screen Horses** is still the most common opening in top tournaments. Our [history of xiangqi](/history-of-xiangqi#books) tells the story of these old books.",
          }),
          t({
            zh: "下面的棋盘可以一步一步看中炮对屏风马的头五个回合（这一路叫「中炮过河车互进七兵对屏风马平炮兑车」，开局编号 C40）。每一步都是象棋云库里排在最前面的着法之一，每一步为什么这样走，写在棋盘下面。",
            en: "The board below plays through the first five moves of Central Cannon against Screen Horses, one move at a time (in the ECCO list this line is C40). Every move is among the cloud book's top choices; why each one is played is written underneath.",
          }),
        ],
      },
      {
        id: "elephant",
        heading: t({
          zh: "飞相局是什么？",
          en: "What is the Elephant Opening?",
        }),
        paragraphs: [
          t({
            zh: "**飞相局**是红方第一步把相飞到中间：相三进五（或者相七进五）。相守在老将前面，先把家守好，再看对方怎么走。",
            en: "In the **Elephant Opening** (fēi xiàng jú, “flying elephant”), Red's first move flies an elephant to the middle: E3+5 (or E7+5). The elephant stands guard in front of the general — Red makes the home safe first and waits to see what Black does.",
          }),
          t({
            zh: "飞相局也很古老，可很长时间被人看不起，所以才有「臭棋乱飞相」这句老话。二十世纪八十年代，胡荣华等大师把它研究透了，飞相局才流行起来，现在是高手常用的开局之一。",
            en: "It's an old opening too, but for a long time people looked down on it (see the saying “only bad players fly their elephants around” above). In the 1980s, grandmasters led by Hu Ronghua studied it deeply, and it became one of the openings top players use all the time.",
          }),
          t({
            zh: "**适合谁？**飞相局不急着进攻，下起来比较稳，适合喜欢先守后攻的人；电脑也认为它和中炮差不多好。新手可以先学中炮和屏风马，会下了再试试它。",
            en: "**Who is it for?** The Elephant Opening is in no hurry to attack, so the games are calmer — good for players who like to defend first and strike later. The computer rates it about as good as the Central Cannon. Beginners can learn the Central Cannon and the Screen Horses first and try this one later.",
          }),
        ],
      },
      {
        id: "pawn",
        heading: t({ zh: "仙人指路是什么？", en: "What is the Pawn Opening?" }),
        paragraphs: [
          t({
            zh: "**仙人指路**是红方第一步挺兵：兵七进一（或者兵三进一），也叫**进兵局**。",
            en: "In the **Pawn Opening**, Red's first move pushes the soldier on line 7 (P7+1) or line 3 (P3+1) one step. Its Chinese name, xiān rén zhǐ lù, means “an immortal points the way” — an immortal being a wise old figure from Chinese legend.",
          }),
          t({
            zh: "**为什么叫仙人指路？**一个兵先走出来，像神仙伸手指了指路，别人猜不透后面要走什么，还能试探对方的打算。",
            en: "**Why that name?** One soldier steps out first, like an immortal pointing down a road: the opponent can't tell yet where Red is going, and Red gets to see how Black reacts before deciding.",
          }),
          t({
            zh: "这一步还有实在的好处：兵挪开以后，后面的马跳出来，就不会被自己的兵挡住（[蹩马腿](/rules/xiangqi#horse)）。电脑认为它和中炮差不多好。黑方常见的应法是**卒底炮**：炮2平3，把炮摆到红兵的那条线上，隔着自己的卒瞄着它。",
            en: "The move is useful, too: with the soldier out of the way, the horse behind it can later jump forward without being [blocked by its own soldier](/rules/xiangqi#horse). The computer rates it about as good as the Central Cannon. A popular reply is for Black to put a cannon on the same line (C2.3), aiming at the red soldier over Black's own soldier.",
          }),
        ],
      },
      {
        id: "traps",
        heading: t({
          zh: "新手开局最容易踩哪些坑？",
          en: "Which opening traps catch beginners?",
        }),
        paragraphs: [
          t({
            zh: "下面三个坑，每个都用 Pikafish 和象棋云库核对过。前两个各有一道「试一试」，你来当抓住错误的那一方。",
            en: "Here are three traps, each checked with Pikafish and the cloud book. The first two come with a puzzle where you get to punish the mistake.",
          }),
        ],
      },
      {
        id: "practice",
        heading: t({
          zh: "怎么练习象棋开局？",
          en: "How do you practise openings?",
        }),
        paragraphs: [
          t({
            zh: "**先学一套，红黑各一种。**执红走中炮，执黑走屏风马，下上二三十盘，比背十种开局有用。每盘下完想一想：我的车出来了吗？中兵有人守吗？有没有一个子走了好几次？",
            en: "**Learn one opening for each colour first.** Play the Central Cannon as Red and the Screen Horses as Black for twenty or thirty games — that does more than memorising ten openings. After each game ask: did my chariots come out? Was my middle soldier guarded? Did I move one piece again and again?",
          }),
          t({
            zh: "**从这个局面和电脑接着下。**上面每个棋盘下面都有这个链接：可以直接从中炮对屏风马的局面开始，和电脑下完这盘棋。也可以去[人机对战](/ai)从头开始。",
            en: "**Play on from a position.** Every board on this page has a link to continue against the computer — you can start right from the Central Cannon against Screen Horses position and finish the game. Or start from the beginning in [play the computer](/ai).",
          }),
          t({
            zh: "**看高手的开局。**[《橘中秘》弃马局](/games/xiangqi/juzhongmi-horse-sacrifice)是从两边都走中炮开始的，可以看古人怎么在开局里挖陷阱；开局出完子以后怎么赢，看[象棋基本杀法](/checkmates/xiangqi)。",
            en: "**Watch strong players' openings.** [The Horse Sacrifice](/games/xiangqi/juzhongmi-horse-sacrifice) from The Secrets in the Orange starts with both sides playing a central cannon, and shows how an old master set a trap in the opening. Once your pieces are out, learn how to finish the game with the [basic xiangqi checkmates](/checkmates/xiangqi).",
          }),
        ],
      },
    ],
    sayingsList: [
      {
        id: "cannon-horse",
        saying: t({
          zh: "当头炮，马来跳",
          en: "“Dāng tóu pào, mǎ lái tiào”: the cannon comes to the middle, so the horse jumps out",
        }),
        meaning: t({
          zh: "对方第一步摆中炮，你就先跳马护住中卒。这是最常见的第一回合：炮二平五 马8进7。电脑也认为跳马是对付中炮最好的应法之一。",
          en: "When the other side opens with a central cannon, jump a horse out to guard your middle soldier. It's the most common first move of all: C2.5 H8+7. The computer agrees that a horse move is one of the best answers.",
        }),
      },
      {
        id: "chariot",
        saying: t({
          zh: "三步不出车，必定要输棋",
          en: "“Three moves without a chariot, and you're sure to lose”",
        }),
        meaning: t({
          zh: "也有人说「三步不出车，满盘皆是输」。车是最强的子，要早点出来。不过这句话有夸张：现在的高手常常三步以后才出车，照样下得很好。记住它真正的意思——**别把车忘在角落里**。",
          en: "The chariot is the strongest piece, so get it out early. But the saying exaggerates: top players today often bring a chariot out after move three and do just fine. Remember what it really means — **don't leave your chariots stuck in the corners**.",
        }),
      },
      {
        id: "first-horse",
        saying: t({
          zh: "先出炮、马，后出车、兵",
          en: "“Cannons and horses first, then chariots and soldiers”",
        }),
        meaning: t({
          zh: "这句和上一句不打架：炮和马先动一步，给车让出路来，车再出来就又快又安全。下面「坑一」就是没跳马就先出车的例子。",
          en: "This doesn't clash with the last saying: a cannon or horse moves first to clear the way, and then the chariot comes out quickly and safely. Trap 1 below shows what happens when a chariot goes before its horse.",
        }),
      },
      {
        id: "same-piece",
        saying: t({
          zh: "无必要，不要重复走同一个子",
          en: "“Don't move the same piece twice unless you have to”",
        }),
        meaning: t({
          zh: "这是很多象棋教程里都写着的开局原则。一个子走两次，就少出一个子。除非要吃子、要逃命，开局时先让还没动过的子出来。比如先马二进三、再马三退二，马回了老家，电脑认为红方就白丢了先走的好处。",
          en: "Many xiangqi guides give this rule. Every second move with the same piece is a move some other piece didn't get. Unless you're capturing or escaping, bring out a piece that hasn't moved yet. If Red jumps a horse out and then straight back home, the computer says Red has wasted the advantage of moving first.",
        }),
      },
      {
        id: "elephant",
        saying: t({
          zh: "臭棋乱飞相",
          en: "“Only bad players fly their elephants around”",
        }),
        meaning: t({
          zh: "以前很多人看不起飞相局，才有这句老话。二十世纪八十年代以后，飞相局成了高手常用的开局，用这句话来说飞相局就不对了（见下面「飞相局」）。不过「乱」字说得有道理：没想好就随手动士、象，常常是在浪费步数。",
          en: "The saying comes from the days when people looked down on the Elephant Opening. Since the 1980s that opening has been a favourite of top players, so as a verdict on the Elephant Opening it's out of date (see below). But the word “randomly” still holds for beginners: moving advisors and elephants without a reason often wastes moves.",
        }),
      },
    ],
    rhyme: {
      title: t({
        zh: "我们总结的小口诀",
        en: "Our own little rhyme",
      }),
      note: t({
        zh: "这四句不是古人传下来的，是我们照着上面的道理编的，方便孩子记：",
        en: "This one isn't an old saying — we made it up from the ideas above, to help children remember:",
      }),
      lines: [
        t({
          zh: "马先跳，车随到，",
          en: "Hop a horse, then let the chariot go;",
        }),
        t({
          zh: "中兵有马护得牢；",
          en: "guard the middle soldier with a horse, just so.",
        }),
        t({
          zh: "多出子，少乱跑，",
          en: "Bring out every piece — don't fuss with one too much;",
        }),
        t({
          zh: "白给的子先瞧瞧。",
          en: "a free piece may be bait, so look before you touch!",
        }),
      ],
    },
    screenHorses: {
      replayAlt: t({
        zh: "回放：中炮对屏风马的头五个回合",
        en: "Replay: the first five moves of Central Cannon against Screen Horses",
      }),
      movesTitle: t({
        zh: "每一步为什么这样走",
        en: "Why each move is played",
      }),
      moves: [
        t({
          zh: "**1. 炮二平五 马8进7**：红方摆中炮，对准黑方中卒；黑方跳马护住中卒——正是「当头炮，马来跳」。",
          en: "**1. C2.5 H8+7**: Red puts the cannon in the middle, aiming at Black's middle soldier; Black jumps a horse out to guard it — the old saying in action.",
        }),
        t({
          zh: "**2. 马二进三 车9平8**：红方跳马，给角上的车让出路；黑方把车从角上横挪一步，到 8 路。8 路前面还隔着自己的炮，等第 5 步炮挪开，这辆车就能直冲下来了。",
          en: "**2. H2+3 R9.8**: Red's horse jumps out, clearing the way for the chariot in the corner; Black slides a chariot one step sideways onto line 8. Its own cannon still stands in front of it — on move 5 that cannon steps aside.",
        }),
        t({
          zh: "**3. 车一平二 马2进3**：红车也开到 2 路，和黑车在同一条直线上，中间隔着黑炮；黑方跳另一匹马，屏风马摆好了。",
          en: "**3. R1.2 H2+3**: Red's chariot comes out onto the same line as Black's, with a black cannon between them; Black jumps the other horse, and the Screen Horses are in place.",
        }),
        t({
          zh: "**4. 兵七进一 卒7进1**：红方挺七路兵，以后左马跳出来再往前跳，就不会被兵挡住；黑方挺 7 路卒，刚跳出来的那匹马往前跳的路也通了。",
          en: "**4. P7+1 P7+1**: Red pushes the soldier on line 7, so the other horse will have a clear road once it comes out; Black pushes the soldier in front of the horse that has already jumped, so it can jump forward later.",
        }),
        t({
          zh: "**5. 车二进六 炮8平9**：红车冲过河，压到黑方的卒林线上；黑方把炮挪到边上，让开 8 路，黑车就直接对着红车，要拿车换车（这一招叫「平炮兑车」）。",
          en: "**5. R2+6 C8.9**: Red's chariot charges across the river into Black's half; Black moves the cannon to the edge, which leaves Black's chariot staring straight at Red's — Black offers to trade chariots.",
        }),
      ],
      after: t({
        zh: "走到这里，双方的大子都出来了，象棋云库认为双方差不多。从这里往后，高手们还有很多种走法，新手学到这里就够用了。",
        en: "At this point both sides have their big pieces out, and the cloud book calls it level. Strong players know many ways to go on from here; for a beginner, this much is plenty.",
      }),
    },
    trapItems: {
      chariot: {
        heading: t({
          zh: "坑一：车先冲出来，身后的马没人保护",
          en: "Trap 1: the chariot goes first and leaves its horse unguarded",
        }),
        paragraphs: [
          t({
            zh: "开局时，车站在角上，正好护着旁边的马。要是第一步就走车一进一，马就没人保护了：黑方炮8进7，隔着红炮把马吃掉。电脑认为红方走完这一步就已经落后了。所以要**先跳马，再出车**——马跳出去了，车再走就安全了。",
            en: "At the start, each chariot sits in its corner guarding the horse next to it. If Red's first move is R1+1, the chariot steps up and the horse is left alone: Black plays C8+7, jumping over Red's cannon to take the horse. The computer says Red is already worse after just one move. So **jump the horse first, then bring out the chariot** — once the horse has gone, the chariot can move safely.",
          }),
        ],
        after: t({
          zh: "黑方也会犯同样的错。下面这盘先走了兵七进一 马2进3 马八进七，黑方接着走了车9进1。轮到你执红：",
          en: "Black can make the same mistake. In this game the first moves were 1. P7+1 H2+3 2. H8+7, and then Black played R9+1. Your turn, as Red:",
        }),
      },
      pawn: {
        heading: t({
          zh: "坑二：炮打中兵，结果丢了炮",
          en: "Trap 2: the cannon grabs the middle soldier and gets captured",
        }),
        paragraphs: [
          t({
            zh: "中卒有马护着的时候，用炮去吃它就是送炮。比如炮二平五 马8进7 马八进七 车9平8，红方接着就炮五进四吃掉中卒。可黑马一步就能跳到中卒的位置。换来一个卒，丢了一个炮，大亏。",
            en: "When a horse guards the middle soldier, taking it with the cannon just gives the cannon away. Say the game goes 1. C2.5 H8+7 2. H8+7 R9.8, and then Red plays 3. C5+4, grabbing the soldier. But the black horse can jump straight onto that point. Red wins a soldier and loses a cannon — a bad deal.",
          }),
        ],
        after: t({
          zh: "这次你执黑，棋盘会转过来，黑方在下面：",
          en: "This time you're Black — the board turns round so Black is at the bottom:",
        }),
      },
      center: {
        heading: t({
          zh: "坑三：中卒没人守，吃了也不划算",
          en: "Trap 3: the middle soldier is free — but grabbing it isn't worth it",
        }),
        paragraphs: [
          t({
            zh: "就算中卒没人保护，急着去吃也常常不好。比如两边都把同一侧的炮摆到中路（这叫**顺炮**）：炮二平五 炮8平5，红方炮五进四吃掉中卒，还将了军，黑方士4进5挡住。看起来红方白赚一个卒，可红方别的子一个都没出来，那门炮孤零零地站在黑方阵地里；黑方却可以一边出子，一边找机会赶它；黑方少了中卒以后，两匹马反而更容易跳到中间来。",
            en: "Even when the middle soldier is unguarded, rushing to take it is often a mistake. Say both sides put the cannon from the same side in the middle: C2.5 C8.5. Red takes the middle soldier with C5+4 — check! — and Black blocks with A4+5. Red seems to have won a soldier for free. But none of Red's other pieces are out, and that cannon is standing alone in Black's camp, while Black gets to bring pieces out and look for ways to chase it. Without its middle soldier, Black's horses actually find it easier to reach the centre.",
          }),
          t({
            zh: "电脑怎么看？第二步要是先跳马（马二进三），红方稍好一点；吃了中卒以后，这一点优势反而没了，双方差不多。英文维基百科也把这一招当作新手的陷阱。",
            en: "What does the computer say? If Red jumps a horse out instead (H2+3), Red is slightly better; after grabbing the soldier, that small edge is gone and the game is level. The English Wikipedia article on xiangqi calls it a beginner's trap too.",
          }),
        ],
        replayAlt: t({
          zh: "回放：顺炮开局里红炮吃中卒",
          en: "Replay: both sides play a central cannon and Red's cannon takes the middle soldier",
        }),
      },
    },
    figures: {
      "xq-opening-central-cannon": {
        alt: t({
          zh: "红方第一步炮二平五：炮摆到中路，箭头隔着红方中兵指向黑方中卒",
          en: "Red's first move C2.5: the cannon on the middle line, an arrow over Red's middle soldier to Black's middle soldier",
        }),
        caption: t({
          zh: "当头炮：炮隔着自己的中兵，瞄着黑方的中卒和后面的老将",
          en: "The Central Cannon looks over its own soldier at Black's middle soldier and the general behind it",
        }),
      },
      "xq-opening-screen-horses": {
        alt: t({
          zh: "中炮对屏风马走了三个回合：两匹黑马护着中卒，蓝色箭头从两匹马指向中卒；红方中炮、马和车已经出来",
          en: "Central Cannon against Screen Horses after three moves each: blue arrows from both black horses to the middle soldier; Red's cannon, horse and chariot are out",
        }),
        caption: t({
          zh: "屏风马：两匹马一左一右护住中卒（蓝色箭头），红车已经开到二路",
          en: "The Screen Horses: both horses guard the middle soldier (blue arrows); Red's chariot is already out",
        }),
      },
      "xq-opening-elephant": {
        alt: t({
          zh: "红方第一步相三进五：相飞到中间，站在帅的前面",
          en: "Red's first move E3+5: an elephant flies to the middle, in front of the general",
        }),
        caption: t({
          zh: "飞相局：先把相飞到中路，守住老将门前",
          en: "The Elephant Opening: an elephant guards the way to the general",
        }),
      },
      "xq-opening-pawn": {
        alt: t({
          zh: "红方第一步兵七进一：七路兵往前一步，两段绿色箭头表示八路的马可以先跳出来、再往前跳，不会被兵挡住",
          en: "Red's first move P7+1: the soldier on line 7 steps forward; two green arrows show the horse on line 8 jumping out and then forward, no longer blocked by the soldier",
        }),
        caption: t({
          zh: "仙人指路：兵先走一步，马的路也宽了",
          en: "The Pawn Opening: one soldier steps out and clears the horse's road",
        }),
      },
      "xq-opening-early-chariot": {
        alt: t({
          zh: "红方第一步车一进一以后：红马没人保护，红色箭头表示黑炮隔着红炮去吃马",
          en: "After Red's first move R1+1: the red horse is unguarded, a red arrow shows Black's cannon jumping over Red's cannon to take it",
        }),
        caption: t({
          zh: "车一进一以后，马没人保护：黑方炮8进7 吃马",
          en: "After R1+1 the horse has no guard: Black's C8+7 takes it",
        }),
      },
    },
    puzzles: {
      "xq-opening-try-rook": {
        prompt: t({
          zh: "红方走，赢一个子",
          en: "Red to move and win a piece",
        }),
        alt: t({
          zh: "试一试：兵七进一 马2进3 马八进七 车9进1 以后，轮到红方走，棋盘右上角的黑马没有人保护",
          en: "Puzzle: after P7+1 H2+3 H8+7 R9+1 it's Red's move, and the black horse in the top-right corner has no guard",
        }),
        hint: t({
          zh: "黑车离开了角落。现在谁在保护棋盘右上角那匹黑马？哪个红子能隔着一个子打到它？",
          en: "Black's chariot has left its corner. Who guards the black horse in the top-right corner now? Which red piece can reach it by jumping over one piece?",
        }),
        explain: t({
          zh: "红炮隔着黑炮（炮架）把马吃掉，黑方没有子能马上吃回来，红方多了一匹马。这和「坑一」一模一样，只是这次犯错的是黑方。",
          en: "The red cannon jumps over Black's cannon and takes the horse, and no black piece can take it straight back. Red is a horse up — the same trap as above, only this time Black fell into it.",
        }),
      },
      "xq-opening-try-pawn": {
        prompt: t({
          zh: "黑方走，赢一个子",
          en: "Black to move and win a piece",
        }),
        alt: t({
          zh: "试一试：炮二平五 马8进7 马八进七 车9平8 炮五进四 以后，轮到黑方走，红炮刚吃掉中卒，站在黑方阵地里，黑方在棋盘下方",
          en: "Puzzle: after 1. C2.5 H8+7 2. H8+7 R9.8 3. C5+4 it's Black's move; the red cannon has just taken the middle soldier and stands in Black's camp; Black is at the bottom of the board",
        }),
        hint: t({
          zh: "红炮刚吃掉中卒。哪匹黑马能一步跳到红炮站的位置？",
          en: "The red cannon has just taken the middle soldier. Which black horse can jump right onto its point?",
        }),
        explain: t({
          zh: "黑马吃掉红炮，黑方净多一个炮。中卒有马保护，炮去吃它就是送炮。",
          en: "The horse takes the cannon, and Black is a cannon up. When a horse guards the middle soldier, taking it with the cannon just gives the cannon away.",
        }),
      },
      hintLabel: t({ zh: "提示", en: "Hint" }),
      answerLabel: t({ zh: "答案", en: "Answer" }),
    },
    quick: [
      {
        q: t({
          zh: "象棋开局第一步走什么最好？",
          en: "What is the best first move in xiangqi?",
        }),
        a: t({
          zh: "中炮（炮二平五）最常见，也最好学。电脑认为相三进五、兵七进一、马二进三也差不多好，所以没有唯一正确的第一步。",
          en: "The Central Cannon (C2.5) is the most common and the easiest to learn. The computer rates E3+5, P7+1 and H2+3 about as good, so there's no single right first move.",
        }),
      },
      {
        q: t({
          zh: "中炮和当头炮是一回事吗？",
          en: "Is dāng tóu pào the same as the Central Cannon?",
        }),
        a: t({
          zh: "是。都是指把炮摆到正中间的五路，正对着对方的中卒和老将。",
          en: "Yes — dāng tóu pào (“cannon at the head”) is the Chinese name for the Central Cannon: a cannon on the middle line, aimed at the other side's middle soldier and general.",
        }),
      },
      {
        q: t({
          zh: "为什么叫屏风马？",
          en: "Why is it called the Screen Horses?",
        }),
        a: t({
          zh: "两匹马一左一右跳到中间，护住中卒，像一扇挡在老将前面的屏风。",
          en: "Because the two horses stand side by side in front of the general, guarding the middle soldier, like a folding screen.",
        }),
      },
      {
        q: t({
          zh: "对方走当头炮，我该怎么走？",
          en: "What should I play against the Central Cannon?",
        }),
        a: t({
          zh: "先跳马护住中卒（马8进7），再跳另一匹马，就是屏风马。别急着去吃对方的兵，也别乱动士和象。",
          en: "Jump a horse out to guard your middle soldier (H8+7), then the other horse — that's the Screen Horses. Don't rush to grab soldiers, and don't shuffle your advisors and elephants.",
        }),
      },
      {
        q: t({
          zh: "「三步不出车」是真的吗？",
          en: "Do you really lose if your chariot isn't out in three moves?",
        }),
        a: t({
          zh: "有夸张。它的意思是别把车忘在角落里；高手常常三步以后才出车。先跳马再出车更安全。",
          en: "No, the saying exaggerates. It means: don't forget your chariots in the corners. Strong players often bring them out a little later, usually after a horse has cleared the way.",
        }),
      },
      {
        q: t({
          zh: "开局可以用炮吃中兵吗？",
          en: "Should my cannon take the middle soldier in the opening?",
        }),
        a: t({
          zh: "中卒有马保护时，吃了就丢炮；没人保护时，急着吃也常常不划算，因为别的子还没出来。",
          en: "If a horse guards it, you lose your cannon. Even if it's unguarded, grabbing it early usually isn't worth it, because your other pieces aren't out yet.",
        }),
      },
      {
        q: t({
          zh: "象棋开局要背很多棋谱吗？",
          en: "Do I need to memorise lots of xiangqi openings?",
        }),
        a: t({
          zh: "新手不用。中国象棋开局编号（ECCO）从 A00 排到 E99，分得非常细，可只要记住开局三件事，再学会中炮和屏风马，就够下很多盘了。",
          en: "Not as a beginner. The Encyclopedia of Chinese Chess Openings sorts openings into codes from A00 to E99 — hundreds of them — but the three jobs plus the Central Cannon and the Screen Horses will carry you through a lot of games.",
        }),
      },
    ],
    sources: {
      heading: t({ zh: "出处", en: "Sources" }),
      paragraphs: [
        t({
          zh: "开局名称、着法和历史：中文维基百科「[象棋开局](https://zh.wikipedia.org/wiki/%E8%B1%A1%E6%A3%8B%E5%BC%80%E5%B1%80)」「[中炮局](https://zh.wikipedia.org/wiki/%E4%B8%AD%E7%82%AE%E5%B1%80)」「[屏风马](https://zh.wikipedia.org/wiki/%E5%B1%8F%E9%A2%A8%E9%A6%AC)」「[中国象棋术语](https://zh.wikipedia.org/wiki/%E4%B8%AD%E5%9C%8B%E8%B1%A1%E6%A3%8B%E8%A1%93%E8%AA%9E)」；英文维基百科「[Xiangqi](https://en.wikipedia.org/wiki/Xiangqi)」的 Openings 一节；360 百科「[屏风马](https://baike.so.com/doc/4725648-4940449.html)」「[仙人指路](https://baike.so.com/doc/5349006-26830054.html)」；xiangqi.com 上 Jim Png 的《[Glossary of Basic Xiangqi Opening Systems](https://www.xiangqi.com/articles/glossary-of-basic-xiangqi-chinese-chess-opening-systems)》，xiangqi.one 的《[The Screen Horse Defense](https://xiangqi.one/articles/xiangqi-screen-horse-defense)》。",
          en: "Opening names, moves and history: Wikipedia, “[Xiangqi](https://en.wikipedia.org/wiki/Xiangqi)” (section Openings); the Chinese Wikipedia articles on [xiangqi openings](https://zh.wikipedia.org/wiki/%E8%B1%A1%E6%A3%8B%E5%BC%80%E5%B1%80), the [Central Cannon](https://zh.wikipedia.org/wiki/%E4%B8%AD%E7%82%AE%E5%B1%80), the [Screen Horses](https://zh.wikipedia.org/wiki/%E5%B1%8F%E9%A2%A8%E9%A6%AC) and [xiangqi terms](https://zh.wikipedia.org/wiki/%E4%B8%AD%E5%9C%8B%E8%B1%A1%E6%A3%8B%E8%A1%93%E8%AA%9E); the 360 Baike encyclopedia on the [Screen Horses](https://baike.so.com/doc/4725648-4940449.html) and the [Pawn Opening](https://baike.so.com/doc/5349006-26830054.html); Jim Png, “[Glossary of Basic Xiangqi Opening Systems](https://www.xiangqi.com/articles/glossary-of-basic-xiangqi-chinese-chess-opening-systems)” and xiangqi.one, “[The Screen Horse Defense](https://xiangqi.one/articles/xiangqi-screen-horse-defense)”.",
        }),
        t({
          zh: "开局的道理和口诀：xiangqi.com 上前职业棋手 Johnny Chen 的「[10 most important Xiangqi opening principles](https://www.xiangqi.com/articles/ten-most-important-chinese-chess-opening-principles)」、英文维基百科（「当头炮，马来跳」「三步不出车，必定要输棋」）、中文维基百科「象棋开局」（「臭棋乱飞相」）、腾讯新闻《[中国象棋技巧](https://view.inews.qq.com/k/20210902A055QB00)》和边锋《[中国象棋游戏开局强攻技巧](https://gameabc.com/news/201708/4298.html)》（「无必要不要重复走同一子」「先出炮、马，后出车、兵」）。每句口诀的全部出处记在我们的核对记录里。",
          en: "Opening principles and sayings: Johnny Chen, “[10 most important Xiangqi opening principles](https://www.xiangqi.com/articles/ten-most-important-chinese-chess-opening-principles)” on xiangqi.com; English Wikipedia (the cannon-and-horse rhyme and the three-moves-chariot saying); Chinese Wikipedia on xiangqi openings (the flying-elephants saying); and two Chinese articles, on [Tencent News](https://view.inews.qq.com/k/20210902A055QB00) and [gameabc.com](https://gameabc.com/news/201708/4298.html) (don't move the same piece twice; cannons and horses first). We keep the full list of sources for every saying in our checking notes.",
        }),
        t({
          zh: "每一句「好 / 不好 / 差不多」都用 Pikafish 和[象棋云库](https://www.chessdb.cn/query/)核对过；两道试一试也用网站下棋用的走法生成器检查过（只有一步能赢子）。",
          en: "Every “good”, “bad” or “about equal” on this page was checked with the Pikafish engine and the [chessdb.cn cloud book](https://www.chessdb.cn/query/); both puzzles were also checked with the move generator our games run on (only one move wins anything).",
        }),
      ],
    },
    next: {
      heading: t({ zh: "接下来", en: "What to do next" }),
      paragraphs: [
        t({
          zh: "还不太会走棋？先看[象棋规则](/rules/xiangqi)，或者跟小老师上一遍免费的[象棋入门课](/learn/xiangqi)。开局会了，就学[象棋基本杀法](/checkmates/xiangqi)，再[和电脑下一盘](/ai)。",
          en: "Still learning the moves? Read the [xiangqi rules](/rules/xiangqi) or take our free [xiangqi lesson](/learn/xiangqi). Once your openings are in shape, learn the [basic xiangqi checkmates](/checkmates/xiangqi) and [play the computer](/ai).",
        }),
        t({
          zh: "带孩子学？看看[少儿象棋入门](/xiangqi-for-kids)，每天还可以一起做一道[每日一题](/puzzles)。也下国际象棋？那边的开局讲在[国际象棋开局入门](/openings/chess)。",
          en: "Teaching a child? Read [xiangqi for kids](/xiangqi-for-kids) and try the [daily puzzle](/puzzles) together. Play Western chess too? Its openings are on [chess openings for beginners](/openings/chess).",
        }),
      ],
    },
  },
} satisfies Dictionary;

export default openingsXiangqiPage;
