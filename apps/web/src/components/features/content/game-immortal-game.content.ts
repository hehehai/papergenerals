import { type Dictionary, t } from "intlayer";

/**
 * /games/chess/immortal-game 不朽之局 (docs/内容页开发.md; data:
 * src/content/games/chess/immortal-game.ts). Facts from Wikipedia
 * 「Immortal Game」, 「Adolf Anderssen」, 「Lionel Kieseritzky」 and
 * 「London 1851 chess tournament」, Edward Winter's feature article, and
 * Chess.com. The date, the place, who named it and whether the final
 * moves were played are all disputed, and the page says so. Judgements of
 * moves were checked with Stockfish 18 (#15 review, threads/15-reports) and
 * the published analysis (Hübner, Réti, Steinitz via Wikipedia). Pages say
 * "the computer", never "our engine", and give no scores.
 */
const gameImmortalGamePage = {
  key: "game-immortal-game-page",
  content: {
    meta: {
      title: t({
        zh: "不朽之局：安德森送掉双车和后（1851）",
        en: "The Immortal Game: Anderssen's sacrifices (1851)",
      }),
      description: t({
        zh: "1851 年在伦敦，安德森送掉一个象、两个车和后，只用三个小子将死对方。回放这盘「不朽之局」，也看看电脑和史料怎么说：它并不完美，结尾也可能是后来补上的。",
        en: "London, 1851: Adolf Anderssen gave away a bishop, both rooks and his queen, then mated with three minor pieces. Replay the Immortal Game, flaws and all.",
      }),
      ogAlt: t({
        zh: "不朽之局的最后局面：白象在 e7 将死黑王，两匹白马在旁边帮忙",
        en: "The final position of the Immortal Game: the white bishop mates on e7, helped by two knights",
      }),
    },
    title: t({ zh: "不朽之局", en: "The Immortal Game" }),
    subtitle: t({
      zh: "安德森的大胆弃子",
      en: "Adolf Anderssen's daring sacrifices",
    }),
    lead: t({
      zh: "**这是国际象棋史上最有名的对局之一。**1851 年在伦敦，德国棋手阿道夫·安德森先后送掉了一个象、两个车，最后连后也送了，只剩两个马和一个象，却把对方将死了。它不是一盘完美的棋：电脑能找出不少更好的走法，最后几步是不是真的下过，也有争论。可它的想法太大胆、结尾太漂亮，170 多年来一直有人在讲。",
      en: "**This is one of the most famous games in chess history.** In London in 1851, the German player Adolf Anderssen gave away a bishop, then both rooks, and finally his queen — and still checkmated his opponent with just two knights and a bishop. It is not a perfect game: computers find plenty of better moves, and people still argue about whether the last few moves were really played. But the ideas are so bold and the finish so beautiful that chess players have been retelling it for more than 170 years.",
    }),
    facts: {
      title: t({ zh: "这盘棋的档案", en: "The game at a glance" }),
      rows: [
        {
          label: t({ zh: "白方", en: "White" }),
          value: t({
            zh: "阿道夫·安德森（Adolf Anderssen，德国，数学老师）",
            en: "Adolf Anderssen (Germany, a mathematics teacher)",
          }),
        },
        {
          label: t({ zh: "黑方", en: "Black" }),
          value: t({
            zh: "基席里茨基（Lionel Kieseritzky，住在巴黎的棋手和棋老师）",
            en: "Lionel Kieseritzky (a chess master and teacher living in Paris)",
          }),
        },
        {
          label: t({ zh: "时间", en: "When" }),
          value: t({
            zh: "1851 年（常见的日期是 6 月 21 日，也有资料说是 5 月下旬）",
            en: "1851 (usually given as 21 June; some sources say late May)",
          }),
        },
        {
          label: t({ zh: "地点", en: "Where" }),
          value: t({
            zh: "英国伦敦，具体在哪里说法不一",
            en: "London; exactly where is disputed",
          }),
        },
        {
          label: t({ zh: "场合", en: "Occasion" }),
          value: t({
            zh: "伦敦国际象棋大赛期间的一盘友谊赛，不算比赛成绩",
            en: "A friendly game during the great London tournament of 1851, not part of the tournament",
          }),
        },
        {
          label: t({ zh: "开局", en: "Opening" }),
          value: t({ zh: "王翼弃兵", en: "King's Gambit" }),
        },
        {
          label: t({ zh: "结果", en: "Result" }),
          value: t({
            zh: "白胜。常见棋谱第 23 步将死；基席里茨基自己的记录是第 20 步后认输",
            en: "White wins. Usually printed with mate on move 23; Kieseritzky's own report has him resigning after move 20",
          }),
        },
      ],
    },
    replay: {
      heading: t({ zh: "先看一遍", en: "Watch it first" }),
      intro: t({
        zh: "点 ▶ 一步一步看，或者点「自动播放」。注意看白方送子的那几步：第 11 步、第 18 步和第 22 步。看到哪一步都可以点「从这个局面和电脑接着下」。",
        en: "Step through with ▶, or press Play. Watch for the moves where White gives things away: moves 11, 18 and 22. At any move you can press “Play on from here against the computer”.",
      }),
      alt: t({
        zh: "国际象棋开局局面，回放从这里开始",
        en: "The chess starting position, where the replay begins",
      }),
    },
    sections: [
      {
        id: "story",
        heading: t({
          zh: "故事：伦敦大赛期间的一盘友谊赛",
          en: "The story: a friendly game in London",
        }),
        paragraphs: [
          t({
            zh: "1851 年，伦敦办了一场国际象棋大赛，欧洲各地的强手第一次聚到一起比赛——它常被看作历史上第一次国际性的国际象棋大赛。冠军是来自德国的阿道夫·安德森，他平时的工作是教数学，下棋是他最大的爱好。",
            en: "In 1851 London held a great chess tournament, the first time the strongest players from all over Europe met in one event — it is often called the first international chess tournament. The winner was Adolf Anderssen from Germany. His job was teaching mathematics; chess was his great passion.",
          }),
          t({
            zh: "比赛之外，棋手们也常常私下下着玩。这盘棋就是安德森和基席里茨基之间的一盘友谊赛，输赢不算进比赛成绩。基席里茨基出生在今天的爱沙尼亚，长年住在巴黎，靠教棋和陪人下棋为生。",
            en: "Away from the tournament, the players often met for casual games, and this is one of them: a friendly game between Anderssen and Lionel Kieseritzky that did not count in the tournament. Kieseritzky was born in what is now Estonia and lived for many years in Paris, where he earned his living teaching chess and playing for a fee.",
          }),
          t({
            zh: "输了棋的基席里茨基很佩服对手。1851 年 7 月，他把这盘棋登在了自己参与编辑的巴黎棋刊《La Régence》上。几年以后才有了「不朽之局」这个名字：通常说是奥地利棋手恩斯特·法尔克贝尔（Ernst Falkbeer）1855 年起的，不过也有书说是别人。",
            en: "Kieseritzky lost, but he was full of admiration for his opponent. In July 1851 he printed the game in La Régence, a Paris chess magazine he helped to edit. The name “Immortal Game” came a few years later: it is usually credited to the Austrian master Ernst Falkbeer in 1855, though some books name someone else.",
          }),
          t({
            zh: "这盘棋到底是哪天、在哪里下的，到今天还有人在考证。常见的日期 6 月 21 日来自《La Régence》，也有资料说是 5 月下旬、大赛开幕之前。地点常说是伦敦一家叫「Divan」的咖啡棋室，也有研究认为是在圣乔治棋会（St George's Chess Club）。我们照实写：说法不一。",
            en: "Exactly when and where the game was played is still being researched. The usual date, 21 June, comes from La Régence; another source points to late May, just before the tournament began. The place is often said to be the Divan, a London coffee house for chess players, but some historians argue for the St George's Chess Club. We'll be honest: nobody knows for sure.",
          }),
        ],
      },
      {
        id: "opening",
        heading: t({
          zh: "第 1–11 步：两个人都在送子",
          en: "Moves 1–11: both sides give things away",
        }),
        paragraphs: [
          t({
            zh: "**1.e4 e5 2.f4**：白方第二步就把 f 兵送了出去，这叫「**王翼弃兵**」——「弃」就是故意送掉。用一个兵换来更快的出子和一条打开的 f 线，那个年代的棋手特别喜欢这种开局。**2...exf4 3.Bc4 Qh4+ 4.Kf1**：黑后将军，白王走到 f1 躲开，以后就不能王车易位了。",
            en: "**1.e4 e5 2.f4** — on move two White already offers the f-pawn. This is the **King's Gambit**; a gambit is an opening where you give something away on purpose. One pawn buys faster development and an open f-file, and players of that era loved it. **2...exf4 3.Bc4 Qh4+ 4.Kf1** — the black queen checks, the white king steps to f1, and White can never castle.",
          }),
          t({
            zh: "**4...b5**：黑方也回送一个兵（这一路叫「布赖恩反弃兵」）。接下来 **5.Bxb5 Nf6 6.Nf3 Qh6 7.d3 Nh5 8.Nh4 Qg5 9.Nf5 c6**：黑兵在攻击 b5 的白象，安德森却不救它，走 **10.g4 Nf6 11.Rg1!**，**11...cxb5**，黑方吃掉了象，这是安德森送出的第一个子。黑方虽然多了一个象，可是后被追着跑，别的子都还在家里。电脑认为，这时反而是**白方**占优；研究过这盘棋的特级大师许布纳（Robert Hübner）也说，黑方这里不该吃象。",
            en: "**4...b5** — Black gives a pawn back (this line is called the Bryan Countergambit). Then **5.Bxb5 Nf6 6.Nf3 Qh6 7.d3 Nh5 8.Nh4 Qg5 9.Nf5 c6** — the black pawn attacks the bishop on b5, but Anderssen doesn't save it. After **10.g4 Nf6 11.Rg1! cxb5** Black has taken the bishop: the first piece Anderssen gave away. Black is a piece up, but his queen is being chased and his other pieces are still at home — the computer actually prefers **White** here, and Grandmaster Robert Hübner called taking the bishop Black's critical mistake.",
          }),
        ],
      },
      {
        id: "sacrifices",
        heading: t({
          zh: "第 12–20 步：送掉两个车",
          en: "Moves 12–20: giving away both rooks",
        }),
        paragraphs: [
          t({
            zh: "**12.h4 Qg6 13.h5 Qg5 14.Qf3 Ng8 15.Bxf4 Qf6**：白兵一路追着黑后跑，黑马甚至退回了 g8 的老家。到这时，黑方只有后离开过第一排，其余的子都还在原地；白方却已经有一个马、一个象、后和一个车在干活了。",
            en: "**12.h4 Qg6 13.h5 Qg5 14.Qf3 Ng8 15.Bxf4 Qf6** — White's pawns chase the black queen around, and a black knight even retreats home to g8. By now the queen is the only black piece that has left the back row, while White already has a knight, a bishop, the queen and a rook in play.",
          }),
          t({
            zh: "**16.Nc3 Bc5 17.Nd5 Qxb2**：黑象打 g1 的白车，白方不管，马跳到 d5 去打黑后。黑后吃掉 b2 兵，下一步就能吃 a1 的白车，同时将军。",
            en: "**16.Nc3 Bc5 17.Nd5 Qxb2** — the black bishop attacks the rook on g1; White ignores it and jumps a knight to d5 to hit the queen. The queen grabs the b2 pawn, and next it can take the rook on a1 with check.",
          }),
          t({
            zh: "**18.Bd6!?**：最有名的一步。现在白方两个车都被攻击：黑后打 a1，黑象打 g1。安德森一个也不救，把象走到 d6：它打着 c5 的黑象，还看住了 e7 和 f8 两个格子，黑王想往那边逃已经不行了。",
            en: "**18.Bd6!?** — the most famous move of the game. Both white rooks are under attack: the queen hits a1 and the bishop hits g1. Anderssen saves neither. He puts his bishop on d6, where it attacks the bishop on c5 and watches e7 and f8, the squares the black king would want to run to.",
          }),
          t({
            zh: "**18...Bxg1 19.e5! Qxa1+ 20.Ke2**：黑象吃掉一个车，白兵挺到 e5，挡住了黑后从斜线回来防守的路。黑后吃掉第二个车并将军，白王走到 e2。现在白方少了一个象和两个车，可黑后和黑象都跑到了白方的底线，离自己的王太远了。白方的威胁是 21.Nxg7+ Kd8 22.Bc7#。",
            en: "**18...Bxg1 19.e5! Qxa1+ 20.Ke2** — the bishop takes one rook; the pawn on e5 cuts off the black queen's diagonal back towards its king. The queen takes the second rook with check, and the king steps to e2. White is now a bishop and two rooks down, but the black queen and bishop are stuck on White's back row, far from their own king. White threatens 21.Nxg7+ Kd8 22.Bc7#.",
          }),
        ],
      },
      {
        id: "finish",
        heading: t({
          zh: "第 20–23 步：三个小子的将死",
          en: "Moves 20–23: mate with three minor pieces",
        }),
        paragraphs: [
          t({
            zh: "基席里茨基自己在《La Régence》里登的棋谱，就停在 **20.Ke2**——他说自己在这里认输了。后来大多数书里印的，是多出来的三步：**20...Na6**（黑马看住 c7，挡住 Bc7 杀），接着白方用另一种办法将死。这几步也许是赛后摆出来的，也许真的下过，到今天也说不清；不过因为太漂亮，大家都把它当成这盘棋的一部分。先自己找找看：",
            en: "The score Kieseritzky himself published in La Régence stops at **20.Ke2** — he says he resigned there. Most books add three more moves: **20...Na6** (the knight guards c7 against Bc7 mate), and then White mates another way. Perhaps these moves were shown after the game, perhaps they were really played; nobody can say for certain. They are so beautiful that they have become part of the game. Try to find them yourself first:",
          }),
          t({
            zh: "**21.Nxg7+ Kd8 22.Qf6+!!**：马吃 g7 兵将军，黑王只能去 d8。然后安德森把最后一个大子——后——也送到 f6，让黑马吃。**22...Nxf6**：黑马离开 g8 去吃后，e7 这个格子就没人防守了。",
            en: "**21.Nxg7+ Kd8 22.Qf6+!!** — the knight takes on g7 with check, and the king has only d8. Then Anderssen gives away his last big piece, the queen, on f6. **22...Nxf6** — the knight leaves g8 to take the queen, and now nobody guards e7.",
          }),
          t({
            zh: "**23.Be7#**：白象走到 e7 将军，d5 的马保护着它，黑王不能吃。c7 被 d5 的马看住，e8 被 g7 的马看住，c8 和 d7 是黑方自己的子——黑王一步也走不了，**将死**！白方剩下的三个子每个都在干活，这样的将死叫「模范杀」。",
            en: "**23.Be7#** — the bishop checks from e7, protected by the knight on d5, so the king can't take it. The d5 knight also covers c7, the g7 knight covers e8, and c8 and d7 are blocked by Black's own pieces: the king has nowhere to go. **Checkmate!** All three remaining white pieces play a part — a so-called *model mate*.",
          }),
          t({
            zh: "看看最后的棋盘：黑方的后、两个车、两个象、两个马一个都不少，只丢了三个兵；白方先后送掉了一个象、两个车和一个后，只剩两个马和一个象。可就是这三个小子，把黑王将死了。",
            en: "Look at the final board. Black still has his queen, both rooks, both bishops and both knights — he has lost only three pawns. White has given away a bishop, two rooks and the queen, and has just two knights and a bishop left. Yet those three small pieces deliver checkmate.",
          }),
        ],
      },
      {
        id: "computer",
        heading: t({
          zh: "这盘棋完美吗？",
          en: "Was it a perfect game?",
        }),
        paragraphs: [
          t({
            zh: "**不完美。**这是 170 多年前的一盘友谊赛，两个人都下得很冲。用今天的国际象棋引擎（Stockfish）看一遍，再对照研究者的分析，能发现这些地方：",
            en: "**No.** This was a friendly game played more than 170 years ago, and both players went all-out for attack. Checked with a modern engine (Stockfish) and the work of later analysts, it shows these things:",
          }),
          t({
            zh: "**17.Nd5**：雷蒂（Richard Réti）建议先走 17.d4，电脑也觉得 17.d4 更好；不过走了 17.Nd5，白方照样大占优势。**18.Bd6** 是这盘棋最有名的一步，却不是最好的一步。许布纳指出，18.d4、18.Be3 或 18.Re1 都能更省事地赢，用不着送掉两个车，电脑也同意。走了 18.Bd6，黑方最好先吃 a1 的车并将军（18...Qxa1+），斯坦尼茨（后来的第一位世界冠军）1879 年就提出过这一步。那样白方虽然还占优，要赢就难多了。",
            en: "**17.Nd5**: Richard Réti recommended 17.d4 first, and the computer agrees — but even after 17.Nd5 White is still clearly winning. **18.Bd6** is the most famous move of the game, but not the best one. Hübner pointed out that 18.d4, 18.Be3 or 18.Re1 would all have won more simply, without giving up both rooks, and the computer agrees. After 18.Bd6, Black's best was to take the a1 rook with check first (18...Qxa1+), as Wilhelm Steinitz, later the first world champion, suggested in 1879. White would still be better, but winning would have been much harder.",
          }),
          t({
            zh: "黑方实际走的 18...Bxg1 是一步错棋，走完以后白方又大占优势。到了 **20.Ke2**，也就是基席里茨基说自己认输的地方，电脑也认为白方已经赢定了：黑方最顽强的 20...Ba6 也只能多撑一会儿。常见棋谱里的 20...Na6，让白方三步就将死了。",
            en: "The move Black actually played, 18...Bxg1, was a mistake: after it White is clearly winning again. And at **20.Ke2** — where Kieseritzky says he resigned — the computer agrees that White is winning: even the toughest defence, 20...Ba6, only holds out a little longer. 20...Na6, the move in most printed versions, allows mate in three.",
          }),
          t({
            zh: "所以「不朽之局」不是每一步都对：黑方走错了好几步，安德森也错过了更简单的赢法。它能流传到今天，是因为想法大胆、结尾漂亮：一方子力少得多，却靠子的位置好把对方将死了。看名局也要像看故事书一样，既欣赏它，也知道它哪里不对。",
            en: "So the Immortal Game is not correct at every move: Black went wrong several times, and Anderssen missed simpler wins. It lives on because of its bold ideas and its beautiful ending: a side with far less material wins because its pieces stand on the right squares. Enjoy a famous game like a good story — and know where it goes wrong, too.",
          }),
        ],
      },
      {
        id: "learn",
        heading: t({ zh: "我们能学到什么", en: "What we can learn" }),
        paragraphs: [
          t({
            zh: "**① 一个子到处吃，不如大家都出来。**黑后东跑西跑，吃了不少东西，可黑方别的子大多还在家里；白方的子一个个都出来干活，最后正好围住了黑王。",
            en: "**1. One busy piece is not enough.** The black queen ran all over the board grabbing material, but most of Black's other pieces stayed at home. White's pieces all came out to work — and in the end they surrounded the black king.",
          }),
          t({
            zh: "**② 小子也能将死。**马和象配合好，不需要后和车也能把王困住。将死靠的是每个格子都被看住，不是子多。",
            en: "**2. Minor pieces can mate too.** Knights and a bishop working together can trap a king without any queen or rook. Checkmate is about covering every square, not about having more pieces.",
          }),
          t({
            zh: "**③ 漂亮不等于正确。**名局里也有错，电脑能帮我们找出来。自己下棋时，送子之前先想一想：对方最好的应着是什么？",
            en: "**3. Beautiful doesn't always mean correct.** Even famous games contain mistakes, and computers help us find them. Before you sacrifice something in your own games, ask: what is my opponent's best reply?",
          }),
          t({
            zh: "**④ 故事要多查几处。**这盘棋的日期、地点、名字是谁起的，书上都说得不一样。读历史时，多看几个来源，说不清的就说「说法不一」。",
            en: "**4. Check your stories.** Books disagree about when and where this game was played and who named it. When you read about history, look at more than one source — and when nobody knows, say so.",
          }),
        ],
      },
      {
        id: "next",
        heading: t({ zh: "接着玩", en: "Play on" }),
        paragraphs: [
          t({
            zh: "想练将死？[国际象棋入门课](/learn/chess?step=checkmate)里有将死的练习，[国际象棋规则](/rules/chess#castling)里讲了王车易位——这盘棋里白王第 4 步就失去了易位的机会。[将军和将死](/rules/chess#check)那一节讲了怎样应将。",
            en: "Want to practise mates? The [chess lesson](/learn/chess?step=checkmate) has checkmate practice, and [the chess rules](/rules/chess#castling) explain castling — a right the white king lost on move 4 of this game. The [check and checkmate](/rules/chess#check) section shows how to answer a check.",
          }),
          t({
            zh: "还想看名局？[歌剧院对局](/games/chess/opera-game)只有 17 步，也是送掉后以后用两个子将死，更适合刚学棋的小朋友。准备好了，就[和电脑下一盘](/ai)，或者在[首页](/)开个房间，和朋友一起把这盘棋摆一遍。也下中国象棋？看看[象棋基本杀法](/checkmates/xiangqi)，那里也是用两三个子把将困死。",
            en: "More famous games? [The Opera Game](/games/chess/opera-game) is only 17 moves long and also ends with a queen sacrifice and a mate by two pieces — a gentler start for new players. When you're ready, [play the computer](/ai), or open a room on the [home page](/) and replay this game with a friend. Play Chinese chess too? The [basic xiangqi checkmates](/checkmates/xiangqi) trap the General with two or three pieces as well.",
          }),
        ],
      },
    ],
    puzzles: {
      "immortal-game-mate": {
        title: t({ zh: "试一试：最后一步", en: "Try it: the last move" }),
        prompt: t({
          zh: "黑马刚刚吃了白后。白方走一步将死黑方。",
          en: "A black knight has just taken the white queen. White to move and mate in one.",
        }),
        alt: t({
          zh: "第 23 步之前的局面：白象在 d6，白马在 d5 和 g7，黑王在 d8",
          en: "The position before move 23: white bishop on d6, knights on d5 and g7, black king on d8",
        }),
      },
      "immortal-game-finish": {
        title: t({
          zh: "试一试：两步将死",
          en: "Try it: mate in two",
        }),
        prompt: t({
          zh: "白马刚刚吃掉 g7 兵将军，黑王躲到了 d8。轮到白方走，两步将死黑方。第一步要很大胆！",
          en: "The knight has just taken on g7 with check, and the black king has stepped to d8. White to move and mate in two. The first move takes courage!",
        }),
        alt: t({
          zh: "第 22 步之前的局面：白方只有后、两个马、一个象和几个兵，黑后在 a1，黑王在 d8",
          en: "The position before move 22: White has only a queen, two knights, a bishop and pawns; the black queen is on a1 and the black king on d8",
        }),
      },
    },
    figures: {
      "immortal-game-bd6": {
        alt: t({
          zh: "18.Bd6 之后：黑后攻击 a1 的白车，黑象攻击 g1 的白车，白象站在 d6",
          en: "After 18.Bd6: the black queen attacks the rook on a1, the black bishop attacks the rook on g1, and the white bishop stands on d6",
        }),
        caption: t({
          zh: "18.Bd6：两个车都不救",
          en: "18.Bd6: neither rook is saved",
        }),
      },
      "immortal-game-ke2": {
        alt: t({
          zh: "20.Ke2 之后：黑后和黑象在白方底线，白马在 d5、f5，白象在 d6，威胁 Nxg7+ 和 Bc7",
          en: "After 20.Ke2: the black queen and bishop sit on White's back row; white knights on d5 and f5 and the bishop on d6 threaten Nxg7+ and Bc7",
        }),
        caption: t({
          zh: "20.Ke2：基席里茨基说他在这里认输",
          en: "20.Ke2: where Kieseritzky said he resigned",
        }),
      },
      "immortal-game-final": {
        alt: t({
          zh: "最后局面：白象在 e7 将军，d5 的马保护它并看住 c7，g7 的马看住 e8，黑王在 d8 无路可走",
          en: "Final position: the bishop checks from e7, protected by the d5 knight, which also covers c7; the g7 knight covers e8; the black king on d8 has no escape",
        }),
        caption: t({
          zh: "23.Be7#：三个小子将死",
          en: "23.Be7#: mate with three minor pieces",
        }),
      },
    },
    movesNote: t({
      zh: "着法用国际象棋的标准记法（SAN）：K 王、Q 后、R 车、B 象、N 马，没有字母的是兵；x 表示吃子，+ 表示将军，# 表示将死。有的书把第 18–20 步的次序记成 18...Qxa1+ 19.Ke2 Bxg1 20.e5，走到第 20 步以后局面完全一样。",
      en: "Moves are in standard algebraic notation: K king, Q queen, R rook, B bishop, N knight, no letter for a pawn; x means a capture, + check, # checkmate. Some books give moves 18–20 in a different order (18...Qxa1+ 19.Ke2 Bxg1 20.e5); the position after move 20 is exactly the same.",
    }),
    sourcesTitle: t({
      zh: "着法和史实的来源",
      en: "Sources for the moves and facts",
    }),
  },
} satisfies Dictionary;

export default gameImmortalGamePage;
