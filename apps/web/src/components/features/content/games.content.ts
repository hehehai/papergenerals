import { type Dictionary, insert, t } from "intlayer";

/**
 * /games 名局 (docs/内容页开发.md §6): every famous game with one line
 * about it, in two groups (初学可看 / 稍难), and how to read one. `items`
 * are by slug (src/content/games/index.ts); the games' own pages link back
 * here and to each other with the same lines.
 */
const gamesPage = {
  key: "games-page",
  content: {
    meta: {
      title: t({
        zh: "国际象棋和中国象棋名局：一步一步看懂",
        en: "Famous chess & xiangqi games, explained for beginners",
      }),
      description: t({
        zh: "给孩子和新手的名局：歌剧院对局、世纪之局、不朽之局，还有许银川、吕钦的象棋对局和古谱《橘中秘》。每局都能一步一步回放、自己试一试，还能从任何一步接着和电脑下。",
        en: "Famous chess and xiangqi games for kids and beginners: the Opera Game, the Game of the Century, the Immortal Game and more. Replay each move, try the key moves yourself, then play on.",
      }),
      ogAlt: t({
        zh: "纸上谈兵名局：国际象棋和中国象棋的经典对局",
        en: "Paper Generals famous games: classic chess and xiangqi games",
      }),
    },
    title: t({ zh: "名局", en: "Famous games" }),
    subtitle: t({
      zh: "跟着高手，一步一步看",
      en: "Follow the masters, one move at a time",
    }),
    lead: t({
      zh: "这里收了几盘**少而经典**的对局，国际象棋和中国象棋都有。每一局都先讲故事，再分几段讲棋：哪一步好、好在哪里，每段只讲一个道理。看完还能在棋盘上**自己试一试**最关键的一步，或者从任何一步开始，**和电脑接着下**。",
      en: "A small set of **classic games**, in chess and in Chinese chess. Each page tells the story first, then walks through the game in a few short parts — one idea at a time. Then you can **try the key moves yourself** on the board, or **play on against the computer** from any move.",
    }),
    groups: {
      beginner: {
        heading: t({ zh: "初学可看", en: "Good first games" }),
        intro: t({
          zh: "短，杀法清楚。会走棋子就能看懂。",
          en: "Short, with a clear finish. If you know how the pieces move, you can follow them.",
        }),
      },
      harder: {
        heading: t({ zh: "稍难一点", en: "A little harder" }),
        intro: t({
          zh: "长一些，中间有不少复杂的地方。页面只细讲最精彩的几段，其余的看回放就好。",
          en: "Longer games with some tricky middles. The pages explain only the best parts in detail; for the rest, just watch the replay.",
        }),
      },
    },
    variants: {
      chess: t({ zh: "国际象棋", en: "Chess" }),
      xiangqi: t({ zh: "中国象棋", en: "Xiangqi" }),
    },
    moves: insert(t({ zh: "{{n}} 回合", en: "{{n}} moves" })),
    open: t({ zh: "看这一局", en: "See the game" }),
    dash: t({ zh: "——", en: " — " }),
    coverAlt: insert(
      t({ zh: "{{title}}的关键局面", en: "A key position from {{title}}" })
    ),
    items: {
      "opera-game": {
        title: t({ zh: "歌剧院对局", en: "The Opera Game" }),
        year: t({ zh: "1858", en: "1858" }),
        line: t({
          zh: "莫菲在歌剧院的包厢里，快速出子、弃后，17 步将死对手。最适合当第一盘名局。",
          en: "Morphy develops fast, gives up his queen and mates in 17 moves, in an opera box in Paris. The best first famous game.",
        }),
      },
    },
    sections: [
      {
        id: "how",
        heading: t({ zh: "怎样看一盘名局", en: "How to watch a famous game" }),
        paragraphs: [
          t({
            zh: "**先看故事，再看棋。**知道是谁在下、为什么这盘棋有名，看棋的时候就更有意思。",
            en: "**Story first, then the moves.** Knowing who played and why the game became famous makes the moves much more fun to follow.",
          }),
          t({
            zh: "**一步一步来。**点 ▶ 走一步，停下来猜猜下一步会怎么走，再点 ▶ 看看猜对了没有。猜错了也没关系，想想高手为什么那样走。",
            en: "**One move at a time.** Press ▶, then stop and guess the next move before you press ▶ again. Guessing wrong is fine — ask yourself why the master chose something else.",
          }),
          t({
            zh: "**自己试一试。**每一局都有一两道「试一试」，就是这盘棋里最关键的一步。先自己想，想不出来再点「看答案」。",
            en: "**Try it yourself.** Every game has one or two “Try it” boards with its most important moves. Think first; press “Show the answer” only when you're stuck.",
          }),
          t({
            zh: "**换你来下。**回放到任何一步，都可以点「从这个局面和电脑接着下」，看看你能不能像高手一样赢下来。",
            en: "**Take over.** At any move of the replay, press “Play on from here against the computer” and see whether you can win it like the master did.",
          }),
        ],
      },
      {
        id: "notation",
        heading: t({ zh: "棋谱怎么读", en: "Reading the moves" }),
        paragraphs: [
          t({
            zh: "国际象棋的棋谱用字母和格子名写，比如 **Nf3** 是「马走到 f3」，**Rd8#** 是「车走到 d8，将死」。[国际象棋规则](/rules/chess)里讲了每个子怎么走。",
            en: "Chess moves are written with letters and squares: **Nf3** means “knight to f3”, **Rd8#** means “rook to d8, checkmate”. [The chess rules](/rules/chess) explain how each piece moves.",
          }),
          t({
            zh: "中国象棋的棋谱用四个字写，比如 **炮二平五**：哪个子、在第几路、怎么走（进、退、平）、走到哪里。[象棋规则](/rules/xiangqi)里有记谱的说明。",
            en: "Xiangqi moves on our English pages use WXF notation: **C2.5** means “the Cannon on file 2 moves sideways to file 5”, with + for forward and − for back. Files are counted from each player's own right. [The xiangqi rules](/rules/xiangqi) say more.",
          }),
          t({
            zh: "每一局的着法都用我们自己的规则引擎一步一步检查过，并且和至少两个棋谱来源对过；页面最下面写着来源。",
            en: "Every game's moves were replayed by our own rules engine and checked against at least two sources, listed at the bottom of each page.",
          }),
        ],
      },
      {
        id: "next",
        heading: t({ zh: "看完以后", en: "After that" }),
        paragraphs: [
          t({
            zh: "还不太会下？先上[国际象棋入门课](/learn/chess)或[象棋入门课](/learn/xiangqi)，再学几招[象棋基本杀法](/checkmates/xiangqi)。想直接动手，就去[和电脑下一盘](/ai)。",
            en: "Still learning the moves? Start with the [chess lesson](/learn/chess) or the [xiangqi lesson](/learn/xiangqi), then learn a few [basic xiangqi checkmates](/checkmates/xiangqi). Ready to play? [Play the computer](/ai).",
          }),
        ],
      },
    ],
    more: {
      heading: t({ zh: "更多名局", en: "More famous games" }),
      all: t({ zh: "看全部名局 →", en: "All famous games →" }),
    },
  },
} satisfies Dictionary;

export default gamesPage;
