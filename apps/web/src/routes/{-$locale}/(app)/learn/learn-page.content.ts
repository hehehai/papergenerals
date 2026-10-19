import { type Dictionary, t } from "intlayer";

/** Meta of /learn (pick a game) and /learn/<game> (the lessons). */
const learnPageContent = {
  key: "learn-page",
  content: {
    meta: {
      title: t({ zh: "学下棋", en: "Learn to play" }),
      description: t({
        zh: "新手教程：两位小老师一步一步教你中国象棋和国际象棋，每一步都有配音、练习和小测验，最后和教学电脑下一盘拿毕业证书。",
        en: "Lessons for beginners: two little teachers show you Xiangqi and chess step by step, with voices, practice and quizzes, then a real game for your certificate.",
      }),
    },
    xiangqi: {
      title: t({ zh: "中国象棋新手教程", en: "Learn Xiangqi" }),
      description: t({
        zh: "认识棋盘和七种棋子，学会将军、将死，做一步杀小练习，最后和教学电脑下一盘拿毕业证书。",
        en: "Meet the board and the seven pieces, learn check and checkmate, solve mate-in-one puzzles and win a game for your certificate.",
      }),
    },
    chess: {
      title: t({ zh: "国际象棋新手教程", en: "Learn chess" }),
      description: t({
        zh: "认识棋盘和六种棋子，学会王车易位、吃过路兵、升变、将军和将死，分清逼和，做一步杀小练习，最后和教学电脑下一盘拿毕业证书。",
        en: "Meet the board and the six pieces, learn castling, en passant, promotion, check, checkmate and stalemate, solve mate-in-one puzzles and win a game for your certificate.",
      }),
    },
  },
} satisfies Dictionary;

export default learnPageContent;
