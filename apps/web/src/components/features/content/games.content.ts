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
        en: "Famous chess & xiangqi games for beginners",
      }),
      description: t({
        zh: "给孩子和新手的名局：歌剧院对局、世纪之局、不朽之局，还有许银川、吕钦的象棋对局和古谱《橘中秘》。每局都能一步一步回放、自己试一试，还能从任何一步接着和电脑下。",
        en: "Famous chess and xiangqi games for kids and beginners: the Opera Game, the Game of the Century and more. Replay every move, try the key ones, play on.",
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
      "game-of-the-century": {
        title: t({ zh: "世纪之局", en: "The Game of the Century" }),
        year: t({ zh: "1956", en: "1956" }),
        line: t({
          zh: "13 岁的费舍尔不救自己的后，用车、象、马一路将军，把白王将死。",
          en: "Thirteen-year-old Bobby Fischer lets his queen go, then hunts the king down with rook, bishops and knight.",
        }),
      },
      "immortal-game": {
        title: t({ zh: "不朽之局", en: "The Immortal Game" }),
        year: t({ zh: "1851", en: "1851" }),
        line: t({
          zh: "安德森送掉一个象、两个车和后，只用三个小子就将死了对方。",
          en: "Anderssen gives away a bishop, both rooks and his queen, then mates with just three minor pieces.",
        }),
      },
      "legal-trap": {
        title: t({ zh: "勒加尔陷阱", en: "Légal's Trap" }),
        year: t({ zh: "1750（传说）", en: "1750 (legend)" }),
        line: t({
          zh: "传说中的对局：让车的勒加尔故意送后，只用一个象和两个马 7 步将死。贪吃的代价。",
          en: "A legendary game: giving rook odds, Legall offers his queen and mates in 7 moves with a bishop and two knights.",
        }),
      },
      "reti-tartakower": {
        title: t({
          zh: "雷蒂对塔塔科维",
          en: "Réti vs Tartakower",
        }),
        year: t({ zh: "1910", en: "1910" }),
        line: t({
          zh: "黑方贪吃一个马，雷蒂立刻弃后，再用一步双将，11 步将死塔塔科维。",
          en: "Black grabs a knight; Réti sacrifices his queen and mates in 11 moves with a double check.",
        }),
      },
      "lasker-thomas": {
        title: t({
          zh: "爱德华·拉斯克对汤姆斯",
          en: "Edward Lasker vs George Thomas",
        }),
        year: t({ zh: "1912", en: "1912" }),
        line: t({
          zh: "爱德华·拉斯克弃后，一路将军，把黑王从 g8 赶到白方底线的 g1 将死。",
          en: "Edward Lasker sacrifices his queen and chases the black king from g8 all the way to g1.",
        }),
      },
      "dong-xubin-vs-xu-yinchuan": {
        title: t({ zh: "董旭彬 先负 许银川", en: "Dong Xubin vs Xu Yinchuan" }),
        year: t({ zh: "2000", en: "2000" }),
        line: t({
          zh: "全国冠军许银川执黑：红马吃一个卒，让开了一条路，黑方两个车和一匹马三步就把红帅将死。",
          en: "National champion Xu Yinchuan as Black: Red's horse grabs a pawn, a file opens, and two chariots and a horse mate in three moves.",
        }),
      },
      "li-zhiping-vs-lu-qin": {
        title: t({ zh: "李智屏 先胜 吕钦", en: "Li Zhiping vs Lü Qin" }),
        year: t({ zh: "2004", en: "2004" }),
        line: t({
          zh: "全国冠军吕钦用马吃了红方送到嘴边的炮，结果红方马、车、炮连将三步，17 个回合他就认输了。",
          en: "National champion Lü Qin takes a cannon left in front of his horse — then three checks in a row, and he resigns on move 17.",
        }),
      },
      "juzhongmi-horse-sacrifice": {
        title: t({ zh: "《橘中秘》弃马局", en: "The Horse Sacrifice" }),
        year: t({ zh: "1632（古谱）", en: "1632 (old book)" }),
        line: t({
          zh: "将近四百年前的一本象棋书，第一局：红方故意送马，13 个回合用两个炮将死。吃马已经不太好，真正要命的是后面那一步。",
          en: "The first line of a nearly 400-year-old xiangqi book: Red gives away a horse and mates with two cannons in 13 moves — taking the horse is risky, but the losing mistake comes one move later.",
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
          t({
            zh: "**还想看更老的棋？**目前已知最早按今天的规则下的一盘棋，是大约 1475 年写在一首西班牙诗里的，可以在[国际象棋的历史](/history-of-chess#mad-queen)里回放。",
            en: "**Want an even older game?** The oldest known game played with today's queen and bishop was written into a Spanish poem around 1475; you can replay it on [the history of chess](/history-of-chess#mad-queen).",
          }),
          t({
            zh: "**想看正在进行的新名局？**[2026 国际象棋世界冠军赛](/players/world-chess-championship-2026)里可以回放辛达罗夫第 6 局 25 回合精彩弃车取胜的完整棋谱。",
            en: "**Want a brand-new championship classic?** Our [2026 World Chess Championship](/players/world-chess-championship-2026) guide includes the full interactive replay of Javokhir Sindarov's 25-move Game 6 rook sacrifice.",
          }),
        ],
      },
      {
        id: "street-endgames",
        heading: t({
          zh: "还有一种「名局」：江湖残局",
          en: "Another kind of famous game: street endgames",
        }),
        paragraphs: [
          t({
            zh: "象棋里还有一类有名的局面，不是从开局下起，而是直接摆好的残局，叫「排局」。其中流传最广的是「**七星聚会**」，它是「江湖四大名局」之一，也有人叫它「残局之王」。",
            en: "Xiangqi also has famous positions that don't start from the opening at all: composed endgames, set up on the board. The best known is **Seven Stars Gathering**, passed down since the Qing dynasty and counted among the “four great street endgames”.",
          }),
          t({
            zh: "它的名字来自棋盘上红黑双方各有七个子，就像七颗星。清代的好几本棋谱都收了它，局名略有不同。这些古谱是怎么来的，见[中国象棋的历史](/history-of-xiangqi#books)。",
            en: "It is named for the seven pieces each side has on the board, like seven stars. Several Qing-dynasty books include it, under slightly different names. The story of those old books is in [the history of xiangqi](/history-of-xiangqi#books).",
          }),
          t({
            zh: "这个局面看上去红方马上就能赢，其实处处是陷阱，走错一步反而会被将死。以前街头常有人摆出这类残局，引过路的人下注，所以叫「江湖残局」——看着容易，其实很难赢，遇到了可千万别上当。双方都走对的话，通常是和棋——这种棋太深，我们这里只讲故事，不演全解。",
            en: "It looks as if Red is about to win, but it is full of traps, and one wrong step gets Red mated instead. People used to set positions like this up in the street and get passers-by to bet on them — hence “street endgames”. They look easy but are very hard to win, so never fall for one. With the best moves on both sides it usually ends in a draw. It is very deep, so we only tell its story here.",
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
            zh: "每一局的着法都按棋规一步一步回放检查过，并且和至少两个棋谱来源对过；页面最下面写着来源。",
            en: "Every game's moves were replayed move by move under the rules and checked against at least two sources, listed at the bottom of each page.",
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
