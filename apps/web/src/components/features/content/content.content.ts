import { type Dictionary, insert, t } from "intlayer";

/** Words shared by the content pages (rules, checkmates, famous games). */
const contentUi = {
  key: "content-ui",
  content: {
    crumbs: {
      home: t({ zh: "首页", en: "Home", ja: "ホーム" }),
      learn: t({ zh: "学下棋", en: "Learn", ja: "ルールを学ぶ" }),
      games: t({ zh: "名局", en: "Famous games", ja: "名局集" }),
      printables: t({ zh: "打印资料", en: "Printables", ja: "印刷素材" }),
      tactics: t({
        zh: "国际象棋战术",
        en: "Chess tactics",
        ja: "チェスのタクティクス",
      }),
    },
    /**
     * The byline: who wrote it, and how the chess on the page was checked
     * — only what was really done for that page (threads/45; the engine
     * records are in the threads named in docs/内容页开发.md §3).
     */
    bylines: {
      // legality only (rules pages, checkmate patterns, kids' guides, glossary)
      rules: insert(
        t({
          zh: "作者 {{name}} · 着法和局面都用网站下棋用的走法生成器检查过",
          en: "By {{name}} · every move and position checked with the move generator our games run on",
          ja: "執筆：{{name}} · すべての手順と局面は当サイトの対局用ムーブジェネレータで検証済み",
        })
      ),
      // chess pages that say a move is good or bad (Stockfish)
      stockfish: insert(
        t({
          zh: "作者 {{name}} · 着法用走法生成器检查过，好坏用 Stockfish 核对过",
          en: "By {{name}} · moves checked with our move generator, good and bad moves with Stockfish",
          ja: "執筆：{{name}} · 手順はムーブジェネレータで検証し、善悪は Stockfish で確認済み",
        })
      ),
      // xiangqi famous games (Pikafish and chessdb.cn)
      pikafish: insert(
        t({
          zh: "作者 {{name}} · 着法用走法生成器检查过，好坏用 Pikafish 和象棋云库核对过",
          en: "By {{name}} · moves checked with our move generator, good and bad moves with Pikafish and the chessdb.cn cloud library",
          ja: "執筆：{{name}} · 手順はムーブジェネレータで検証し、善悪は Pikafish と chessdb.cn で確認済み",
        })
      ),
      // xiangqi pages checked with Pikafish only (xiangqi pieces: the 「试一试」)
      pikafishOnly: insert(
        t({
          zh: "作者 {{name}} · 着法用走法生成器检查过，好坏用 Pikafish 核对过",
          en: "By {{name}} · moves checked with our move generator, good and bad moves with Pikafish",
          ja: "執筆：{{name}} · 手順はムーブジェネレータで検証し、善悪は Pikafish で確認済み",
        })
      ),
      // both games (piece values)
      engines: insert(
        t({
          zh: "作者 {{name}} · 着法用走法生成器检查过，好坏用 Stockfish（国际象棋）和 Pikafish（中国象棋）核对过",
          en: "By {{name}} · moves checked with our move generator, good and bad moves with Stockfish (chess) and Pikafish (xiangqi)",
          ja: "執筆：{{name}} · 手順はムーブジェネレータで検証し、善悪は Stockfish（チェス）と Pikafish（シャンチー）で確認済み",
        })
      ),
      // king and rook (the Lichess tablebase)
      tablebase: insert(
        t({
          zh: "作者 {{name}} · 着法用走法生成器检查过，步数用 Lichess 残局库核对过",
          en: "By {{name}} · moves checked with our move generator, move counts with the Lichess endgame tablebase",
          ja: "執筆：{{name}} · 手順はムーブジェネレータで検証し、手数は Lichess エンドゲームテーブルベースで確認済み",
        })
      ),
      // daily puzzles
      puzzles: insert(
        t({
          zh: "作者 {{name}} · 每道题都用走法生成器逐步检查过",
          en: "By {{name}} · every puzzle checked move by move with our move generator",
          ja: "執筆：{{name}} · 全問題をムーブジェネレータで1手ずつ検証済み",
        })
      ),
      // research pages (benefits of chess): studies checked against their abstracts
      research: insert(
        t({
          zh: "作者 {{name}} · 引用的研究都核对过论文摘要或全文，题目用走法生成器检查过",
          en: "By {{name}} · every study checked against its published abstract or full text, puzzles with our move generator",
          ja: "執筆：{{name}} · 引用研究は論文要旨または本文と照合し、問題はムーブジェネレータで検証済み",
        })
      ),
      // history pages (history of chess / xiangqi): facts checked against two sources
      history: insert(
        t({
          zh: "作者 {{name}} · 主要史实都对照过至少两个来源；只有一个来源的地方，写明了是谁说的",
          en: "By {{name}} · main facts checked against at least two sources; where there is only one, we say who said it",
          ja: "執筆：{{name}} · 主な史実は2つ以上の資料で照合し、出典が1つの箇所は発言元を明記しています",
        })
      ),
      // player / event pages with both historical facts and Stockfish-checked chess
      historyStockfish: insert(
        t({
          zh: "作者 {{name}} · 主要史实对照至少两个来源，棋局和题目用走法生成器与 Stockfish 核对过",
          en: "By {{name}} · main facts checked against at least two sources; game moves and puzzles checked with our move generator and Stockfish",
          ja: "執筆：{{name}} · 主な史実は2つ以上の資料で照合し、棋譜と問題はムーブジェネレータおよび Stockfish で検証済み",
        })
      ),
      // players pages (xiangqi masters): facts checked against two sources + game/puzzles with Pikafish
      playersXiangqi: insert(
        t({
          zh: "作者 {{name}} · 人物与赛事史实对照过至少两个来源，棋局与题目用走法生成器和 Pikafish 核对过",
          en: "By {{name}} · facts checked against at least two sources; game and puzzles checked with our move generator and Pikafish",
          ja: "執筆：{{name}} · 人物・大会の史実は2つ以上の資料で照合し、棋譜と問題はムーブジェネレータおよび Pikafish で検証済み",
        })
      ),
    },
    bylinePlain: insert(
      t({ zh: "作者 {{name}}", en: "By {{name}}", ja: "執筆：{{name}}" })
    ),
    toc: t({ zh: "这一页讲什么", en: "On this page", ja: "このページの内容" }),
    /** 「快问快答」 (quick-answers.tsx), before a page's 「接下来」. */
    quickAnswers: t({
      zh: "快问快答",
      en: "Quick answers",
      ja: "よくある質問（まとめ）",
    }),
    colon: t({ zh: "：", en: ": ", ja: "：" }),
    figure: t({ zh: "图", en: "Diagram", ja: "図" }),
    island: {
      board3d: t({ zh: "3D 棋盘", en: "3D board", ja: "3D盤" }),
      board2d: t({ zh: "2D 棋盘", en: "2D board", ja: "2D盤" }),
      boardSwitch: t({ zh: "换棋盘", en: "Board style", ja: "盤面切替" }),
      loading: t({
        zh: "棋盘马上就来…",
        en: "Setting up the board…",
        ja: "盤面を準備しています…",
      }),
      start: t({ zh: "回到开头", en: "Back to the start", ja: "最初に戻る" }),
      prev: t({ zh: "上一步", en: "Previous move", ja: "1手戻る" }),
      next: t({ zh: "下一步", en: "Next move", ja: "1手進む" }),
      end: t({ zh: "跳到最后", en: "Go to the end", ja: "最後へ進む" }),
      play: t({ zh: "自动播放", en: "Play", ja: "自動再生" }),
      pause: t({ zh: "暂停", en: "Pause", ja: "一時停止" }),
      atStart: t({ zh: "开始局面", en: "Starting position", ja: "初期局面" }),
      /** The replay's position: by move number (a move = White's and Black's turn), like the text's 「17 步」. */
      moveOf: insert(
        t({
          zh: "第 {{move}} 回合 · {{side}}",
          en: "Move {{move}} · {{side}}",
          ja: "{{move}}手目 · {{side}}",
        })
      ),
      continueAi: t({
        zh: "从这个局面和电脑接着下",
        en: "Play on from here against the computer",
        ja: "この局面からAIと続きを指す",
      }),
      tryTitle: t({ zh: "试一试", en: "Try it", ja: "試してみよう" }),
      yourMove: insert(
        t({
          zh: "轮到{{side}}走。",
          en: "{{side}} to move.",
          ja: "{{side}}の手番です。",
        })
      ),
      right: t({
        zh: "对啦！将死了！",
        en: "Yes! That's checkmate!",
        ja: "正解です！チェックメイト！",
      }),
      /** Xiangqi: the last move leaves the other side without a move (困毙, a win too). */
      rightStuck: t({
        zh: "对啦！对方一步棋也走不了，这叫「困毙」，也算赢！",
        en: "Yes! The other side has no move left — in xiangqi that's a win too!",
        ja: "正解です！相手は1手も動けません。シャンチーではこれも勝ちになります！",
      }),
      rightStep: t({
        zh: "走得好！看对方怎么应……",
        en: "Good move! Now watch the reply…",
        ja: "ナイス手！相手の応手を見てみましょう…",
      }),
      notMate: t({
        zh: "这步可以走，但还没有将死。再找找！",
        en: "That's a legal move, but it isn't checkmate yet. Look again!",
        ja: "ルール上は指せますが、まだ詰みではありません。もう一度探してみましょう！",
      }),
      notCheck: t({
        zh: "这步没有将军，对方还能慢慢想办法。",
        en: "That move isn't even check, so the other side has time.",
        ja: "この手は王手にならないため、相手に反撃の余裕を与えてしまいます。",
      }),
      /** Chess: the wrong move left the other side without a move, not in check (a draw). */
      notStalemate: t({
        zh: "哎呀，逼和了！对方没被将军，却一步棋也走不了，这是和棋。再找一步将军的棋！",
        en: "Oops, that's stalemate! The other side isn't in check but has no move — a draw. Find a move that gives check!",
        ja: "あっと、ステイルメイトです！王手ではないのに相手が動けず引き分けになってしまいます。王手になる手を探しましょう！",
      }),
      /** 「试一试」防守 (/checkmates/chess/scholars-mate): the reader's move holds. */
      defended: t({
        zh: "防住了！",
        en: "Well defended!",
        ja: "しっかり守れました！",
      }),
      rightPiece: t({
        zh: "对啦！吃到子了！",
        en: "Yes! You won a piece!",
        ja: "正解です！駒を取れました！",
      }),
      notPiece: t({
        zh: "这步不是答案，还有一步能赢得更多。再找找！",
        en: "Not this one — another move wins more. Look again!",
        ja: "この手ではありません。もっと大きく得できる手があります。もう一度探してみましょう！",
      }),
      /** 规则小题 (goal "move"): the move asked for; the page's reason follows. */
      rightMove: t({ zh: "对啦！", en: "Yes!", ja: "正解です！" }),
      notMove: t({
        zh: "这步可以走，但不是这道题要找的那一步。再看看题目！",
        en: "That move is allowed, but it isn't the one this puzzle asks for. Read the question again!",
        ja: "ルール上は指せますが、この問題で求められている手ではありません。問題文をもう一度読んでみましょう！",
      }),
      notMoveDraw: t({
        zh: "哎呀，逼和了！对方没被将军，却一步棋也走不了，这盘棋就和了。再想想！",
        en: "Oops, that's stalemate! The other side isn't in check but has no move, so the game is a draw. Think again!",
        ja: "あっと、ステイルメイトです！王手ではないのに相手が動けず引き分けになります。もう一度考えてみましょう！",
      }),
      illegal: t({
        zh: "这步不合规则，换一步试试。",
        en: "That move isn't allowed. Try another one.",
        ja: "ルール上この手は指せません。別の手を試してみましょう。",
      }),
      again: t({ zh: "再来一次", en: "Try again", ja: "もう一度" }),
      showAnswer: t({ zh: "看答案", en: "Show the answer", ja: "答えを見る" }),
      answer: t({ zh: "答案", en: "Answer", ja: "答え" }),
      /** Between the game's moves and a puzzle's moves past a resignation. */
      pastEnd: t({
        zh: "（对局到这里就认输了，题目接着走：）",
        en: "(the game ended here with a resignation; the puzzle goes on:)",
        ja: "（実戦はここで投了となりました。問題の続きはこちら：）",
      }),
      hintTap: t({
        zh: "点一个棋子，再点它要去的地方。",
        en: "Tap a piece, then tap where it should go.",
        ja: "駒をタップしてから、進みたいマスをタップしてください。",
      }),
      sides: {
        r: {
          xiangqi: t({ zh: "红方", en: "Red", ja: "赤" }),
          chess: t({ zh: "白方", en: "White", ja: "白" }),
          shogi: t({ zh: "先手", en: "Sente", ja: "先手" }),
        },
        b: {
          xiangqi: t({ zh: "黑方", en: "Black", ja: "黒" }),
          chess: t({ zh: "黑方", en: "Black", ja: "黒" }),
          shogi: t({ zh: "后手", en: "Gote", ja: "後手" }),
        },
      },
    },
    moveList: {
      title: t({ zh: "完整棋谱", en: "All the moves", ja: "全棋譜" }),
      white: t({ zh: "白方", en: "White", ja: "白" }),
      black: t({ zh: "黑方", en: "Black", ja: "黒" }),
    },
  },
} satisfies Dictionary;

export default contentUi;
