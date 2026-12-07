import { type Dictionary, t } from "intlayer";

/**
 * /games/chess/opera-game 歌剧院对局 (docs/内容页开发.md; data:
 * src/content/games/chess/opera-game.ts). Facts from Wikipedia 「Opera
 * Game」 and 「Paul Morphy」 and Edward Winter's Chess Notes; which opera
 * was on stage is disputed, and the page says so. Judgements of moves were
 * rechecked with Stockfish 18 in #13 (40 s a position); pages say "the
 * computer", never "our engine", and give no scores.
 */
const gameOperaGamePage = {
  key: "game-opera-game-page",
  content: {
    meta: {
      title: t({
        zh: "歌剧院对局：莫菲 17 步将死对手（1858）",
        en: "The Opera Game: Morphy's masterpiece (1858)",
      }),
      description: t({
        zh: "1858 年，21 岁的莫菲在巴黎一家歌剧院的包厢里，17 步将死了一位公爵和一位伯爵。一步一步回放这盘最有名的国际象棋对局之一，看他怎样快速出子、弃后。",
        en: "In 1858, in an opera box in Paris, 21-year-old Paul Morphy beat a duke and a count in 17 moves. Replay one of the most famous chess games move by move.",
      }),
      ogAlt: t({
        zh: "歌剧院对局的最后一步：白车在 d8 将死黑王",
        en: "The final move of the Opera Game: the white rook mates on d8",
      }),
    },
    title: t({ zh: "歌剧院对局", en: "The Opera Game" }),
    subtitle: t({
      zh: "莫菲 17 步的漂亮一盘",
      en: "Paul Morphy's 17-move masterpiece",
    }),
    lead: t({
      zh: "**这是世界上最有名的国际象棋对局之一。**1858 年，美国棋手保罗·莫菲在巴黎看歌剧时，和两位贵族在包厢里下了一盘。他只走了 17 步，就把对方将死了。这盘棋很短，每一步的道理都很清楚，所以很多老师拿它给新手讲课。",
      en: "**This is one of the most famous chess games ever played.** In 1858 the American player Paul Morphy sat down in an opera box in Paris with two noblemen — and checkmated them in just 17 moves. The game is short and every move has a clear idea, which is why so many teachers use it in their lessons.",
    }),
    facts: {
      title: t({ zh: "这盘棋的档案", en: "The game at a glance" }),
      rows: [
        {
          label: t({ zh: "白方", en: "White" }),
          value: t({
            zh: "保罗·莫菲（Paul Morphy，美国，当时 21 岁）",
            en: "Paul Morphy (USA, then 21)",
          }),
        },
        {
          label: t({ zh: "黑方", en: "Black" }),
          value: t({
            zh: "不伦瑞克公爵卡尔二世和伊苏阿尔伯爵，两人商量着下",
            en: "Karl II, Duke of Brunswick, and Count Isouard, deciding each move together",
          }),
        },
        {
          label: t({ zh: "时间", en: "When" }),
          value: t({
            zh: "1858 年 10 月或 11 月",
            en: "October or November 1858",
          }),
        },
        {
          label: t({ zh: "地点", en: "Where" }),
          value: t({
            zh: "巴黎，意大利歌剧院（Salle Ventadour）里公爵的包厢",
            en: "Paris, the Duke's box at the Italian opera (Salle Ventadour)",
          }),
        },
        {
          label: t({ zh: "开局", en: "Opening" }),
          value: t({ zh: "菲利多尔防御", en: "Philidor Defence" }),
        },
        {
          label: t({ zh: "结果", en: "Result" }),
          value: t({
            zh: "白胜，第 17 步将死",
            en: "White wins by checkmate on move 17",
          }),
        },
      ],
    },
    replay: {
      heading: t({ zh: "先看一遍", en: "Watch it first" }),
      intro: t({
        zh: "点 ▶ 一步一步看，或者点「自动播放」。看到哪一步都可以点「从这个局面和电脑接着下」，换你来当莫菲。",
        en: "Step through with ▶, or press Play. At any move you can press “Play on from here against the computer” and be Morphy yourself.",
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
          zh: "故事：一边听歌剧，一边下棋",
          en: "The story: chess at the opera",
        }),
        paragraphs: [
          t({
            zh: "莫菲 1837 年生在美国新奥尔良，据说他小时候是看大人下棋学会的。1858 年他来到欧洲，和当时最强的棋手们下棋，几乎全赢了，被大家公认为世界上最厉害的棋手。可他只下了两三年，就不再参加比赛了。",
            en: "Paul Morphy was born in New Orleans in 1837 and is said to have learned chess as a boy by watching the grown-ups play. In 1858 he travelled to Europe and beat almost every strong player he met; people soon called him the best player in the world. Yet his chess career lasted only two or three years.",
          }),
          t({
            zh: "在巴黎，一位很爱下棋的德国贵族——不伦瑞克公爵，请他到歌剧院的包厢里看戏。公爵在包厢里也摆着棋盘，他和朋友伊苏阿尔伯爵拉着莫菲下了一盘：两个人一起执黑，商量着走，莫菲一个人执白。",
            en: "In Paris, a German nobleman who loved chess, the Duke of Brunswick, invited him to his box at the opera. The Duke kept a chessboard even there, and he and his friend Count Isouard challenged Morphy: the two of them played Black together, discussing every move, while Morphy played White alone.",
          }),
          t({
            zh: "莫菲的同伴弗雷德里克·埃奇写过，他们常去公爵的包厢，莫菲非常喜欢音乐，下棋时却只能背对着舞台。那天演的是哪一出歌剧，书里的说法不一样（有人说是《诺尔玛》，有人说是《塞维利亚的理发师》），到今天也没有定论。",
            en: "Frederick Edge, Morphy's companion in Paris, wrote that on their visits to the Duke's box Morphy, who loved music, had to sit with his back to the stage. Which opera was playing is still argued about: some books say Bellini's Norma, others Rossini's The Barber of Seville.",
          }),
        ],
      },
      {
        id: "opening",
        heading: t({ zh: "第 1–5 步：开局", en: "Moves 1–5: the opening" }),
        paragraphs: [
          t({
            zh: "**1.e4 e5 2.Nf3 d6**：黑方用的开局叫「菲利多尔防御」，名字来自 18 世纪的大棋手菲利多尔——巧的是，他也是一位歌剧作曲家。这个开局很稳，但有点被动。",
            en: "**1.e4 e5 2.Nf3 d6** — Black chose the Philidor Defence, named after François-André Philidor, the great player of the 1700s. Fittingly, Philidor also wrote operas. It is a solid opening, but a little passive.",
          }),
          t({
            zh: "**3.d4 Bg4**：黑象钉住了白马。很多人评过这一步（包括后来的世界冠军斯坦尼茨和费舍尔），都说它不好，电脑也认为这步不如先吃 d4 兵（3...exd4），走了以后白方的优势更大了。",
            en: "**3.d4 Bg4** pins the white knight. Many great players, including world champions Steinitz and Fischer, called this move weak — and the computer agrees: taking on d4 first (3...exd4) was better, and after 3...Bg4 White's advantage grows.",
          }),
          t({
            zh: "**4.dxe5 Bxf3 5.Qxf3 dxe5**：黑方用象换掉了马，白后顺势来到 f3。这时白方已经出动了后，黑方却还没有一个子离开第一排，白方出子快多了。",
            en: "**4.dxe5 Bxf3 5.Qxf3 dxe5** — Black traded the bishop for the knight, and the white queen came out to f3. White now has a queen in play while Black hasn't got a single piece off the back row: White is well ahead in development.",
          }),
        ],
      },
      {
        id: "middle",
        heading: t({
          zh: "第 6–12 步：一边出子，一边进攻",
          en: "Moves 6–12: develop and attack",
        }),
        paragraphs: [
          t({
            zh: "**6.Bc4 Nf6 7.Qb3!**：白后和白象一起瞄准 f7，白后同时还打着 b7。一步棋威胁两个地方，这叫「**双重攻击**」。黑方只好走 **7...Qe7** 保护 f7，可这样黑后挡住了自己的象。",
            en: "**6.Bc4 Nf6 7.Qb3!** — queen and bishop both aim at f7, and the queen hits b7 as well. One move, two threats: a **double attack**. Black answered **7...Qe7** to guard f7, but the queen now blocks its own bishop.",
          }),
          t({
            zh: "**8.Nc3 c6 9.Bg5**：其实这里白方可以先吃一个兵（电脑也说那样很好），但莫菲选择先把马和象都走出来。9.Bg5 把 f6 的黑马钉在黑后前面。",
            en: "**8.Nc3 c6 9.Bg5** — White could have grabbed a pawn here (the computer likes that too), but Morphy preferred to bring out another knight and bishop first. 9.Bg5 pins the knight on f6 against the queen.",
          }),
          t({
            zh: "**9...b5? 10.Nxb5! cxb5 11.Bxb5+ Nbd7**：黑方想赶走白象，莫菲干脆用马换了两个兵，让白象将军，又把 d7 的黑马钉住了。",
            en: "**9...b5? 10.Nxb5! cxb5 11.Bxb5+ Nbd7** — Black tried to chase the bishop away. Morphy simply gave up his knight for two pawns, checked with the bishop, and pinned the knight that came to d7.",
          }),
          t({
            zh: "**12.O-O-O Rd8**：白方**长易位**，车一下子来到 d 线，正对着那匹被钉住的黑马。这时白方几乎所有的子都在进攻，黑方的王翼象和车还一步都没动过。",
            en: "**12.O-O-O Rd8** — White **castled long**, and the rook landed straight on the d-file, staring at the pinned knight. Almost every white piece is now attacking, while Black's kingside bishop and rook have never moved.",
          }),
        ],
      },
      {
        id: "finish",
        heading: t({
          zh: "第 13–17 步：弃子，最后「歌剧院杀」",
          en: "Moves 13–17: sacrifices and the Opera mate",
        }),
        paragraphs: [
          t({
            zh: "**13.Rxd7! Rxd7 14.Rd1 Qe6 15.Bxd7+ Nxd7**：莫菲用车换马，再把另一个车也调到 d 线，又用象吃车。每一步都在拆掉黑王身边的防守。",
            en: "**13.Rxd7! Rxd7 14.Rd1 Qe6 15.Bxd7+ Nxd7** — Morphy gave a rook for the knight, brought his other rook to the d-file, and took the black rook with his bishop. Each move tears away another of the black king's defenders.",
          }),
          t({
            zh: "**16.Qb8+!!**：最精彩的一步——莫菲把**后**送到 b8，让黑马吃！黑方除了吃后，没有别的走法。",
            en: "**16.Qb8+!!** — the most famous move of the game: Morphy offers his **queen** on b8. Black has no choice but to take it with the knight.",
          }),
          t({
            zh: "**16...Nxb8 17.Rd8#**：白车冲到 d8 将军，白象在 g5 保护着车。黑王的路一部分被自己的子堵住，一部分被白车和白象看住——**将死**！车在底线将军，象在远处保护它——后来大家就把这种杀法叫作「**歌剧院杀**」。",
            en: "**16...Nxb8 17.Rd8#** — the rook checks on d8, protected by the bishop on g5. The black king's squares are blocked partly by its own pieces and partly watched by the white rook and bishop: **checkmate!** Rook on the back row, bishop guarding it from afar — this pattern is now called the **Opera mate**.",
          }),
        ],
      },
      {
        id: "learn",
        heading: t({ zh: "我们能学到什么", en: "What we can learn" }),
        paragraphs: [
          t({
            zh: "**① 开局先出子。**莫菲每一步都在让新的子参加战斗；黑方到最后还有一个象和一个车没动过，等于少了两个帮手。",
            en: "**1. Develop first.** Almost every Morphy move brought another piece into the fight. Black finished the game with a bishop and a rook that never moved — two helpers that never showed up.",
          }),
          t({
            zh: "**② 「钉住」很厉害。**被钉住的子不能随便走，莫菲就盯着它们一个一个地打。",
            en: "**2. Pins are powerful.** A pinned piece can't move freely, so Morphy attacked the pinned pieces again and again.",
          }),
          t({
            zh: "**③ 子多不一定赢。**最后黑方的子比白方多得多，可是黑王被困住了。下棋最重要的是抓住对方的王，不是吃多少子。",
            en: "**3. More pieces doesn't mean winning.** At the end Black had far more material, but its king was trapped. Catching the king matters more than counting pieces.",
          }),
        ],
      },
      {
        id: "next",
        heading: t({ zh: "接着玩", en: "Play on" }),
        paragraphs: [
          t({
            zh: "想把这种杀法用在自己的棋里？[国际象棋入门课](/learn/chess?step=checkmate)里有将死的练习，[国际象棋规则](/rules/chess#castling)里讲了这盘棋用到的王车易位。准备好了，就[和电脑下一盘](/ai)，或者在[首页](/)开个房间，和朋友一起把这盘棋摆一遍。",
            en: "Want to use this mate yourself? The [chess lesson](/learn/chess?step=checkmate) has checkmate practice, and [the chess rules](/rules/chess#castling) explain the castling Morphy used. Then [play the computer](/ai), or open a room on the [home page](/) and replay this game with a friend.",
          }),
          t({
            zh: "这盘棋最后的样子叫「歌剧院杀」，[国际象棋基本杀法](/checkmates/chess)里还有 9 种常见的杀法，每种一道题。也下中国象棋？看看[象棋基本杀法](/checkmates/xiangqi)，里面也有用两三个子把将困死的招式。",
            en: "This final shape is called the Opera mate; [how to checkmate](/checkmates/chess) has nine more common patterns, each with a puzzle. Play Chinese chess too? The [basic xiangqi checkmates](/checkmates/xiangqi) show the same idea: trap the General with two or three pieces.",
          }),
          t({
            zh: "莫菲赢得这么快，一是开局出子快，二是用了**钉住**（也叫牵制）。这两件事分别在[国际象棋开局入门](/openings/chess)和[国际象棋战术入门](/tactics/chess)里有讲，钉住还有[专门的一页](/tactics/chess/pin)。想认识莫菲本人的传奇故事、3 条黄金开局法则和另一盘 1857 年弃后名局，看[保罗·莫菲专题页](/players/paul-morphy)。",
            en: "Morphy won so fast because he developed quickly and used pins. Both are explained for beginners in [chess openings](/openings/chess) and [chess tactics](/tactics/chess), and pins have [a page of their own](/tactics/chess/pin). For Morphy's full story, his 3 golden opening rules, and his 1857 queen sacrifice, read our [Paul Morphy guide](/players/paul-morphy).",
          }),
        ],
      },
    ],
    puzzles: {
      "opera-game-mate": {
        title: t({ zh: "试一试：最后一步", en: "Try it: the last move" }),
        prompt: t({
          zh: "黑方刚刚吃了白后。白方走一步将死黑方。",
          en: "Black has just taken the queen. White to move and mate in one.",
        }),
        alt: t({
          zh: "第 17 步之前的局面：白车在 d1，白象在 g5，黑王在 e8",
          en: "The position before move 17: white rook on d1, white bishop on g5, black king on e8",
        }),
      },
      "opera-game-queen": {
        title: t({
          zh: "试一试：莫菲的妙手",
          en: "Try it: Morphy's brilliant move",
        }),
        prompt: t({
          zh: "轮到白方走，两步将死黑方。第一步要很大胆！",
          en: "White to move and mate in two. The first move takes courage!",
        }),
        alt: t({
          zh: "第 16 步之前的局面：白后在 b3，白车在 d1，白象在 g5",
          en: "The position before move 16: white queen on b3, rook on d1, bishop on g5",
        }),
      },
    },
    figures: {
      "opera-game-qb3": {
        alt: t({
          zh: "7.Qb3 之后：白后和白象都瞄准 f7，白后还瞄准 b7",
          en: "After 7.Qb3: queen and bishop both aim at f7, and the queen also hits b7",
        }),
        caption: t({
          zh: "7.Qb3：一步棋两个威胁",
          en: "7.Qb3: one move, two threats",
        }),
      },
      "opera-game-castled": {
        alt: t({
          zh: "12...Rd8 之后：白方已经长易位，两个白象钉住了两匹黑马",
          en: "After 12...Rd8: White has castled long and the two white bishops pin the two black knights",
        }),
        caption: t({
          zh: "第 12 步后：白子全在进攻，黑子被钉住",
          en: "After move 12: White's pieces attack, Black's are pinned",
        }),
      },
      "opera-game-final": {
        alt: t({
          zh: "最后局面：白车在 d8 将军，白象在 g5 保护它，黑王的路被自己的子和白车、白象封住",
          en: "Final position: the white rook checks on d8, protected by the bishop on g5; the black king is hemmed in by its own pieces and by the rook and bishop",
        }),
        caption: t({ zh: "17.Rd8#：歌剧院杀", en: "17.Rd8#: the Opera mate" }),
      },
    },
    movesNote: t({
      zh: "着法用国际象棋的标准记法（SAN）：K 王、Q 后、R 车、B 象、N 马，没有字母的是兵；x 表示吃子，+ 表示将军，# 表示将死，O-O-O 是长易位。",
      en: "Moves are in standard algebraic notation: K king, Q queen, R rook, B bishop, N knight, no letter for a pawn; x means a capture, + check, # checkmate, and O-O-O castling long.",
    }),
    sourcesTitle: t({
      zh: "着法和史实的来源",
      en: "Sources for the moves and facts",
    }),
  },
} satisfies Dictionary;

export default gameOperaGamePage;
