import { type Dictionary, t } from "intlayer";
import type { Speaker } from "./types";

/**
 * 日本将棋新手教程 (Japanese Shogi beginner lessons): all words in zh / en / ja.
 * Every `{ who, text }` object follows the same CourseText schema as
 * `learn-chess` and `learn-xiangqi`.
 */
const line = (who: Speaker, zh: string, en: string, ja: string) => ({
  who,
  text: t({ zh, en, ja }),
});

const learnShogiContent = {
  key: "learn-shogi",
  content: {
    steps: {
      "board-king": {
        title: t({
          zh: "9×9 棋盘与玉将",
          en: "The 9x9 board & King",
          ja: "9×9の盤面と玉将",
        }),
        say: [
          line(
            "a",
            "欢迎来到日本将棋！将棋下在 9×9 的格子里，所有棋子都是尖头指向对方的五边形。",
            "Welcome to Shogi! The board is 9 by 9 squares, and every piece is a wedge pointing toward your opponent.",
            "将棋の世界へようこそ！将棋は9×9のマスで指し、すべての駒は先端が相手側を向いた五角形です。"
          ),
          line(
            "b",
            "你在下方，叫做先手，棋子尖头朝上；对方在上方，叫做后手。中间这枚「玉将」最重要，每次可以往周围八个方向走一格！",
            "You sit at the bottom as Sente, moving first with pieces pointing up; your opponent is Gote. Protect your King: it moves one square in any of the eight directions!",
            "手前のあなたが先手（せんて）、奥が後手（ごて）です。いちばん大切な「玉将（王将）」は、周りの8方向どこへでも1マス進めます！"
          ),
        ],
        task: t({
          zh: "点一下你的「玉」，往周围任意一格走一步。",
          en: "Tap your King and move it one square in any direction.",
          ja: "自分の「玉」をクリックして、周りの好きなマスへ1マス動かしましょう。",
        }),
        hint: line(
          "a",
          "点亮着金圈的玉将，再点前面的任意一个蓝点格子。",
          "Tap the highlighted King, then tap any blue dot around it.",
          "金色の輪がついた玉将を選んで、周りの青い点のマスへ進めてみてください。"
        ),
        done: [
          line(
            "b",
            "太棒了！玉将虽然一次只走一格，但被将死就输了，一定要保护好它。",
            "Great move! The King only steps one square at a time, so keeping it safe is the heart of Shogi.",
            "ばっちりです！玉将は1マスずつしか動けませんが、詰まされると負けなのでしっかり守りましょう。"
          ),
        ],
        wrong: {},
      },

      "pawn-lance-knight": {
        title: t({
          zh: "步兵、香车与桂马",
          en: "Pawn, Lance & Knight",
          ja: "歩兵・香車・桂馬",
        }),
        say: [
          line(
            "a",
            "先认识三位只会往前冲的小将：步兵每次直走一格，吃子也是直往前吃。",
            "Meet three forward-charging pieces! The Pawn steps one square straight ahead, and captures straight ahead too.",
            "まずは前へ進む3つの駒を覚えましょう。歩兵（ふひょう）はまっすぐ前に1マス進み、取るときも前です。"
          ),
          line(
            "b",
            "香车像一支长矛，只能一路直往前冲；桂马能跳过挡路的棋子，往前跳两格再拐一格！",
            "The Lance zooms straight forward as far as the path is open. The Knight leaps over pieces two squares forward and one square sideways!",
            "香車（きょうしゃ）は前へまっすぐ何マスでも進めます。桂馬（けいま）は駒を飛び越えて、前2マス・横1マスへ跳ねます！"
          ),
        ],
        task: t({
          zh: "第一步：把中间的「步」往前走一格。",
          en: "Step 1: Move the center Pawn one square forward.",
          ja: "ステップ1：中央の「歩」を前に1マス進めましょう。",
        }),
        stages: [
          {
            say: [
              line(
                "a",
                "很好！现在试试右边的「香」，一路直冲吃掉前面的对手银将！",
                "Nice! Now slide the Lance on the right straight ahead to capture the enemy Silver!",
                "いい調子！次は右端の「香」で、まっすぐ進んで相手の銀を取りましょう！"
              ),
            ],
            task: t({
              zh: "第二步：用「香」直往前冲，吃掉红圈里的对手棋子。",
              en: "Step 2: Slide the Lance straight forward to capture the circled piece.",
              ja: "ステップ2：「香」をまっすぐ進めて、赤い輪の駒を取りましょう。",
            }),
          },
          {
            say: [
              line(
                "b",
                "漂亮！最后让「桂」跳过前面挡路的步兵，落到任意一个蓝点上！",
                "Awesome! Finally, jump the Knight over your own Pawn onto either blue dot!",
                "ナイス！最後は「桂」で前の歩を飛び越えて、青い点のどちらかへ跳ねましょう！"
              ),
            ],
            task: t({
              zh: "第三步：用「桂」跳过步兵，跳到前面的蓝点。",
              en: "Step 3: Jump the Knight over the Pawn to a blue dot.",
              ja: "ステップ3：「桂」で歩を飛び越えて、前の青い点へ跳ねましょう。",
            }),
          },
        ],
        hint: line(
          "a",
          "跟着绿色箭头或蓝点走：步往前一格，香直冲吃子，桂往前两格拐一格。",
          "Follow the green arrow or blue dots: Pawn one forward, Lance straight ahead, Knight two forward and one sideways.",
          "緑の矢印や青い点を目印に、歩は1マス前、香はまっすぐ前、桂は前2・横1へ動かしましょう。"
        ),
        done: [
          line(
            "a",
            "三位前锋全学会啦！记住它们都不能后退，一直向前冲。",
            "You mastered all three forward pieces! Remember, none of them can move backward.",
            "3つの前衛駒をマスターしました！どれも後ろには戻れないのが特徴です。"
          ),
        ],
        wrong: {},
      },

      "gold-silver": {
        title: t({
          zh: "金将与银将",
          en: "Gold & Silver Generals",
          ja: "金将と銀将",
        }),
        say: [
          line(
            "a",
            "金将和银将是将棋里最有特色的护卫！金将能走 6 个方向：除了斜后方两格，其他六个方向都能走一格。",
            "Gold and Silver Generals are Shogi's signature guards! Gold moves one square in six directions—everywhere except diagonally backward.",
            "金将（きんしょう）と銀将（ぎんしょう）は将棋ならではの頼もしい守り役！金将は斜め後ろ以外の6方向へ1マス動けます。"
          ),
          line(
            "b",
            "银将能走 5 个方向：往前三格加上斜后方两格，不能横走也不能直退。",
            "Silver moves one square in five directions: the three forward squares plus the two diagonal backward squares—never sideways or straight back.",
            "銀将は前3方向と斜め後ろ2方向の計5方向。横と真後ろには動けません。"
          ),
        ],
        task: t({
          zh: "第一步：点左边的「金」，往任意一个蓝点走一步（红叉是斜后方，不能走）。",
          en: "Step 1: Move the Gold General to any blue dot (the red crosses behind it are off-limits).",
          ja: "ステップ1：左の「金」を青い点のどこかへ1マス動かしましょう（赤い×の斜め後ろは進めません）。",
        }),
        stages: [
          {
            say: [
              line(
                "b",
                "对啦！现在把右边的「银」往斜后方的蓝点退一步，感受一下银将独特的斜退！",
                "Spot on! Now step the Silver General diagonally backward to one of the back blue dots!",
                "その通り！次は右の「銀」を斜め後ろの青い点へ引いて、銀ならではの動きを体感しましょう！"
              ),
            ],
            task: t({
              zh: "第二步：把「银」往斜后方退一格（左下或右下蓝点）。",
              en: "Step 2: Move the Silver General one square diagonally backward.",
              ja: "ステップ2：「銀」を斜め後ろ（左下か右下）の青い点へ動かしましょう。",
            }),
          },
        ],
        hint: line(
          "a",
          "金将可以直进、斜进、横走、直退；银将往斜后方退一格到蓝点。",
          "Gold moves orthogonally or diagonally forward; for Silver, step diagonally back to a blue dot.",
          "金は青い点の6方向、銀は斜め後ろの青い点へ1マス動かしてみてください。"
        ),
        done: [
          line(
            "a",
            "金守横平，银善斜进斜退，学会区分它俩就入门一半啦！",
            "Gold guards the flanks and Silver strikes diagonally—telling them apart is half the battle!",
            "横と真後ろを守る金、斜めに強い銀。この2枚の使い分けが将棋の面白さです！"
          ),
        ],
        wrong: {},
      },

      "rook-bishop": {
        title: t({
          zh: "飞车与角行",
          en: "Rook & Bishop",
          ja: "飛車と角行",
        }),
        say: [
          line(
            "a",
            "接下来是棋盘上威力最强的两位大将：飞车和角行！",
            "Next up are the two heavyweights on the board: the Rook and the Bishop!",
            "次は盤上でいちばん力強い大駒、飛車（ひしゃ）と角行（かくぎょう）です！"
          ),
          line(
            "b",
            "飞车横竖直走不限格数；角行斜着走不限格数，只要路上没棋子挡着就能一路冲过去！",
            "The Rook slides straight up, down, left, or right; the Bishop slides diagonally as far as the line is clear!",
            "飛車は縦横に何マスでも、角行は斜めに何マスでも、駒にぶつかるまで一気に進めます！"
          ),
        ],
        task: t({
          zh: "第一步：用「飞」直往前冲，吃掉红圈里的对手香车。",
          en: "Step 1: Slide the Rook straight up to capture the circled enemy Lance.",
          ja: "ステップ1：「飛」をまっすぐ進めて、赤い輪の相手の香車を取りましょう。",
        }),
        stages: [
          {
            say: [
              line(
                "b",
                "好球！现在用左边的「角」斜着一路冲过去，吃掉红圈里的对手银将！",
                "Great shot! Now slide the Bishop diagonally across the board to capture the circled Silver!",
                "ナイス！次は左の「角」を斜めに進めて、赤い輪の相手の銀を取りましょう！"
              ),
            ],
            task: t({
              zh: "第二步：用「角」斜线冲锋，吃掉红圈里的对手棋子。",
              en: "Step 2: Slide the Bishop diagonally to capture the circled piece.",
              ja: "ステップ2：「角」を斜めに進めて、赤い輪の駒を取りましょう。",
            }),
          },
        ],
        hint: line(
          "a",
          "跟着绿色箭头：飞车走直线，角行走斜线，一举吃掉目标。",
          "Follow the green arrow: Rook moves straight, Bishop moves diagonally.",
          "緑の矢印に沿って、飛車は縦、角は斜めへ進んで駒を取りましょう。"
        ),
        done: [
          line(
            "b",
            "太犀利了！飞车和角行合称「大驹」，升变之后还会变得更强！",
            "Sharp moves! The Rook and Bishop are called the major pieces, and they get even stronger when promoted!",
            "鮮やかです！飛車と角行は「大駒」と呼ばれ、成るとさらにパワーアップします！"
          ),
        ],
        wrong: {},
      },

      promotion: {
        title: t({
          zh: "敌阵翻面升变",
          en: "Promotion in enemy camp",
          ja: "敵陣で裏返る「成り」",
        }),
        say: [
          line(
            "a",
            "对方最远的三行叫做「敌阵」。只要棋子走进、留在或走出敌阵，就可以翻面升变，变成更强的棋子！",
            "The opponent's back three ranks are the enemy camp. Whenever a piece enters, moves inside, or leaves it, you can flip it over to promote!",
            "相手側の奥3段を「敵陣」と呼びます。駒が敵陣に入る・中で動く・出るとき、裏返して「成る」ことができます！"
          ),
          line(
            "b",
            "步、香、桂、银升变后全都变成「金将」的走法（步升变叫成金）；飞车变成「龙王」，角行变成「龙马」，分别多了斜走一格和直走一格的能力！",
            "Pawns, Lances, Knights, and Silvers all promote to move like a Gold General (a promoted Pawn is a Tokin). A Rook becomes a Dragon, and a Bishop becomes a Horse—gaining King-like steps!",
            "歩・香・桂・銀は成ると金将と同じ動きに（歩は「と金」）。飛車は斜め1マスも動ける「龍王」、角は縦横1マスも動ける「龍馬」に変身します！"
          ),
        ],
        task: t({
          zh: "第一步：把中间的「步」走入敌阵，并在弹窗里选择「升变」，变成成金！",
          en: "Step 1: Move the Pawn into the enemy camp and choose Promote to turn it into a Tokin!",
          ja: "ステップ1：中央の「歩」を敵陣へ進め、ポップアップで「成る」を選んで「と金」にしましょう！",
        }),
        stages: [
          {
            say: [
              line(
                "a",
                "翻身变成「と（成金）」啦！接下来把右边的「飞」走入敌阵，升变成威风的「龙王」！",
                "Flipped into a Tokin! Next, move the Rook into the enemy camp and promote it into a mighty Dragon!",
                "「と金」に変身しました！次は右の「飛」を敵陣へ進めて、「龍王」に成ってみましょう！"
              ),
            ],
            task: t({
              zh: "第二步：把「飞」往前走入敌阵，选择「升变」变成龙王！",
              en: "Step 2: Move the Rook into the enemy camp and choose Promote to become a Dragon!",
              ja: "ステップ2：「飛」を敵陣へ進めて「成る」を選び、龍王に変身させましょう！",
            }),
          },
          {
            say: [
              line(
                "b",
                "龙王登场！最后把左边的「角」斜着走入敌阵，升变成「龙马」！",
                "The Dragon arrives! Finally, slide the Bishop into the enemy camp and promote it into a Horse!",
                "龍王の誕生です！最後は左の「角」を斜めに敵陣へ入れて、「龍馬」に成りましょう！"
              ),
            ],
            task: t({
              zh: "第三步：把「角」斜走进入敌阵，选择「升变」变成龙马！",
              en: "Step 3: Move the Bishop diagonally into the enemy camp and choose Promote to become a Horse!",
              ja: "ステップ3：「角」を斜めに敵陣へ進め、「成る」を選んで龍馬にしましょう！",
            }),
          },
        ],
        hint: line(
          "a",
          "按绿色箭头把棋子走入上方三行的敌阵，弹出选择框时点左边的「升变」。",
          "Move the piece along the green arrow into the top three ranks, then tap Promote in the popup.",
          "緑の矢印どおりに上3段の敵陣へ動かし、出た確認画面で「成る」を選びましょう。"
        ),
        done: [
          line(
            "a",
            "成金、龙王、龙马全变身成功！注意玉将和金将本身不能升变哦。",
            "Tokin, Dragon, and Horse—all promoted! Just remember Kings and Golds never promote.",
            "と金・龍王・龍馬、すべて変身成功！玉将と金将は成れないことも覚えておきましょう。"
          ),
        ],
        wrong: {
          not_task: line(
            "b",
            "这一步我们要体验变身哦！再走一次，弹窗出现时点「升变」。",
            "Let's try promoting! Move into the green square and tap Promote in the popup.",
            "ここでは「成り」を体験しましょう！もう一度進めて「成る」を選んでみてください。"
          ),
        },
      },

      "capture-drop": {
        title: t({
          zh: "吃子变持驹与打入",
          en: "Captures & Drops",
          ja: "持ち駒と「打つ」",
        }),
        say: [
          line(
            "a",
            "日本将棋最迷人的规则来了：你吃掉的对手棋子不会出局，而是会变成你的「手牌（持驹）」！",
            "Here is Shogi's most exciting rule: captured pieces don't leave the game—they join your hand!",
            "将棋いちばんの醍醐味がこちら！取った相手の駒は自分の「持ち駒」として味方にできます！"
          ),
          line(
            "b",
            "轮到你时，可以不走棋盘上的子，而是点一下手牌，把它「打入」棋盘上的空格为你作战！",
            "On your turn, instead of moving on the board, you can tap a piece in your hand and drop it onto an empty square!",
            "自分の手番に盤上の駒を動かす代わりに、持ち駒を空いているマスへ「打つ」ことができます！"
          ),
        ],
        task: t({
          zh: "第一步：用「飞」吃掉前面的对手金将，看它飞进你的手牌区！",
          en: "Step 1: Capture the enemy Gold with your Rook and watch it join your hand!",
          ja: "ステップ1：「飛」で前の相手の金将を取り、持ち駒に入るのを見てみましょう！",
        }),
        stages: [
          {
            say: [
              line(
                "b",
                "看到没？金将已经躺在棋盘下方你的手牌区里啦！现在点手牌里的「金」，再点绿圈里的空格把它打入！",
                "See that? The Gold is now in your hand rack! Tap the Gold in your hand, then tap the green circled square to drop it!",
                "ほら、金将が手前の持ち駒に加わりました！持ち駒の「金」をクリックしてから、緑の輪のマスへ打ってみましょう！"
              ),
            ],
            task: t({
              zh: "第二步：点手牌区里的「金」，再点绿色圆圈的空格把它打入棋盘！",
              en: "Step 2: Tap the Gold in your hand rack, then tap the green circled square to drop it!",
              ja: "ステップ2：持ち駒の「金」を選び、緑の輪の空きマスへ打ちましょう！",
            }),
          },
        ],
        hint: line(
          "a",
          "第一步用飞车吃掉红圈金将；第二步点棋盘下方手牌里的「金」，再点绿圈空格。",
          "First capture the circled Gold with your Rook; then tap the Gold in your hand rack and tap the green circle.",
          "まず飛車で赤い輪の金を取り、次に持ち駒の「金」を選んで緑の輪のマスをクリックしましょう。"
        ),
        done: [
          line(
            "a",
            "恭喜！你完成了人生第一次「持驹打入」！打入只能以未升变的正面落地哦。",
            "Well done! You just made your first Shogi drop! Remember, pieces always drop unpromoted.",
            "おめでとうございます！初めての「持ち駒を打つ」成功です！打つときは必ず裏返さず表の状態で置きます。"
          ),
        ],
        wrong: {},
      },

      taboos: {
        title: t({
          zh: "两个禁手：二步与打步诘",
          en: "Two taboos: Nifu & Uchifuzume",
          ja: "2つの反則：二歩と打ち歩詰め",
        }),
        say: [
          line(
            "a",
            "打入虽然自由，但「步兵」有两个著名的禁手，千万不能犯！看棋盘上两个红叉：",
            "Drops are super flexible, but Pawns have two famous taboos—look at the two red crosses on the board:",
            "持ち駒は自由に打てますが、「歩」には絶対にやってはいけない2つの反則があります。盤上の2つの赤い×を見てみましょう。"
          ),
          line(
            "b",
            "第一是「二步」：同一竖列上如果已经有自己的未升变步兵，就不能再打入步兵。第二是「打步诘」：不能靠打入一枚步兵直接把对方玉将将死（但推棋盘上的步将死是可以的）！",
            "First, Nifu (two pawns): you cannot drop a Pawn on a file that already has your unpromoted Pawn. Second, Uchifuzume: you cannot checkmate immediately by dropping a Pawn (pushing a board Pawn to mate is fine)!",
            "1つ目は「二歩（にふ）」：同じ縦の列に自分の歩（と金は除く）があるとき、もう1枚歩を打てません。2つ目は「打ち歩詰め（うちふづめ）」：持ち駒の歩を打って即座に詰ませるのは反則です（盤上の歩を進めて詰ますのはOK）！"
          ),
        ],
        task: t({
          zh: "小测验：下面哪一条关于步兵打入禁手的说法是正确的？",
          en: "Quiz: Which statement about Shogi's two Pawn-drop taboos is true?",
          ja: "クイズ：歩を打つときの反則について、正しい説明はどれでしょう？",
        }),
        options: [
          t({
            zh: "同一竖列可以随便打两枚步兵，也可以直接打步兵将死对方。",
            en: "You may drop a second Pawn on the same file, and checkmate directly with a Pawn drop.",
            ja: "同じ縦の列に歩を2枚打ってもよく、歩を打って即詰みにしてもよい。",
          }),
          t({
            zh: "同一竖列不能打第二枚未升变步兵（二步），也不能用打入步兵直接将死（打步诘）。",
            en: "You cannot drop a second unpromoted Pawn on the same file (Nifu), nor checkmate directly with a Pawn drop (Uchifuzume).",
            ja: "同じ縦の列に未成の歩を打てず（二歩）、持ち駒の歩を打って即詰みにもできない（打ち歩詰め）。",
          }),
          t({
            zh: "吃掉的步兵永远不能再打入棋盘。",
            en: "Captured Pawns can never be dropped back onto the board.",
            ja: "取った歩は二度と盤上に打つことができない。",
          }),
        ],
        hint: line(
          "a",
          "记住名字就懂了：「二步」是同列两步，「打步诘」是打步直接将死，这两件事都不行！",
          "The names give it away: Nifu means two Pawns on one file, and Uchifuzume means checkmate by a Pawn drop—both are forbidden!",
          "名前の通り、「二歩」は同じ列に2枚の歩、「打ち歩詰め」は歩を打って詰ませること。どちらも反則です！"
        ),
        done: [
          line(
            "b",
            "答对了！记住二步和打步诘，你就再也不会在实战里误触禁手啦。",
            "Correct! Remember Nifu and Uchifuzume and you'll never stumble into an illegal drop.",
            "大正解！二歩と打ち歩詰めを覚えておけば、実戦でも安心して指せますね。"
          ),
        ],
        wrong: {},
      },

      "tsume-atamakin": {
        title: t({
          zh: "实战 1 手诘：打入头金",
          en: "Mate in 1: Head Gold drop",
          ja: "実戦1手詰み：頭金",
        }),
        say: [
          line(
            "a",
            "最后一关，来体验日本将棋最经典的杀法——「头金」！",
            "Final challenge! Try Shogi's most iconic checkmate pattern: the Head Gold (Atama-kin)!",
            "いよいよ最終ステップ！将棋でいちばん有名な詰みの形「頭金（あたまきん）」を決めましょう！"
          ),
          line(
            "b",
            "对方玉将缩在底线，你手里有一枚金将，棋盘上还有一枚步兵帮忙照看正前方。点手牌里的「金」，打到对方玉将头顶的绿点，一步将死！",
            "The enemy King sits on the back rank, your Pawn guards the square right in front of it, and you hold a Gold in hand. Drop the Gold directly in front of the King for checkmate!",
            "相手の玉が奥の段にいて、あなたの歩が玉の頭（すぐ前）を守っています。持ち駒の「金」を緑の点へ打って、1手で詰ませましょう！"
          ),
        ],
        task: t({
          zh: "点手牌里的「金」，打入对方玉将正前方的绿点，完成人生第一次将死！",
          en: "Tap the Gold in your hand rack and drop it on the green dot right in front of the enemy King for checkmate!",
          ja: "持ち駒の「金」を選び、相手玉のすぐ前（緑の点）に打って1手詰みを決めましょう！",
        }),
        hint: line(
          "a",
          "点棋盘下方手牌里的「金」，打入对方玉将正前方（绿点）——步兵会保护金将，对方玉将无路可逃！",
          "Tap the Gold in your hand and drop it on the green dot right in front of the enemy King—your Pawn protects it!",
          "持ち駒の「金」を相手玉のすぐ前（緑の点）に打ちましょう。後ろの歩が金を守っているので、玉は取れず逃げられません！"
        ),
        done: [
          line(
            "b",
            "将死（诘み）！太棒了，你刚刚用最经典的「头金」完成了人生第一次将棋将死！现在随时可以去人机对战里大显身手啦！",
            "Checkmate (Tsume)! Amazing—you just delivered your first Shogi checkmate with the classic Head Gold! You are ready to challenge the computer!",
            "詰み！お見事です！王道の「頭金」で人生初の将棋の詰みを決めました！さっそくAI対局にも挑戦してみてくださいね！"
          ),
        ],
        wrong: {},
      },
    },

    why: {
      not_your_piece: line(
        "a",
        "那是对手的棋子，要走尖头朝上的你的棋子哦。",
        "That's your opponent's piece—move one of your own pieces pointing upward!",
        "それは相手の駒です。先端が上を向いている自分の駒を動かしましょう。"
      ),
      own_piece: line(
        "a",
        "那一格站着你自己的棋子，不能重叠上去。",
        "Your own piece is already on that square.",
        "そこには自分の駒があるので進めません。"
      ),
      no_hand_piece: line(
        "a",
        "你的手牌里没有这枚棋子哦。",
        "You don't have that piece in your hand.",
        "その駒は持ち駒にありません。"
      ),
      drop_occupied: line(
        "b",
        "打入只能落在空格上，有棋子的格子不能打入哦。",
        "You can only drop a piece onto an empty square.",
        "持ち駒は空いているマスにしか打てません。"
      ),
      drop_dead_square: line(
        "b",
        "落到那里就没有地方可走了，将棋不允许把棋子打入死路。",
        "A piece cannot be dropped where it would have no legal moves left.",
        "そこへ打つと次から動けなくなるため、行き所のない場所には打てません。"
      ),
      nifu: line(
        "b",
        "这是「二步」禁手！这一竖列已经有你的未升变步兵，不能再打入步兵。",
        "That's Nifu! You already have an unpromoted Pawn on that file.",
        "「二歩」の反則です！同じ縦の列にはもう自分の歩があります。"
      ),
      uchifuzume: line(
        "b",
        "这是「打步诘」禁手！不能靠打入步兵直接把对方将死。",
        "That's Uchifuzume! You cannot checkmate directly by dropping a Pawn.",
        "「打ち歩詰め」の反則です！持ち駒の歩を打って即詰みにはできません。"
      ),
      must_promote: line(
        "a",
        "走到这里如果不升变就没路走了，必须选择升变哦。",
        "This piece has no moves left if unpromoted—it must promote here.",
        "これ以上進めなくなるため、ここでは必ず成る必要があります。"
      ),
      king_step: line(
        "a",
        "玉将每次只能走一格，往周围八个方向都可以。",
        "The King only moves one square at a time in any direction.",
        "玉将は周りの8方向へ1マスずつしか動けません。"
      ),
      pawn_step: line(
        "a",
        "步兵只能直往前走一格，不能横走或后退。",
        "A Pawn only moves one square straight forward.",
        "歩はまっすぐ前に1マスしか進めません。"
      ),
      lance_line: line(
        "a",
        "香车只能直往前冲，不能横走或后退。",
        "A Lance only slides straight forward.",
        "香車はまっすぐ前にしか進めません。"
      ),
      lance_blocked: line(
        "a",
        "前面有棋子挡路，香车不能跳过去。",
        "Another piece is blocking the Lance's path.",
        "途中に駒があって香車は飛び越えられません。"
      ),
      knight_shape: line(
        "b",
        "桂马只能往前两格再往左或右拐一格。",
        "A Knight jumps two squares forward and one square left or right.",
        "桂馬は前へ2マス、左右へ1マスの位置にだけ跳ねられます。"
      ),
      gold_step: line(
        "a",
        "金将不能走斜后方那两格，其他六个方向都可以走一格。",
        "A Gold General cannot move diagonally backward.",
        "金将は斜め後ろの2方向には動けません。"
      ),
      silver_step: line(
        "b",
        "银将只能往前三格或斜后方两格，不能横走或直退。",
        "A Silver General moves forward or diagonally backward—never sideways or straight back.",
        "銀将は横や真後ろには動けません。前3方向か斜め後ろへ進めます。"
      ),
      rook_line: line(
        "a",
        "飞车只能横着或竖着走直线。",
        "A Rook only moves straight horizontally or vertically.",
        "飛車は縦横にまっすぐしか動けません。"
      ),
      rook_blocked: line(
        "a",
        "路上有棋子挡着，飞车不能跳过它。",
        "A piece is in the Rook's way.",
        "途中に駒があるため、飛車は飛び越えられません。"
      ),
      bishop_diagonal: line(
        "b",
        "角行只能斜着走直线。",
        "A Bishop only moves diagonally.",
        "角行は斜めにまっすぐしか動けません。"
      ),
      bishop_blocked: line(
        "b",
        "斜线上有棋子挡着，角行不能跳过去。",
        "A piece is blocking the Bishop's diagonal.",
        "途中に駒があるため、角行は飛び越えられません。"
      ),
      dragon_step: line(
        "a",
        "龙王可以横竖直走，也能斜走一格。",
        "A Dragon moves like a Rook plus one square diagonally.",
        "龍王は縦横の直線と、斜め1マスへ動けます。"
      ),
      horse_step: line(
        "b",
        "龙马可以斜着直走，也能横竖走一格。",
        "A Horse moves like a Bishop plus one square orthogonally.",
        "龍馬は斜めの直線と、縦横1マスへ動けます。"
      ),
      in_check: line(
        "b",
        "你的玉将正被将军，必须先化解将军！",
        "Your King is in check—you must deal with the check first!",
        "玉が王手されています！まずは王手を防ぎましょう。"
      ),
      self_check: line(
        "b",
        "不能把玉将送进对方的攻击范围里哦。",
        "You cannot leave your own King in check.",
        "自分の玉が取られてしまう場所には動かせません。"
      ),
      wrong_piece: line(
        "a",
        "这一步要动的是亮着金圈（或提示里指定）的那枚棋子哦。",
        "Try moving the highlighted piece for this step!",
        "このステップでは、印のついた駒を動かしてみましょう。"
      ),
      not_task: line(
        "a",
        "这步走法合法，但不是这一步的任务，看看提示再试一次！",
        "That's a legal move, but not the goal of this step—check the marks and try again!",
        "ルール上は指せますが、このステップのお題とは違います。印を見てやり直してみましょう！"
      ),
    },

    cheer: [
      line("a", "走得好！", "Nice move!", "ナイス！"),
      line("b", "太棒了！", "Well done!", "お見事！"),
      line("a", "就是这样！", "Spot on!", "その調子！"),
    ],
    quizWrong: line(
      "b",
      "差一点点！再想想「二步」和「打步诘」的名字，换一个选项试试。",
      "Close! Think about the names Nifu and Uchifuzume and try another option.",
      "おしい！『二歩』と『打ち歩詰め』の意味を思い出して、もう一度選んでみてください。"
    ),
    squareWrong: line(
      "a",
      "不是那一格哦，再看看棋盘上的提示。",
      "Not that square—take another look at the board.",
      "そのマスではありません。盤面をもう一度よく見てみましょう。"
    ),
    notMate: line(
      "b",
      "这一步还不是将死，对方玉将还能逃掉！试试把金将打在对方玉将正前方。",
      "Not checkmate yet—the enemy King can still escape! Try dropping the Gold right in front of it.",
      "まだ詰みではありません。相手玉が逃げられてしまいます！玉のすぐ前に金を打ってみましょう。"
    ),
    notCheck: line(
      "a",
      "这一步没有将军，再想想怎么攻击对方玉将！",
      "That doesn't give check—aim at the enemy King!",
      "王手になっていません。相手の玉を狙ってみましょう！"
    ),
    battle: {
      lostPiece: line(
        "b",
        "哎呀，丢了一个子，注意保护好棋子哦！",
        "Oops, you lost a piece—keep an eye on your defenders!",
        "あっ、駒を取られてしまいました。守りに気をつけましょう！"
      ),
      win: [
        line(
          "a",
          "太厉害了！你赢下了这盘日本将棋！",
          "Well played! You won the Shogi game!",
          "お見事！将棋の対局に勝利しました！"
        ),
      ],
      lose: line(
        "b",
        "没关系，点「重来」再来一盘！",
        "No worries—tap Restart and try again!",
        "大丈夫、「やり直す」でもう一度挑戦しましょう！"
      ),
    },
  },
} satisfies Dictionary;

export default learnShogiContent;
