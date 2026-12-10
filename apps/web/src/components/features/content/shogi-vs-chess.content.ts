import { type Dictionary, t } from "intlayer";

/**
 * /shogi-vs-chess 世界三大象棋对比：日本将棋 vs 国际象棋 vs 中国象棋.
 * Trilingual (zh / en / ja), answer-first, question-style H2s, 3-column
 * overview table, 5 core mechanical differences (including rigorous
 * Chaturanga origin boundary matching /history-of-chess & /history-of-xiangqi),
 * gentle advice on which game kids/beginners should learn first, and 5 visible
 * quick answers (NO FAQPage JSON-LD).
 *
 * IMPORTANT: English strings must contain ZERO CJK / kana characters so
 * English glyph subsets stay byte-identical (20636 / 18428 / 5832 B).
 */
const shogiVsChessPage = {
  key: "shogi-vs-chess-page",
  content: {
    meta: {
      title: t({
        zh: "日本将棋、国际象棋与中国象棋的区别对比",
        en: "Shogi vs Chess vs Xiangqi: Key Differences",
        ja: "将棋とチェス・シャンチーの違い",
      }),
      description: t({
        zh: "世界三大象棋对比：日本将棋、国际象棋和中国象棋有什么区别？三栏总表对比棋盘、吃子打入、升变、和棋规则与历史渊源，附新手入门建议。",
        en: "Shogi vs chess vs xiangqi side by side: board sizes, piece drops, promotion zones, stalemate and repetition rules, shared roots, and which to learn first.",
        ja: "将棋・チェス・シャンチーの世界三大将棋を徹底比較。盤の大きさ、持ち駒の再投入、成り、引き分け・千日手、共通の起源、子どもや初心者が最初に選ぶならどれかを解説します。",
      }),
      ogAlt: t({
        zh: "世界三大象棋对比：日本将棋、国际象棋与中国象棋的棋盘和规则差异",
        en: "Shogi vs chess vs xiangqi: side-by-side comparison of boards, pieces, and rules",
        ja: "将棋・チェス・シャンチーの盤面とルールの違いを比較した図解",
      }),
    },
    title: t({
      zh: "世界三大象棋对比：日本将棋 vs 国际象棋 vs 中国象棋",
      en: "Shogi vs Chess vs Xiangqi: How the World's Three Great Chess Games Compare",
      ja: "将棋・チェス・シャンチーの違い徹底比較：世界三大将棋のルールと特徴",
    }),
    lead: t({
      zh: "**一句话看懂区别：**日本将棋、国际象棋和中国象棋的目标都一样——把对方的「王（玉将 / 帅将）」将死——但下起来的味道截然不同。**国际象棋**节奏紧凑、棋子威力大；**中国象棋**有楚河汉界和会「隔山打牛」的炮；**日本将棋**最神奇——**吃掉对方的棋子可以随时重新打回棋盘，越到残局越热闹！**下面一张总表和五个最有趣的差异，带你一次全看明白。",
      en: "**The short answer:** shogi, chess, and xiangqi all share the same goal — checkmate the enemy king — yet each feels like a world of its own. **Chess** is fast and punchy with a mighty Queen; **xiangqi** has a river, a palace, and leaping Cannons; and **shogi** has the wild twist that **captured pieces switch sides and drop back onto the board**, making endgames busier than ever! Below is a side-by-side table plus the five biggest differences.",
      ja: "**一言でわかる違い：**将棋・チェス・シャンチー（中国象棋）は、どれも「相手の王（玉・帥）を詰ませる」同じ目的のゲームですが、遊び心地はまったく別物です。**チェス**は強力なクイーンによるスピード感、**シャンチー**は盤を分ける「河」と駒を飛び越える「砲」、そして**将棋**は**取った駒を自分の駒として盤に戻せる「持ち駒」ルール**が最大の魅力です。まずは一覧表で比べてみましょう。",
    }),
    illustrations: {
      trio: t({
        zh: "手绘彩铅插图：国际象棋木质骑士、中国象棋红边圆棋与日本将棋五边形棋子并排同框",
        en: "Colored-pencil illustration of a wooden chess knight, a red-rimmed xiangqi disc, and a pentagonal shogi tile side by side",
        ja: "色鉛筆イラスト：チェスのナイト、シャンチーの丸駒、将棋の五角形の駒が並ぶ姿",
      }),
      boardsMap: t({
        zh: "手绘彩铅插图：三张分别绘有黑白格棋盘、楚河汉界棋盘与木质九路方格棋盘的明信片",
        en: "Colored-pencil illustration of three travel postcards showing a checkered chess board, a river-divided xiangqi board, and a 9×9 shogi grid",
        ja: "色鉛筆イラスト：チェス盤・河のあるシャンチー盤・9×9の将棋盤が描かれた3枚のポストカード",
      }),
    },
    figures: {
      "shogi-start": {
        alt: t({
          zh: "日本将棋 9×9 开局棋盘图",
          en: "Shogi 9×9 starting board",
          ja: "将棋の9×9初期配置図",
        }),
        caption: t({
          zh: "日本将棋（9×9 格子，每方 20 子）",
          en: "Shogi (9×9 squares, 20 pieces each)",
          ja: "将棋（9×9マス、各20枚）",
        }),
      },
      "chess-start": {
        alt: t({
          zh: "国际象棋 8×8 开局棋盘图",
          en: "Chess 8×8 starting board",
          ja: "チェスの8×8初期配置図",
        }),
        caption: t({
          zh: "国际象棋（8×8 格子，每方 16 子）",
          en: "Chess (8×8 squares, 16 pieces each)",
          ja: "チェス（8×8マス、各16枚）",
        }),
      },
      "xiangqi-start": {
        alt: t({
          zh: "中国象棋 9×10 交叉点开局棋盘图",
          en: "Xiangqi 9×10 intersections starting board",
          ja: "シャンチーの9×10交点初期配置図",
        }),
        caption: t({
          zh: "中国象棋（9×10 交叉点，每方 16 子）",
          en: "Xiangqi (9×10 intersections, 16 pieces each)",
          ja: "シャンチー（9×10交点、各16枚）",
        }),
      },
    },
    table: {
      id: "table",
      heading: t({
        zh: "一表看清：日本将棋 vs 国际象棋 vs 中国象棋",
        en: "At a glance: Shogi vs Chess vs Xiangqi",
        ja: "一覧表で比較：将棋 vs チェス vs シャンチー",
      }),
      columns: {
        shogi: t({ zh: "日本将棋", en: "Shogi", ja: "将棋" }),
        chess: t({ zh: "国际象棋", en: "Chess", ja: "チェス" }),
        xiangqi: t({ zh: "中国象棋", en: "Xiangqi", ja: "シャンチー" }),
      },
      rows: [
        {
          topic: t({
            zh: "棋盘大小与落子点",
            en: "Board & placement",
            ja: "盤のサイズと置き方",
          }),
          shogi: t({
            zh: "9×9 = 81 个格子，棋子放在**格子里**，无河无宫。",
            en: "9×9 = 81 squares; pieces stand **inside squares**; no river or palace.",
            ja: "9×9＝81マス。駒は**マスの中**に置く。河や九宮はなし。",
          }),
          chess: t({
            zh: "8×8 = 64 个黑白格，棋子放在**格子里**。",
            en: "8×8 = 64 checkered squares; pieces stand **inside squares**.",
            ja: "8×8＝64の白黒マス。駒は**マスの中**に置く。",
          }),
          xiangqi: t({
            zh: "9 条竖线 × 10 条横线 = 90 个**交叉点**，中间有「楚河汉界」与九宫。",
            en: "9×10 = 90 **line intersections**, split by a river with two 3×3 palaces.",
            ja: "縦9本×横10本＝90の**交点**に置く。中央に「河」、両端に「九宮」あり。",
          }),
        },
        {
          topic: t({
            zh: "棋子数量与种类",
            en: "Pieces per side",
            ja: "駒の数と種類",
          }),
          shogi: t({
            zh: "每方 **20 子**（8 种基础棋子，尖头朝向区分双方）。",
            en: "**20 pieces** each (8 types; pointed direction shows ownership).",
            ja: "各**20枚**（8種類。駒の向きで先手・後手を区別）。",
          }),
          chess: t({
            zh: "每方 **16 子**（6 种棋子，立体造型、黑白分明）。",
            en: "**16 pieces** each (6 types; sculpted shapes, light vs dark).",
            ja: "各**16枚**（6種類。立体的な造形と白黒の色で区別）。",
          }),
          xiangqi: t({
            zh: "每方 **16 子**（7 种棋子，圆形红黑汉字棋子）。",
            en: "**16 pieces** each (7 types; flat round discs in red and black).",
            ja: "各**16枚**（7種類。赤と黒の円盤に漢字が書かれている）。",
          }),
        },
        {
          topic: t({
            zh: "最核心的特色机制",
            en: "Signature mechanic",
            ja: "最大の特色ルール",
          }),
          shogi: t({
            zh: "**吃子打入（持驹）** + 敌阵三行大范围升变。",
            en: "**Captured piece drops** + wide 3-row promotion zone for 6 piece types.",
            ja: "**持ち駒の再投入（打ち）**＋敵陣3段での幅広い「成り」。",
          }),
          chess: t({
            zh: "威力巨大的**后**、**王车易位**与底线兵升变。",
            en: "The all-powerful **Queen**, **castling**, en passant, and pawn promotion.",
            ja: "最強の**クイーン**、**キャスリング**、ポーンの最終段昇格。",
          }),
          xiangqi: t({
            zh: "隔子吃子的**炮**、**将帅不能照面**、马腿象眼与过河兵。",
            en: "The leaping **Cannon**, **flying-general** rule, blocked Horse/Elephant, and river-crossing Soldiers.",
            ja: "駒を1つ飛び越えて取る**砲**、**王将どうしの直面禁止**、河を越える兵。",
          }),
        },
        {
          topic: t({
            zh: "胜负与和棋比例",
            en: "Wins & draw rate",
            ja: "勝敗と引き分け率",
          }),
          shogi: t({
            zh: "**无逼和**；极少和棋（约 1%–2%），千日手重复 4 次和棋，连续将军判负。",
            en: "**No stalemate draw**; draws are very rare (around 1%–2%); 4-fold repetition draws unless perpetual check (which loses).",
            ja: "**ステイルメイトなし**。引き分けは極めて少ない（約1〜2%）。千日手は4回同一局面、連続王手は反則負け。",
          }),
          chess: t({
            zh: "有**逼和**、子力不足和、三次重复和与 50 步和，高水平对局和棋较多。",
            en: "Has **stalemate**, insufficient material, threefold repetition, and 50-move draws; draws are common at top levels.",
            ja: "**ステイルメイト**・駒不足・同形3回・50手ルールがあり、上位対局ほど引き分けが増える。",
          }),
          xiangqi: t({
            zh: "**无逼和**（困毙算输）；长将不变判负，双方子力耗尽时常见和棋。",
            en: "**No stalemate draw** (having no move loses); perpetual check loses; draws happen mostly when attacking pieces run out.",
            ja: "**ステイルメイトなし**（動けなければ負け）。連続王手は負けだが、攻め駒が尽きると引き分けになりやすい。",
          }),
        },
        {
          topic: t({
            zh: "平均节奏与对局感",
            en: "Pace & feel",
            ja: "対局のテンポと手触り",
          }),
          shogi: t({
            zh: "开局温和、中残局**突然加速**，平均约 100–120 手（双方合计），常常一回合定生死。",
            en: "Calm opening, then an **explosive endgame** (often 100–120 plies) where one tempo decides everything.",
            ja: "序盤は穏やかに陣形を作り、終盤は**一気に速度戦**に（平均100〜120手前後）。1手の差で勝敗が決まる。",
          }),
          chess: t({
            zh: "开局很快接触交锋，子越换越少，残局讲究精确算路与兵的升变。",
            en: "Fast early contact; pieces trade down into crisp, geometric endgames centered on pawn promotion.",
            ja: "序盤から激しく駒がぶつかり、交換が進んだ終盤はポーンの昇格をめぐる緻密な技術戦になる。",
          }),
          xiangqi: t({
            zh: "车马炮开局即可远程出击，中局战术灵活多变，节奏明快。",
            en: "Chariots, Horses, and Cannons strike quickly from the opening; tactical middle games with a brisk rhythm.",
            ja: "車・馬・砲が序盤から遠くへ利き、中盤の鮮やかな手筋と軽快なテンポが魅力。",
          }),
        },
        {
          topic: t({
            zh: "最适合什么玩家？",
            en: "Best fit for",
            ja: "どんな人に向いている？",
          }),
          shogi: t({
            zh: "喜欢**逆转翻盘**、不怕复杂计算、想体验「把敌军收编成自己人」乐趣的玩家。",
            en: "Players who love **dramatic comebacks**, tactical attacks, and turning captured enemy pieces into allies.",
            ja: "**大逆転**や寄せ合いが好きで、取った駒を味方にするダイナミックな駆け引きを楽しみたい人。",
          }),
          chess: t({
            zh: "喜欢**规则简洁**、图形直观、想快速上手并和全球棋友对弈的孩子和新手。",
            en: "Kids and beginners who want **clean rules**, iconic sculpted pieces, and a huge worldwide community.",
            ja: "**シンプルなルール**で直感的に覚えたい子どもや初心者、世界中のプレイヤーと対局したい人。",
          }),
          xiangqi: t({
            zh: "喜欢**炮的奇妙跳吃**、大开大合的攻防、或者家里长辈本来就会下的家庭。",
            en: "Players who enjoy **creative Cannon tactics**, open attacking games, or playing with family who already know it.",
            ja: "**砲のトリッキーな攻撃**や開放的な攻防が好きで、家族や中華圏の棋文化にも親しみたい人。",
          }),
        },
      ],
    },
    differences: {
      id: "differences",
      heading: t({
        zh: "五个最有趣的机制差异",
        en: "Five fascinating differences in how they play",
        ja: "遊んでみると面白い5つのルール比較",
      }),
      items: [
        {
          id: "drops-vs-attrition",
          heading: t({
            zh: "1. 吃子打入 vs 棋子越下越少",
            en: "1. Piece drops vs pieces disappearing forever",
            ja: "1. 持ち駒の再投入 vs 駒が減っていく終盤",
          }),
          paragraphs: [
            t({
              zh: "在国际象棋和中国象棋里，棋子一旦被吃掉就彻底退场，所以棋盘上会从 32 个子慢慢缩水成三五个子的「残局」。这让国际象棋和中国象棋都有大量经典的少子残局技巧（比如单车杀王、马后炮）。",
              en: "In chess and xiangqi, a captured piece is gone for good, so a crowded 32-piece board gradually empties into a quiet endgame. Both games therefore have deep traditions of few-piece endgames like king-and-rook checkmate.",
              ja: "チェスやシャンチーでは、取られた駒はそのまま盤上から消えていきます。そのため終盤になるほど駒が減り、少ない駒で正確に詰め切るエンドゲーム技術（ルークとキングの詰みなど）が発達しました。",
            }),
            t({
              zh: "日本将棋彻底改写了这件事：**全盘 40 枚棋子从头到尾都不会减少！**被吃的棋子只是换了阵营，在驹台上蓄势待发。你以为自己优势很大，对手却可能凭空在你的玉将身边打入一连串金银，瞬间反杀——这也是将棋和棋极少、翻盘最刺激的原因。",
              en: "Shogi flips that script completely: **all 40 pieces stay in play from the first move to the last!** Captured pieces simply switch sides and wait in hand. Even a bare-looking corner can erupt in one turn when pieces rain back down onto the board — which is why shogi draws are so rare and comebacks feel electric.",
              ja: "将棋はここを根本から変えました。**40枚の駒は最初から最後まで1枚も減りません！**取られた駒は相手の持ち駒になって出番を待ち、終盤になるほど盤面がにぎやかになります。一瞬で形勢がひっくり返る大逆転が起きやすく、引き分けが極めて少ない理由もここにあります。",
            }),
          ],
        },
        {
          id: "promotion-scope",
          heading: t({
            zh: "2. 只有兵能升变，还是六种棋子都能升变？",
            en: "2. Pawn-only promotion vs six pieces that level up",
            ja: "2. ポーンだけ昇格 vs 6種類の駒が「成る」",
          }),
          paragraphs: [
            t({
              zh: "**国际象棋**只有兵走到最后一行才能升变（而且能直接变成全场最强的后）；**中国象棋**没有正式的翻面升变，但兵（卒）跨过楚河汉界后会多出左右横走的能力，算是一种温和的「过河变强」。",
              en: "In **chess**, only a Pawn promotes — and only on the very last row, where it can jump straight to a Queen. **Xiangqi** has no piece flipping at all, though Soldiers gain sideways moves once they cross the river.",
              ja: "**チェス**ではポーンだけが最終段で昇格（プロモーション）でき、一気に最強のクイーンへ変身できます。**シャンチー**には駒を裏返す昇格はありませんが、兵（卒）が中央の河を越えると横移動できるようになり、穏やかにパワーアップします。",
            }),
            t({
              zh: "**日本将棋**则把「升变」变成了游戏核心：除了玉将和金将，其余 **6 种棋子**只要进入对手最深的三行（敌阵）就能翻面升级！飞车变龙王、角行变龙马，连小小的步兵翻面成「と金」也能拥有金将的威力，让整盘棋充满「打进敌阵就变身」的冒险感。",
              en: "In **shogi**, promotion is central: **6 of the 8 piece types** can flip over anywhere in the opponent's last three rows! Rooks become Dragon Kings, Bishops become Dragon Horses, and even humble Pawns turn into Tokin with the power of a Gold General.",
              ja: "**将棋**では「成り」がゲームの主役です。玉と金以外の**6種類すべて**が、相手の陣地（奥3段）に入るだけで裏返ってパワーアップします！飛車は龍王、角は龍馬になり、小さな歩も「と金」になれば金将と同じ強さに変わります。",
            }),
          ],
        },
        {
          id: "zones-and-freedom",
          heading: t({
            zh: "3. 楚河九宫 vs 敌阵三行 vs 全盘无界",
            en: "3. River & palaces vs enemy camp vs open 8×8 board",
            ja: "3. 河と九宮 vs 敵陣3段 vs 境界のない8×8盤",
          }),
          paragraphs: [
            t({
              zh: "**中国象棋**的棋盘地形感最强：帅（将）和仕（士）一生不能离开 3×3 的**九宫**，相（象）不能跨过中间的**楚河汉界**，所以攻防天然分成前线和后院。",
              en: "**Xiangqi** has the strongest sense of geography: Generals and Advisors never leave their 3×3 **palace**, and Elephants never cross the **river**, naturally dividing the board into home defense and enemy territory.",
              ja: "**シャンチー**は盤面の地形がもっとも明確です。帥（将）と仕（士）は3×3の**九宮**から出られず、相（象）は中央の**河**を越えられないため、自陣の守りと前線の攻めがはっきり分かれます。",
            }),
            t({
              zh: "**国际象棋**没有地形边界，王和所有棋子都能走遍 64 个格子；**日本将棋**的玉将同样可以满盘游走（甚至在「入玉」局面下冲进对方大本营），但它用**敌阵三行**划出了无形的升变前线。",
              en: "**Chess** has no internal borders at all — every piece, including the King, can roam all 64 squares. **Shogi** also lets the King roam the entire 9×9 board (even marching into the opponent's camp!), while its invisible **three-row promotion zone** marks the front line where pieces power up.",
              ja: "**チェス**には盤内の境界がなく、キングを含むすべての駒が64マスを自由に動き回れます。**将棋**も玉将が盤全体へ移動でき（敵陣へ逃げ込む「入玉」もあります）、見えない境界として**敵陣3段**が成りの前線になっています。",
            }),
          ],
        },
        {
          id: "stalemate-and-repetition",
          heading: t({
            zh: "4. 逼和、困毙与千日手：三种棋怎么处理「走不动」和「重复」？",
            en: "4. Stalemate, Sennichite & perpetual check: how draws work",
            ja: "4. ステイルメイト・困斃・千日手：引き分けの違い",
          }),
          paragraphs: [
            t({
              zh: "很多刚学国际象棋的孩子最容易吃惊的一条规则是**逼和（Stalemate）**：把对方逼得一步棋都走不了，但正好没在将军，居然判和棋！如果你刚学会国际象棋，可以在[逼和专题页](/rules/chess/stalemate)看几个典型例子。",
              en: "One rule that surprises almost every young chess beginner is **stalemate**: trapping the enemy King with no legal move — while not in check — is a draw! (See examples on our [stalemate guide](/rules/chess/stalemate).)",
              ja: "チェスを始めたばかりの子どもが一番驚くルールが**ステイルメイト**です。王手をかけていない状態で相手の合法手をなくしてしまうと、勝ちではなく引き分けになります（詳しい例は[ステイルメイト解説](/rules/chess/stalemate)へ）。",
            }),
            t({
              zh: "**中国象棋**和**日本将棋**都没有逼和：轮到你走却无棋可走，无论有没有被将军，都算你输（中国象棋叫「困毙」）。至于重复局面，国际象棋「三次重复」算和棋，日本将棋「四次重复」算**千日手**和棋；但中国象棋和日本将棋都有一条相似的铁律——**靠连续将军把局面绕圈重复，不是和棋，而是长将方判负！**",
              en: "Neither **xiangqi** nor **shogi** has a stalemate draw: having no legal move on your turn loses. For repetitions, chess draws on 3-fold repetition while shogi draws on 4-fold repetition (**Sennichite**); yet both xiangqi and shogi share a strict rule against **perpetual check** — repeating a position by endless checking loses instead of drawing.",
              ja: "**シャンチー**と**将棋**にはステイルメイトがなく、自分の番で動けなければ負けです。同一局面の繰り返しは、チェスが3回で引き分け、将棋が4回で**千日手**（引き分け）ですが、シャンチーと将棋には**連続王手で局面を繰り返すと王手側が負け**になる共通の厳格なルールがあります。",
            }),
          ],
        },
        {
          id: "shared-roots",
          heading: t({
            zh: "5. 它们是同一个祖先吗？历史能确定什么、还不能确定什么？",
            en: "5. Do all three share one ancestor? What history knows — and doesn't",
            ja: "5. 3つは同じ祖先？歴史的にわかっていること・いないこと",
          }),
          paragraphs: [
            t({
              zh: "摆在一起看，三种棋都有王（玉/帅）、车（飞车/车）、马（桂马/马）、步兵（兵/卒），目标都是将死对方的王，显然属于同一个庞大的「象棋家族」。**大多数历史学者认为**，它们很可能都和大约 1400–1500 年前古印度的**恰图兰卡（Chaturanga）**有关：往西经波斯、阿拉伯传入欧洲，演变成国际象棋；往东传到中国和日本，吸收当地的棋盘和玩法，演变成中国象棋和日本将棋。",
              en: "Side by side, all three games feature a King, Chariots/Rooks, Horses/Knights, and foot soldiers, and all aim to checkmate the King — clearly belonging to one extended family. **Most historians believe** they trace back to **chaturanga**, recorded in India around 1,400 to 1,500 years ago: traveling west through Persia and the Arab world to become chess, and traveling east to meet local boards and traditions in China and Japan.",
              ja: "並べてみると、3つのゲームにはどれも王（玉・帥）、車（飛車・ルーク）、馬（桂馬・ナイト）、歩兵があり、王を詰ませる目的も同じです。**多くの歴史学者は**、約1,400〜1,500年前の古代インドのゲーム**チャトランガ**に共通のルーツがあると見ています。西へ伝わってチェスに、東へ伝わってシャンチーや将棋へと独自に進化したという説が主流です。",
            }),
            t({
              zh: "**不过，严谨的史实边界也要说清楚：**目前找到提到恰图兰卡的可靠文献（约公元 600 年前后），早于中国象棋和日本将棋现存最早的明确记载，但**「文献更早」并不等于「游戏一定更早」**——很多游戏在被写进书里之前早已流传许久，也有学者提出中国古代棋类对早期演变的影响。关于日本将棋独有的「吃子打入」规则，现存史料一般认为它在 16 世纪左右的日本战国时代定型并普及。想听更详细的故事，可以看看[国际象棋的历史](/history-of-chess)和[中国象棋的历史](/history-of-xiangqi)。",
              en: "**Still, it is important to stay honest about what the evidence can prove:** while the earliest reliable mentions of chaturanga (around 600 CE) predate the earliest clear records of xiangqi and shogi, **an older written record does not automatically prove an older game** — people often play games for centuries before writing the rules down, and scholars still debate exact eastern transmission paths. Shogi's signature piece-drop rule appears in Japanese records around the 16th century. For deeper stories with sources, read [the history of chess](/history-of-chess) and [the history of xiangqi](/history-of-xiangqi).",
              ja: "**ただし、歴史的に断定できない部分も正直に押さえておく必要があります。**チャトランガの確かな文献記録（西暦600年頃）はシャンチーや将棋の現存最古の記録より古いものの、**「記録が古いこと」は必ずしも「ゲームの誕生が早いこと」を証明しません**。東アジアへの具体的な伝播ルートには今も議論があります。なお、将棋独自の「持ち駒」ルールは16世紀頃の日本で定着したとされています。詳しくは[チェスの歴史](/history-of-chess)や[シャンチーの歴史](/history-of-xiangqi)もご覧ください。",
            }),
          ],
        },
      ],
    },
    whichFirst: {
      id: "which-first",
      heading: t({
        zh: "孩子或新手，应该先学哪一种？",
        en: "Which game should kids or beginners learn first?",
        ja: "子どもや初心者はどれから始めるのがおすすめ？",
      }),
      paragraphs: [
        t({
          zh: "**好消息是：先学哪一种都完全没关系！**三种棋培养的专注力、空间想象和「先想一步再落子」的习惯完全相通，学会其中一种，再学另外两种通常只要一个下午。",
          en: "**The good news: you can't make a wrong choice!** All three build patience, pattern recognition, and the habit of thinking ahead. Once you learn one, picking up the other two usually takes just an afternoon.",
          ja: "**うれしいことに、どれから始めても大正解です！**集中力や先を読む力は3つすべてに共通しているので、1つ覚えれば残りの2つも半日ほどでルールがつかめます。",
        }),
        t({
          zh: "- **从 0 开始、想最快上手：**推荐先试试[国际象棋](/learn/chess)——棋子只有 6 种，造型一眼就能认出，没有汉字门槛，规则最容易在一节亲子课里讲完。",
          en: "- **Want the quickest start from scratch?** Try [chess](/learn/chess) first — only 6 piece types, instantly recognizable shapes, and a gentle learning curve for kids.",
          ja: "- **ゼロから一番早く覚えたいなら：**駒が6種類だけで見た目がわかりやすい[チェス](/learn/chess)から始めるのがスムーズです。",
        }),
        t({
          zh: "- **家里有人会下、或者喜欢「炮」和战术对攻：**直接从[中国象棋](/learn/xiangqi)入手，和爷爷奶奶、爸爸妈妈一起切磋最有成就感。",
          en: "- **Have family who already play, or love clever Cannon tactics?** Jump straight into [xiangqi](/learn/xiangqi) — it's one of the best multi-generational family games in the world.",
          ja: "- **「砲」のユニークな攻め方や家族対局が好きなら：**[シャンチー入門](/learn/xiangqi)から試してみましょう。",
        }),
        t({
          zh: "- **已经会一点棋、想体验「吃子反用」和绝地翻盘：**立刻来试试[日本将棋入门课](/learn/shogi)和[日本将棋规则指南](/rules/shogi)，再打开[将棋人机对战](/ai?variant=shogi)（记得可以一键切换国际走法图标！）。",
          en: "- **Curious about piece drops, promotions, and zero-draw drama?** Start our interactive [shogi lessons](/learn/shogi), read the [shogi rules guide](/rules/shogi), and play a free game against the [shogi AI](/ai?variant=shogi) (with optional movement-dot icons!).",
          ja: "- **持ち駒の大逆転や「成り」を楽しみたいなら：**[将棋入門レッスン](/learn/shogi)や[将棋のルール初心者入門](/rules/shogi)で基本を覚えて、さっそく[AIと将棋対局](/ai?variant=shogi)に挑戦してみましょう（動きが見えるアイコン表示にも切り替えられます）。",
        }),
        t({
          zh: "纸上谈兵已经把**国际象棋、中国象棋和日本将棋**全都放进了同一个免费的[人机对战页](/ai)和[学下棋总览](/learn)里，免注册、无广告，想换哪一种棋，点一下就能玩。",
          en: "Paper Generals brings **chess, xiangqi, and shogi** together in one free, ad-free [Play vs AI](/ai) page and [Learn hub](/learn) — switch games anytime with a single click.",
          ja: "Paper Generals では**将棋・チェス・シャンチー**の3つすべてを、登録不要・無料の[AI対局](/ai)と[ルールを学ぶ](/learn)ページでいつでも切り替えて遊べます。",
        }),
      ],
    },
    quick: [
      {
        q: t({
          zh: "日本将棋、国际象棋和中国象棋，哪一种最难？",
          en: "Which is harder: shogi, chess, or xiangqi?",
          ja: "将棋・チェス・シャンチーの中で一番難しいのはどれ？",
        }),
        a: t({
          zh: "入门难度差不多，大约半小时就能学会基本走法；如果看棋局变化数量（博弈树复杂度），日本将棋因为 9×9 棋盘更大加上「吃子打入」，残局分支最多；但三种棋在高水平阶段都深不见底，对新手来说最重要的是先选自己最感兴趣的那一种。",
          en: "All three take about half an hour to learn the basics. In pure number of legal positions, shogi has the largest branching factor because of its 9×9 board and piece drops — yet all three are endlessly deep at master level. Pick the one that sparks your curiosity first!",
          ja: "基本ルールを覚える難しさはどれも同じくらい（30分ほど）です。変化の数（ゲーム木の複雑さ）では、盤が広く持ち駒がある将棋が最も大きいとされますが、どれも奥深さは無限大なので、興味が湧いたものから始めるのが一番です。",
        }),
      },
      {
        q: t({
          zh: "为什么日本将棋的棋子不像国际象棋那样分黑白两色？",
          en: "Why are shogi pieces all one colour instead of white and black?",
          ja: "なぜ将棋の駒はチェスのように白黒に分かれていないの？",
        }),
        a: t({
          zh: "因为日本将棋有「吃子打入」规则！如果棋子分成红黑两色，吃掉对方的黑子就不能当成自己的红子打回棋盘了。用统一的木色加「五边形尖头朝向」，吃掉后只需调转方向就能立刻归你使用。",
          en: "Because of piece drops! If pieces were painted white and black, a captured black piece couldn't become a white piece on your team. Making every piece the same wood colour and using the pointed tip to show ownership lets captured pieces switch sides instantly.",
          ja: "取った駒を自分の駒として再投入する「持ち駒」ルールがあるからです！色分けされていると敵の駒を味方として使いにくいため、同じ木の色にして「尖った向き」だけで敵味方を見分ける工夫が生まれました。",
        }),
      },
      {
        q: t({
          zh: "日本将棋里有「后（Queen）」或「炮（Cannon）」吗？",
          en: "Does shogi have a Queen or a Cannon?",
          ja: "将棋にチェスのクイーンやシャンチーの砲のような駒はありますか？",
        }),
        a: t({
          zh: "开局时都没有。日本将棋最强的长距离棋子是**飞车**（像车）和**角行**（像象），它们进入敌阵升变成**龙王**和**龙马**后，威力才会接近国际象棋的后；此外将棋还有独有的**金将、银将和香车**，近身肉搏非常精彩。",
          en: "Not at the start. Shogi's long-range stars are the **Rook** and **Bishop**, which power up into a **Dragon King** and **Dragon Horse** upon promotion — approaching a Queen's strength. Shogi also has unique close-range fighters like Gold, Silver, and Lance.",
          ja: "初期配置にはありません。将棋の長距離駒は**飛車**と**角行**で、敵陣で**龍王**・**龍馬**に成るとクイーンに近い強さになります。その代わり、金将・銀将・香車といった将棋ならではの接近戦の駒が充実しています。",
        }),
      },
      {
        q: t({
          zh: "只想对比中国象棋和国际象棋，有更细的版本吗？",
          en: "Is there a dedicated comparison for just xiangqi and chess?",
          ja: "シャンチーとチェスだけを詳しく比べたページはありますか？",
        }),
        a: t({
          zh: "有！我们在[中国象棋和国际象棋的区别](/xiangqi-vs-chess)里把两种棋的棋子一一对应、逐条对比，如果你已经会其中一种、想快速学会另一种，那一页非常顺手。",
          en: "Yes! Our [Xiangqi vs Chess](/xiangqi-vs-chess) page pairs up every single piece between those two games, which is handy if you already know one and want to learn the other fast.",
          ja: "はい！[シャンチーとチェスの違い](/xiangqi-vs-chess)では2つのゲームの駒を1対1で詳しく比較しています。",
        }),
      },
      {
        q: t({
          zh: "可以在一个网站里免费同时玩这三种棋吗？",
          en: "Can I play all three games for free on one website?",
          ja: "このサイトだけで3つのゲームをすべて無料で遊べますか？",
        }),
        a: t({
          zh: "可以！在纸上谈兵的[人机对战](/ai)和联机房间里，国际象棋、中国象棋和日本将棋全部免费开放，打开浏览器就能直接和电脑或朋友对弈。",
          en: "Yes! Paper Generals lets you play chess, xiangqi, and shogi for free right in your browser — against our [computer opponent](/ai) or with a friend via a room link.",
          ja: "はい！Paper Generals の[AI対局](/ai)や友達との対局ルームでは、将棋・チェス・シャンチーの3種類すべてを登録不要・無料で遊べます。",
        }),
      },
    ],
    sources: {
      id: "sources",
      heading: t({
        zh: "规则与历史参考来源",
        en: "Sources & further reading",
        ja: "参考文献・公式資料",
      }),
      intro: t({
        zh: "本页规则对比与象棋家族历史边界综合自以下公开资料，并与本站既有历史专题互校。",
        en: "The rule comparisons and historical boundaries on this page draw on public references cross-checked against our history guides.",
        ja: "本ページのルール比較および歴史記述は、以下の公開資料と当サイトの歴史解説ページを照合して作成しています。",
      }),
      items: {
        jsaHistory: t({
          zh: "日本将棋连盟（日本将棋連盟）——将棋的历史与演进概述",
          en: "Japan Shogi Association (JSA) — History of shogi (Japanese)",
          ja: "日本将棋連盟 — 将棋の歴史",
        }),
        wikiShogi: t({
          zh: "维基百科（英文）——Shogi（三大象棋关系、持驹起源与规则对比）",
          en: "Wikipedia — Shogi (history, drop rule origins, and comparison with chess and xiangqi)",
          ja: "Wikipedia（英語版）— Shogi（歴史・持ち駒の起源・他種目との比較）",
        }),
      },
    },
  },
} satisfies Dictionary;

export default shogiVsChessPage;
