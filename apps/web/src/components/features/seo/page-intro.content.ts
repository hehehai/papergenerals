import { type Dictionary, t } from "intlayer";

/**
 * What the server sends for the pages that draw on the client only
 * (人机对战, 棋子工坊, the two lessons): a heading and a short summary under
 * the loader, readable without JavaScript (search and AI crawlers), until
 * the page itself is up. Keep it true to the page (docs/SEO.md); also used
 * in /llms-full.txt.
 *
 * `sections`: the page's own text (more than the template around it), written
 * from the product's real rules, steps and features.
 *
 * DRAFT — 待 guanwei 审阅：每一段 `sections` 都是新写的草稿（中英同步），
 * 发布前请逐段看事实是否准确、语气是否合适。
 */
const pageIntroContent = {
  key: "page-intro",
  content: {
    links: {
      home: t({ zh: "首页", en: "Home" }),
      ai: t({ zh: "人机对战", en: "Play the computer" }),
      learn: t({ zh: "学下棋", en: "Learn" }),
      workshop: t({ zh: "棋子工坊", en: "Workshop" }),
      faq: t({ zh: "常见问题", en: "FAQ" }),
      // /ai only: the content pages (same words as the footer).
      rulesXiangqi: t({ zh: "中国象棋规则", en: "Xiangqi rules" }),
      rulesChess: t({ zh: "国际象棋规则", en: "Chess rules" }),
      checkmates: t({ zh: "象棋基本杀法", en: "Xiangqi checkmates" }),
      puzzles: t({ zh: "每日一题", en: "Daily puzzles" }),
      games: t({ zh: "名局", en: "Famous games" }),
    },
    ai: {
      title: t({ zh: "人机对战", en: "Play the computer" }),
      lead: t({
        zh: "和纸上的小电脑下一盘中国象棋或国际象棋。",
        en: "Play xiangqi (Chinese chess) or chess against the little paper computer.",
      }),
      image: {
        src: t({
          zh: "/images/intro/ai-zh.jpg",
          en: "/images/intro/ai-en.jpg",
        }),
        alt: t({
          zh: "人机对战设置页：选难度（新手、普通、高手、大师）、执子和计时，点「开局！」开始。",
          en: "Play-the-computer setup page: pick a level (Beginner, Normal, Expert or Master), your side and the clock, then “Let’s play!”.",
        }),
      },
      points: [
        t({
          zh: "选好下什么棋、难度、执子和计时，点「开局！」就开始。",
          en: "Pick the game, the level, your side and the clock, then tap “Let’s play!”.",
        }),
        t({
          zh: "四个难度：新手、普通、高手、大师。",
          en: "Four levels: Beginner, Normal, Expert and Master.",
        }),
        t({
          zh: "随时悔棋、要提示。",
          en: "Take back moves and ask for hints any time.",
        }),
        t({
          zh: "可以选先手、后手或随机，也可以计时。",
          en: "Move first, second or let it pick; play with or without a clock.",
        }),
        t({
          zh: "没下完的那一盘会自动保存，回来接着下。",
          en: "An unfinished game is saved — come back and carry on.",
        }),
        t({
          zh: "电脑在你的浏览器里思考；打开过一次以后，没网也能下。",
          en: "The computer thinks inside your browser; after your first visit it works offline too.",
        }),
      ],
      sections: [
        {
          heading: t({ zh: "怎么开始一盘", en: "How to start a game" }),
          paragraphs: [
            t({
              zh: "进入人机对战页，先选下什么棋（中国象棋或国际象棋），再选难度：新手、普通、高手、大师。然后选执子：先手、后手，或者交给电脑随机决定；还可以选要不要计时。设置好点「开局！」就开始。",
              en: "On the setup page, pick the game (xiangqi or chess), then the level: Beginner, Normal, Expert or Master. Choose your side (first, second, or let the computer pick at random), and whether to play with a clock. Tap “Let’s play!” to start.",
            }),
            t({
              zh: "没下完的一盘会自动存在这台设备上，两种棋各存一盘。设置页顶部的「继续上一盘」可以一键回去，刷新页面也能接着下。",
              en: "An unfinished game is saved on this device, one for each game. The “Continue where you left off” cards at the top of the setup page take you back to it, and a refresh keeps it too.",
            }),
          ],
        },
        {
          heading: t({ zh: "下棋的时候", en: "During a game" }),
          paragraphs: [
            t({
              zh: "下棋时可以悔棋，也可以要提示，适合刚学会规则、想边下边看的时候。对局中点「✚ 新的一局」，可以重新开始、换成另一种棋（或回到之前存的那盘）、改设置，或者结束这一盘。",
              en: "You can take back moves and ask for a hint at any time, which helps when you are still learning the rules. Tap “✚ New game” during a game to start over, switch to the other game (or back to a saved one), change the settings, or end the game.",
            }),
            t({
              zh: "电脑的思考在你自己的浏览器里完成（放在 Web Worker 里计算），不占服务器资源。第一次打开以后，断网也能下。中国象棋和国际象棋各有一个自研的引擎，国际象棋没有用 Stockfish。",
              en: "The computer thinks inside your browser, in a Web Worker, so it uses no server resources. After your first visit it also works offline. Xiangqi and chess each have their own engine, written for this site; the chess engine does not use Stockfish.",
            }),
          ],
        },
        {
          heading: t({ zh: "适合谁", en: "Who it is for" }),
          paragraphs: [
            t({
              zh: "刚学会规则的小朋友，可以先选「新手」，熟悉了再挑战更高的难度。还不会下？先去「学下棋」看两位小老师的新手教程，人机设置页也有「不会下？先学规则」的入口。",
              en: "New players can start with Beginner and move up as they get comfortable. Not sure how to play yet? The lessons under “Learn” walk you through the rules step by step, and the setup page links to them.",
            }),
            t({
              zh: "想和真人下？可以在首页建房间，把链接或二维码分享给朋友；也可以打开首页的「房间列表」，加入别人正在等人来下的对局。",
              en: "Want to play a real person? Create a room on the home page and share the link or QR code with a friend, or join a game someone is waiting for in the room list.",
            }),
          ],
        },
      ],
    },
    workshop: {
      title: t({ zh: "棋子工坊", en: "Piece Workshop" }),
      lead: t({
        zh: "亲手画一套自己的棋子，下棋时它们就像纸片立牌一样站在 3D 棋盘上。",
        en: "Draw your own set of pieces — in games they stand on the 3D board like paper cut-outs.",
      }),
      image: {
        src: t({
          zh: "/images/intro/workshop-zh.jpg",
          en: "/images/intro/workshop-en.jpg",
        }),
        alt: t({
          zh: "棋子工坊画国际象棋的后：左边一笔一笔画线稿，右边实时显示 3D 纸片立牌。",
          en: "Piece Workshop: a queen drawn line by line on the left, with the live 3D cut-out preview on the right.",
        }),
      },
      points: [
        t({
          zh: "一笔一笔画出每一种棋子，中国象棋和国际象棋共用一套。",
          en: "Draw every piece stroke by stroke; one set works for both chess and xiangqi.",
        }),
        t({
          zh: "贴贴纸、换叫声，或者挑一套现成的角色套装。",
          en: "Add stickers and sounds, or pick a ready-made character set.",
        }),
        t({
          zh: "边画边看 3D 预览。",
          en: "See it in 3D while you draw.",
        }),
        t({
          zh: "登录后可以让 AI 把线稿润色成彩铅插画（每天有次数）。",
          en: "Logged in, AI can turn your sketch into a colored-pencil picture (a few a day).",
        }),
        t({
          zh: "不登录也能画，存在这台设备上；登录后保存到账号。",
          en: "No account needed: your set is kept on this device, or in your account once you log in.",
        }),
      ],
      sections: [
        {
          heading: t({ zh: "一套棋子，两种棋", en: "One set, two games" }),
          paragraphs: [
            t({
              zh: "工坊顶部可以选中国象棋或国际象棋，选择会被记住。中国象棋有 7 种棋子：帅、仕、相、马、车、炮、兵；国际象棋有 6 种：王、后、车、象、马、兵。王车马象兵和帅车马相兵是同一份设计，只画一次，所以两种棋共用一套。",
              en: "At the top of the workshop you choose xiangqi or chess, and the choice is remembered. Xiangqi has 7 pieces: general, advisor, elephant, horse, chariot, cannon and soldier. Chess has 6: king, queen, rook, bishop, knight and pawn. The rook, horse, bishop and pawn are drawn once and shared, so one set serves both games.",
            }),
            t({
              zh: "每套棋子还有一个只在国际象棋出场的后，比如孔雀女王、美人鱼女王、纸杯蛋糕女王。兵升变成后的时候，就变成这套的后。",
              en: "Every set also has a queen that appears only in chess, such as the Peacock Queen, the Mermaid Queen or the Cupcake Queen. When a pawn promotes to a queen, it becomes that set’s queen.",
            }),
          ],
        },
        {
          heading: t({ zh: "画自己的棋子", en: "Draw your own pieces" }),
          paragraphs: [
            t({
              zh: "随手画出线稿，默认会「剪」成带白边的纸片，立在 3D 棋盘上，和内置的角色一个样子。也可以换成会转的 3D 彩铅「铁丝」。底座上永远保留棋子标记：中国象棋是汉字，国际象棋是棋子剪影，对手一眼就能认出是什么棋。",
              en: "Sketch a line drawing and it is cut out by default into a paper cut-out with a white edge, standing on the board just like the built-in characters. You can also switch to a 3D colored-pencil “wire” that turns as it moves. The base always keeps the piece mark — Chinese characters for xiangqi, the piece silhouette for chess — so your opponent knows the game at a glance.",
            }),
            t({
              zh: "不登录也能画，画好的套装存在这台设备上；登录后保存到账号，对局时对手也能看到你画的棋子。",
              en: "You can draw without an account; the set stays on this device. Once you log in it is saved to your account, and your opponent can see the pieces you drew during a game.",
            }),
          ],
        },
        {
          heading: t({ zh: "装扮和套装", en: "Dress-up and character sets" }),
          paragraphs: [
            t({
              zh: "工坊里有 50 多张手绘贴纸，分头饰、脸部、配饰、自然、节日、特效六类。「一键装扮」提供 11 个主题（绅士、花园、春节、圣诞、生日派对、海盗、万圣节、中秋、酷酷、学霸、萌萌），可以给整套棋子一起换装，还能选待机动画和吃子动画。",
              en: "The workshop has more than 50 hand-drawn stickers in six groups: headwear, faces, accessories, nature, holidays and effects. “Dress-up themes” offer 11 looks (gentleman, garden, Spring Festival, Christmas, birthday party, pirate, Halloween, Mid-Autumn, cool, top student and cute) for a whole set at once, and you can add idle and capture animations.",
            }),
            t({
              zh: "内置的套装有森林套装（默认）、海洋派对、喵喵军团、恐龙乐园、甜品铺、太空探险和古风小将，每套 8 个角色，都包括一个后。也可以只为某一种棋子换上别的套装的角色。",
              en: "The built-in sets are Forest (the default), Ocean Party, Cat Corps, Dino Land, Dessert Shop, Space Adventure and Ancient Heroes. Each has eight characters, including a queen, and you can give a single piece a character from another set.",
            }),
          ],
        },
        {
          heading: t({ zh: "AI 线稿润色", en: "Colored-pencil AI polish" }),
          paragraphs: [
            t({
              zh: "登录后，可以让 AI 把线稿重画成彩铅、蜡笔或钢笔淡彩风格的卡通插画，约 10 到 20 秒就好，浏览器会自动抠图做成纸片立牌。每人每天可以润色 3 次（按北京时间算），一次会同时画出红方、黑方两张。",
              en: "Once you are logged in, AI can redraw your sketch as a cartoon in colored pencil, crayon or pen-and-wash style. It takes about 10 to 20 seconds, and the browser cuts it out into a paper cut-out. Each person can polish 3 times a day (Beijing time), and each polish draws a red and a black version.",
            }),
          ],
        },
      ],
    },
    outlineTitle: t({ zh: "课程内容", en: "What’s inside" }),
    xiangqi: {
      title: t({ zh: "中国象棋新手教程", en: "Learn Xiangqi (Chinese chess)" }),
      lead: t({
        zh: "两位小老师豆豆和米粒一步一步教你下中国象棋：一共 19 步，每一步都有配音，有讲解、练习和小测验。",
        en: "Two little teachers, Doudou and Mili, teach you xiangqi step by step: 19 steps, every one voiced, with explanations, practice and quizzes.",
      }),
      image: {
        src: t({
          zh: "/images/intro/xiangqi-zh.jpg",
          en: "/images/intro/xiangqi-en.jpg",
        }),
        alt: t({
          zh: "中国象棋新手教程第 17 步「一步杀②：马后炮」：左边是步骤和小老师的讲解，右边的 3D 手绘棋盘上标出要走的那一步。",
          en: "Xiangqi lesson, step 17, mate in one with horse and cannon: the steps and teachers’ notes on the left, the move to play on the hand-drawn 3D board on the right.",
        }),
      },
      outline: [
        t({
          zh: "认识棋盘：楚河汉界、九宫，红先黑后。",
          en: "The board: the river, the palaces, Red moves first.",
        }),
        t({
          zh: "认识棋子：帅、仕、相、马、车、炮、兵怎么走（马走日、相走田、炮隔子打）。",
          en: "The pieces: how the general, advisor, elephant, horse, chariot, cannon and soldier move.",
        }),
        t({
          zh: "规则：将军、应将、将帅不能见面、将死、困毙。",
          en: "The rules: check, getting out of check, the generals must not meet, checkmate, no moves left.",
        }),
        t({
          zh: "小练习：三道一步杀。",
          en: "Puzzles: three mates in one.",
        }),
        t({
          zh: "毕业实战：和教学电脑下一盘，赢了拿毕业证书。",
          en: "Graduation: win a game against the teaching computer for your certificate.",
        }),
      ],
      sections: [
        {
          heading: t({ zh: "这门课教什么", en: "What the course covers" }),
          paragraphs: [
            t({
              zh: "两位小老师豆豆和米粒一步一步教你下中国象棋，一共 19 步。每一句都有童声配音，字幕跟着声音标出读到的地方。第一次点一下开始，之后每一步自动读，也可以关掉。",
              en: "Two little teachers, Doudou and Mili, teach you xiangqi in 19 steps. Every line is voiced by a child-like voice, and the subtitles follow the sound. Tap once to start; after that each step is read aloud automatically, and you can switch that off.",
            }),
          ],
        },
        {
          heading: t({ zh: "学习的顺序", en: "The order of the lessons" }),
          paragraphs: [
            t({
              zh: "先认识棋盘：中间是「楚河汉界」，两边各有一个「九宫」，红方先走。然后认识七种棋子怎么走：帅和将只在九宫里走；仕斜着走一格；相走「田」字，不能过河，中间有棋子挡着就不能走（塞象眼）；马走「日」字，旁边有棋子挡着就不能走（蹩马腿）；车横竖都能走；炮平时和车一样，吃子时要隔着一个棋子（炮架）；兵过河以后可以横着走。",
              en: "First, the board: the river runs through the middle, each side has a palace, and Red moves first. Then the seven pieces. The general and the advisor stay in the palace. The elephant moves two points diagonally in a “field” shape and can’t cross the river. The horse moves in an “L” shape and can be blocked. The chariot moves any distance across or along the file. The cannon moves like a chariot, but captures by jumping over exactly one piece. The soldier moves forward, and sideways once it has crossed the river.",
            }),
            t({
              zh: "接着学将军，以及被将军时应将的三种办法；两个将帅不能在同一条竖线上直接面对面；什么是将死和困毙。最后做三道一步杀的小练习：车、马后炮、双车。",
              en: "Next come check and the three ways to get out of it, the rule that the two generals may not face each other, checkmate and no-move-left. The puzzles are three mates in one: with a chariot, with a horse and cannon, and with two chariots.",
            }),
          ],
        },
        {
          heading: t({ zh: "毕业实战", en: "The graduation game" }),
          paragraphs: [
            t({
              zh: "最后一关是一盘车马对士将的残局：和一台很弱的教学电脑下到将死，就能毕业。练习中可以提示，也可以悔棋。赢了会拿到手绘的毕业证书，可以改名字，也可以保存成图片。",
              en: "The last step is an endgame of a chariot and a horse against an advisor and a general. Play the teaching computer, which is quite weak, to checkmate and you graduate. You can ask for hints and take back moves on the way. A hand-drawn certificate follows; you can change the name on it and save it as a picture.",
            }),
          ],
        },
        {
          heading: t({ zh: "在哪里学", en: "Where you learn" }),
          paragraphs: [
            t({
              zh: "左边是步骤列表，可以分组看，也可以任意跳到某一步；右边是同一个 3D 手绘棋盘。练习时必须真的走对，走错了小老师会温柔地说为什么。手机上棋盘在上、卡片在下，步骤列表放在抽屉里。学习进度存在这台设备上，两种棋分开记；地址里的 step 参数对应当前这一步，刷新页面会回到这一步。",
              en: "On the left is the list of steps, grouped, and you can jump to any step. On the right is the same hand-drawn 3D board. Practice moves must be the right ones; if you go wrong, the teachers explain why, gently. On a phone the board is on top, the card below, and the step list is in a drawer. Progress is kept on this device for each game, and the step in the address is the one on screen, so a refresh brings you back to it.",
            }),
          ],
        },
      ],
    },
    chess: {
      title: t({ zh: "国际象棋新手教程", en: "Learn chess for beginners" }),
      lead: t({
        zh: "两位小老师豆豆和米粒一步一步教你下国际象棋：一共 20 步，每一步都有配音，有讲解、练习和小测验。",
        en: "Two little teachers, Doudou and Mili, teach you chess step by step: 20 steps, every one voiced, with explanations, practice and quizzes.",
      }),
      image: {
        src: t({
          zh: "/images/intro/chess-zh.jpg",
          en: "/images/intro/chess-en.jpg",
        }),
        alt: t({
          zh: "国际象棋新手教程第 11 步「吃过路兵」：左边是步骤和小老师的讲解，右边的 3D 手绘棋盘上高亮标出可以走的格子。",
          en: "Chess lesson, step 11, en passant: the steps and teachers’ notes on the left, the target square lit on the hand-drawn 3D board on the right.",
        }),
      },
      outline: [
        t({
          zh: "认识棋盘：摆好棋子，白方先走。",
          en: "The board: setting up, White moves first.",
        }),
        t({
          zh: "认识棋子：王、车、象、后、马、兵怎么走。",
          en: "The pieces: how the king, rook, bishop, queen, knight and pawn move.",
        }),
        t({
          zh: "规则：王车易位、吃过路兵、升变、将军、应将、将死、逼和。",
          en: "The rules: castling, en passant, promotion, check, getting out of check, checkmate, stalemate.",
        }),
        t({
          zh: "小练习：三道一步杀（底线杀、王后杀、闷杀）。",
          en: "Puzzles: three mates in one (back rank, king and queen, smothered mate).",
        }),
        t({
          zh: "毕业实战：和教学电脑下一盘，赢了拿毕业证书。",
          en: "Graduation: win a game against the teaching computer for your certificate.",
        }),
      ],
      sections: [
        {
          heading: t({ zh: "这门课教什么", en: "What the course covers" }),
          paragraphs: [
            t({
              zh: "两位小老师豆豆和米粒一步一步教你下国际象棋，一共 20 步。每一句都有童声配音，字幕跟着声音标出读到的地方。第一次点一下开始，之后每一步自动读，也可以关掉。",
              en: "Two little teachers, Doudou and Mili, teach you chess in 20 steps. Every line is voiced by a child-like voice, and the subtitles follow the sound. Tap once to start; after that each step is read aloud automatically, and you can switch that off.",
            }),
          ],
        },
        {
          heading: t({ zh: "学习的顺序", en: "The order of the lessons" }),
          paragraphs: [
            t({
              zh: "先认识棋盘和摆子：浅色格在右下角，后站在同色的格子上，白方先走。然后认识六种棋子：王不能走进被攻击的格子；象永远走同色格，斜着走；马走「日」字，能跳过别的棋子；兵第一步可以走两格，但只能往前走，斜着吃子。",
              en: "First, the board and the setup: the light square is at the bottom right, the queen stands on a square of her own colour, and White moves first. Then the six pieces. The king may never step onto an attacked square. The bishop stays on one colour and moves diagonally. The knight jumps in an “L” shape over other pieces. A pawn may move two squares on its first move, always forward, and captures diagonally.",
            }),
            t({
              zh: "再学三种特殊走法：王车易位（先把挡路的象走开再易位；如果对方的象正盯着王要经过的格子，那一边就不能易位）、吃过路兵（对方的兵刚冲两格，旁边的兵可以斜着把它吃掉）和升变（兵走到底线时，弹出选子面板，可以变成后、车、象或马）。",
              en: "Then three special moves. Castling moves the king and a rook together; first clear the piece in the way, and it is not allowed if the king would pass through an attacked square. En passant lets a pawn capture a pawn that has just moved two squares. Promotion: a pawn that reaches the last rank becomes a queen, rook, bishop or knight of your choice.",
            }),
          ],
        },
        {
          heading: t({
            zh: "将军、将死与逼和",
            en: "Check, checkmate and stalemate",
          }),
          paragraphs: [
            t({
              zh: "被将军时，只有三种办法解开：把王走开、吃掉将军的子，或者挡住它。被将军又没有任何办法解开，就是将死，对方赢。逼和则不同：轮到一方走，却没有合规的棋可走，而他的王并没有被将军，这是和棋（中国象棋里同样的情形叫困毙，算输）。",
              en: "When the king is in check there are only three ways out: move the king, capture the checking piece, or block it. If there is no way out, it is checkmate and the other side wins. Stalemate is different: the side to move has no legal move, but its king is not in check. That is a draw. (In xiangqi the same situation counts as a loss.)",
            }),
          ],
        },
        {
          heading: t({
            zh: "三道一步杀与毕业实战",
            en: "Mate-in-one puzzles and the graduation game",
          }),
          paragraphs: [
            t({
              zh: "一步杀练习包括底线杀、王和后的配合，以及闷杀。如果走成了逼和，练习会拦下来说明原因。",
              en: "The mate-in-one puzzles cover the back-rank mate, the king and queen working together, and the smothered mate. If a move would lead to stalemate, the lesson stops you and explains why.",
            }),
            t({
              zh: "毕业实战是一后一车对单王：和一台很弱的教学电脑下一盘，把它将死就能毕业，可以提示和悔棋。赢了会拿到手绘毕业证书，证书上写的是国际象棋。",
              en: "The graduation game is a queen and a rook against a lone king. Play the teaching computer, which is quite weak, to checkmate and you graduate; hints and take-backs are allowed. The hand-drawn certificate is for chess.",
            }),
          ],
        },
        {
          heading: t({ zh: "在哪里学", en: "Where you learn" }),
          paragraphs: [
            t({
              zh: "左边是步骤列表，可以分组看，也可以任意跳到某一步；右边是同一个 3D 手绘棋盘。练习时必须真的走对，走错了小老师会温柔地说为什么。手机上棋盘在上、卡片在下，步骤列表放在抽屉里。学习进度存在这台设备上，两种棋分开记；地址里的 step 参数对应当前这一步，刷新页面会回到这一步。",
              en: "On the left is the list of steps, grouped, and you can jump to any step. On the right is the same hand-drawn 3D board. Practice moves must be the right ones; if you go wrong, the teachers explain why, gently. On a phone the board is on top, the card below, and the step list is in a drawer. Progress is kept on this device for each game, and the step in the address is the one on screen, so a refresh brings you back to it.",
            }),
          ],
        },
      ],
    },
  },
} satisfies Dictionary;

export default pageIntroContent;
