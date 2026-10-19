import { type Dictionary, insert, t } from "intlayer";

/** 人机对战 (/ai): setup page, HUD, level picker, result (ai-game-view.tsx). */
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
      zh: "电脑走神了，点「重新开始」或刷新试试",
      en: "The computer zoned out. Try “Start over” or refresh the page.",
    }),
    hintToast: insert(t({ zh: "提示：{{move}}", en: "Hint: {{move}}" })),
    confirmResign: t({ zh: "确定认输吗？", en: "Really resign?" }),
    confirmRestart: t({
      zh: "放弃这一局，重新开始？",
      en: "Give up this game and start over?",
    }),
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
      restart: t({ zh: "重新开始", en: "Start over" }),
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
      setup: t({ zh: "重新设置对局…", en: "New game settings…" }),
    },
    result: {
      hints: insert(
        t({ zh: "用了 {{count}} 次提示", en: "Hints used: {{count}}" })
      ),
      undos: insert(
        t({ zh: "悔了 {{count}} 步棋", en: "Moves taken back: {{count}}" })
      ),
      undoOne: t({ zh: "↶ 悔一步", en: "↶ Take back" }),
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
      clock: t({ zh: "计时", en: "Clock" }),
      start: t({ zh: "开局！", en: "Let’s play!" }),
      resume: t({ zh: "继续刚才那局", en: "Continue last game" }),
      lobby: t({ zh: "回大厅", en: "Lobby" }),
    },
  },
} satisfies Dictionary;

export default aiGameContent;
