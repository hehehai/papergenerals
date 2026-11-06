import { type Dictionary, insert, t } from "intlayer";

/**
 * 新手教程的界面文字（不配音）：选棋种页、步骤列表、步骤卡片的按钮、毕业证书。
 * 课程的讲解和台词在 game/learn/<棋种>.content.ts。
 */
const learnContent = {
  key: "learn",
  content: {
    /** Screen readers: a line's recording is still loading (teacher-line). */
    voiceLoading: t({ zh: "配音加载中", en: "Loading the voice" }),
    teachers: {
      a: t({ zh: "豆豆", en: "Doudou" }),
      b: t({ zh: "米粒", en: "Mili" }),
    },
    chooser: {
      title: t({ zh: "学下棋", en: "Learn to play" }),
      subtitle: t({
        zh: "两位小老师豆豆和米粒，一步一步教你认识棋子、学会规则，最后赢下一盘！",
        en: "Two little teachers, Doudou and Mili, show you every piece and every rule, step by step, until you win a real game!",
      }),
      steps: insert(
        t({
          zh: "{{count}} 步 · 有讲解、有练习，每一步都有配音",
          en: "{{count}} steps · explanations, practice and voices for every step",
        })
      ),
      xiangqiBlurb: t({
        zh: "从认识棋盘、楚河汉界，到马走日、炮翻山，最后和教学电脑下一盘拿毕业证书。",
        en: "From the board and the river to the horse’s jump and the cannon’s leap, then a real game for your certificate.",
      }),
      chessBlurb: t({
        zh: "从六种棋子走起，学会王车易位、吃过路兵和升变，最后和教学电脑下一盘拿毕业证书。",
        en: "From the six pieces to castling, en passant and promotion, then a real game for your certificate.",
      }),
      soon: t({ zh: "即将上线", en: "Coming soon" }),
      start: t({ zh: "开始学 →", en: "Start →" }),
      resume: insert(
        t({ zh: "接着学 · 第 {{n}} 步 →", en: "Continue · step {{n}} →" })
      ),
      again: t({ zh: "再学一遍 →", en: "Learn it again →" }),
      progress: insert(
        t({
          zh: "完成了 {{done}} / {{total}} 步",
          en: "{{done}} of {{total}} steps done",
        })
      ),
      graduated: t({ zh: "🎓 已毕业", en: "🎓 Graduated" }),
      playInstead: t({
        zh: "已经会下了？直接去和电脑下一盘 →",
        en: "Already know how? Play the computer →",
      }),
    },
    groups: {
      board: t({ zh: "认识棋盘", en: "The board" }),
      pieces: t({ zh: "认识棋子", en: "The pieces" }),
      rules: t({ zh: "规则", en: "The rules" }),
      drills: t({ zh: "小练习", en: "Puzzles" }),
      battle: t({ zh: "毕业实战", en: "Graduation" }),
    },
    kinds: {
      explain: t({ zh: "讲解", en: "Watch" }),
      practice: t({ zh: "练习", en: "Try it" }),
      quiz: t({ zh: "测验", en: "Quiz" }),
      battle: t({ zh: "实战", en: "Game" }),
    },
    lesson: {
      courseName: {
        xiangqi: t({ zh: "中国象棋新手课", en: "Xiangqi for beginners" }),
        chess: t({ zh: "国际象棋新手课", en: "Chess for beginners" }),
      },
      stepOf: insert(
        t({ zh: "第 {{n}} / {{total}} 步", en: "Step {{n}} of {{total}}" })
      ),
      stepsTitle: t({ zh: "步骤", en: "Steps" }),
      openSteps: t({ zh: "☰ 步骤", en: "☰ Steps" }),
      prev: t({ zh: "← 上一步", en: "← Back" }),
      next: t({ zh: "下一步 →", en: "Next →" }),
      toGraduation: t({ zh: "去毕业实战 →", en: "To the graduation game →" }),
      hint: t({ zh: "💡 提示", en: "💡 Hint" }),
      retry: t({ zh: "↻ 重来这一步", en: "↻ Try again" }),
      undo: t({ zh: "↩ 悔棋", en: "↩ Undo" }),
      restart: t({ zh: "↻ 重来", en: "↻ Restart" }),
      play: t({ zh: "▶ 听小老师讲", en: "▶ Listen" }),
      pause: t({ zh: "⏸ 停一下", en: "⏸ Stop" }),
      replay: t({ zh: "↻ 再听一遍", en: "↻ Hear again" }),
      tapToHear: t({
        zh: "点一下，听小老师讲 🔊",
        en: "Tap to hear the teachers 🔊",
      }),
      autoplay: t({ zh: "自动播放", en: "Auto-play" }),
      autoplayHint: t({
        zh: "进入每一步时自动读给你听",
        en: "Read each step aloud when it opens",
      }),
      muted: t({
        zh: "声音关着：点 🔊 打开就能听到小老师讲解",
        en: "Sound is off: turn it on with 🔊 to hear the teachers",
      }),
      task: t({ zh: "任务", en: "Your task" }),
      taskDone: t({ zh: "完成！", en: "Done!" }),
      watchAgain: t({ zh: "▶ 再看一遍", en: "▶ Watch again" }),
      /** The small link under a step to the content pages (step-more.ts). */
      more: {
        rules: t({
          zh: "📖 规则页里有这一条的图和细节 →",
          en: "📖 More on this, with diagrams, in the rules →",
        }),
        mates: t({
          zh: "📖 再学 10 种基本杀法，每种一道题 →",
          en: "📖 Learn 10 basic checkmates, each with a puzzle →",
        }),
        game: t({
          zh: "📖 看一盘名局怎样用将死收尾：歌剧院对局 →",
          en: "📖 See a famous game end in checkmate: the Opera Game →",
        }),
        xqGame: t({
          zh: "📖 看一局古谱名局：《橘中秘》弃马局，13 个回合用重炮将死 →",
          en: "📖 See a famous old game: the Juzhongmi horse sacrifice, mate in 13 moves →",
        }),
      },
      startOver: t({ zh: "从头再来", en: "Start over" }),
      startOverAsk: t({
        zh: "清空学习进度，从第一步重新开始？",
        en: "Clear your progress and start again from step 1?",
      }),
      yes: t({ zh: "好的", en: "Yes" }),
      no: t({ zh: "算了", en: "No" }),
      thinking: t({
        zh: "教学电脑想一想…",
        en: "The teaching computer is thinking…",
      }),
      yourMove: t({ zh: "轮到你走（红方）", en: "Your move (Red)" }),
      yourMoveWhite: t({ zh: "轮到你走（白方）", en: "Your move (White)" }),
      won: t({ zh: "你赢了！", en: "You won!" }),
      lost: t({ zh: "这盘没赢", en: "Not this time" }),
      certificate: t({ zh: "🎓 看毕业证书", en: "🎓 See your certificate" }),
      pieces: t({ zh: "棋子", en: "Pieces" }),
      piecesFigures: t({ zh: "角色", en: "Characters" }),
      piecesClassic: t({ zh: "经典", en: "Classic" }),
      allSteps: t({ zh: "全部课程", en: "All lessons" }),
      collapse: t({ zh: "收起 ▲", en: "Less ▲" }),
      expand: t({ zh: "展开 ▼", en: "More ▼" }),
      speaking: t({ zh: "正在说", en: "Speaking" }),
      boardLoading: t({ zh: "棋盘准备中…", en: "Setting up the board…" }),
      progress: insert(
        t({
          zh: "完成 {{done}} / {{total}}",
          en: "{{done}} / {{total}} done",
        })
      ),
      notAvailable: t({
        zh: "没有找到这门课，回去挑一门吧！",
        en: "We couldn’t find this course. Pick one from the list!",
      }),
    },
    certificate: {
      title: t({ zh: "毕业证书", en: "Certificate" }),
      /** Per game: the course's name and what was learned. */
      xiangqi: {
        subtitle: t({
          zh: "纸上谈兵 · 中国象棋新手课",
          en: "Paper Generals · Xiangqi for beginners",
        }),
        body: insert(
          t({
            zh: "{{name}} 同学：\n学会了七种棋子的走法，懂得将军、应将和将死，\n还在毕业实战里赢了教学电脑。\n特发此证，继续加油！",
            en: "This certifies that {{name}}\nlearned how all seven pieces move,\nhow to give check and checkmate,\nand beat the teaching computer in the graduation game.\nWell done, keep playing!",
          })
        ),
      },
      chess: {
        subtitle: t({
          zh: "纸上谈兵 · 国际象棋新手课",
          en: "Paper Generals · Chess for beginners",
        }),
        body: insert(
          t({
            zh: "{{name}} 同学：\n学会了六种棋子的走法和王车易位、吃过路兵、升变，\n懂得将军、将死和逼和，还在毕业实战里赢了教学电脑。\n特发此证，继续加油！",
            en: "This certifies that {{name}}\nlearned the six pieces and their special moves,\ncheck, checkmate and stalemate,\nand beat the teaching computer in the graduation game.\nWell done, keep playing!",
          })
        ),
      },
      teachers: t({
        zh: "小老师：豆豆 · 米粒",
        en: "Your teachers: Doudou & Mili",
      }),
      nameLabel: t({ zh: "证书上的名字", en: "Name on the certificate" }),
      defaultName: t({ zh: "小棋手", en: "Young Player" }),
      save: t({ zh: "保存图片", en: "Save picture" }),
      close: t({ zh: "关闭", en: "Close" }),
      playAi: t({ zh: "去和电脑下一盘 →", en: "Play the computer →" }),
      fileName: t({
        zh: "纸上谈兵-毕业证书",
        en: "paper-generals-certificate",
      }),
      stamp: t({ zh: "毕业", en: "PASSED" }),
    },
  },
} satisfies Dictionary;

export default learnContent;
