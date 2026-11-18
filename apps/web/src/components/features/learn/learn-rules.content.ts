import { type Dictionary, t } from "intlayer";

/**
 * 「规则一页纸」 under the course cards on /learn: both games' rules on one
 * page, for reading (and for crawlers; also in /llms-full.txt). The lessons
 * teach the same rules interactively — keep them in agreement.
 */
const learnRulesContent = {
  key: "learn-rules",
  content: {
    title: t({ zh: "规则一页纸", en: "The rules on one page" }),
    subtitle: t({
      zh: "先读一读也行，上面的教程会带你一步一步练。",
      en: "Read them here, or let the lessons above walk you through them.",
    }),
    piecesTitle: t({ zh: "棋子怎么走", en: "How the pieces move" }),
    colon: t({ zh: "：", en: ": " }),
    winTitle: t({ zh: "怎么算赢", en: "How to win" }),
    xiangqi: {
      name: t({ zh: "中国象棋", en: "Xiangqi (Chinese chess)" }),
      headline: t({ zh: "中国象棋规则", en: "Xiangqi rules" }),
      board: t({
        zh: "棋盘有 9 条竖线、10 条横线，棋子走在线的交叉点上。中间的空白是「楚河 汉界」，两边各有一个画着斜线的「九宫」。红方先走，双方轮流各走一步。",
        en: "The board has 9 vertical and 10 horizontal lines, and the pieces stand on the points where they cross. The river runs through the middle, and each side has a palace marked with diagonals. Red moves first, then the players take turns.",
      }),
      pieces: [
        {
          name: t({ zh: "帅 / 将", en: "General (帅 / 将)" }),
          move: t({
            zh: "只在九宫里走，每次横着或竖着走一格。",
            en: "Stays in the palace and moves one point across or up and down.",
          }),
        },
        {
          name: t({ zh: "仕 / 士", en: "Advisor (仕 / 士)" }),
          move: t({
            zh: "只在九宫里，每次斜着走一格。",
            en: "Stays in the palace and moves one point diagonally.",
          }),
        },
        {
          name: t({ zh: "相 / 象", en: "Elephant (相 / 象)" }),
          move: t({
            zh: "走「田」字：斜着走两格；不能过河，「田」字中间有棋子挡着（塞象眼）就不能走。",
            en: "Moves exactly two points diagonally and can’t cross the river; it’s blocked if a piece sits on the point in between.",
          }),
        },
        {
          name: t({ zh: "马", en: "Horse (马)" }),
          move: t({
            zh: "走「日」字：先直走一格再斜走一格；紧挨着它要走的那一边有棋子（蹩马腿）就不能走。",
            en: "One point straight, then one diagonally outward; it’s blocked if a piece sits right next to it in the direction it wants to go.",
          }),
        },
        {
          name: t({ zh: "车", en: "Chariot (车)" }),
          move: t({
            zh: "横着或竖着走，几格都行，但不能跳过别的棋子。",
            en: "Any number of points across or up and down, but it can’t jump over pieces.",
          }),
        },
        {
          name: t({ zh: "炮", en: "Cannon (炮)" }),
          move: t({
            zh: "平时走法和车一样；吃子时必须正好隔着一个棋子（炮架）跳过去打。",
            en: "Moves like a chariot, but to capture it must jump over exactly one piece (its “screen”).",
          }),
        },
        {
          name: t({ zh: "兵 / 卒", en: "Soldier (兵 / 卒)" }),
          move: t({
            zh: "每次走一格。没过河只能往前；过了河可以往前或左右走，永远不能后退。",
            en: "One point at a time. Before the river it only goes forward; after crossing it can also go sideways, but never back.",
          }),
        },
      ],
      special: t({
        zh: "两个将帅不能在同一条竖线上直接面对面（中间没有棋子）。",
        en: "The two generals may never face each other on the same line with nothing in between.",
      }),
      win: t({
        zh: "把对方的将（帅）将死就赢了；轮到对方走却一步合规的棋都走不了（困毙），也算你赢。",
        en: "Checkmate the other general to win. If it’s your opponent’s turn and they have no legal move at all, you win too.",
      }),
    },
    chess: {
      name: t({ zh: "国际象棋", en: "Chess" }),
      headline: t({ zh: "国际象棋规则", en: "Chess rules" }),
      board: t({
        zh: "棋盘是 8×8 共 64 个格子，棋子走在格子里。白方先走，双方轮流各走一步。（纸上谈兵里白方用朱红色画。）",
        en: "The board has 64 squares, 8 by 8, and the pieces stand on the squares. White moves first, then the players take turns. (On Paper Generals, White is drawn in vermilion.)",
      }),
      pieces: [
        {
          name: t({ zh: "王", en: "King" }),
          move: t({
            zh: "往任意方向走一格。",
            en: "One square in any direction.",
          }),
        },
        {
          name: t({ zh: "后", en: "Queen" }),
          move: t({
            zh: "横、竖、斜都能走，几格都行。",
            en: "Any number of squares across, up and down, or diagonally.",
          }),
        },
        {
          name: t({ zh: "车", en: "Rook" }),
          move: t({
            zh: "横着或竖着走，几格都行。",
            en: "Any number of squares across or up and down.",
          }),
        },
        {
          name: t({ zh: "象", en: "Bishop" }),
          move: t({
            zh: "斜着走，几格都行。",
            en: "Any number of squares diagonally.",
          }),
        },
        {
          name: t({ zh: "马", en: "Knight" }),
          move: t({
            zh: "走「L」形：先直走两格再拐一格，可以跳过别的棋子。",
            en: "Jumps in an “L”: two squares straight, then one to the side — right over other pieces.",
          }),
        },
        {
          name: t({ zh: "兵", en: "Pawn" }),
          move: t({
            zh: "往前走一格，第一步可以走两格；吃子是斜着往前吃一格。走到最后一行要升变成后、车、象或马。",
            en: "One square forward, or two on its first move; it captures one square diagonally forward. On the last row it is promoted to a queen, rook, bishop or knight.",
          }),
        },
      ],
      special: t({
        zh: "两种特别的走法：王车易位（王和车一起换位置）和吃过路兵。",
        en: "Two special moves: castling (king and rook move together) and en passant.",
      }),
      win: t({
        zh: "把对方的王将死就赢了。轮到对方走却没有合规的棋、又没有被将军，叫「逼和」，算和棋；同一局面出现三次、或者连续五十回合没有吃子和动兵，也是和棋。",
        en: "Checkmate the other king to win. If it’s your opponent’s turn and they have no legal move but aren’t in check, it’s stalemate — a draw. The same position three times, or fifty moves each with no capture or pawn move, is also a draw.",
      }),
    },
    lessonLink: t({
      zh: "跟着教程练一练 →",
      en: "Practice it in the lesson →",
    }),
    rulesLink: t({
      zh: "完整规则（带图）→",
      en: "The full rules, with diagrams →",
    }),
    more: {
      title: t({ zh: "还想多看一点", en: "Want more?" }),
      checkmates: t({
        zh: "象棋基本杀法：10 招，每招一道题",
        en: "10 basic xiangqi checkmates, each with a puzzle",
      }),
      vs: t({
        zh: "中国象棋和国际象棋有什么区别？",
        en: "Xiangqi vs chess: what's the difference?",
      }),
      games: t({
        zh: "名局：歌剧院对局、世纪之局、许银川的车马杀……一步一步看",
        en: "Famous games, move by move: the Opera Game, the Game of the Century and more",
      }),
      historyChess: t({
        zh: "国际象棋的历史：谁发明的？1500 年的故事",
        en: "The history of chess: who invented it? A 1,500-year story",
      }),
      historyXiangqi: t({
        zh: "象棋的历史：从唐朝的故事到楚河汉界",
        en: "The history of xiangqi: from a Tang-dynasty tale to today",
      }),
      puzzles: t({
        zh: "每日一题：每天一道象棋题、一道国际象棋题，免费不限次",
        en: "Daily puzzles: a new xiangqi and chess puzzle every day, free and unlimited",
      }),
      kids: t({
        zh: "带孩子学象棋：几岁开始、先学什么、怎么陪练",
        en: "Teaching kids xiangqi: when to start, what first, how to help",
      }),
      chessKids: t({
        zh: "带孩子学国际象棋：几岁开始、先学什么、孩子常卡在哪",
        en: "Teaching kids chess: when to start, what first, where they get stuck",
      }),
      chessTerms: t({
        zh: "国际象棋术语中英对照：A–Z 75 个词",
        en: "Chess terms from A to Z: a glossary of 75 words",
      }),
      parents: t({
        zh: "家长指南：屏幕时间和网站的安全情况",
        en: "Parents' guide: screen time and staying safe on the site",
      }),
      printables: t({
        zh: "免费打印：纸棋盘、棋子、涂色页和证书",
        en: "Free printables: paper boards, pieces, coloring pages, certificates",
      }),
    },
  },
} satisfies Dictionary;

export default learnRulesContent;
