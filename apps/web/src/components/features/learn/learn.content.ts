import { type Dictionary, insert, t } from "intlayer";

/**
 * 新手教程的界面文字（不配音）：选棋种页、步骤列表、步骤卡片的按钮、毕业证书。
 * 课程的讲解和台词在 game/learn/<棋种>.content.ts。
 */
const learnContent = {
  key: "learn",
  content: {
    /** Screen readers: a line's recording is still loading (teacher-line). */
    voiceLoading: t({
      zh: "配音加载中",
      en: "Loading the voice",
      ja: "音声を読み込んでいます",
    }),
    teachers: {
      a: t({ zh: "豆豆", en: "Doudou", ja: "ドウドウ" }),
      b: t({ zh: "米粒", en: "Mili", ja: "ミリ" }),
    },
    chooser: {
      title: t({ zh: "学下棋", en: "Learn to play", ja: "ルールを学ぶ" }),
      subtitle: t({
        zh: "两位小老师豆豆和米粒，一步一步教你认识棋子、学会规则，最后赢下一盘！",
        en: "Two little teachers, Doudou and Mili, show you every piece and every rule, step by step, until you win a real game!",
        ja: "2人の小さな先生・ドウドウとミリが、駒の動きからルールまで1歩ずつ教えてくれます。最後は実戦で勝利を目指しましょう！",
      }),
      steps: insert(
        t({
          zh: "{{count}} 步 · 有讲解、有练习，每一步都有配音",
          en: "{{count}} steps · explanations, practice and voices for every step",
          ja: "全{{count}}ステップ · 解説・練習・音声ガイド付き",
        })
      ),
      xiangqiBlurb: t({
        zh: "从认识棋盘、楚河汉界，到马走日、炮翻山，最后和教学电脑下一盘拿毕业证书。",
        en: "From the board and the river to the horse’s jump and the cannon’s leap, then a real game for your certificate.",
        ja: "盤面や楚河漢界から、馬や砲の動きまで丁寧に学習。最後は練習用AIに勝って修了証をもらえます。",
      }),
      chessBlurb: t({
        zh: "从六种棋子走起，学会王车易位、吃过路兵和升变，最后和教学电脑下一盘拿毕业证书。",
        en: "From the six pieces to castling, en passant and promotion, then a real game for your certificate.",
        ja: "6種類の駒の動きから、キャスリング・アンパッサン・プロモーションまで学習。最後は練習用AIに勝って修了証をもらえます。",
      }),
      shogiBlurb: t({
        zh: "认识 9×9 棋盘和八种将棋子，亲手体验敌阵升变、吃子变手牌打入、二步与打步诘，最后用头金一步将死！",
        en: "Learn the 9x9 board and eight Shogi pieces, try promotion, captures and drops, master Nifu and Uchifuzume, and deliver your first Head Gold mate!",
        ja: "9×9の盤面と8種類の駒、敵陣での成り、持ち駒の打ち方、二歩・打ち歩詰めまで体験。最後は王道の「頭金」で1手詰みに挑戦！",
      }),
      soon: t({ zh: "即将上线", en: "Coming soon", ja: "近日公開" }),
      start: t({ zh: "开始学 →", en: "Start →", ja: "はじめる →" }),
      resume: insert(
        t({
          zh: "接着学 · 第 {{n}} 步 →",
          en: "Continue · step {{n}} →",
          ja: "続きから · ステップ {{n}} →",
        })
      ),
      again: t({
        zh: "再学一遍 →",
        en: "Learn it again →",
        ja: "もう一度学ぶ →",
      }),
      progress: insert(
        t({
          zh: "完成了 {{done}} / {{total}} 步",
          en: "{{done}} of {{total}} steps done",
          ja: "{{done}} / {{total}} ステップ完了",
        })
      ),
      graduated: t({ zh: "🎓 已毕业", en: "🎓 Graduated", ja: "🎓 修了済み" }),
      playInstead: t({
        zh: "已经会下了？直接去和电脑下一盘 →",
        en: "Already know how? Play the computer →",
        ja: "すでにルールを知っていますか？そのままAI対戦へ →",
      }),
    },
    groups: {
      board: t({ zh: "认识棋盘", en: "The board", ja: "盤面を知ろう" }),
      pieces: t({ zh: "认识棋子", en: "The pieces", ja: "駒の動き" }),
      rules: t({ zh: "规则", en: "The rules", ja: "ルール" }),
      drills: t({ zh: "小练习", en: "Puzzles", ja: "ミニ練習" }),
      battle: t({ zh: "毕业实战", en: "Graduation", ja: "卒業対局" }),
    },
    kinds: {
      explain: t({ zh: "讲解", en: "Watch", ja: "解説" }),
      practice: t({ zh: "练习", en: "Try it", ja: "練習" }),
      quiz: t({ zh: "测验", en: "Quiz", ja: "クイズ" }),
      battle: t({ zh: "实战", en: "Game", ja: "実戦" }),
    },
    lesson: {
      courseName: {
        xiangqi: t({
          zh: "中国象棋新手课",
          en: "Xiangqi for beginners",
          ja: "シャンチー入門レッスン",
        }),
        chess: t({
          zh: "国际象棋新手课",
          en: "Chess for beginners",
          ja: "チェス入門レッスン",
        }),
        shogi: t({
          zh: "日本将棋新手课",
          en: "Shogi for beginners",
          ja: "将棋入門レッスン",
        }),
      },
      stepOf: insert(
        t({
          zh: "第 {{n}} / {{total}} 步",
          en: "Step {{n}} of {{total}}",
          ja: "ステップ {{n}} / {{total}}",
        })
      ),
      stepsTitle: t({ zh: "步骤", en: "Steps", ja: "ステップ一覧" }),
      openSteps: t({ zh: "☰ 步骤", en: "☰ Steps", ja: "☰ ステップ" }),
      prev: t({ zh: "← 上一步", en: "← Back", ja: "← 前へ" }),
      next: t({ zh: "下一步 →", en: "Next →", ja: "次へ →" }),
      toGraduation: t({
        zh: "去毕业实战 →",
        en: "To the graduation game →",
        ja: "卒業対局へ →",
      }),
      hint: t({ zh: "💡 提示", en: "💡 Hint", ja: "💡 ヒント" }),
      retry: t({
        zh: "↻ 重来这一步",
        en: "↻ Try again",
        ja: "↻ このステップをやり直す",
      }),
      undo: t({ zh: "↩ 悔棋", en: "↩ Undo", ja: "↩ 待った" }),
      restart: t({ zh: "↻ 重来", en: "↻ Restart", ja: "↻ 最初から" }),
      play: t({ zh: "▶ 听小老师讲", en: "▶ Listen", ja: "▶ 先生の解説を聞く" }),
      pause: t({ zh: "⏸ 停一下", en: "⏸ Stop", ja: "⏸ 一時停止" }),
      replay: t({ zh: "↻ 再听一遍", en: "↻ Hear again", ja: "↻ もう一度聞く" }),
      tapToHear: t({
        zh: "点一下，听小老师讲 🔊",
        en: "Tap to hear the teachers 🔊",
        ja: "タップして先生の解説を聞く 🔊",
      }),
      autoplay: t({ zh: "自动播放", en: "Auto-play", ja: "自動再生" }),
      autoplayHint: t({
        zh: "进入每一步时自动读给你听",
        en: "Read each step aloud when it opens",
        ja: "各ステップを開いたときに自動で読み上げます",
      }),
      muted: t({
        zh: "声音关着：点 🔊 打开就能听到小老师讲解",
        en: "Sound is off: turn it on with 🔊 to hear the teachers",
        ja: "音声がオフです：🔊 をオンにすると先生の解説が聞けます",
      }),
      task: t({ zh: "任务", en: "Your task", ja: "ミッション" }),
      taskDone: t({ zh: "完成！", en: "Done!", ja: "クリア！" }),
      watchAgain: t({
        zh: "▶ 再看一遍",
        en: "▶ Watch again",
        ja: "▶ もう一度見る",
      }),
      /** The small link under a step to the content pages (step-more.ts). */
      more: {
        rules: t({
          zh: "📖 规则页里有这一条的图和细节 →",
          en: "📖 More on this, with diagrams, in the rules →",
          ja: "📖 ルールページで図解と詳細を見る →",
        }),
        mates: t({
          zh: "📖 再学 10 种基本杀法，每种一道题 →",
          en: "📖 Learn 10 basic checkmates, each with a puzzle →",
          ja: "📖 基本の詰みパターン10種を問題付きで学ぶ →",
        }),
        game: t({
          zh: "📖 看一盘名局怎样用将死收尾：歌剧院对局 →",
          en: "📖 See a famous game end in checkmate: the Opera Game →",
          ja: "📖 チェックメイトで決まる名局を見る：オペラゲーム →",
        }),
        xqGame: t({
          zh: "📖 看一局古谱名局：《橘中秘》弃马局，13 个回合用重炮将死 →",
          en: "📖 See a famous old game: the Juzhongmi horse sacrifice, mate in 13 moves →",
          ja: "📖 古譜の名局を見る：『橘中秘』棄馬局（13手で重砲詰め） →",
        }),
      },
      startOver: t({
        zh: "从头再来",
        en: "Start over",
        ja: "最初からやり直す",
      }),
      startOverAsk: t({
        zh: "清空学习进度，从第一步重新开始？",
        en: "Clear your progress and start again from step 1?",
        ja: "学習の進捗をリセットして、ステップ1からやり直しますか？",
      }),
      yes: t({ zh: "好的", en: "Yes", ja: "はい" }),
      no: t({ zh: "算了", en: "No", ja: "やめる" }),
      thinking: t({
        zh: "教学电脑想一想…",
        en: "The teaching computer is thinking…",
        ja: "練習用AIが考えています…",
      }),
      yourMove: t({
        zh: "轮到你走（红方）",
        en: "Your move (Red)",
        ja: "あなたの手番（赤）",
      }),
      yourMoveWhite: t({
        zh: "轮到你走（白方）",
        en: "Your move (White)",
        ja: "あなたの手番（白）",
      }),
      yourMoveSente: t({
        zh: "轮到你走（先手）",
        en: "Your move (Sente)",
        ja: "あなたの手番（先手）",
      }),
      won: t({ zh: "你赢了！", en: "You won!", ja: "あなたの勝ちです！" }),
      lost: t({ zh: "这盘没赢", en: "Not this time", ja: "今回は負けました" }),
      certificate: t({
        zh: "🎓 看毕业证书",
        en: "🎓 See your certificate",
        ja: "🎓 修了証を見る",
      }),
      pieces: t({ zh: "棋子", en: "Pieces", ja: "駒" }),
      piecesFigures: t({ zh: "角色", en: "Characters", ja: "キャラ" }),
      piecesClassic: t({ zh: "经典", en: "Classic", ja: "クラシック" }),
      allSteps: t({ zh: "全部课程", en: "All lessons", ja: "コース一覧" }),
      collapse: t({ zh: "收起 ▲", en: "Less ▲", ja: "閉じる ▲" }),
      expand: t({ zh: "展开 ▼", en: "More ▼", ja: "開く ▼" }),
      speaking: t({ zh: "正在说", en: "Speaking", ja: "話し中" }),
      boardLoading: t({
        zh: "棋盘准备中…",
        en: "Setting up the board…",
        ja: "盤面を準備しています…",
      }),
      progress: insert(
        t({
          zh: "完成 {{done}} / {{total}}",
          en: "{{done}} / {{total}} done",
          ja: "{{done}} / {{total}} 完了",
        })
      ),
      notAvailable: t({
        zh: "没有找到这门课，回去挑一门吧！",
        en: "We couldn’t find this course. Pick one from the list!",
        ja: "このレッスンが見つかりませんでした。一覧からお選びください。",
      }),
    },
    certificate: {
      title: t({ zh: "毕业证书", en: "Certificate", ja: "修了証" }),
      /** Per game: the course's name and what was learned. */
      xiangqi: {
        subtitle: t({
          zh: "纸上谈兵 · 中国象棋新手课",
          en: "Paper Generals · Xiangqi for beginners",
          ja: "Paper Generals · シャンチー入門レッスン",
        }),
        body: insert(
          t({
            zh: "{{name}} 同学：\n学会了七种棋子的走法，懂得将军、应将和将死，\n还在毕业实战里赢了教学电脑。\n特发此证，继续加油！",
            en: "This certifies that {{name}}\nlearned how all seven pieces move,\nhow to give check and checkmate,\nand beat the teaching computer in the graduation game.\nWell done, keep playing!",
            ja: "{{name}} 殿\n7種類の駒の動きと、王手・受け方・詰みの基本を習得し、\n卒業対局で練習用AIに見事勝利したことを証明します。\nおめでとうございます！これからも楽しんでください。",
          })
        ),
      },
      chess: {
        subtitle: t({
          zh: "纸上谈兵 · 国际象棋新手课",
          en: "Paper Generals · Chess for beginners",
          ja: "Paper Generals · チェス入門レッスン",
        }),
        body: insert(
          t({
            zh: "{{name}} 同学：\n学会了六种棋子的走法和王车易位、吃过路兵、升变，\n懂得将军、将死和逼和，还在毕业实战里赢了教学电脑。\n特发此证，继续加油！",
            en: "This certifies that {{name}}\nlearned the six pieces and their special moves,\ncheck, checkmate and stalemate,\nand beat the teaching computer in the graduation game.\nWell done, keep playing!",
            ja: "{{name}} 殿\n6種類の駒の動きとキャスリング・アンパッサン・プロモーション、\nチェックメイトとステイルメイトを習得し、卒業対局で練習用AIに見事勝利したことを証明します。\nおめでとうございます！これからも楽しんでください。",
          })
        ),
      },
      shogi: {
        subtitle: t({
          zh: "纸上谈兵 · 日本将棋新手课",
          en: "Paper Generals · Shogi for beginners",
          ja: "Paper Generals · 将棋入門レッスン",
        }),
        body: insert(
          t({
            zh: "{{name}} 同学：\n学会了日本将棋八种棋子的走法、敌阵升变与持驹打入，\n懂得二步和打步诘，还用头金完成了第一次将死。\n特发此证，继续加油！",
            en: "This certifies that {{name}}\nlearned all eight Shogi pieces, promotion, captures and drops,\nNifu and Uchifuzume, and delivered a Head Gold checkmate.\nWell done, keep playing!",
            ja: "{{name}} 殿\n将棋の8種類の駒の動きと成り・持ち駒の打ち方、\n二歩・打ち歩詰めを習得し、見事「頭金」で詰みを決めました。\nおめでとうございます！これからも楽しんでください。",
          })
        ),
      },
      teachers: t({
        zh: "小老师：豆豆 · 米粒",
        en: "Your teachers: Doudou & Mili",
        ja: "担当の先生：ドウドウ・ミリ",
      }),
      nameLabel: t({
        zh: "证书上的名字",
        en: "Name on the certificate",
        ja: "修了証に載せるお名前",
      }),
      defaultName: t({
        zh: "小棋手",
        en: "Young Player",
        ja: "ちいさな棋士",
      }),
      save: t({ zh: "保存图片", en: "Save picture", ja: "画像を保存" }),
      close: t({ zh: "关闭", en: "Close", ja: "閉じる" }),
      playAi: t({
        zh: "去和电脑下一盘 →",
        en: "Play the computer →",
        ja: "AI対戦に挑戦する →",
      }),
      fileName: t({
        zh: "纸上谈兵-毕业证书",
        en: "paper-generals-certificate",
        ja: "paper-generals-certificate",
      }),
      stamp: t({ zh: "毕业", en: "PASSED", ja: "修了" }),
    },
  },
} satisfies Dictionary;

export default learnContent;
