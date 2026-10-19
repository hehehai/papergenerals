import { type Dictionary, t } from "intlayer";

const aboutPageContent = {
  key: "about-page",
  content: {
    meta: {
      title: t({ zh: "关于", en: "About" }),
      description: t({
        zh: "画在笔记本上的中国象棋和国际象棋——亲手画棋子，发个链接就能和朋友对弈。",
        en: "Chinese chess and chess, doodled on notebook paper — draw your own pieces and play friends with a link.",
      }),
    },
    titlePrefix: t({ zh: "关于", en: "About" }),
    subtitle: t({
      zh: "Paper Generals · 画在笔记本上的中国象棋和国际象棋",
      en: "纸上谈兵 · Chinese chess and chess drawn on notebook paper",
    }),
    intro: t({
      zh: "纸上谈兵是一款画在笔记本纸上的棋：中国象棋和国际象棋都能下。棋盘是铅笔描的格子，棋子是彩色铅笔涂出来的小人——你也可以亲手画一套自己的棋子，然后发一个链接，约朋友来下一盘。",
      en: "Paper Generals is Chinese chess (xiangqi) and chess drawn on a page of a notebook. The board is a grid traced in pencil and the pieces are little colored-pencil characters — you can even draw a whole set yourself, then send a friend a link and play a game.",
    }),
    howTitle: t({ zh: "怎么玩", en: "How to play" }),
    how: {
      friendsTitle: t({ zh: "约朋友下一盘", en: "Play a friend" }),
      friendsText: t({
        zh: "开个房间、把链接或房间号发给朋友，点开就能坐下对弈；也可以从房间列表里挑一个等人的房间。",
        en: "Open a room and send your friend the link or the room code — one tap and they’re sitting across the board. Or pick a waiting room from the room list.",
      }),
      drawTitle: t({ zh: "画自己的棋子", en: "Draw your own pieces" }),
      drawText: t({
        zh: "在棋子工坊里亲手画出帅、仕、相、马、车、炮、兵，还有国际象棋的后，下棋时它们就站在棋盘上。",
        en: "In the Workshop you can draw every piece — general, advisor, elephant, horse, chariot, cannon and soldier, plus the chess queen — and they stand on the board when you play.",
      }),
      computerTitle: t({ zh: "和电脑练练", en: "Practice with the computer" }),
      computerText: t({
        zh: "没人陪的时候，就和电脑下一盘；登录后，每一盘的胜负都会记进战绩里。",
        en: "Nobody around? Play the computer. Log in and every win and loss goes into your record.",
      }),
    },
    note: t({
      zh: "有问题或建议？欢迎写张小纸条告诉我们 ✎",
      en: "Questions or ideas? Pass us a little note ✎",
    }),
    feedback: t({ zh: "意见反馈", en: "Send feedback" }),
  },
} satisfies Dictionary;

export default aboutPageContent;
