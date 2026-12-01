import { type Dictionary, insert, t } from "intlayer";

/**
 * /printables 打印资料 (docs/内容页开发.md §9): the page's words. Every
 * printable of src/content/printables.ts has an entry in `items` (its id;
 * certificates once per game, the file is picked by the page's language).
 * What is printed on the sheets: print-sheets.tsx. Draft, to be reviewed
 * (threads/9.md 人工审阅清单).
 */
const printablesPage = {
  key: "printables-page",
  content: {
    meta: {
      title: t({
        zh: "免费打印下载：象棋纸棋盘 PDF、棋子与涂色页",
        en: "Free printable xiangqi & chess boards",
      }),
      description: t({
        zh: "免费下载打印（列印）PDF：中国象棋和国际象棋纸棋盘与棋子、春节版纸象棋、涂色页、空白模板和证书，A4 和 Letter 尺寸都有。",
        en: "Free PDFs: printable xiangqi and chess boards and pieces, a Lunar New Year set, chess coloring pages, blank templates and kids' certificates. A4 or Letter.",
      }),
      ogAlt: t({
        zh: "纸上谈兵打印资料：纸棋盘、棋子、涂色页和证书",
        en: "Paper Generals printables: boards, pieces, coloring pages and certificates",
      }),
    },
    crumb: t({ zh: "打印资料", en: "Printables" }),
    title: t({ zh: "免费打印资料", en: "Free Printables" }),
    lead: t({
      zh: "PDF 免费下载打印（台湾、香港称列印），剪一剪就能下：中国象棋和国际象棋的**纸棋盘和棋子**、春节版纸象棋、**涂色页**、**空白棋子模板**和可以写名字的**证书**。全部免费，A4 和 Letter（美国信纸）两种尺寸，适合在家和中文学校、课堂里用。",
      en: "Print, cut and play: **paper boards and pieces** for xiangqi (Chinese chess) and chess, a Lunar New Year set, **coloring pages**, **blank piece templates** and **certificates** with a space for a name. All free, in A4 and US Letter, for home and the classroom.",
    }),
    toc: t({ zh: "有哪些资料", en: "What's here" }),
    kinds: {
      play: t({
        zh: "纸棋盘和棋子（PDF 下载 / 列印）",
        en: "Boards and pieces",
      }),
      coloring: t({ zh: "涂色页", en: "Coloring pages" }),
      template: t({ zh: "空白模板", en: "Templates" }),
      certificate: t({ zh: "证书", en: "Certificates" }),
      reference: t({ zh: "一页纸速查表", en: "Cheat sheets" }),
    },
    moreAbout: t({
      zh: "怎么用、印了什么：看[速查表介绍页](/printables/chess-cheat-sheet)。",
      en: "What's on them and how to use them: see the [cheat sheet page](/printables/chess-cheat-sheet).",
    }),
    download: t({ zh: "下载 PDF", en: "Download PDF" }),
    a4: t({ zh: "A4", en: "A4" }),
    letter: t({ zh: "Letter（美国信纸）", en: "US Letter" }),
    pages: insert(t({ zh: "{{n}} 页", en: "{{n}} pages" })),
    onePage: t({ zh: "1 页", en: "1 page" }),
    size: insert(t({ zh: "{{kb}} KB", en: "{{kb}} KB" })),
    otherLanguage: t({ zh: "English version", en: "中文版" }),
    preview: insert(t({ zh: "预览：{{name}}", en: "Preview: {{name}}" })),
    items: {
      "xiangqi-print-and-play": {
        name: t({
          zh: "中国象棋纸棋盘和棋子",
          en: "Printable xiangqi board and pieces",
        }),
        text: t({
          zh: "3 页：一张棋盘（淡淡的圆圈标出每个棋子开局站在哪里），一张经典棋子，一张「森林套装」角色棋子。棋子下面印着每种棋子怎么走。",
          en: "Three pages: a board (faint circles show where every piece starts), a sheet of classic pieces and a sheet of Forest Friends character pieces. Under the pieces, a reminder of how each one moves.",
        }),
      },
      "chess-print-and-play": {
        name: t({
          zh: "国际象棋纸棋盘和棋子",
          en: "Printable chess board and pieces",
        }),
        text: t({
          zh: "3 页：8×8 的棋盘（开局位置用淡淡的棋子标出），一张经典棋子，一张「森林套装」角色棋子，每个角色棋子角上有小图标告诉你它是哪个子。",
          en: "Three pages: an 8×8 board with the starting squares faintly marked, a sheet of classic pieces and a sheet of Forest Friends pieces, each with a little badge so you know which piece it is.",
        }),
      },
      "xiangqi-lunar-new-year": {
        name: t({
          zh: "春节版纸象棋",
          en: "Lunar New Year xiangqi set",
        }),
        text: t({
          zh: "2 页：河上挂着灯笼和福字的棋盘，加一套戴上春节装扮的「古风小将」棋子。春节活动见[春节和孩子下象棋](/lunar-new-year)。",
          en: "Two pages: a board with a lantern and a “fu” sign on the river, and the Little Warriors pieces dressed for the New Year. Ideas for the holiday are on our [Lunar New Year page](/lunar-new-year).",
        }),
      },
      "coloring-xiangqi": {
        name: t({
          zh: "涂色页：古风小将（中国象棋）",
          en: "Coloring page: Little Warriors (xiangqi)",
        }),
        text: t({
          zh: "大将军、谋士、文官、战马、战车、投石机和小兵七个角色的线稿，每个旁边写着它是哪个棋子，还有一格留给孩子画自己的。",
          en: "Line art of the seven Little Warriors — General, Strategist, Minister, Warhorse, War Chariot, Catapult and Little Soldier — each labelled with its piece, plus an empty box to draw your own.",
        }),
      },
      "coloring-chess": {
        name: t({
          zh: "涂色页：恐龙乐园（国际象棋）",
          en: "Chess coloring page: Dino Park",
        }),
        text: t({
          zh: "国际象棋六种棋子的恐龙角色线稿：王、后、车、象、马、兵。",
          en: "The six chess pieces as dinosaurs, ready to color: king, queen, rook, bishop, knight and pawn.",
        }),
      },
      "blank-pieces": {
        name: t({
          zh: "空白棋子模板",
          en: "Blank piece templates",
        }),
        text: t({
          zh: "3 页：中国象棋和国际象棋的空白棋子（和打印的棋盘一样大，每个圆圈下面写着该画哪个子），再加一页大圆圈，画大一点，方便拍照放进棋子工坊。",
          en: "Three pages: blank xiangqi and chess pieces (the same size as the printed boards, each labelled with the piece to draw), plus a page of big circles for drawings you want to photograph for the Piece Workshop.",
        }),
      },
      "chess-cheat-sheet": {
        name: t({
          zh: "国际象棋一页纸速查表",
          en: "Chess cheat sheet",
        }),
        text: t({
          zh: "1 页：六种棋子怎么走（每个配一张小棋盘图）、各值几分，还有王车易位、吃过路兵、升变、和棋这些要记住的规则。中英文各一份。",
          en: "One page: how the six pieces move (each with a little board), what they're worth, and the rules to remember — castling, en passant, promotion, draws. In English and Chinese.",
        }),
      },
      "xiangqi-cheat-sheet": {
        name: t({
          zh: "中国象棋一页纸速查表",
          en: "Xiangqi cheat sheet",
        }),
        text: t({
          zh: "1 页：七种棋子怎么走（蹩马腿、塞象眼、炮架都画出来了）、各值几分，还有将帅不能见面、困毙算输这些要记住的规则。中英文各一份。",
          en: "One page: how the seven xiangqi pieces move (blocked horses and elephants and the cannon's screen are drawn in), what they're worth, and the rules to remember. In English and Chinese.",
        }),
      },
      "certificate-xiangqi": {
        name: t({
          zh: "证书：中国象棋",
          en: "Xiangqi certificate for kids",
        }),
        text: t({
          zh: "手绘彩虹证书，写上名字、日期，由老师或家长签名：学会了七种棋子的走法，懂得将军和将死，还下了一盘棋。横版 1 页。",
          en: "A hand-drawn rainbow certificate with spaces for a name, a date and a teacher's or parent's signature: “knows how all seven pieces move, how to give check and checkmate, and played a game”. One landscape page.",
        }),
      },
      "certificate-chess": {
        name: t({
          zh: "证书：国际象棋",
          en: "Chess certificate for kids",
        }),
        text: t({
          zh: "和象棋证书一样的手绘彩虹证书，写的是国际象棋的六种棋子。在网站上学完课程、赢了毕业实战，也会得到一张电子毕业证书。",
          en: "The same rainbow certificate for chess's six pieces. Children who finish our online course and win the graduation game also get a certificate on screen, ready to save.",
        }),
      },
    },
    sections: [
      {
        id: "tips",
        heading: t({ zh: "打印小提示", en: "Printing tips" }),
        paragraphs: [
          t({
            zh: "打印时选**「实际大小」或 100%**，不要选「适合页面」，这样棋子和棋盘才对得上。纸是 A4 就下载 A4，美国、加拿大常用的 Letter 纸就下载 Letter。",
            en: "Print at **actual size (100%)**, not “fit to page”, so the pieces match the board. Pick the A4 file for A4 paper and the Letter file for US Letter.",
          }),
          t({
            zh: "棋子用厚一点的纸（卡纸）打印更结实；也可以剪下来贴在硬纸板、瓶盖或者旧的围棋子、硬币上。只有黑白打印机的话：国际象棋的白子是空心的、黑子是实心的，一眼能分清；象棋两边的车、马、炮是同一个字，可以给一方涂上颜色。",
            en: "Card stock makes sturdier pieces, or glue them onto cardboard, bottle caps, old Go stones or coins. Printing in black and white? Chess is fine (White's pieces are hollow, Black's solid), but in xiangqi both sides' Chariots, Horses and Cannons share a character, so color one side in.",
          }),
          t({
            zh: "还不会下？跟着[中国象棋课程](/learn/xiangqi)或[国际象棋课程](/learn/chess)学，规则也可以看[中国象棋规则](/rules/xiangqi)和[国际象棋规则](/rules/chess)。下纸棋之余，也可以和[电脑](/ai)练一盘。",
            en: "New to the game? Follow the [xiangqi lessons](/learn/xiangqi) or the [chess lessons](/learn/chess), or read the [xiangqi rules](/rules/xiangqi) and [chess rules](/rules/chess). Between paper games, practise against the [computer](/ai).",
          }),
        ],
      },
      {
        id: "workshop",
        heading: t({
          zh: "画好的棋子，放进棋子工坊",
          en: "From paper to the Piece Workshop",
        }),
        paragraphs: [
          t({
            zh: "在空白模板上画好棋子以后，拍一张照片。打开[棋子工坊](/workshop)，选一个棋子，点「＋ 添加图片」把照片放进去（PNG、JPEG 或 WebP，每张不超过 10 MB），裁一裁、擦掉背景，再用画笔接着画。保存以后，和朋友下棋时对手也能看到这个棋子。",
            en: "Once a piece is drawn on the template, take a photo. Open the [Piece Workshop](/workshop), choose a piece and tap “+ Add image” to bring the photo in (PNG, JPEG or WebP, up to 10 MB each); crop it, erase the background and keep drawing. After you save, your opponent sees that piece when you play together.",
          }),
          t({
            zh: "保存时图片会上传到网站，请不要用孩子的脸或能认出身份的照片。更多见[家长指南](/for-parents)。",
            en: "Saving uploads the picture to the site, so please don't use photos of your child's face or anything that identifies them. More in our [parents' guide](/for-parents).",
          }),
        ],
      },
      {
        id: "share",
        heading: t({ zh: "可以分享吗？", en: "Can I share them?" }),
        paragraphs: [
          t({
            zh: "可以。在家里、学校、中文学校和兴趣班都可以免费打印和复印，发给学生和家长。分享的时候，请直接分享这个页面的链接，这样大家拿到的总是最新的版本。请不要拿去出售。棋子的图案都是纸上谈兵自己画的，字体是开源字体（SIL OFL）。想用在别的地方，或者有授权方面的问题，请写信到 [york@papergenerals.com](mailto:york@papergenerals.com)。棋子是森林套装的那几页，棋子图案本身采用 CC BY 4.0，可以另外[免费下载](/pieces)；PDF 本身仍按上面的规则。",
            en: "Yes. Print and copy them for free at home, at school, in Chinese school or a club, and hand them out to students and parents. When you share, please link to this page so everyone gets the latest version. Please don't sell them. The piece art is drawn by Paper Generals itself and the fonts are open-source (SIL OFL). For any other use, or questions about permission, email [york@papergenerals.com](mailto:york@papergenerals.com). Where the sheets use the Forest Friends pieces, the pieces themselves are CC BY 4.0 and [free to download](/pieces); the PDFs themselves follow the terms above.",
          }),
        ],
      },
    ],
  },
} satisfies Dictionary;

export default printablesPage;
