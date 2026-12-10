import { type Dictionary, insert, t } from "intlayer";

/** 人机对战 (/ai): setup page, HUD, level picker, new game panel, result (ai/). */
const aiGameContent = {
  key: "ai-game",
  content: {
    /** Engine levels (ENGINE_LEVEL_ORDER in @papergenerals/game). */
    levels: {
      novice: {
        label: t({ zh: "新手", en: "Beginner" }),
        blurb: t({
          zh: "刚学会走棋，常常看漏",
          en: "Just learned the moves, misses a lot",
        }),
      },
      normal: {
        label: t({ zh: "普通", en: "Normal" }),
        blurb: t({
          zh: "想四步，偶尔犯迷糊",
          en: "Thinks four moves ahead, sometimes gets muddled",
        }),
      },
      expert: {
        label: t({ zh: "高手", en: "Expert" }),
        blurb: t({
          zh: "深思两秒，招招算计",
          en: "Thinks hard for two seconds, every move counts",
        }),
      },
      master: {
        label: t({ zh: "大师", en: "Master" }),
        blurb: t({
          zh: "每步想五秒，小心了",
          en: "Five seconds a move — watch out!",
        }),
      },
    },
    computer: t({ zh: "电脑", en: "Computer" }),
    you: t({ zh: "你", en: "You" }),
    engineFailed: t({
      zh: "电脑走神了，点「新的一局」重开或刷新试试",
      en: "The computer zoned out. Try “New game” or refresh the page.",
    }),
    hintToast: insert(t({ zh: "提示：{{move}}", en: "Hint: {{move}}" })),
    confirmResign: {
      title: t({ zh: "认输吗？", en: "Resign?" }),
      text: t({
        zh: "这一盘就算电脑赢啦。",
        en: "The computer wins this game.",
      }),
      yes: t({ zh: "认输", en: "Resign" }),
      no: t({ zh: "再想想", en: "Keep playing" }),
    },
    fromPosition: {
      title: t({
        zh: "换成这个局面吗？",
        en: "Start from this position?",
      }),
      text: t({
        zh: "你还有一盘没下完。从新局面开始，那一盘就不保存了。",
        en: "You have an unfinished game. Starting from the new position replaces it.",
      }),
      yes: t({ zh: "从这个局面开始", en: "Start from here" }),
      no: t({ zh: "回到没下完的那盘", en: "Back to my game" }),
      bad: t({
        zh: "这个局面没法开始",
        en: "Can't start from that position",
      }),
    },
    levelChanged: insert(
      t({
        zh: "换成「{{level}}」电脑",
        en: "Now playing the {{level}} computer",
      })
    ),
    headline: {
      over: t({ zh: "对局结束", en: "Game over" }),
      youFirst: insert(
        t({ zh: "你先走 · {{move}}", en: "You go first · {{move}}" })
      ),
      yourTurn: insert(
        t({ zh: "轮到你了 · {{move}}", en: "Your turn · {{move}}" })
      ),
      thinking: insert(
        t({
          zh: "电脑思考中 · {{move}}",
          en: "Computer is thinking · {{move}}",
        })
      ),
      sub: insert(
        t({
          zh: "{{round}} · 人机 · {{level}} · {{clock}}",
          en: "{{round}} · vs Computer · {{level}} · {{clock}}",
        })
      ),
    },
    player: {
      thinking: t({ zh: "思考中…", en: "Thinking…" }),
      first: t({ zh: "先手", en: "Moves first" }),
      second: t({ zh: "后手", en: "Moves second" }),
      yourTurn: t({ zh: "该你了", en: "Your move" }),
    },
    actions: {
      undo: t({ zh: "↶ 悔棋", en: "↶ Undo" }),
      hinting: t({ zh: "想想…", en: "Hmm…" }),
      hint: t({ zh: "✎ 提示", en: "✎ Hint" }),
      resign: t({ zh: "认输", en: "Resign" }),
      newGame: t({ zh: "✚ 新的一局", en: "✚ New game" }),
      view: t({ zh: "◎ 视角", en: "◎ Reset view" }),
      classicOn: t({ zh: "✓ 只看经典棋子", en: "✓ Classic pieces only" }),
      classicOff: t({ zh: "只看经典棋子", en: "Classic pieces only" }),
      lobby: t({ zh: "← 大厅", en: "← Lobby" }),
      backToLobby: t({ zh: "← 回大厅", en: "← Back to lobby" }),
      level: t({ zh: "换难度", en: "Level" }),
    },
    debug: {
      book: t({ zh: "电脑：开局库", en: "Computer: opening book" }),
      searched: insert(
        t({
          zh: "电脑想了 {{depth}} 层 · 评估 {{score}}",
          en: "Computer searched {{depth}} plies · score {{score}}",
        })
      ),
    },
    levelPicker: {
      title: t({
        zh: "电脑的难度（马上生效）",
        en: "Computer level (changes right away)",
      }),
    },
    /** 「新的一局」 panel during a game. */
    newGame: {
      title: t({ zh: "新的一局", en: "New game" }),
      saved: t({
        zh: "这盘会自动保存：换棋种或离开后，随时可以回来接着下。",
        en: "This game is saved: switch games or leave, and come back to it anytime.",
      }),
      restart: t({ zh: "↻ 重新开始", en: "↻ Start over" }),
      restartHint: insert(
        t({
          zh: "{{variant}} · 同样的设置马上再来一盘",
          en: "{{variant}} · same settings, right away",
        })
      ),
      restartConfirm: t({
        zh: "这盘的进度会丢掉，确定重新开始？",
        en: "This game’s progress will be lost. Start over?",
      }),
      switchTo: insert(
        t({ zh: "换成{{variant}}", en: "Switch to {{variant}}" })
      ),
      switchHint: t({
        zh: "新开一盘，难度、执子、计时照旧",
        en: "A new game with the same level, side and clock",
      }),
      continueOther: insert(
        t({ zh: "回到{{variant}}那盘", en: "Back to your {{variant}} game" })
      ),
      continueOtherHint: insert(
        t({
          zh: "{{round}} · 接着下",
          en: "{{round}} · pick up where you left off",
        })
      ),
      newOther: insert(
        t({
          zh: "或者新开一盘{{variant}}（替换掉没下完的那盘）",
          en: "or start a new {{variant}} game (replaces the unfinished one)",
        })
      ),
      more: t({ zh: "⚙ 更多设置…", en: "⚙ More settings…" }),
      moreHint: t({
        zh: "回到设置页：棋种、难度、执子、计时",
        en: "Back to setup: game, level, side, clock",
      }),
      end: t({ zh: "✕ 结束这一盘", en: "✕ End this game" }),
      endHint: t({
        zh: "不下了：这盘不保存，回到设置页",
        en: "Stop here: this game isn’t kept, back to setup",
      }),
      endConfirm: t({
        zh: "这盘不会保存，确定结束？",
        en: "This game won’t be kept. End it?",
      }),
      yes: t({ zh: "确定", en: "Yes" }),
      no: t({ zh: "算了", en: "No" }),
      cancel: t({ zh: "取消", en: "Cancel" }),
    },
    result: {
      hints: insert(
        t({ zh: "用了 {{count}} 次提示", en: "Hints used: {{count}}" })
      ),
      undos: insert(
        t({ zh: "悔了 {{count}} 步棋", en: "Moves taken back: {{count}}" })
      ),
      undoOne: t({ zh: "↶ 悔一步", en: "↶ Take back" }),
      learn: t({ zh: "🎓 去新手课学一学", en: "🎓 Try the lessons" }),
      changeSettings: t({ zh: "换个设置", en: "Change settings" }),
      mode: insert(
        t({
          zh: "人机 · {{level}} · {{clock}}",
          en: "vs Computer · {{level}} · {{clock}}",
        })
      ),
      again: t({ zh: "再来一局", en: "Play again" }),
      shareTitle: t({
        zh: "纸上谈兵 · 人机对战",
        en: "Paper Generals · vs Computer",
      }),
      shareWin: insert(
        t({
          zh: "我在纸上谈兵赢了「{{level}}」电脑！你也来试试：",
          en: "I beat the {{level}} computer on Paper Generals! Your turn:",
        })
      ),
      shareDraw: insert(
        t({
          zh: "我和纸上谈兵的「{{level}}」电脑下成了和棋，你也来试试：",
          en: "I drew with the {{level}} computer on Paper Generals. Can you beat it?",
        })
      ),
      shareLose: insert(
        t({
          zh: "纸上谈兵的「{{level}}」电脑有点厉害，你也来试试：",
          en: "The {{level}} computer on Paper Generals is tough. Give it a go:",
        })
      ),
    },
    setup: {
      back: t({ zh: "← 返回大厅", en: "← Back to lobby" }),
      title: t({ zh: "人机对战", en: "vs Computer" }),
      sub: t({
        zh: "和纸上的小电脑杀一盘，随时悔棋、要提示",
        en: "Play the little paper computer — take moves back and ask for hints anytime",
      }),
      youAs: insert(t({ zh: "你 · {{side}}", en: "You · {{side}}" })),
      random: t({ zh: "随机", en: "Random" }),
      computerAs: insert(
        t({ zh: "电脑 · {{level}}", en: "Computer · {{level}}" })
      ),
      versus: t({ zh: "对", en: "vs" }),
      level: t({ zh: "难度", en: "Level" }),
      variant: t({ zh: "下什么棋", en: "Game" }),
      learnLink: t({
        zh: "不会下？先学规则 →",
        en: "New to it? Learn the rules →",
      }),
      rulesLink: t({ zh: "规则一览", en: "Rules at a glance" }),
      side: t({ zh: "执子", en: "Your side" }),
      sides: {
        r: t({ zh: "执红先手", en: "Red, first" }),
        b: t({ zh: "执黑后手", en: "Black, second" }),
        random: t({ zh: "随机", en: "Random" }),
      },
      sidesChess: {
        r: t({ zh: "执白先手", en: "White, first" }),
        b: t({ zh: "执黑后手", en: "Black, second" }),
      },
      sidesShogi: {
        r: t({ zh: "先手（先走）", en: "Sente, first" }),
        b: t({ zh: "后手（后走）", en: "Gote, second" }),
      },
      clock: t({ zh: "计时", en: "Clock" }),
      start: t({ zh: "开局！", en: "Let’s play!" }),
      /** 「继续上一盘」 cards (unfinished saved games, one per game). */
      continue: {
        title: t({ zh: "继续上一盘", en: "Continue where you left off" }),
        round: insert(
          t({ zh: "{{variant}} · {{round}}", en: "{{variant}} · {{round}}" })
        ),
        meta: insert(
          t({
            zh: "{{level}}电脑 · 你是{{side}} · {{clock}}",
            en: "{{level}} computer · you’re {{side}} · {{clock}}",
          })
        ),
        yourMove: t({ zh: "轮到你走", en: "Your move" }),
        computerMove: t({ zh: "轮到电脑", en: "Computer’s move" }),
        open: t({ zh: "接着下 →", en: "Continue →" }),
      },
      replaces: insert(
        t({
          zh: "开局会替换掉没下完的那盘{{variant}}。",
          en: "Starting replaces your unfinished {{variant}} game.",
        })
      ),
      lobby: t({ zh: "回大厅", en: "Lobby" }),
    },
  },
} satisfies Dictionary;

export default aiGameContent;
