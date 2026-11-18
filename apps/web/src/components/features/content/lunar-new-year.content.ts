import { type Dictionary, t } from "intlayer";

/**
 * /lunar-new-year 春节和孩子下象棋 (docs/内容页开发.md): family and classroom
 * activities. Facts and their sources: 2027-02-06 (Saturday), Year of the
 * Goat — Wikipedia 「Chinese New Year」; 楚河汉界 — Wikipedia 「Xiangqi」
 * (Cultural references) and 「鸿沟」 (前 203 年以鸿沟为界); 纸上谈兵 —
 * 《史记·廉颇蔺相如列传》 via Wikipedia 「赵括」. No new art: the Little
 * Warriors set with the existing 春节 dress-up theme. Draft, to be
 * reviewed (threads/9.md 人工审阅清单).
 */
const lunarNewYearPage = {
  key: "lunar-new-year-page",
  content: {
    meta: {
      title: t({
        zh: "春节和孩子下象棋：家庭和中文学校活动",
        en: "Lunar New Year xiangqi activities for kids",
      }),
      description: t({
        zh: "2027 年春节是 2 月 6 日（羊年）。和远方的家人在线下一盘象棋、打印春节纸象棋、画自己的生肖棋子，附 30–45 分钟中文学校课堂流程。",
        en: "Lunar New Year 2027 is February 6 (Year of the Goat). Play xiangqi with family far away, print a paper set, hear its stories, plus a 30–45 minute class plan.",
      }),
      ogAlt: t({
        zh: "春节和孩子下象棋：家庭活动和课堂活动",
        en: "Lunar New Year xiangqi activities for families and classrooms",
      }),
    },
    title: t({
      zh: "春节和孩子下象棋",
      en: "Lunar New Year with Xiangqi: Activities for Kids",
    }),
    lead: t({
      zh: "**2027 年的春节是 2 月 6 日，星期六，羊年。**过年一家人聚在一起（或者隔着时差在视频里见面），正好下一盘象棋。这一页有四个在家就能做的活动，还有一份给中文学校老师的 30–45 分钟课堂流程。用到的东西都是免费的：网站不用注册，打印资料直接下载。",
      en: "**Lunar New Year 2027 falls on Saturday, February 6 — the start of the Year of the Goat.** Xiangqi (Chinese chess) is a lovely thing to share at New Year, whether the family is around one table or spread across time zones. Here are four activities for home and a 30–45 minute plan for teachers. Everything is free: no accounts, and the printables download straight away.",
    }),
    when: {
      heading: t({
        zh: "2027 年春节是哪一天？",
        en: "When is Lunar New Year 2027?",
      }),
      paragraphs: [
        t({
          zh: "农历正月初一是公历 **2027 年 2 月 6 日（星期六）**，这一年是**羊年**（丁未年）。春节的日子每年都不一样：2026 年是 2 月 17 日（马年），2028 年是 1 月 26 日（猴年）。（来源：[维基百科「春节」](https://zh.wikipedia.org/wiki/%E6%98%A5%E8%8A%82)、英文维基百科[「Chinese New Year」](https://en.wikipedia.org/wiki/Chinese_New_Year)）",
          en: "The first day of the first lunar month is **Saturday, February 6, 2027**, the start of the **Year of the Goat** (also called the Sheep or Ram). The date moves every year: in 2026 it was February 17 (Horse), in 2028 it will be January 26 (Monkey). (Source: [Wikipedia, “Chinese New Year”](https://en.wikipedia.org/wiki/Chinese_New_Year); in Chinese, [“Spring Festival”](https://zh.wikipedia.org/wiki/%E6%98%A5%E8%8A%82))",
        }),
      ],
    },
    figure: {
      alt: t({
        zh: "中国象棋的开局局面，棋盘中间的河上写着「楚河」「汉界」",
        en: "The xiangqi starting position, with the river across the middle of the board",
      }),
      caption: t({
        zh: "棋盘中间的河，常写着「楚河 汉界」",
        en: "The river in the middle is often labelled “Chu River, Han Border”",
      }),
    },
    activities: {
      heading: t({ zh: "四个家庭活动", en: "Four activities for home" }),
      items: [
        {
          id: "remote",
          title: t({
            zh: "1. 和远方的家人下一盘",
            en: "1. Play a game with family far away",
          }),
          paragraphs: [
            t({
              zh: "在[首页](/)点「创建房间」，棋种选中国象棋，计时选「不限时」，再把**「公开到房间列表」关掉**。然后把链接、房间号或二维码用微信发给爷爷奶奶，他们打开链接就坐到了你对面，不用注册、不用下载。",
              en: "On the [home page](/) choose “New room”, pick xiangqi, set the clock to “No clock”, and **switch off “Show in the room list”**. Then send the link, room code or QR code to grandma and grandpa. They open it and sit down opposite you: no sign-up, nothing to install.",
            }),
            t({
              zh: "爷爷奶奶的浏览器是中文，看到的就是中文页面；孩子用英文页面也没关系，快捷短语（「你好！」「好棋！」）会按各自的语言显示。在微信里打不开，就点右上角选「在浏览器打开」；国内网速可能慢一点。可以一边视频通话一边下。房间的安全设置见[家长指南](/for-parents)。",
              en: "If their browser is in Chinese they get the site in Chinese, while your child can stay on English; quick phrases like “Hi!” and “Nice move!” show up in each player's own language. If the link won't open inside WeChat, tap the menu at the top right and choose “Open in browser”; the site may load a little slower in mainland China. Keep a video call open next to the board. Room safety settings are explained in our [parents' guide](/for-parents).",
            }),
          ],
        },
        {
          id: "print",
          title: t({
            zh: "2. 打印一套春节纸象棋",
            en: "2. Print a New Year paper set",
          }),
          paragraphs: [
            t({
              zh: "[打印资料](/printables)里有一套**春节版纸象棋**：棋盘的河上挂着灯笼和福字，棋子是「古风小将」套装戴上春节装扮（现成的套装和贴纸，网站里的棋子工坊也能用）。A4 和 Letter 两种纸都有，剪下来贴在硬纸板或瓶盖上就能下。",
              en: "Our [printables](/printables) include a **New Year paper set**: a board with a lantern and a “fu” (good fortune) sign on the river, and pieces from the Little Warriors set dressed up for the New Year — the same set and stickers you can use in the Piece Workshop. A4 and US Letter; cut them out and glue them onto card or bottle caps.",
            }),
          ],
        },
        {
          id: "draw",
          title: t({
            zh: "3. 画一套自己的生肖棋子",
            en: "3. Draw your own zodiac pieces",
          }),
          paragraphs: [
            t({
              zh: "我们没有现成的羊年棋子——正好让孩子自己画：帅可以是一只戴红围巾的小羊，兵可以是一串鞭炮。在[棋子工坊](/workshop)里一笔一笔画，或者先画在纸上（[空白棋子模板](/printables)），拍张照片，在工坊里点「添加图片」放进棋子。",
              en: "We don't have a Year of the Goat set — so let your child make one: a little goat in a red scarf as the General, a string of firecrackers as the Soldiers. Draw straight in the [Piece Workshop](/workshop), or draw on paper first (there's a [blank piece template](/printables)), take a photo and add it to a piece with “+ Add image”.",
            }),
            t({
              zh: "工坊的「装饰 & 套装」里有**一键装扮「春节」**，会给每个棋子戴上灯笼、红包、福字、鞭炮这些贴纸。画好以后，下棋时对手也能看到你的棋子。",
              en: "Under “Decorate & sets”, the **Lunar New Year dress-up theme** puts lanterns, red envelopes, “fu” signs and firecrackers on every piece in one tap. When you play a room game, your opponent sees your pieces too.",
            }),
          ],
        },
        {
          id: "stories",
          title: t({
            zh: "4. 讲两个和象棋有关的故事",
            en: "4. Tell two stories behind the game",
          }),
          paragraphs: [
            t({
              zh: "**楚河汉界。**两千多年前，项羽的楚国和刘邦的汉国争天下。公元前 203 年，双方约定以一条叫「鸿沟」的运河为界，西边归汉、东边归楚（鸿沟在今天的河南荥阳一带）。后来刘邦打赢了，建立了汉朝。象棋棋盘中间的河常写着「楚河 汉界」，说的就是这段故事。象棋比这晚得多才定型，这几个字是后人借来的（象棋是怎么一步步定型的，见[中国象棋的历史](/history-of-xiangqi)）。（来源：[维基百科「鸿沟」](https://zh.wikipedia.org/wiki/%E9%B8%BF%E6%B2%9F)，英文维基百科[「Chu–Han Contention」](https://en.wikipedia.org/wiki/Chu%E2%80%93Han_Contention)、[「Xiangqi」](https://en.wikipedia.org/wiki/Xiangqi)）",
              en: "**The river.** Over two thousand years ago, two rivals fought for China: Xiang Yu of Chu and Liu Bang of Han. In 203 BC they agreed to split the land along a canal called the Hong Canal, near today's Xingyang in Henan — the west for Han, the east for Chu. Liu Bang won in the end and founded the Han dynasty. That is why the river across a xiangqi board is often labelled 楚河 汉界, “Chu River, Han Border”. The game itself took its final shape much later; the words were borrowed from the story (how it took shape is told in [the history of xiangqi](/history-of-xiangqi)). (Sources: Wikipedia, [“Chu–Han Contention”](https://en.wikipedia.org/wiki/Chu%E2%80%93Han_Contention) and [“Xiangqi”](https://en.wikipedia.org/wiki/Xiangqi); Chinese Wikipedia, [“Hong Canal”](https://zh.wikipedia.org/wiki/%E9%B8%BF%E6%B2%9F))",
            }),
            t({
              zh: "**纸上谈兵。**战国时，赵国将军赵括从小熟读兵书，谈起打仗头头是道，却没有实战经验。公元前 260 年的长平之战，他代替老将廉颇领兵，结果大败。后人就用「纸上谈兵」说只会讲道理、不会做事。（来源：《史记·廉颇蔺相如列传》，见维基百科[「赵括」](https://zh.wikipedia.org/wiki/%E8%B5%B5%E6%8B%AC)、英文维基百科[「Zhao Kuo」](https://en.wikipedia.org/wiki/Zhao_Kuo)）我们网站的名字就是这个成语——不过在这里，纸上谈兵是件好事：在纸上画的棋盘上，想怎么谈兵都行。",
              en: "**“Fighting on paper.”** In the Warring States period, a young general named Zhao Kuo had read every book about war and could talk battles brilliantly, but had no real experience of battle. Sent to replace a veteran at the Battle of Changping in 260 BC, he lost badly. Ever since, 纸上谈兵 (“discussing war on paper”) has meant all theory and no practice. (Source: Records of the Grand Historian, via [Wikipedia, “Zhao Kuo”](https://en.wikipedia.org/wiki/Zhao_Kuo); in Chinese, [“Zhao Kuo”](https://zh.wikipedia.org/wiki/%E8%B5%B5%E6%8B%AC)) It's also our site's Chinese name — though here, fighting on paper is exactly the point.",
            }),
          ],
        },
      ],
    },
    classroom: {
      heading: t({
        zh: "中文学校课堂活动（30–45 分钟）",
        en: "A classroom plan (30–45 minutes)",
      }),
      intro: t({
        zh: "适合 6–12 岁、刚接触象棋的学生，两人一组。时间可以按班级调整；低年级可以把「下一盘」换成涂色。",
        en: "For beginners aged about 6–12, working in pairs. Adjust the timings to your class; younger groups can swap “Play a game” for coloring.",
      }),
      prep: {
        title: t({ zh: "课前准备", en: "Before the lesson" }),
        items: [
          t({
            zh: "每两人一套[纸象棋](/printables)（棋盘一张、棋子一张，提前剪好，或者上课一起剪）",
            en: "One [paper xiangqi set](/printables) per pair (a board and a sheet of pieces), cut out in advance or together in class",
          }),
          t({
            zh: "涂色页（古风小将）和空白棋子模板，给先做完的孩子",
            en: "Coloring pages (Little Warriors) and the blank piece template for early finishers",
          }),
          t({
            zh: "可以投影的电脑：打开[中国象棋课程](/learn/xiangqi)，每一步都有配音",
            en: "A projector or big screen with our [xiangqi lessons](/learn/xiangqi) open; every step is read aloud",
          }),
          t({
            zh: "打印好的证书（可写名字），每人一张",
            en: "A printed certificate per child (there's a space for the name)",
          }),
        ],
      },
      steps: [
        {
          time: t({ zh: "0–5 分钟", en: "0–5 min" }),
          title: t({
            zh: "开场：春节和楚河汉界",
            en: "Warm-up: New Year and the river",
          }),
          text: t({
            zh: "问问孩子今年是什么年（羊年），再把棋盘拿出来，讲上面「楚河汉界」的故事：河这边是楚，那边是汉。",
            en: "Ask which animal year is starting (the Goat), then hand out the boards and tell the story of the river: Chu on one side, Han on the other.",
          }),
        },
        {
          time: t({ zh: "5–15 分钟", en: "5–15 min" }),
          title: t({ zh: "认识七种棋子", en: "Meet the seven pieces" }),
          text: t({
            zh: "一个一个摆：帅、仕、相、马、车、炮、兵。顺便认字——黑方有几个字不一样：将、士、象、卒；「车」在象棋里一般读 jū。让孩子照着棋盘上的淡圆圈把棋子摆好。",
            en: "Set them out one by one: General, Advisor, Elephant, Horse, Chariot, Cannon, Soldier. Show the character on each (车 is the Chariot, 马 the Horse); a few of Black's are different: 将, 士, 象, 卒. Pairs then set up their boards using the faint circles printed on them.",
          }),
        },
        {
          time: t({ zh: "15–25 分钟", en: "15–25 min" }),
          title: t({ zh: "走法小游戏", en: "Movement mini-games" }),
          text: t({
            zh: "「兵卒赛跑」：每人只摆五个兵（帅可以不摆），轮流走，兵怎么走就怎么吃。谁先让一个兵走到对方最后一条线谁赢。再试「马走日」：摆一个马，数一数它能跳到几个点，找一找被蹩住的马腿。",
            en: "“Soldier race”: each side gets only its five Soldiers (leave the Generals out); take turns, and Soldiers capture the way they move. The first Soldier to reach the other side's last line wins. Then “Horse hop”: put one Horse on the board, count the points it can reach, and find a blocked leg.",
          }),
        },
        {
          time: t({ zh: "25–40 分钟", en: "25–40 min" }),
          title: t({ zh: "下一盘", en: "Play a game" }),
          text: t({
            zh: "两人一组摆好全部棋子，红方先走。老师巡视，提醒「将军」要说出来。下不完没关系，最后一起看看谁吃掉了对方的车。先完成的可以涂色，或者在空白棋子上画自己的生肖棋子。",
            en: "Pairs set up all the pieces; Red moves first. Walk around and remind players to say “check”. Unfinished games are fine — see who captured a Chariot. Early finishers color in, or draw their own zodiac pieces on the blank template.",
          }),
        },
        {
          time: t({ zh: "40–45 分钟", en: "40–45 min" }),
          title: t({ zh: "收尾", en: "Wrap-up" }),
          text: t({
            zh: "发证书，写上名字。告诉孩子：回家可以在纸上谈兵和家人在线下一盘，或者跟着小老师把 19 步课程学完。",
            en: "Hand out the certificates and fill in the names. Suggest a game with family at home on Paper Generals, or finishing the 19-step lessons with the little teachers.",
          }),
        },
      ],
      tips: t({
        zh: "只有 30 分钟？去掉「下一盘」，用「兵卒赛跑」收尾。想讲杀法，可以用[象棋基本杀法](/checkmates/xiangqi)里的题目做全班竞猜。",
        en: "Only 30 minutes? Drop the full game and finish with the Soldier race. For an older group, use a puzzle from our [basic xiangqi checkmates](/checkmates/xiangqi) as a whole-class challenge.",
      }),
    },
    more: {
      heading: t({ zh: "还想多学一点", en: "Keep going" }),
      paragraphs: [
        t({
          zh: "带孩子入门的方法见[少儿象棋入门](/xiangqi-for-kids)，完整的规则见[中国象棋规则](/rules/xiangqi)。想和电脑练一练，打开[人机对战](/ai)。也想学国际象棋？先看看[两种棋有什么区别](/xiangqi-vs-chess)。",
          en: "For getting a child started, see [xiangqi for kids](/xiangqi-for-kids); for every rule, the [xiangqi rules](/rules/xiangqi). To practise alone, [play the computer](/ai). Curious about chess as well? Start with [xiangqi vs chess](/xiangqi-vs-chess).",
        }),
      ],
    },
  },
} satisfies Dictionary;

export default lunarNewYearPage;
