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
 * DRAFT — 待审阅：每一段 `sections` 都是新写的草稿（中英同步），
 * 发布前请逐段看事实是否准确、语气是否合适。
 */
const pageIntroContent = {
  key: "page-intro",
  content: {
    links: {
      home: t({ zh: "首页", en: "Home", ja: "ホーム" }),
      ai: t({ zh: "人机对战", en: "Play the computer", ja: "AI対戦" }),
      learn: t({ zh: "学下棋", en: "Learn", ja: "ルールを学ぶ" }),
      workshop: t({ zh: "棋子工坊", en: "Workshop", ja: "駒アトリエ" }),
      faq: t({ zh: "常见问题", en: "FAQ", ja: "よくある質問" }),
      // /ai only: the content pages (same words as the footer).
      rulesXiangqi: t({
        zh: "中国象棋规则",
        en: "Xiangqi rules",
        ja: "シャンチーのルール",
      }),
      rulesChess: t({
        zh: "国际象棋规则",
        en: "Chess rules",
        ja: "チェスのルール",
      }),
      checkmates: t({
        zh: "象棋基本杀法",
        en: "Xiangqi checkmates",
        ja: "シャンチーの基本詰み",
      }),
      puzzles: t({
        zh: "每日一题",
        en: "Daily puzzles",
        ja: "毎日パズル",
      }),
      games: t({ zh: "名局", en: "Famous games", ja: "名局集" }),
    },
    ai: {
      title: t({ zh: "人机对战", en: "Play the computer", ja: "AI対戦" }),
      lead: t({
        zh: "和纸上的小电脑下一盘中国象棋或国际象棋。",
        en: "Play xiangqi (Chinese chess) or chess against the little paper computer.",
        ja: "手描き風の紙の盤面で、AIとチェスやシャンチー（中国将棋）を対局できます。",
      }),
      image: {
        src: t({
          zh: "/images/intro/ai-zh.jpg",
          en: "/images/intro/ai-en.jpg",
          ja: "/images/intro/ai-en.jpg",
        }),
        alt: t({
          zh: "人机对战设置页：选难度（新手、普通、高手、大师）、执子和计时，点「开局！」开始。",
          en: "Play-the-computer setup page: pick a level (Beginner, Normal, Expert or Master), your side and the clock, then “Let’s play!”.",
          ja: "AI対戦の設定画面：難易度（初心者・ふつう・上級・マスター）、手番、持ち時間を選んで対局を始めます。",
        }),
      },
      points: [
        t({
          zh: "选好下什么棋、难度、执子和计时，点「开局！」就开始。",
          en: "Pick the game, the level, your side and the clock, then tap “Let’s play!”.",
          ja: "ゲーム・難易度・先手後手・持ち時間を選んですぐに対局開始。",
        }),
        t({
          zh: "四个难度：新手、普通、高手、大师。",
          en: "Four levels: Beginner, Normal, Expert and Master.",
          ja: "4段階の難易度：初心者・ふつう・上級・マスター。",
        }),
        t({
          zh: "随时悔棋、要提示。",
          en: "Take back moves and ask for hints any time.",
          ja: "いつでも「待った」やヒントを使えます。",
        }),
        t({
          zh: "可以选先手、后手或随机，也可以计时。",
          en: "Move first, second or let it pick; play with or without a clock.",
          ja: "先手・後手・ランダムを選択でき、持ち時間あり／なしも選べます。",
        }),
        t({
          zh: "没下完的那一盘会自动保存，回来接着下。",
          en: "An unfinished game is saved — come back and carry on.",
          ja: "途中の対局は自動保存され、いつでも続きから再開できます。",
        }),
        t({
          zh: "电脑在你的浏览器里思考；打开过一次以后，没网也能下。",
          en: "The computer thinks inside your browser; after your first visit it works offline too.",
          ja: "AIはブラウザ内で動作するため、一度開けばオフラインでも対局できます。",
        }),
      ],
      sections: [
        {
          heading: t({
            zh: "怎么开始一盘",
            en: "How to start a game",
            ja: "対局の始め方",
          }),
          paragraphs: [
            t({
              zh: "进入人机对战页，先选下什么棋（中国象棋或国际象棋），再选难度：新手、普通、高手、大师。然后选执子：先手、后手，或者交给电脑随机决定；还可以选要不要计时。设置好点「开局！」就开始。",
              en: "On the setup page, pick the game (xiangqi or chess), then the level: Beginner, Normal, Expert or Master. Choose your side (first, second, or let the computer pick at random), and whether to play with a clock. Tap “Let’s play!” to start.",
              ja: "AI対戦の設定画面でゲーム（シャンチーまたはチェス）を選び、難易度（初心者・ふつう・上級・マスター）を決めます。さらに先手・後手・ランダムや持ち時間の有無を選んでスタートを押すだけで対局が始まります。",
            }),
            t({
              zh: "没下完的一盘会自动存在这台设备上，两种棋各存一盘。设置页顶部的「继续上一盘」可以一键回去，刷新页面也能接着下。",
              en: "An unfinished game is saved on this device, one for each game. The “Continue where you left off” cards at the top of the setup page take you back to it, and a refresh keeps it too.",
              ja: "途中の対局はそれぞれのゲームにつき1局ずつこの端末に自動保存されます。設定画面上部のカードからワンタップで再開でき、ページを再読み込みしても状態は保たれます。",
            }),
          ],
        },
        {
          heading: t({
            zh: "下棋的时候",
            en: "During a game",
            ja: "対局中にできること",
          }),
          paragraphs: [
            t({
              zh: "下棋时可以悔棋，也可以要提示，适合刚学会规则、想边下边看的时候。对局中点「✚ 新的一局」，可以重新开始、换成另一种棋（或回到之前存的那盘）、改设置，或者结束这一盘。",
              en: "You can take back moves and ask for a hint at any time, which helps when you are still learning the rules. Tap “✚ New game” during a game to start over, switch to the other game (or back to a saved one), change the settings, or end the game.",
              ja: "対局中はいつでも「待った」やヒント機能を使えるため、ルールを覚えたばかりの方の練習にもぴったりです。「✚ 新しい対局」からやり直し、別ゲームへの切り替え、設定変更や対局終了も行えます。",
            }),
            t({
              zh: "电脑的思考在你自己的浏览器里完成（放在 Web Worker 里计算），不占服务器资源。第一次打开以后，断网也能下。中国象棋和国际象棋各有一个自研的引擎，国际象棋没有用 Stockfish。",
              en: "The computer thinks inside your browser, in a Web Worker, so it uses no server resources. After your first visit it also works offline. Xiangqi and chess each have their own engine, written for this site; the chess engine does not use Stockfish.",
              ja: "AIの思考はお使いのブラウザ内（Web Worker）で完結するためサーバー負荷がなく、一度開いた後はオフラインでも対局できます。シャンチー・チェスともに当サイト独自のエンジンを搭載しています。",
            }),
          ],
        },
        {
          heading: t({
            zh: "适合谁",
            en: "Who it is for",
            ja: "こんな方におすすめ",
          }),
          paragraphs: [
            t({
              zh: "刚学会规则的小朋友，可以先选「新手」，熟悉了再挑战更高的难度。还不会下？先去「学下棋」看两位小老师的新手教程，人机设置页也有「不会下？先学规则」的入口。",
              en: "New players can start with Beginner and move up as they get comfortable. Not sure how to play yet? The lessons under “Learn” walk you through the rules step by step, and the setup page links to them.",
              ja: "ルールを覚えたばかりのお子さまや初心者の方は、まず「初心者」レベルから始め、慣れてきたら上の難易度に挑戦してみてください。まだルールを知らない場合は、「ルールを学ぶ」の入門レッスンから始められます。",
            }),
            t({
              zh: "想和真人下？可以在首页建房间，把链接或二维码分享给朋友；也可以打开首页的「房间列表」，加入别人正在等人来下的对局。",
              en: "Want to play a real person? Create a room on the home page and share the link or QR code with a friend, or join a game someone is waiting for in the room list.",
              ja: "人同士で対局したいときは、トップページでルームを作ってリンクやQRコードを友だちに送るか、ルーム一覧から対戦待ちの対局に参加できます。",
            }),
          ],
        },
      ],
    },
    workshop: {
      title: t({ zh: "棋子工坊", en: "Piece Workshop", ja: "駒アトリエ" }),
      lead: t({
        zh: "亲手画一套自己的棋子，下棋时它们就像纸片立牌一样站在 3D 棋盘上。",
        en: "Draw your own set of pieces — in games they stand on the 3D board like paper cut-outs.",
        ja: "オリジナルの駒を手描きで作れます。対局中は3D盤面の上にかわいい紙スタンドのように並びます。",
      }),
      image: {
        src: t({
          zh: "/images/intro/workshop-zh.jpg",
          en: "/images/intro/workshop-en.jpg",
          ja: "/images/intro/workshop-en.jpg",
        }),
        alt: t({
          zh: "棋子工坊画国际象棋的后：左边一笔一笔画线稿，右边实时显示 3D 纸片立牌。",
          en: "Piece Workshop: a queen drawn line by line on the left, with the live 3D cut-out preview on the right.",
          ja: "駒アトリエの画面：左側のキャンバスでクイーンの線画を描き、右側でリアルタイムの3D紙スタンドを確認できます。",
        }),
      },
      points: [
        t({
          zh: "一笔一笔画出每一种棋子，中国象棋和国际象棋共用一套。",
          en: "Draw every piece stroke by stroke; one set works for both chess and xiangqi.",
          ja: "それぞれの駒を一筆ずつ手描きでき、1セットでチェスとシャンチーの両方に使えます。",
        }),
        t({
          zh: "贴贴纸、换叫声，或者挑一套现成的角色套装。",
          en: "Add stickers and sounds, or pick a ready-made character set.",
          ja: "シールで飾ったり効果音を選んだり、収録キャラセットを着せ替えたりできます。",
        }),
        t({
          zh: "边画边看 3D 预览。",
          en: "See it in 3D while you draw.",
          ja: "描きながらリアルタイムで3Dプレビューを確認できます。",
        }),
        t({
          zh: "登录后可以让 AI 把线稿润色成彩铅插画（每天有次数）。",
          en: "Logged in, AI can turn your sketch into a colored-pencil picture (a few a day).",
          ja: "ログインすると、AIが線画を色鉛筆風のイラストに仕上げてくれます（1日の回数制限あり）。",
        }),
        t({
          zh: "不登录也能画，存在这台设备上；登录后保存到账号。",
          en: "No account needed: your set is kept on this device, or in your account once you log in.",
          ja: "ログインなしでもこの端末に保存でき、ログインすればアカウントに同期されます。",
        }),
      ],
      sections: [
        {
          heading: t({
            zh: "一套棋子，两种棋",
            en: "One set, two games",
            ja: "1セットで2つのゲームに対応",
          }),
          paragraphs: [
            t({
              zh: "工坊顶部可以选中国象棋或国际象棋，选择会被记住。中国象棋有 7 种棋子：帅、仕、相、马、车、炮、兵；国际象棋有 6 种：王、后、车、象、马、兵。王车马象兵和帅车马相兵是同一份设计，只画一次，所以两种棋共用一套。",
              en: "At the top of the workshop you choose xiangqi or chess, and the choice is remembered. Xiangqi has 7 pieces: general, advisor, elephant, horse, chariot, cannon and soldier. Chess has 6: king, queen, rook, bishop, knight and pawn. The rook, horse, bishop and pawn are drawn once and shared, so one set serves both games.",
              ja: "アトリエ上部でシャンチーとチェスを切り替えられます。シャンチーは7種類、チェスは6種類の駒があり、キング・ルーク・ナイト・ビショップ・ポーンはシャンチーの帥・車・馬・相・兵と共通デザインのため、1セット作れば両方のゲームで使えます。",
            }),
            t({
              zh: "每套棋子还有一个只在国际象棋出场的后，比如孔雀女王、美人鱼女王、纸杯蛋糕女王。兵升变成后的时候，就变成这套的后。",
              en: "Every set also has a queen that appears only in chess, such as the Peacock Queen, the Mermaid Queen or the Cupcake Queen. When a pawn promotes to a queen, it becomes that set’s queen.",
              ja: "各セットにはチェス専用のクイーンも用意されており、ポーンがクイーンにプロモーション（昇格）すると、そのセットのクイーンに変身します。",
            }),
          ],
        },
        {
          heading: t({
            zh: "画自己的棋子",
            en: "Draw your own pieces",
            ja: "自分だけの駒を描く",
          }),
          paragraphs: [
            t({
              zh: "随手画出线稿，默认会「剪」成带白边的纸片，立在 3D 棋盘上，和内置的角色一个样子。也可以换成会转的 3D 彩铅「铁丝」。底座上永远保留棋子标记：中国象棋是汉字，国际象棋是棋子剪影，对手一眼就能认出是什么棋。",
              en: "Sketch a line drawing and it is cut out by default into a paper cut-out with a white edge, standing on the board just like the built-in characters. You can also switch to a 3D colored-pencil “wire” that turns as it moves. The base always keeps the piece mark — Chinese characters for xiangqi, the piece silhouette for chess — so your opponent knows the game at a glance.",
              ja: "描いた線画は自動的に白いフチ付きの紙スタンドとして切り抜かれ、3D盤面上に立ちます。くるくる回る3Dカラーワイヤー風にも切り替え可能です。台座にはシャンチーの漢字やチェスのシルエットが常に残るため、対戦相手にもひと目で駒の種類が伝わります。",
            }),
            t({
              zh: "不登录也能画，画好的套装存在这台设备上；登录后保存到账号，对局时对手也能看到你画的棋子。",
              en: "You can draw without an account; the set stays on this device. Once you log in it is saved to your account, and your opponent can see the pieces you drew during a game.",
              ja: "ログインなしでも描いてこの端末に保存できます。ログインしてアカウントに保存すると、オンライン対局で相手にもあなたのオリジナル駒が見えるようになります。",
            }),
          ],
        },
        {
          heading: t({
            zh: "装扮和套装",
            en: "Dress-up and character sets",
            ja: "着せ替えと収録セット",
          }),
          paragraphs: [
            t({
              zh: "工坊里有 50 多张手绘贴纸，分头饰、脸部、配饰、自然、节日、特效六类。「一键装扮」提供 11 个主题（绅士、花园、春节、圣诞、生日派对、海盗、万圣节、中秋、酷酷、学霸、萌萌），可以给整套棋子一起换装，还能选待机动画和吃子动画。",
              en: "The workshop has more than 50 hand-drawn stickers in six groups: headwear, faces, accessories, nature, holidays and effects. “Dress-up themes” offer 11 looks (gentleman, garden, Spring Festival, Christmas, birthday party, pirate, Halloween, Mid-Autumn, cool, top student and cute) for a whole set at once, and you can add idle and capture animations.",
              ja: "頭飾り・表情・小物・自然・季節・エフェクトの6カテゴリに50種類以上の手描きシールを収録。「まとめて着せ替え」では11種類のテーマでセット全体を一気に飾れるほか、待機アニメーションや駒取り演出も選べます。",
            }),
            t({
              zh: "内置的套装有森林套装（默认）、海洋派对、喵喵军团、恐龙乐园、甜品铺、太空探险和古风小将，每套 8 个角色，都包括一个后。也可以只为某一种棋子换上别的套装的角色。",
              en: "The built-in sets are Forest (the default), Ocean Party, Cat Corps, Dino Land, Dessert Shop, Space Adventure and Ancient Heroes. Each has eight characters, including a queen, and you can give a single piece a character from another set.",
              ja: "収録セットは「森のなかま（標準）」「海のパーティ」「にゃんこ軍団」「恐竜ランド」「スイーツ店」「宇宙探検」「古風な小将」の7シリーズ各8キャラ。駒ごとに別セットのキャラを自由に組み合わせることもできます。",
            }),
          ],
        },
        {
          heading: t({
            zh: "AI 线稿润色",
            en: "Colored-pencil AI polish",
            ja: "AI色鉛筆仕上げ",
          }),
          paragraphs: [
            t({
              zh: "登录后，可以让 AI 把线稿重画成彩铅、蜡笔或钢笔淡彩风格的卡通插画，约 10 到 20 秒就好，浏览器会自动抠图做成纸片立牌。每人每天可以润色 3 次（按北京时间算），一次会同时画出红方、黑方两张。",
              en: "Once you are logged in, AI can redraw your sketch as a cartoon in colored pencil, crayon or pen-and-wash style. It takes about 10 to 20 seconds, and the browser cuts it out into a paper cut-out. Each person can polish 3 times a day (Beijing time), and each polish draws a red and a black version.",
              ja: "ログインすると、線画を色鉛筆・クレヨン・ペン＋水彩風のイラストにAIが描き直してくれます。約10〜20秒で仕上がり、ブラウザが自動で切り抜いて紙スタンドにします。1日3回まで利用でき、1回で赤（白）・黒の両陣営分を生成します。",
            }),
          ],
        },
      ],
    },
    outlineTitle: t({
      zh: "课程内容",
      en: "What’s inside",
      ja: "レッスンの内容",
    }),
    xiangqi: {
      title: t({
        zh: "中国象棋新手教程",
        en: "Learn Xiangqi (Chinese chess)",
        ja: "シャンチー入門レッスン",
      }),
      lead: t({
        zh: "两位小老师豆豆和米粒一步一步教你下中国象棋：一共 19 步，每一步都有配音，有讲解、练习和小测验。",
        en: "Two little teachers, Doudou and Mili, teach you xiangqi step by step: 19 steps, every one voiced, with explanations, practice and quizzes.",
        ja: "小さな先生のドウドウとミリが、全19ステップでシャンチーを丁寧に教えます。各ステップに音声ガイド・解説・練習・クイズ付きです。",
      }),
      image: {
        src: t({
          zh: "/images/intro/xiangqi-zh.jpg",
          en: "/images/intro/xiangqi-en.jpg",
          ja: "/images/intro/xiangqi-en.jpg",
        }),
        alt: t({
          zh: "中国象棋新手教程第 17 步「一步杀②：马后炮」：左边是步骤和小老师的讲解，右边的 3D 手绘棋盘上标出要走的那一步。",
          en: "Xiangqi lesson, step 17, mate in one with horse and cannon: the steps and teachers’ notes on the left, the move to play on the hand-drawn 3D board on the right.",
          ja: "シャンチー入門レッスン第17ステップ：左側にステップと先生の解説、右側の手描き3D盤面に正解の手が示されています。",
        }),
      },
      outline: [
        t({
          zh: "认识棋盘：楚河汉界、九宫，红先黑后。",
          en: "The board: the river, the palaces, Red moves first.",
          ja: "盤面を知ろう：楚河漢界・九宮、赤が先手。",
        }),
        t({
          zh: "认识棋子：帅、仕、相、马、车、炮、兵怎么走（马走日、相走田、炮隔子打）。",
          en: "The pieces: how the general, advisor, elephant, horse, chariot, cannon and soldier move.",
          ja: "駒の動き：帥・仕・相・馬・車・砲・兵の動かし方。",
        }),
        t({
          zh: "规则：将军、应将、将帅不能见面、将死、困毙。",
          en: "The rules: check, getting out of check, the generals must not meet, checkmate, no moves left.",
          ja: "ルール：王手・受け方・王将対面の禁止・詰み・困斃。",
        }),
        t({
          zh: "小练习：三道一步杀。",
          en: "Puzzles: three mates in one.",
          ja: "ミニ練習：1手詰みの問題3問。",
        }),
        t({
          zh: "毕业实战：和教学电脑下一盘，赢了拿毕业证书。",
          en: "Graduation: win a game against the teaching computer for your certificate.",
          ja: "卒業対局：練習用AIに勝って修了証をもらおう。",
        }),
      ],
      sections: [
        {
          heading: t({
            zh: "这门课教什么",
            en: "What the course covers",
            ja: "このレッスンで学べること",
          }),
          paragraphs: [
            t({
              zh: "两位小老师豆豆和米粒一步一步教你下中国象棋，一共 19 步。每一句都有童声配音，字幕跟着声音标出读到的地方。第一次点一下开始，之后每一步自动读，也可以关掉。",
              en: "Two little teachers, Doudou and Mili, teach you xiangqi in 19 steps. Every line is voiced by a child-like voice, and the subtitles follow the sound. Tap once to start; after that each step is read aloud automatically, and you can switch that off.",
              ja: "2人の小さな先生・ドウドウとミリが全19ステップでシャンチーをやさしく案内します。すべてのセリフに音声ガイドと連動字幕があり、自動再生のオン／オフも切り替えられます。",
            }),
          ],
        },
        {
          heading: t({
            zh: "学习的顺序",
            en: "The order of the lessons",
            ja: "学習の流れ",
          }),
          paragraphs: [
            t({
              zh: "先认识棋盘：中间是「楚河汉界」，两边各有一个「九宫」，红方先走。然后认识七种棋子怎么走：帅和将只在九宫里走；仕斜着走一格；相走「田」字，不能过河，中间有棋子挡着就不能走（塞象眼）；马走「日」字，旁边有棋子挡着就不能走（蹩马腿）；车横竖都能走；炮平时和车一样，吃子时要隔着一个棋子（炮架）；兵过河以后可以横着走。",
              en: "First, the board: the river runs through the middle, each side has a palace, and Red moves first. Then the seven pieces. The general and the advisor stay in the palace. The elephant moves two points diagonally in a “field” shape and can’t cross the river. The horse moves in an “L” shape and can be blocked. The chariot moves any distance across or along the file. The cannon moves like a chariot, but captures by jumping over exactly one piece. The soldier moves forward, and sideways once it has crossed the river.",
              ja: "まずは盤面（中央の河・九宮・赤が先手）から始め、7種類の駒の動きを順番に学びます。九宮内を動く帥・仕、河を越えない相、隣に駒があると跳べない馬、縦横に走る車、駒を取るときに1つ飛び越える砲、河を越えると横にも進める兵を、実際に動かしながら覚えられます。",
            }),
            t({
              zh: "接着学将军，以及被将军时应将的三种办法；两个将帅不能在同一条竖线上直接面对面；什么是将死和困毙。最后做三道一步杀的小练习：车、马后炮、双车。",
              en: "Next come check and the three ways to get out of it, the rule that the two generals may not face each other, checkmate and no-move-left. The puzzles are three mates in one: with a chariot, with a horse and cannon, and with two chariots.",
              ja: "続いて王手とその受け方3通り、帥と将が直接向かい合えないルール、詰みと困斃を学習。仕上げに車・馬後砲・双車を使った1手詰み3問に挑戦します。",
            }),
          ],
        },
        {
          heading: t({
            zh: "毕业实战",
            en: "The graduation game",
            ja: "卒業対局",
          }),
          paragraphs: [
            t({
              zh: "最后一关是一盘车马对士将的残局：和一台很弱的教学电脑下到将死，就能毕业。练习中可以提示，也可以悔棋。赢了会拿到手绘的毕业证书，可以改名字，也可以保存成图片。",
              en: "The last step is an endgame of a chariot and a horse against an advisor and a general. Play the teaching computer, which is quite weak, to checkmate and you graduate. You can ask for hints and take back moves on the way. A hand-drawn certificate follows; you can change the name on it and save it as a picture.",
              ja: "最終ステップは車と馬で相手の士・将を詰ませる終盤対局です。やさしい練習用AIが相手で、ヒントや待ったも使えます。勝つと名前を入れられる手描き風の修了証が発行され、画像として保存できます。",
            }),
          ],
        },
        {
          heading: t({
            zh: "在哪里学",
            en: "Where you learn",
            ja: "学習画面のしくみ",
          }),
          paragraphs: [
            t({
              zh: "左边是步骤列表，可以分组看，也可以任意跳到某一步；右边是同一个 3D 手绘棋盘。练习时必须真的走对，走错了小老师会温柔地说为什么。手机上棋盘在上、卡片在下，步骤列表放在抽屉里。学习进度存在这台设备上，两种棋分开记；地址里的 step 参数对应当前这一步，刷新页面会回到这一步。",
              en: "On the left is the list of steps, grouped, and you can jump to any step. On the right is the same hand-drawn 3D board. Practice moves must be the right ones; if you go wrong, the teachers explain why, gently. On a phone the board is on top, the card below, and the step list is in a drawer. Progress is kept on this device for each game, and the step in the address is the one on screen, so a refresh brings you back to it.",
              ja: "左側にステップ一覧、右側に手描き3D盤面が並び、好きなステップへ自由に移動できます。練習で間違えても先生がやさしく理由を教えてくれます。学習の進捗はゲームごとにこの端末へ自動保存され、ページを再読み込みしても元のステップから再開できます。",
            }),
          ],
        },
      ],
    },
    chess: {
      title: t({
        zh: "国际象棋新手教程",
        en: "Learn chess for beginners",
        ja: "チェス入門レッスン",
      }),
      lead: t({
        zh: "两位小老师豆豆和米粒一步一步教你下国际象棋：一共 20 步，每一步都有配音，有讲解、练习和小测验。",
        en: "Two little teachers, Doudou and Mili, teach you chess step by step: 20 steps, every one voiced, with explanations, practice and quizzes.",
        ja: "小さな先生のドウドウとミリが、全20ステップでチェスを丁寧に教えます。各ステップに音声ガイド・解説・練習・クイズ付きです。",
      }),
      image: {
        src: t({
          zh: "/images/intro/chess-zh.jpg",
          en: "/images/intro/chess-en.jpg",
          ja: "/images/intro/chess-en.jpg",
        }),
        alt: t({
          zh: "国际象棋新手教程第 11 步「吃过路兵」：左边是步骤和小老师的讲解，右边的 3D 手绘棋盘上高亮标出可以走的格子。",
          en: "Chess lesson, step 11, en passant: the steps and teachers’ notes on the left, the target square lit on the hand-drawn 3D board on the right.",
          ja: "チェス入門レッスン第11ステップ「アンパッサン」：左側にステップと先生の解説、右側の手描き3D盤面に移動先のマスが強調表示されています。",
        }),
      },
      outline: [
        t({
          zh: "认识棋盘：摆好棋子，白方先走。",
          en: "The board: setting up, White moves first.",
          ja: "盤面を知ろう：初期配置と白が先手。",
        }),
        t({
          zh: "认识棋子：王、车、象、后、马、兵怎么走。",
          en: "The pieces: how the king, rook, bishop, queen, knight and pawn move.",
          ja: "駒の動き：キング・ルーク・ビショップ・クイーン・ナイト・ポーン。",
        }),
        t({
          zh: "规则：王车易位、吃过路兵、升变、将军、应将、将死、逼和。",
          en: "The rules: castling, en passant, promotion, check, getting out of check, checkmate, stalemate.",
          ja: "ルール：キャスリング・アンパッサン・プロモーション・王手・チェックメイト・ステイルメイト。",
        }),
        t({
          zh: "小练习：三道一步杀（底线杀、王后杀、闷杀）。",
          en: "Puzzles: three mates in one (back rank, king and queen, smothered mate).",
          ja: "ミニ練習：1手詰み3問（バックランク・クイーンメイト・スマザードメイト）。",
        }),
        t({
          zh: "毕业实战：和教学电脑下一盘，赢了拿毕业证书。",
          en: "Graduation: win a game against the teaching computer for your certificate.",
          ja: "卒業対局：練習用AIに勝って修了証をもらおう。",
        }),
      ],
      sections: [
        {
          heading: t({
            zh: "这门课教什么",
            en: "What the course covers",
            ja: "このレッスンで学べること",
          }),
          paragraphs: [
            t({
              zh: "两位小老师豆豆和米粒一步一步教你下国际象棋，一共 20 步。每一句都有童声配音，字幕跟着声音标出读到的地方。第一次点一下开始，之后每一步自动读，也可以关掉。",
              en: "Two little teachers, Doudou and Mili, teach you chess in 20 steps. Every line is voiced by a child-like voice, and the subtitles follow the sound. Tap once to start; after that each step is read aloud automatically, and you can switch that off.",
              ja: "2人の小さな先生・ドウドウとミリが全20ステップでチェスをやさしく案内します。すべてのセリフに音声ガイドと連動字幕があり、自動再生のオン／オフも切り替えられます。",
            }),
          ],
        },
        {
          heading: t({
            zh: "学习的顺序",
            en: "The order of the lessons",
            ja: "学習の流れ",
          }),
          paragraphs: [
            t({
              zh: "先认识棋盘和摆子：浅色格在右下角，后站在同色的格子上，白方先走。然后认识六种棋子：王不能走进被攻击的格子；象永远走同色格，斜着走；马走「日」字，能跳过别的棋子；兵第一步可以走两格，但只能往前走，斜着吃子。",
              en: "First, the board and the setup: the light square is at the bottom right, the queen stands on a square of her own colour, and White moves first. Then the six pieces. The king may never step onto an attacked square. The bishop stays on one colour and moves diagonally. The knight jumps in an “L” shape over other pieces. A pawn may move two squares on its first move, always forward, and captures diagonally.",
              ja: "まずは盤の向きと並べ方（右下が白マス、クイーンは自分の色のマス、白が先手）を学び、次に6種類の駒の動きを練習します。攻撃されているマスに入れないキング、同じ色の斜めを進むビショップ、L字に跳べるナイト、前に進み斜め前で取るポーンまで順番に身につきます。",
            }),
            t({
              zh: "再学三种特殊走法：王车易位（先把挡路的象走开再易位；如果对方的象正盯着王要经过的格子，那一边就不能易位）、吃过路兵（对方的兵刚冲两格，旁边的兵可以斜着把它吃掉）和升变（兵走到底线时，弹出选子面板，可以变成后、车、象或马）。",
              en: "Then three special moves. Castling moves the king and a rook together; first clear the piece in the way, and it is not allowed if the king would pass through an attacked square. En passant lets a pawn capture a pawn that has just moved two squares. Promotion: a pawn that reaches the last rank becomes a queen, rook, bishop or knight of your choice.",
              ja: "続いて3つの特別ルールを学習します。キングとルークを同時に動かすキャスリング、相手のポーンが2マス進んだ直後に取れるアンパッサン、一番奥の段で好きな駒に昇格するプロモーションを実際に指して確認できます。",
            }),
          ],
        },
        {
          heading: t({
            zh: "将军、将死与逼和",
            en: "Check, checkmate and stalemate",
            ja: "王手・チェックメイト・ステイルメイト",
          }),
          paragraphs: [
            t({
              zh: "被将军时，只有三种办法解开：把王走开、吃掉将军的子，或者挡住它。被将军又没有任何办法解开，就是将死，对方赢。逼和则不同：轮到一方走，却没有合规的棋可走，而他的王并没有被将军，这是和棋（中国象棋里同样的情形叫困毙，算输）。",
              en: "When the king is in check there are only three ways out: move the king, capture the checking piece, or block it. If there is no way out, it is checkmate and the other side wins. Stalemate is different: the side to move has no legal move, but its king is not in check. That is a draw. (In xiangqi the same situation counts as a loss.)",
              ja: "王手されたときの対処は「キングを逃がす」「王手している駒を取る」「間に駒を挟む」の3通り。どれもできない状態がチェックメイト（詰み）で決着です。一方、王手されていないのに合法手が1つもない場合はステイルメイトとなり引き分けになります。",
            }),
          ],
        },
        {
          heading: t({
            zh: "三道一步杀与毕业实战",
            en: "Mate-in-one puzzles and the graduation game",
            ja: "1手詰み3問と卒業対局",
          }),
          paragraphs: [
            t({
              zh: "一步杀练习包括底线杀、王和后的配合，以及闷杀。如果走成了逼和，练习会拦下来说明原因。",
              en: "The mate-in-one puzzles cover the back-rank mate, the king and queen working together, and the smothered mate. If a move would lead to stalemate, the lesson stops you and explains why.",
              ja: "1手詰みのミニ練習では、バックランクメイト・キングとクイーンの連携・スマザードメイトの3パターンを解きます。うっかりステイルメイトになる手を指したときは、理由を説明してくれます。",
            }),
            t({
              zh: "毕业实战是一后一车对单王：和一台很弱的教学电脑下一盘，把它将死就能毕业，可以提示和悔棋。赢了会拿到手绘毕业证书，证书上写的是国际象棋。",
              en: "The graduation game is a queen and a rook against a lone king. Play the teaching computer, which is quite weak, to checkmate and you graduate; hints and take-backs are allowed. The hand-drawn certificate is for chess.",
              ja: "卒業対局はクイーンとルークで相手のキングを詰ませる実戦です。やさしい練習用AIが相手で、ヒントや待ったも使えます。勝つとチェス入門レッスンの手描き修了証がもらえます。",
            }),
          ],
        },
        {
          heading: t({
            zh: "在哪里学",
            en: "Where you learn",
            ja: "学習画面のしくみ",
          }),
          paragraphs: [
            t({
              zh: "左边是步骤列表，可以分组看，也可以任意跳到某一步；右边是同一个 3D 手绘棋盘。练习时必须真的走对，走错了小老师会温柔地说为什么。手机上棋盘在上、卡片在下，步骤列表放在抽屉里。学习进度存在这台设备上，两种棋分开记；地址里的 step 参数对应当前这一步，刷新页面会回到这一步。",
              en: "On the left is the list of steps, grouped, and you can jump to any step. On the right is the same hand-drawn 3D board. Practice moves must be the right ones; if you go wrong, the teachers explain why, gently. On a phone the board is on top, the card below, and the step list is in a drawer. Progress is kept on this device for each game, and the step in the address is the one on screen, so a refresh brings you back to it.",
              ja: "左側にステップ一覧、右側に手描き3D盤面が並び、好きなステップへ自由に移動できます。練習で間違えても先生がやさしく理由を教えてくれます。学習の進捗はゲームごとにこの端末へ自動保存され、ページを再読み込みしても元のステップから再開できます。",
            }),
          ],
        },
      ],
    },
    shogi: {
      title: t({
        zh: "日本将棋新手教程",
        en: "Learn Shogi (Japanese chess)",
        ja: "日本将棋入門レッスン",
      }),
      lead: t({
        zh: "两位小老师豆豆和米粒，8 步互动课带你轻松入门日本将棋。",
        en: "Two little teachers, Doudou and Mili, guide you through Shogi in 8 interactive steps.",
        ja: "2人の小さな先生・ドウドウとミリが、全8ステップの体験レッスンで日本将棋をやさしく教えます。",
      }),
      image: {
        src: t({
          zh: "/images/intro/ai-zh.jpg",
          en: "/images/intro/ai-en.jpg",
          ja: "/images/intro/ai-en.jpg",
        }),
        alt: t({
          zh: "纸上谈兵日本将棋新手教程：9×9 棋盘与互动步骤练习。",
          en: "Paper Generals Shogi beginner course: 9x9 board with step-by-step interactive practice.",
          ja: "Paper Generals の日本将棋入門レッスン：9×9の盤面で1ステップずつ練習できます。",
        }),
      },
      outline: [
        t({
          zh: "认识棋盘与玉将：9×9 棋盘、先手与后手，以及玉将八方向走法。",
          en: "Board and King: the 9x9 board, Sente vs Gote, and the King's eight directions.",
          ja: "盤面と玉将：9×9の盤面、先手・後手の向き、玉将の8方向の動き。",
        }),
        t({
          zh: "八种将棋子：步兵、香车、桂马、金将、银将、飞车与角行上手练习。",
          en: "All eight pieces: hands-on practice for Pawn, Lance, Knight, Gold, Silver, Rook and Bishop.",
          ja: "8種類の駒：歩・香・桂・金・銀・飛・角の動きを実際に指して習得。",
        }),
        t({
          zh: "敌阵翻面升变：亲手把步、飞、角走入敌阵，体验成金、龙王与龙马变身。",
          en: "Promotion in enemy camp: flip Pawn, Rook and Bishop into Tokin, Dragon and Horse.",
          ja: "敵陣での成り：歩・飛・角を敵陣へ進めて、と金・龍王・龍馬に変身。",
        }),
        t({
          zh: "持驹与打入：吃掉对手棋子收入手牌，再点击手牌打入棋盘空位。",
          en: "Captures and drops: capture an enemy piece into your hand rack and drop it back on the board.",
          ja: "持ち駒と打つ：取った相手の駒を持ち駒から盤上の空きマスへ打つ体験。",
        }),
        t({
          zh: "两个禁手与实战 1 手诘：分清二步与打步诘，最后用打入头金完成第一次将死。",
          en: "Two taboos and mate in 1: master Nifu and Uchifuzume, then deliver a classic Head Gold checkmate.",
          ja: "2つの反則と1手詰み：二歩・打ち歩詰めを確認し、最後は王道の頭金で1手詰み。",
        }),
      ],
      sections: [
        {
          heading: t({
            zh: "这门日本将棋课教什么",
            en: "What this Shogi course covers",
            ja: "この将棋レッスンで学べること",
          }),
          paragraphs: [
            t({
              zh: "两位小老师豆豆和米粒用 8 节循序渐进的互动课带你从零学会日本将棋：先认识 9×9 棋盘、先手与后手的朝向以及玉将，再依次练习步兵、香车、桂马、金将、银将、飞车和角行，每一关都在真实棋盘上亲手走子。",
              en: "Doudou and Mili walk you through Shogi from scratch in 8 hands-on lessons: start with the 9x9 board, Sente vs Gote, and the King, then practise Pawn, Lance, Knight, Gold, Silver, Rook and Bishop directly on the board.",
              ja: "2人の先生と一緒に、全8ステップで日本将棋を基礎から体験します。9×9の盤面と玉将から始まり、歩・香・桂・金・銀・飛・角まで、すべての駒を実際の盤上で動かしながら覚えられます。",
            }),
          ],
        },
        {
          heading: t({
            zh: "升变、持驹打入与头金 1 手诘",
            en: "Promotion, drops and the Head Gold mate",
            ja: "成り・持ち駒・頭金1手詰み",
          }),
          paragraphs: [
            t({
              zh: "学会基本走法后，你会亲手把步、飞、角走入敌阵完成成金、龙王、龙马升变；接着吃掉对手的金将收进手牌（持驹）并打入棋盘；最后通过小测验记住二步和打步诘两个经典禁手，并用经典的「打入头金」完成人生第一次 1 手诘将死。",
              en: "After the piece moves, you will promote Pawn, Rook and Bishop into Tokin, Dragon and Horse in the enemy camp, capture a Gold into your hand rack and drop it back, quiz yourself on Nifu and Uchifuzume, and finish with a classic Head Gold mate in one.",
              ja: "基本の動きのあとは、敵陣での成り（と金・龍王・龍馬）や、取った駒を持ち駒から打つルールを体験。二歩と打ち歩詰めのクイズを経て、最後は王道の「頭金」で人生初の1手詰みを決めます。",
            }),
          ],
        },
      ],
    },
  },
} satisfies Dictionary;

export default pageIntroContent;
