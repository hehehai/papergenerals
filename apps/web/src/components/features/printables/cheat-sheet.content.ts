import { type Dictionary, insert, t } from "intlayer";

/**
 * /printables/chess-cheat-sheet 一页纸速查表 (docs/内容页开发.md §9;
 * project threads/35.md): the landing page of the four cheat-sheet PDFs
 * (chess and xiangqi, Chinese and English, A4 and Letter). What is printed
 * on them: cheat-sheets.tsx — keep this page's description of the sheet in
 * step with it. Same printing terms as /printables. Draft, to be reviewed.
 */
const cheatSheetPage = {
  key: "cheat-sheet-page",
  content: {
    meta: {
      title: t({
        zh: "国际象棋一页纸速查表：免费打印 PDF",
        en: "Free 1-Page Printable Chess Cheat Sheet PDF",
      }),
      description: t({
        zh: "免费打印的一页纸速查表：国际象棋和中国象棋各一张，每种棋子怎么走、值几分、特殊规则都在一页上，中英文各一份，A4 和 Letter 都有。",
        en: "Download a free 1-page printable chess cheat sheet PDF: piece moves, point values, castling, en passant & promotion. Xiangqi too, in A4 and US Letter.",
      }),
      ogAlt: t({
        zh: "一页纸速查表：国际象棋和中国象棋规则",
        en: "Chess cheat sheet: the rules on one printable page",
      }),
    },
    crumb: t({ zh: "打印资料", en: "Printables" }),
    title: t({
      zh: "一页纸速查表：国际象棋和中国象棋",
      en: "Chess Cheat Sheet: All the Rules on One Page",
    }),
    lead: t({
      zh: "**一张纸，放在棋盘旁边。**国际象棋（台湾叫西洋棋）和中国象棋各有一张：每种棋子怎么走（配小棋盘图）、各值几分，还有最容易忘的特殊规则。中文版和英文版分开印，A4 和 Letter 两种尺寸，家里和学校都可以免费打印、复印。",
      en: "**One page to keep beside the board.** There's one for chess and one for xiangqi (Chinese chess): how every piece moves, with a little board for each, what it's worth, and the special rules people forget. English and Chinese versions, A4 and US Letter, free to print and copy at home and at school.",
    }),
    chess: {
      heading: t({ zh: "国际象棋速查表", en: "Chess cheat sheet" }),
      text: t({
        zh: "六种棋子：王、后、车、象、马、兵，每个旁边一张 5×5 的小棋盘，蓝点是它能去的格子，兵的那张还画出了「斜着吃」。下面是八条要记住的规则：怎么赢、将军、王车易位、吃过路兵、升变、和棋、摆棋和开局三件事。",
        en: "The six pieces — king, queen, rook, bishop, knight and pawn — each with a little 5×5 board where blue dots show the squares it can reach (the pawn's shows its diagonal capture too). Below them, eight rules to remember: how to win, check, castling, en passant, promotion, draws, setting up and three opening tips.",
      }),
    },
    xiangqi: {
      heading: t({ zh: "中国象棋速查表", en: "Xiangqi cheat sheet" }),
      text: t({
        zh: "七种棋子：帅（将）、仕（士）、相（象）、马、车、炮、兵（卒），小棋盘画在线的交叉点上：九宫、蹩马腿、塞象眼、炮架和过河的兵都画出来了，红叉是走不了的点。下面是七条规则：怎么赢（包括困毙）、将军、将帅不能见面、河界和九宫、长将、摆棋和开局小提示。",
        en: "The seven pieces — General, Advisor, Elephant, Horse, Chariot, Cannon and Soldier — on little boards of points: the palace, a blocked horse, a blocked elephant, the cannon's screen and a soldier across the river are all drawn in, with red crosses where a piece can't go. Below them, seven rules: how to win (including having no move), check, the flying General, river and palace, perpetual check, setting up and opening tips.",
      }),
    },
    previewAlt: insert(
      t({
        zh: "预览：{{name}}，一页 A4",
        en: "Preview: {{name}}, one A4 page",
      })
    ),
    sections: [
      {
        id: "whats-on",
        heading: t({ zh: "速查表上有什么", en: "What's on the sheets" }),
        paragraphs: [
          t({
            zh: "**每种棋子怎么走。**小棋盘图比文字好懂：孩子看一眼蓝点，就知道车走直线、象走斜线、马走 L 形。象棋那张把「蹩马腿」「塞象眼」用红叉画了出来，这是新手最常问的两个问题。",
            en: "**How each piece moves.** A little board says it faster than words: one look at the blue dots shows the rook going straight, the bishop diagonally and the knight in an L. On the xiangqi sheet, red crosses show a blocked horse and a blocked elephant — the two questions beginners ask most.",
          }),
          t({
            zh: "**每种棋子值几分。**国际象棋：兵 1、马 3、象 3、车 5、后 9，王无价；中国象棋：兵 1（过河 2）、士 2、相 2、马 4、炮 4、车 9。这些是棋手常用的经验分，用来算「这样换划不划算」，不是规则。为什么是这些数、出处在哪，见[棋子价值](/chess-piece-values)。",
            en: "**What each piece is worth.** Chess: pawn 1, knight 3, bishop 3, rook 5, queen 9, king priceless. Xiangqi: soldier 1 (2 across the river), advisor 2, elephant 2, horse 4, cannon 4, chariot 9. These are players' rules of thumb for judging trades, not rules of the game — where they come from is explained on our [piece values](/chess-piece-values) page.",
          }),
          t({
            zh: "**最容易忘的规则。**国际象棋：王车易位的条件、吃过路兵、升变、逼和是和棋。中国象棋：将帅不能见面、没棋可走算输（困毙）、长将不变判负。每条都只有一两句，完整的规则和配图在[国际象棋规则](/rules/chess)和[中国象棋规则](/rules/xiangqi)。",
            en: "**The rules people forget.** Chess: when you may castle, en passant, promotion, and that stalemate is a draw. Xiangqi: the Generals may never face each other, having no move loses, and endless checking loses. Each is a sentence or two; the full rules with diagrams are on our [chess rules](/rules/chess) and [xiangqi rules](/rules/xiangqi) pages.",
          }),
        ],
      },
      {
        id: "how-to-use",
        heading: t({ zh: "怎么用", en: "How to use them" }),
        paragraphs: [
          t({
            zh: "**在家：**贴在棋盘旁边或冰箱上。孩子忘了马怎么走，自己看一眼就行，不用每次都问大人；大人不会下，也能照着纸和孩子一起学。",
            en: "**At home:** keep it next to the board or on the fridge. When your child forgets how the knight moves, a glance answers it — no need to ask a grown-up — and a parent who doesn't play can learn right alongside.",
          }),
          t({
            zh: "**在课堂和棋社：**两人一张，过一层塑封可以用一学期。第一节课先发速查表，再跟着[国际象棋入门课](/learn/chess)或[中国象棋入门课](/learn/xiangqi)一步步走，孩子边看边摆。",
            en: "**In class or at a club:** one sheet per pair, laminated, lasts a whole term. Hand them out in the first session, then follow our [chess lesson](/learn/chess) or [xiangqi lesson](/learn/xiangqi) step by step while the children set up their boards.",
          }),
          t({
            zh: "**当小测验：**用一张纸盖住右边的文字，只露出小棋盘，让孩子说出「这是谁、能去哪里、值几分」。说对了就翻开对答案。",
            en: "**As a quiz:** cover the words with a sheet of paper so only the little boards show, and ask: which piece is this, where can it go, how much is it worth? Then uncover the answer.",
          }),
          t({
            zh: "**第一节课的小流程（约 30 分钟）：**先花 5 分钟一起认棋盘、摆棋；再用 15 分钟一个一个看速查表上的棋子，每看一个就在棋盘上摆出来走几步；最后 10 分钟只用兵玩「兵的大战」，谁先走到底谁赢。下一节课再讲特殊规则。",
            en: "**A first lesson in about 30 minutes:** spend five minutes setting up the board together; then fifteen going through the pieces on the sheet one at a time, putting each on the board and moving it around; finish with ten minutes of pawn wars — pawns only, first to the far side wins. Save the special rules for the next session, when the moves are already familiar and there's room for castling, en passant and promotion.",
          }),
          t({
            zh: "**中文学校和双语家庭：**中英文两个版本内容一样，可以一张中文、一张英文对着看，顺便学棋子的中英文叫法；更多术语见[国际象棋术语中英对照](/chess-terms)。",
            en: "**Chinese school and bilingual families:** the English and Chinese versions say the same thing, so you can put them side by side and pick up the pieces' names in both languages; more words are in our [chess terms glossary](/chess-terms).",
          }),
        ],
      },
      {
        id: "tips",
        heading: t({ zh: "打印小提示", en: "Printing tips" }),
        paragraphs: [
          t({
            zh: "纸是 A4 就下载 A4，美国、加拿大常用的 Letter 纸就下载 Letter。速查表只有一页，选「实际大小」或「适合页面」都可以。",
            en: "Pick the A4 file for A4 paper and the Letter file for US Letter. It's a single page, so “actual size” and “fit to page” both work.",
          }),
          t({
            zh: "黑白打印也看得清：蓝点会印成灰点，国际象棋的白子是空心的、黑子是实心的。想让它更耐用，用厚一点的纸或者过塑。",
            en: "Black and white is fine: the blue dots print grey, and chess's white pieces are hollow while black ones are solid. For a sturdier sheet, use card stock or laminate it.",
          }),
        ],
      },
      {
        id: "share",
        heading: t({ zh: "可以分享吗？", en: "Can I share them?" }),
        paragraphs: [
          t({
            zh: "可以。在家里、学校、中文学校和兴趣班都可以免费打印和复印，发给学生和家长；请不要拿去出售。分享时请直接分享这个页面的链接，大家拿到的总是最新版本。规则和[打印资料](/printables#share)页的其他资料一样；有授权方面的问题，请写信到 [york@papergenerals.com](mailto:york@papergenerals.com)。",
            en: "Yes. Print and copy them for free at home, at school, in Chinese school or a club, and hand them out to students and parents — just please don't sell them. When you share, link to this page so everyone gets the latest version. The terms are the same as for everything on our [printables](/printables#share) page; for questions about permission, email [york@papergenerals.com](mailto:york@papergenerals.com).",
          }),
        ],
      },
      {
        id: "next",
        heading: t({ zh: "接下来", en: "What next" }),
        paragraphs: [
          t({
            zh: "速查表在手，就去下一盘：[和电脑下](/ai)有四个难度，可以悔棋、要提示；也可以打印一套[纸棋盘和棋子](/printables)在桌上下。带孩子入门，看[少儿国际象棋入门](/chess-for-kids)和[少儿象棋入门](/xiangqi-for-kids)；想天天练一点，做[每日一题](/puzzles)。",
            en: "Sheet in hand, go and play: [the computer](/ai) has four levels, take-backs and hints, or print a [paper board and pieces](/printables) for the table. Teaching a child? See [chess for kids](/chess-for-kids) and [xiangqi for kids](/xiangqi-for-kids). For a little practice every day, try the [daily puzzles](/puzzles).",
          }),
        ],
      },
    ],
  },
} satisfies Dictionary;

export default cheatSheetPage;
