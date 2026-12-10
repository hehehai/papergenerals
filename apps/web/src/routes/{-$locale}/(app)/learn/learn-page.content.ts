import { type Dictionary, t } from "intlayer";

/** Meta of /learn (pick a game) and /learn/<game> (the lessons). */
const learnPageContent = {
  key: "learn-page",
  content: {
    meta: {
      title: t({
        zh: "学下棋：象棋和国际象棋新手教程",
        en: "Learn to play chess & xiangqi",
        ja: "チェス＆シャンチー入門講座",
      }),
      description: t({
        zh: "新手教程：两位小老师一步一步教你中国象棋和国际象棋，每一步都有配音、练习和小测验，最后和教学电脑下一盘拿毕业证书。",
        en: "Lessons for beginners: two little teachers show you chess and xiangqi step by step, with voices, practice and quizzes, then a real game for your certificate.",
        ja: "チェスとシャンチーのルールを学ぶ入門レッスン。2人の小さな先生と一緒に、音声ガイド・練習問題・クイズで基礎を身につけ、最後はAI対戦で修了証をもらえます。",
      }),
      ogAlt: t({
        zh: "纸上谈兵新手教程：两位小老师豆豆和米粒一步一步教你下棋",
        en: "Paper Generals lessons: little teachers Doudou and Mili show you how to play",
        ja: "Paper Generals の入門レッスン：小さな先生ドウドウとミリが1歩ずつ教えます",
      }),
    },
    /** Breadcrumbs (structured data of /learn/<game>). */
    crumbs: {
      home: t({ zh: "首页", en: "Home", ja: "ホーム" }),
      learn: t({ zh: "学下棋", en: "Learn", ja: "ルールを学ぶ" }),
    },
    xiangqi: {
      title: t({
        zh: "中国象棋新手教程",
        en: "Learn Xiangqi (Chinese chess)",
        ja: "シャンチー入門レッスン",
      }),
      description: t({
        zh: "认识棋盘和帅、仕、相、马、车、炮、兵七种棋子，学会马走日、蹩马腿、炮隔子吃，再学将军、将死和困毙，做一步杀小练习，最后和教学电脑下一盘拿毕业证书。",
        en: "Meet the board and the seven pieces, learn check and checkmate, solve mate-in-one puzzles and win a game for your certificate.",
        ja: "盤面と7種類の駒の動き、馬や砲のルール、王手・詰みを基礎から学習。1手詰みの練習を経て、最後は練習用AIに勝って修了証をもらいましょう。",
      }),
    },
    chess: {
      title: t({
        zh: "国际象棋新手教程",
        en: "Learn chess for beginners",
        ja: "チェス入門レッスン",
      }),
      description: t({
        zh: "认识棋盘和六种棋子，学会王车易位、吃过路兵、升变、将军和将死，分清逼和，做一步杀小练习，最后和教学电脑下一盘拿毕业证书。",
        en: "Meet the board and the six pieces, learn castling, en passant, promotion, check, checkmate and stalemate, then win a game for your certificate.",
        ja: "盤面と6種類の駒の動きから、キャスリング・アンパッサン・プロモーション、チェックメイトとステイルメイトまで丁寧に解説。最後は練習用AIに勝って修了証をゲット！",
      }),
    },
  },
} satisfies Dictionary;

export default learnPageContent;
