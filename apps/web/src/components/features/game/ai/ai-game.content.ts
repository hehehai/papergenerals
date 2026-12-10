import { type Dictionary, insert, t } from "intlayer";

/** 人机对战 (/ai): setup page, HUD, level picker, new game panel, result (ai/). */
const aiGameContent = {
  key: "ai-game",
  content: {
    /** Engine levels (ENGINE_LEVEL_ORDER in @papergenerals/game). */
    levels: {
      novice: {
        label: t({ zh: "新手", en: "Beginner", ja: "入門" }),
        blurb: t({
          zh: "刚学会走棋，常常看漏",
          en: "Just learned the moves, misses a lot",
          ja: "ルールを覚えたて。うっかりも多いです",
        }),
      },
      normal: {
        label: t({ zh: "普通", en: "Normal", ja: "ふつう" }),
        blurb: t({
          zh: "想四步，偶尔犯迷糊",
          en: "Thinks four moves ahead, sometimes gets muddled",
          ja: "4手先まで読みますが、たまに迷います",
        }),
      },
      expert: {
        label: t({ zh: "高手", en: "Expert", ja: "上級" }),
        blurb: t({
          zh: "深思两秒，招招算计",
          en: "Thinks hard for two seconds, every move counts",
          ja: "2秒じっくり考えて手堅く指してきます",
        }),
      },
      master: {
        label: t({ zh: "大师", en: "Master", ja: "マスター" }),
        blurb: t({
          zh: "每步想五秒，小心了",
          en: "Five seconds a move — watch out!",
          ja: "1手5秒の本気モード。油断禁物です！",
        }),
      },
    },
    computer: t({ zh: "电脑", en: "Computer", ja: "AI" }),
    you: t({ zh: "你", en: "You", ja: "あなた" }),
    engineFailed: t({
      zh: "电脑走神了，点「新的一局」重开或刷新试试",
      en: "The computer zoned out. Try “New game” or refresh the page.",
      ja: "AIの調子が悪くなりました。「新しい対局」か再読み込みをお試しください。",
    }),
    hintToast: insert(
      t({ zh: "提示：{{move}}", en: "Hint: {{move}}", ja: "ヒント：{{move}}" })
    ),
    confirmResign: {
      title: t({ zh: "认输吗？", en: "Resign?", ja: "投了しますか？" }),
      text: t({
        zh: "这一盘就算电脑赢啦。",
        en: "The computer wins this game.",
        ja: "この対局はAIの勝ちになります。",
      }),
      yes: t({ zh: "认输", en: "Resign", ja: "投了する" }),
      no: t({ zh: "再想想", en: "Keep playing", ja: "もう少し考える" }),
    },
    fromPosition: {
      title: t({
        zh: "换成这个局面吗？",
        en: "Start from this position?",
        ja: "この局面から始めますか？",
      }),
      text: t({
        zh: "你还有一盘没下完。从新局面开始，那一盘就不保存了。",
        en: "You have an unfinished game. Starting from the new position replaces it.",
        ja: "途中の対局があります。新しい局面から始めると、前の対局は上書きされます。",
      }),
      yes: t({
        zh: "从这个局面开始",
        en: "Start from here",
        ja: "この局面から始める",
      }),
      no: t({
        zh: "回到没下完的那盘",
        en: "Back to my game",
        ja: "途中の対局に戻る",
      }),
      bad: t({
        zh: "这个局面没法开始",
        en: "Can't start from that position",
        ja: "この局面からは開始できません",
      }),
    },
    levelChanged: insert(
      t({
        zh: "换成「{{level}}」电脑",
        en: "Now playing the {{level}} computer",
        ja: "AIの強さを「{{level}}」に変更しました",
      })
    ),
    headline: {
      over: t({ zh: "对局结束", en: "Game over", ja: "対局終了" }),
      youFirst: insert(
        t({
          zh: "你先走 · {{move}}",
          en: "You go first · {{move}}",
          ja: "あなたが先手 · {{move}}",
        })
      ),
      yourTurn: insert(
        t({
          zh: "轮到你了 · {{move}}",
          en: "Your turn · {{move}}",
          ja: "あなたの手番 · {{move}}",
        })
      ),
      thinking: insert(
        t({
          zh: "电脑思考中 · {{move}}",
          en: "Computer is thinking · {{move}}",
          ja: "AI思考中 · {{move}}",
        })
      ),
      sub: insert(
        t({
          zh: "{{round}} · 人机 · {{level}} · {{clock}}",
          en: "{{round}} · vs Computer · {{level}} · {{clock}}",
          ja: "{{round}} · AI対戦 · {{level}} · {{clock}}",
        })
      ),
    },
    player: {
      thinking: t({ zh: "思考中…", en: "Thinking…", ja: "思考中…" }),
      first: t({ zh: "先手", en: "Moves first", ja: "先手" }),
      second: t({ zh: "后手", en: "Moves second", ja: "後手" }),
      yourTurn: t({ zh: "该你了", en: "Your move", ja: "あなたの手番" }),
    },
    actions: {
      undo: t({ zh: "↶ 悔棋", en: "↶ Undo", ja: "↶ 待った" }),
      hinting: t({ zh: "想想…", en: "Hmm…", ja: "考え中…" }),
      hint: t({ zh: "✎ 提示", en: "✎ Hint", ja: "✎ ヒント" }),
      resign: t({ zh: "认输", en: "Resign", ja: "投了" }),
      newGame: t({ zh: "✚ 新的一局", en: "✚ New game", ja: "✚ 新しい対局" }),
      view: t({ zh: "◎ 视角", en: "◎ Reset view", ja: "◎ 視点" }),
      classicOn: t({
        zh: "✓ 只看经典棋子",
        en: "✓ Classic pieces only",
        ja: "✓ クラシック駒のみ",
      }),
      classicOff: t({
        zh: "只看经典棋子",
        en: "Classic pieces only",
        ja: "クラシック駒のみ",
      }),
      lobby: t({ zh: "← 大厅", en: "← Lobby", ja: "← ロビー" }),
      backToLobby: t({
        zh: "← 回大厅",
        en: "← Back to lobby",
        ja: "← ロビーへ",
      }),
      level: t({ zh: "换难度", en: "Level", ja: "強さ" }),
    },
    debug: {
      book: t({
        zh: "电脑：开局库",
        en: "Computer: opening book",
        ja: "AI：定跡データベース",
      }),
      searched: insert(
        t({
          zh: "电脑想了 {{depth}} 层 · 评估 {{score}}",
          en: "Computer searched {{depth}} plies · score {{score}}",
          ja: "AI探索 {{depth}} 手先 · 評価値 {{score}}",
        })
      ),
    },
    levelPicker: {
      title: t({
        zh: "电脑的难度（马上生效）",
        en: "Computer level (changes right away)",
        ja: "AIの強さ（すぐに反映）",
      }),
    },
    /** 「新的一局」 panel during a game. */
    newGame: {
      title: t({ zh: "新的一局", en: "New game", ja: "新しい対局" }),
      saved: t({
        zh: "这盘会自动保存：换棋种或离开后，随时可以回来接着下。",
        en: "This game is saved: switch games or leave, and come back to it anytime.",
        ja: "この対局は自動保存されます。別のゲームに切り替えたりページを閉じても、いつでも続きから遊べます。",
      }),
      restart: t({
        zh: "↻ 重新开始",
        en: "↻ Start over",
        ja: "↻ 最初からやり直す",
      }),
      restartHint: insert(
        t({
          zh: "{{variant}} · 同样的设置马上再来一盘",
          en: "{{variant}} · same settings, right away",
          ja: "{{variant}} · 同じ設定ですぐにもう一局",
        })
      ),
      restartConfirm: t({
        zh: "这盘的进度会丢掉，确定重新开始？",
        en: "This game’s progress will be lost. Start over?",
        ja: "今の対局は消えます。最初からやり直しますか？",
      }),
      switchTo: insert(
        t({
          zh: "换成{{variant}}",
          en: "Switch to {{variant}}",
          ja: "{{variant}}に切り替え",
        })
      ),
      switchHint: t({
        zh: "新开一盘，难度、执子、计时照旧",
        en: "A new game with the same level, side and clock",
        ja: "強さ・手番・持ち時間はそのまま新しく対局",
      }),
      continueOther: insert(
        t({
          zh: "回到{{variant}}那盘",
          en: "Back to your {{variant}} game",
          ja: "途中の{{variant}}に戻る",
        })
      ),
      continueOtherHint: insert(
        t({
          zh: "{{round}} · 接着下",
          en: "{{round}} · pick up where you left off",
          ja: "{{round}} · 続きから",
        })
      ),
      newOther: insert(
        t({
          zh: "或者新开一盘{{variant}}（替换掉没下完的那盘）",
          en: "or start a new {{variant}} game (replaces the unfinished one)",
          ja: "または新しく{{variant}}を始める（途中の対局は上書き）",
        })
      ),
      more: t({
        zh: "⚙ 更多设置…",
        en: "⚙ More settings…",
        ja: "⚙ 詳しい設定…",
      }),
      moreHint: t({
        zh: "回到设置页：棋种、难度、执子、计时",
        en: "Back to setup: game, level, side, clock",
        ja: "設定画面に戻る（ゲーム・強さ・手番・持ち時間）",
      }),
      end: t({
        zh: "✕ 结束这一盘",
        en: "✕ End this game",
        ja: "✕ この対局を終了",
      }),
      endHint: t({
        zh: "不下了：这盘不保存，回到设置页",
        en: "Stop here: this game isn’t kept, back to setup",
        ja: "保存せずに終了して設定画面へ戻ります",
      }),
      endConfirm: t({
        zh: "这盘不会保存，确定结束？",
        en: "This game won’t be kept. End it?",
        ja: "この対局は保存されません。終了しますか？",
      }),
      yes: t({ zh: "确定", en: "Yes", ja: "はい" }),
      no: t({ zh: "算了", en: "No", ja: "やめる" }),
      cancel: t({ zh: "取消", en: "Cancel", ja: "キャンセル" }),
    },
    result: {
      hints: insert(
        t({
          zh: "用了 {{count}} 次提示",
          en: "Hints used: {{count}}",
          ja: "ヒント {{count}} 回",
        })
      ),
      undos: insert(
        t({
          zh: "悔了 {{count}} 步棋",
          en: "Moves taken back: {{count}}",
          ja: "待った {{count}} 回",
        })
      ),
      undoOne: t({ zh: "↶ 悔一步", en: "↶ Take back", ja: "↶ 1手待った" }),
      learn: t({
        zh: "🎓 去新手课学一学",
        en: "🎓 Try the lessons",
        ja: "🎓 入門レッスンを見る",
      }),
      changeSettings: t({
        zh: "换个设置",
        en: "Change settings",
        ja: "設定を変える",
      }),
      mode: insert(
        t({
          zh: "人机 · {{level}} · {{clock}}",
          en: "vs Computer · {{level}} · {{clock}}",
          ja: "AI対戦 · {{level}} · {{clock}}",
        })
      ),
      again: t({ zh: "再来一局", en: "Play again", ja: "もう一局" }),
      shareTitle: t({
        zh: "纸上谈兵 · 人机对战",
        en: "Paper Generals · vs Computer",
        ja: "Paper Generals · AI対戦",
      }),
      shareWin: insert(
        t({
          zh: "我在纸上谈兵赢了「{{level}}」电脑！你也来试试：",
          en: "I beat the {{level}} computer on Paper Generals! Your turn:",
          ja: "Paper Generalsで「{{level}}」AIに勝ちました！あなたも挑戦してみて：",
        })
      ),
      shareDraw: insert(
        t({
          zh: "我和纸上谈兵的「{{level}}」电脑下成了和棋，你也来试试：",
          en: "I drew with the {{level}} computer on Paper Generals. Can you beat it?",
          ja: "Paper Generalsの「{{level}}」AIと引き分けました！あなたも挑戦してみて：",
        })
      ),
      shareLose: insert(
        t({
          zh: "纸上谈兵的「{{level}}」电脑有点厉害，你也来试试：",
          en: "The {{level}} computer on Paper Generals is tough. Give it a go:",
          ja: "Paper Generalsの「{{level}}」AIは手強い！あなたも挑戦してみて：",
        })
      ),
    },
    setup: {
      back: t({
        zh: "← 返回大厅",
        en: "← Back to lobby",
        ja: "← ロビーに戻る",
      }),
      title: t({ zh: "人机对战", en: "vs Computer", ja: "AI対戦" }),
      sub: t({
        zh: "和纸上的小电脑杀一盘，随时悔棋、要提示",
        en: "Play the little paper computer — take moves back and ask for hints anytime",
        ja: "紙の盤面でAIと気軽に対局。待ったやヒントもいつでも使えます",
      }),
      youAs: insert(
        t({
          zh: "你 · {{side}}",
          en: "You · {{side}}",
          ja: "あなた · {{side}}",
        })
      ),
      random: t({ zh: "随机", en: "Random", ja: "おまかせ" }),
      computerAs: insert(
        t({
          zh: "电脑 · {{level}}",
          en: "Computer · {{level}}",
          ja: "AI · {{level}}",
        })
      ),
      versus: t({ zh: "对", en: "vs", ja: "対" }),
      level: t({ zh: "难度", en: "Level", ja: "強さ" }),
      variant: t({ zh: "下什么棋", en: "Game", ja: "ゲーム" }),
      learnLink: t({
        zh: "不会下？先学规则 →",
        en: "New to it? Learn the rules →",
        ja: "初めての方はこちら →",
      }),
      rulesLink: t({
        zh: "规则一览",
        en: "Rules at a glance",
        ja: "ルールを見る",
      }),
      side: t({ zh: "执子", en: "Your side", ja: "手番" }),
      sides: {
        r: t({ zh: "执红先手", en: "Red, first", ja: "紅（先手）" }),
        b: t({ zh: "执黑后手", en: "Black, second", ja: "黒（後手）" }),
        random: t({ zh: "随机", en: "Random", ja: "おまかせ" }),
      },
      sidesChess: {
        r: t({ zh: "执白先手", en: "White, first", ja: "白（先手）" }),
        b: t({ zh: "执黑后手", en: "Black, second", ja: "黒（後手）" }),
      },
      sidesShogi: {
        r: t({ zh: "先手（先走）", en: "Sente, first", ja: "先手（先攻）" }),
        b: t({ zh: "后手（后走）", en: "Gote, second", ja: "後手（後攻）" }),
      },
      clock: t({ zh: "计时", en: "Clock", ja: "持ち時間" }),
      start: t({ zh: "开局！", en: "Let’s play!", ja: "対局スタート！" }),
      /** 「继续上一盘」 cards (unfinished saved games, one per game). */
      continue: {
        title: t({
          zh: "继续上一盘",
          en: "Continue where you left off",
          ja: "前回の続きから",
        }),
        round: insert(
          t({
            zh: "{{variant}} · {{round}}",
            en: "{{variant}} · {{round}}",
            ja: "{{variant}} · {{round}}",
          })
        ),
        meta: insert(
          t({
            zh: "{{level}}电脑 · 你是{{side}} · {{clock}}",
            en: "{{level}} computer · you’re {{side}} · {{clock}}",
            ja: "{{level}}AI · あなたは{{side}} · {{clock}}",
          })
        ),
        yourMove: t({ zh: "轮到你走", en: "Your move", ja: "あなたの手番" }),
        computerMove: t({
          zh: "轮到电脑",
          en: "Computer’s move",
          ja: "AIの手番",
        }),
        open: t({ zh: "接着下 →", en: "Continue →", ja: "続きを指す →" }),
      },
      replaces: insert(
        t({
          zh: "开局会替换掉没下完的那盘{{variant}}。",
          en: "Starting replaces your unfinished {{variant}} game.",
          ja: "開始すると、途中の{{variant}}対局は上書きされます。",
        })
      ),
      lobby: t({ zh: "回大厅", en: "Lobby", ja: "ロビーへ" }),
    },
  },
} satisfies Dictionary;

export default aiGameContent;
