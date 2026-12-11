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
        ja: "春節に親子で楽しむシャンチー活動集",
      }),
      description: t({
        zh: "2027 年春节是 2 月 6 日（羊年）。和远方的家人在线下一盘象棋、打印春节纸象棋、画自己的生肖棋子，附 30–45 分钟中文学校课堂流程。",
        en: "Lunar New Year 2027 is February 6 (Year of the Goat). Play xiangqi with family far away, print a paper set, hear its stories, plus a 30–45 minute class plan.",
        ja: "2027年の春節は2月6日（未年）。離れた家族とのオンライン対局、春節版紙シャンチー印刷、干支の駒づくり、30〜45分の教室プランを無料教材つきで紹介。",
      }),
      ogAlt: t({
        zh: "春节和孩子下象棋：家庭活动和课堂活动",
        en: "Lunar New Year xiangqi activities for families and classrooms",
        ja: "春節に親子で楽しむシャンチー：家庭・教室向けアクティビティ",
      }),
    },
    title: t({
      zh: "春节和孩子下象棋",
      en: "Lunar New Year with Xiangqi: Activities for Kids",
      ja: "春節に親子で楽しむシャンチー",
    }),
    lead: t({
      zh: "**2027 年的春节是 2 月 6 日，星期六，羊年。**过年一家人聚在一起（或者隔着时差在视频里见面），正好下一盘象棋。这一页有四个在家就能做的活动，还有一份给中文学校老师的 30–45 分钟课堂流程。用到的东西都是免费的：网站不用注册，打印资料直接下载。",
      en: "**Lunar New Year 2027 falls on Saturday, February 6 — the start of the Year of the Goat.** Xiangqi (Chinese chess) is a lovely thing to share at New Year, whether the family is around one table or spread across time zones. Here are four activities for home and a 30–45 minute plan for teachers. Everything is free: no accounts, and the printables download straight away.",
      ja: "**2027年の春節は2月6日（土）、未（ひつじ）年です。**家族が集まる時期やオンライン帰省にぴったりな4つの家庭向けアクティビティと、30〜45分の教室プランをまとめました。すべて無料・登録不要で使えます。",
    }),
    when: {
      heading: t({
        zh: "2027 年春节是哪一天？",
        en: "When is Lunar New Year 2027?",
        ja: "2027年の春節はいつ？",
      }),
      paragraphs: [
        t({
          zh: "农历正月初一是公历 **2027 年 2 月 6 日（星期六）**，这一年是**羊年**（丁未年）。春节的日子每年都不一样：2026 年是 2 月 17 日（马年），2028 年是 1 月 26 日（猴年）。（来源：[维基百科「春节」](https://zh.wikipedia.org/wiki/%E6%98%A5%E8%8A%82)、英文维基百科[「Chinese New Year」](https://en.wikipedia.org/wiki/Chinese_New_Year)）",
          en: "The first day of the first lunar month is **Saturday, February 6, 2027**, the start of the **Year of the Goat** (also called the Sheep or Ram). The date moves every year: in 2026 it was February 17 (Horse), in 2028 it will be January 26 (Monkey). (Source: [Wikipedia, “Chinese New Year”](https://en.wikipedia.org/wiki/Chinese_New_Year); in Chinese, [“Spring Festival”](https://zh.wikipedia.org/wiki/%E6%98%A5%E8%8A%82))",
          ja: "旧暦の元日は **2027年2月6日（土）**で、**未年**（丁未）の始まりです。春節の日付は毎年変わり、2026年は2月17日（午年）、2028年は1月26日（申年）です。（出典：[Wikipedia「Chinese New Year」](https://en.wikipedia.org/wiki/Chinese_New_Year)／[中国語版「春節」](https://zh.wikipedia.org/wiki/%E6%98%A5%E8%8A%82)）",
        }),
      ],
    },
    figure: {
      alt: t({
        zh: "中国象棋的开局局面，棋盘中间的河上写着「楚河」「汉界」",
        en: "The xiangqi starting position, with the river across the middle of the board",
        ja: "シャンチーの初期配置：盤の中央に「楚河 漢界」の河がある盤面",
      }),
      caption: t({
        zh: "棋盘中间的河，常写着「楚河 汉界」",
        en: "The river in the middle is often labelled “Chu River, Han Border”",
        ja: "盤の中央の河には「楚河 漢界」と書かれるのが定番です",
      }),
    },
    activities: {
      heading: t({
        zh: "四个家庭活动",
        en: "Four activities for home",
        ja: "おうちでできる4つの遊び",
      }),
      items: [
        {
          id: "remote",
          title: t({
            zh: "1. 和远方的家人下一盘",
            en: "1. Play a game with family far away",
            ja: "1. 離れた家族とオンライン対局",
          }),
          paragraphs: [
            t({
              zh: "在[首页](/)点「创建房间」，棋种选中国象棋，计时选「不限时」，再把**「公开到房间列表」关掉**。然后把链接、房间号或二维码用微信发给爷爷奶奶，他们打开链接就坐到了你对面，不用注册、不用下载。",
              en: "On the [home page](/) choose “New room”, pick xiangqi, set the clock to “No clock”, and **switch off “Show in the room list”**. Then send the link, room code or QR code to grandma and grandpa. They open it and sit down opposite you: no sign-up, nothing to install.",
              ja: "[トップページ](/)で「ルームを作る」からシャンチー・時間無制限を選び、**「ルーム一覧に公開する」をオフ**にしてリンクやQRコードを送るだけ。登録やアプリ不要ですぐ対局できます。",
            }),
            t({
              zh: "爷爷奶奶的浏览器是中文，看到的就是中文页面；孩子用英文页面也没关系，快捷短语（「你好！」「好棋！」）会按各自的语言显示。在微信里打不开，就点右上角选「在浏览器打开」；国内网速可能慢一点。可以一边视频通话一边下。房间的安全设置见[家长指南](/for-parents)。",
              en: "If their browser is in Chinese they get the site in Chinese, while your child can stay on English; quick phrases like “Hi!” and “Nice move!” show up in each player's own language. If the link won't open inside WeChat, tap the menu at the top right and choose “Open in browser”; the site may load a little slower in mainland China. Keep a video call open next to the board. Room safety settings are explained in our [parents' guide](/for-parents).",
              ja: "画面や定型文（「こんにちは！」「いい手ですね！」）はそれぞれの言語で表示されるため、日本語・中国語・英語の家族同士でも楽しめます。ビデオ通話をつなぎながら指すのもおすすめです。安全設定は[保護者ガイド](/for-parents)へ。",
            }),
          ],
        },
        {
          id: "print",
          title: t({
            zh: "2. 打印一套春节纸象棋",
            en: "2. Print a New Year paper set",
            ja: "2. 春節版の紙シャンチーを印刷する",
          }),
          paragraphs: [
            t({
              zh: "[打印资料](/printables)里有一套**春节版纸象棋**：棋盘的河上挂着灯笼和福字，棋子是「古风小将」套装戴上春节装扮（现成的套装和贴纸，网站里的棋子工坊也能用）。A4 和 Letter 两种纸都有，剪下来贴在硬纸板或瓶盖上就能下。",
              en: "Our [printables](/printables) include a **New Year paper set**: a board with a lantern and a “fu” (good fortune) sign on the river, and pieces from the Little Warriors set dressed up for the New Year — the same set and stickers you can use in the Piece Workshop. A4 and US Letter; cut them out and glue them onto card or bottle caps.",
              ja: "[無料プリント教材](/printables)に提灯と「福」入りの**春節版紙シャンチー**があります。A4・US Letter対応で、切り抜いて厚紙やペットボトルのキャップに貼ればすぐ遊べます。",
            }),
          ],
        },
        {
          id: "draw",
          title: t({
            zh: "3. 画一套自己的生肖棋子",
            en: "3. Draw your own zodiac pieces",
            ja: "3. 自分の干支（ひつじ年）駒を描く",
          }),
          paragraphs: [
            t({
              zh: "我们没有现成的羊年棋子——正好让孩子自己画：帅可以是一只戴红围巾的小羊，兵可以是一串鞭炮。在[棋子工坊](/workshop)里一笔一笔画，或者先画在纸上（[空白棋子模板](/printables)），拍张照片，在工坊里点「添加图片」放进棋子。",
              en: "We don't have a Year of the Goat set — so let your child make one: a little goat in a red scarf as the General, a string of firecrackers as the Soldiers. Draw straight in the [Piece Workshop](/workshop), or draw on paper first (there's a [blank piece template](/printables)), take a photo and add it to a piece with “+ Add image”.",
              ja: "未年の既製セットはないので、親子で作ってみましょう。赤いマフラーの羊を「帥」にしたり、爆竹を「兵」にしたり。[駒アトリエ](/workshop)で直接描くか、[白紙テンプレート](/printables)に描いて写真で取り込めます。",
            }),
            t({
              zh: "工坊的「装饰 & 套装」里有**一键装扮「春节」**，会给每个棋子戴上灯笼、红包、福字、鞭炮这些贴纸。画好以后，下棋时对手也能看到你的棋子。",
              en: "Under “Decorate & sets”, the **Lunar New Year dress-up theme** puts lanterns, red envelopes, “fu” signs and firecrackers on every piece in one tap. When you play a room game, your opponent sees your pieces too.",
              ja: "アトリエにはワンタップで提灯や紅包・福のスタンプを飾れる春節テーマもあります。保存した駒は対局相手にも表示されます。",
            }),
          ],
        },
        {
          id: "stories",
          title: t({
            zh: "4. 讲两个和象棋有关的故事",
            en: "4. Tell two stories behind the game",
            ja: "4. シャンチーにまつわる2つのお話",
          }),
          paragraphs: [
            t({
              zh: "**楚河汉界。**两千多年前，项羽的楚国和刘邦的汉国争天下。公元前 203 年，双方约定以一条叫「鸿沟」的运河为界，西边归汉、东边归楚（鸿沟在今天的河南荥阳一带）。后来刘邦打赢了，建立了汉朝。象棋棋盘中间的河常写着「楚河 汉界」，说的就是这段故事。象棋比这晚得多才定型，这几个字是后人借来的（象棋是怎么一步步定型的，见[中国象棋的历史](/history-of-xiangqi)）。（来源：[维基百科「鸿沟」](https://zh.wikipedia.org/wiki/%E9%B8%BF%E6%B2%9F)，英文维基百科[「Chu–Han Contention」](https://en.wikipedia.org/wiki/Chu%E2%80%93Han_Contention)、[「Xiangqi」](https://en.wikipedia.org/wiki/Xiangqi)）",
              en: "**The river.** Over two thousand years ago, two rivals fought for China: Xiang Yu of Chu and Liu Bang of Han. In 203 BC they agreed to split the land along a canal called the Hong Canal, near today's Xingyang in Henan — the west for Han, the east for Chu. Liu Bang won in the end and founded the Han dynasty. That is why the river across a xiangqi board is often labelled 楚河 汉界, “Chu River, Han Border”. The game itself took its final shape much later; the words were borrowed from the story (how it took shape is told in [the history of xiangqi](/history-of-xiangqi)). (Sources: Wikipedia, [“Chu–Han Contention”](https://en.wikipedia.org/wiki/Chu%E2%80%93Han_Contention) and [“Xiangqi”](https://en.wikipedia.org/wiki/Xiangqi); Chinese Wikipedia, [“Hong Canal”](https://zh.wikipedia.org/wiki/%E9%B8%BF%E6%B2%9F))",
              ja: "**楚河漢界（そかかんかい）。**紀元前203年、項羽の楚と劉邦の漢が運河「鴻溝」を境に東西を分ける約束をした故事に由来します。シャンチー自体はもっと後に形作られましたが、この有名な故事が盤中央の河に刻まれました。（出典：[Wikipedia「Chu–Han Contention」](https://en.wikipedia.org/wiki/Chu%E2%80%93Han_Contention)／[「Xiangqi」](https://en.wikipedia.org/wiki/Xiangqi)）",
            }),
            t({
              zh: "**纸上谈兵。**战国时，赵国将军赵括从小熟读兵书，谈起打仗头头是道，却没有实战经验。公元前 260 年的长平之战，他代替老将廉颇领兵，结果大败。后人就用「纸上谈兵」说只会讲道理、不会做事。（来源：《史记·廉颇蔺相如列传》，见维基百科[「赵括」](https://zh.wikipedia.org/wiki/%E8%B5%B5%E6%8B%AC)、英文维基百科[「Zhao Kuo」](https://en.wikipedia.org/wiki/Zhao_Kuo)）我们网站的名字就是这个成语——不过在这里，纸上谈兵是件好事：在纸上画的棋盘上，想怎么谈兵都行。",
              en: "**“Fighting on paper.”** In the Warring States period, a young general named Zhao Kuo had read every book about war and could talk battles brilliantly, but had no real experience of battle. Sent to replace a veteran at the Battle of Changping in 260 BC, he lost badly. Ever since, 纸上谈兵 (“discussing war on paper”) has meant all theory and no practice. (Source: Records of the Grand Historian, via [Wikipedia, “Zhao Kuo”](https://en.wikipedia.org/wiki/Zhao_Kuo); in Chinese, [“Zhao Kuo”](https://zh.wikipedia.org/wiki/%E8%B5%B5%E6%8B%AC)) It's also our site's Chinese name — though here, fighting on paper is exactly the point.",
              ja: "**紙上談兵（しじょうだんぺい）。**戦国時代、兵法書だけ読んで実戦経験のなかった趙括が紀元前260年の長平の戦いで大敗した故事（『史記』、[Wikipedia「Zhao Kuo」](https://en.wikipedia.org/wiki/Zhao_Kuo)）から生まれた言葉です。当サイトの中国語名「紙上談兵」・日本語名「紙の上の将軍」は、紙の盤の上なら思う存分作戦を練っていい！という遊び心から名づけました。",
            }),
          ],
        },
      ],
    },
    classroom: {
      heading: t({
        zh: "中文学校课堂活动（30–45 分钟）",
        en: "A classroom plan (30–45 minutes)",
        ja: "教室・文化体験プラン（30〜45分）",
      }),
      intro: t({
        zh: "适合 6–12 岁、刚接触象棋的学生，两人一组。时间可以按班级调整；低年级可以把「下一盘」换成涂色。",
        en: "For beginners aged about 6–12, working in pairs. Adjust the timings to your class; younger groups can swap “Play a game” for coloring.",
        ja: "6〜12歳の初心者向け、2人1組の授業案です。低学年では最後の対局をぬりえに替えても楽しめます。",
      }),
      prep: {
        title: t({ zh: "课前准备", en: "Before the lesson", ja: "事前準備" }),
        items: [
          t({
            zh: "每两人一套[纸象棋](/printables)（棋盘一张、棋子一张，提前剪好，或者上课一起剪）",
            en: "One [paper xiangqi set](/printables) per pair (a board and a sheet of pieces), cut out in advance or together in class",
            ja: "2人に1セットの[紙シャンチー](/printables)（事前に切るか授業で一緒に切ります）",
          }),
          t({
            zh: "涂色页（古风小将）和空白棋子模板，给先做完的孩子",
            en: "Coloring pages (Little Warriors) and the blank piece template for early finishers",
            ja: "早く終わった子向けのぬりえ・白紙テンプレート",
          }),
          t({
            zh: "可以投影的电脑：打开[中国象棋课程](/learn/xiangqi)，每一步都有配音",
            en: "A projector or big screen with our [xiangqi lessons](/learn/xiangqi) open; every step is read aloud",
            ja: "投影できるPC：[シャンチー入門レッスン](/learn/xiangqi)を表示",
          }),
          t({
            zh: "打印好的证书（可写名字），每人一张",
            en: "A printed certificate per child (there's a space for the name)",
            ja: "人数分の印刷済み表彰状",
          }),
        ],
      },
      steps: [
        {
          time: t({ zh: "0–5 分钟", en: "0–5 min", ja: "0〜5分" }),
          title: t({
            zh: "开场：春节和楚河汉界",
            en: "Warm-up: New Year and the river",
            ja: "導入：春節と楚河漢界",
          }),
          text: t({
            zh: "问问孩子今年是什么年（羊年），再把棋盘拿出来，讲上面「楚河汉界」的故事：河这边是楚，那边是汉。",
            en: "Ask which animal year is starting (the Goat), then hand out the boards and tell the story of the river: Chu on one side, Han on the other.",
            ja: "今年の干支（未年）を話題にしながら盤を配り、中央の「楚河漢界」のお話を紹介します。",
          }),
        },
        {
          time: t({ zh: "5–15 分钟", en: "5–15 min", ja: "5〜15分" }),
          title: t({
            zh: "认识七种棋子",
            en: "Meet the seven pieces",
            ja: "7種類の駒を知る",
          }),
          text: t({
            zh: "一个一个摆：帅、仕、相、马、车、炮、兵。顺便认字——黑方有几个字不一样：将、士、象、卒；「车」在象棋里一般读 jū。让孩子照着棋盘上的淡圆圈把棋子摆好。",
            en: "Set them out one by one: General, Advisor, Elephant, Horse, Chariot, Cannon, Soldier. Show the character on each (车 is the Chariot, 马 the Horse); a few of Black's are different: 将, 士, 象, 卒. Pairs then set up their boards using the faint circles printed on them.",
            ja: "帥・仕・相・馬・車・砲・兵を1つずつ紹介（黒は将・士・象・卒と漢字が少し違います）。盤の丸印に合わせて初期配置を並べます。",
          }),
        },
        {
          time: t({ zh: "15–25 分钟", en: "15–25 min", ja: "15〜25分" }),
          title: t({
            zh: "走法小游戏",
            en: "Movement mini-games",
            ja: "動き方ミニゲーム",
          }),
          text: t({
            zh: "「兵卒赛跑」：每人只摆五个兵（帅可以不摆），轮流走，兵怎么走就怎么吃。谁先让一个兵走到对方最后一条线谁赢。再试「马走日」：摆一个马，数一数它能跳到几个点，找一找被蹩住的马腿。",
            en: "“Soldier race”: each side gets only its five Soldiers (leave the Generals out); take turns, and Soldiers capture the way they move. The first Soldier to reach the other side's last line wins. Then “Horse hop”: put one Horse on the board, count the points it can reach, and find a blocked leg.",
            ja: "兵を5枚ずつ並べて一番奥を目指す「兵リレー」と、馬を1枚置いて跳べる場所を数える遊びで動きに慣れます。",
          }),
        },
        {
          time: t({ zh: "25–40 分钟", en: "25–40 min", ja: "25〜40分" }),
          title: t({ zh: "下一盘", en: "Play a game", ja: "1局指してみよう" }),
          text: t({
            zh: "两人一组摆好全部棋子，红方先走。老师巡视，提醒「将军」要说出来。下不完没关系，最后一起看看谁吃掉了对方的车。先完成的可以涂色，或者在空白棋子上画自己的生肖棋子。",
            en: "Pairs set up all the pieces; Red moves first. Walk around and remind players to say “check”. Unfinished games are fine — see who captured a Chariot. Early finishers color in, or draw their own zodiac pieces on the blank template.",
            ja: "全駒を並べて赤から対局。時間内に終わらなくても大丈夫です。早く終えたペアはぬりえや干支駒づくりへ。",
          }),
        },
        {
          time: t({ zh: "40–45 分钟", en: "40–45 min", ja: "40〜45分" }),
          title: t({ zh: "收尾", en: "Wrap-up", ja: "まとめ・表彰状" }),
          text: t({
            zh: "发证书，写上名字。告诉孩子：回家可以在纸上谈兵和家人在线下一盘，或者跟着小老师把 19 步课程学完。",
            en: "Hand out the certificates and fill in the names. Suggest a game with family at home on Paper Generals, or finishing the 19-step lessons with the little teachers.",
            ja: "名前を入れた表彰状を配布。「おうちで家族と紙の上の将軍で遊んでみてね」と声をかけて終了します。",
          }),
        },
      ],
      tips: t({
        zh: "只有 30 分钟？去掉「下一盘」，用「兵卒赛跑」收尾。想讲杀法，可以用[象棋基本杀法](/checkmates/xiangqi)里的题目做全班竞猜。",
        en: "Only 30 minutes? Drop the full game and finish with the Soldier race. For an older group, use a puzzle from our [basic xiangqi checkmates](/checkmates/xiangqi) as a whole-class challenge.",
        ja: "30分枠の場合は対局を省いて「兵リレー」で締めます。高学年なら[シャンチーの詰み筋](/checkmates/xiangqi)の問題を全員で解くのも盛り上がります。",
      }),
    },
    more: {
      heading: t({
        zh: "还想多学一点",
        en: "Keep going",
        ja: "もっと楽しむなら",
      }),
      paragraphs: [
        t({
          zh: "带孩子入门的方法见[少儿象棋入门](/xiangqi-for-kids)，完整的规则见[中国象棋规则](/rules/xiangqi)。想和电脑练一练，打开[人机对战](/ai)。也想学国际象棋？先看看[两种棋有什么区别](/xiangqi-vs-chess)。",
          en: "For getting a child started, see [xiangqi for kids](/xiangqi-for-kids); for every rule, the [xiangqi rules](/rules/xiangqi). To practise alone, [play the computer](/ai). Curious about chess as well? Start with [xiangqi vs chess](/xiangqi-vs-chess).",
          ja: "親子での始め方は[子ども向けシャンチー入門](/xiangqi-for-kids)、ルール全体は[シャンチーのルール](/rules/xiangqi)、1人練習は[AI対戦](/ai)へどうぞ。",
        }),
      ],
    },
  },
} satisfies Dictionary;

export default lunarNewYearPage;
