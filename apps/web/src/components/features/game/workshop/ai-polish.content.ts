import { type Dictionary, insert, t } from "intlayer";

/** AI 润色 panel in the workshop (ai-polish-panel.tsx). Server refusals: lib/errors.content.ts. */
const aiPolishContent = {
  key: "ai-polish",
  content: {
    title: t({ zh: "✦ AI 润色", en: "✦ AI touch-up", ja: "✦ AI仕上げ" }),
    subtitle: t({
      zh: "线稿 → 纸片立牌",
      en: "doodle → paper standee",
      ja: "線画 → 紙スタンド",
    }),
    close: t({
      zh: "收起 AI 润色",
      en: "Hide AI touch-up",
      ja: "AI仕上げを閉じる",
    }),
    intro: t({
      zh: "AI 画师会照着你的线稿，重新画成一张彩铅插画，剪下来立在棋子上，像纸片手办一样。",
      en: "The AI artist redraws your doodle as a colored-pencil picture, cuts it out and stands it on your piece, like a little paper figure.",
      ja: "AI画伯があなたの線画をもとに色鉛筆風のイラストを描き直し、切り抜いて紙スタンドのように駒の上へ立ててくれます。",
    }),
    login: t({
      zh: "登录后可用 AI 润色 →",
      en: "Log in to use AI touch-up →",
      ja: "ログインしてAI仕上げを使う →",
    }),
    styles: {
      pencil: t({ zh: "彩铅", en: "Colored pencil", ja: "色鉛筆" }),
      pencilHint: t({
        zh: "软软的彩色铅笔，看得见笔触",
        en: "Soft colored pencil, you can see the strokes",
        ja: "やわらかなタッチが見える色鉛筆風",
      }),
      crayon: t({ zh: "蜡笔", en: "Crayon", ja: "クレヨン" }),
      crayonHint: t({
        zh: "粗粗的蜡笔，颜色鲜亮",
        en: "Chunky crayon, bright colors",
        ja: "太くて鮮やかなクレヨン風",
      }),
      ink: t({ zh: "钢笔淡彩", en: "Ink & wash", ja: "ペン＋水彩" }),
      inkHint: t({
        zh: "圆珠笔线条 + 淡淡水彩",
        en: "Ballpoint lines with a light watercolor wash",
        ja: "ボールペンの線に淡い水彩を添えたタッチ",
      }),
    },
    /** Default subject in the 「画的是」 box, per piece type. */
    subjects: {
      K: t({ zh: "小将军", en: "little general", ja: "ちいさな将軍" }),
      A: t({ zh: "小卫士", en: "little guard", ja: "ちいさな衛兵" }),
      B: t({ zh: "小象", en: "little elephant", ja: "こぞう" }),
      N: t({ zh: "小马", en: "little horse", ja: "こうま" }),
      R: t({ zh: "小车", en: "little cart", ja: "ちいさな戦車" }),
      C: t({ zh: "小火炮", en: "little cannon", ja: "ちいさな大砲" }),
      P: t({ zh: "小兵", en: "little soldier", ja: "ちいさな兵士" }),
      Q: t({ zh: "小女王", en: "little queen", ja: "ちいさな女王" }),
      G: t({ zh: "金将小猫", en: "gold guardian", ja: "金のまもり猫" }),
      S: t({ zh: "银将小兔", en: "silver scout", ja: "銀のうさぎ" }),
      L: t({ zh: "香车小笋", en: "bamboo lancer", ja: "たけのこ槍兵" }),
    },
    /** Chess pages: the king's default subject (the others stay). */
    subjectKingChess: t({
      zh: "小国王",
      en: "little king",
      ja: "ちいさな王さま",
    }),
    waitLines: {
      a: t({
        zh: "AI 画师正在描线…",
        en: "The AI artist is tracing…",
        ja: "AI画伯が線をなぞっています…",
      }),
      b: t({
        zh: "削一削彩铅…",
        en: "Sharpening the pencils…",
        ja: "色鉛筆を削っています…",
      }),
      c: t({
        zh: "一点一点涂上颜色…",
        en: "Coloring it in, bit by bit…",
        ja: "少しずつ色を塗っています…",
      }),
      d: t({
        zh: "沿着边边剪下来…",
        en: "Cutting along the edges…",
        ja: "ふちに沿って切り抜いています…",
      }),
    },
    elapsed: insert(
      t({
        zh: "已经画了 {{secs}} 秒，一般 10–20 秒就好",
        en: "{{secs}} s so far — usually done in 10–20 s",
        ja: "{{secs}}秒経過しました（通常10〜20秒で仕上がります）",
      })
    ),
    quota: {
      loading: t({
        zh: "查看今天的次数…",
        en: "Checking today’s touch-ups…",
        ja: "本日の残り回数を確認しています…",
      }),
      left: insert(
        t({
          zh: "今天还能润色 {{remaining}} 次（每天 {{limit}} 次）",
          en: "Touch-ups left today: {{remaining}} ({{limit}} a day)",
          ja: "本日の残り回数：{{remaining}}回（1日{{limit}}回まで）",
        })
      ),
      globalOut: t({
        zh: "今天全站名额用完啦",
        en: "All booked up for today",
        ja: "本日のサイト全体の上限に達しました",
      }),
      out: t({
        zh: "今天的次数用完啦",
        en: "No touch-ups left today",
        ja: "本日の回数を使い切りました",
      }),
    },
    errors: {
      quota: t({
        zh: "今天的 AI 润色次数用完啦，明天再来吧",
        en: "No AI touch-ups left today. See you tomorrow!",
        ja: "本日のAI仕上げ回数を使い切りました。また明日お試しください。",
      }),
      busy: t({
        zh: "上一张还在画呢，等它画完再来～",
        en: "Still painting the last one — wait for it to finish~",
        ja: "前のイラストを描いています。終わってからもう一度お試しください。",
      }),
      failed: t({
        zh: "AI 画师走神了，请稍后再试",
        en: "The AI artist got distracted. Please try again in a bit.",
        ja: "AI画伯がちょっとよそ見をしてしまいました。少し待ってからもう一度お試しください。",
      }),
    },
    explain: insert(
      t({
        zh: "照着你的线稿重新画成插画，红方、黑方各画一张，剪下来立在「{{piece}}」的底座上。",
        en: "Redraws your doodle as a picture — one for Red, one for Black — and stands it on the {{piece}} base.",
        ja: "線画をもとに赤・黒それぞれ1枚ずつイラストを描き直し、「{{piece}}」の台座に立てます。",
      })
    ),
    style: t({ zh: "画风", en: "Style", ja: "タッチ" }),
    subject: t({ zh: "画的是", en: "It’s a", ja: "描いたもの" }),
    start: t({ zh: "✦ 开始润色", en: "✦ Touch it up", ja: "✦ 仕上げる" }),
    needStrokes: t({
      zh: "先在画布上画几笔，AI 才知道要画什么",
      en: "Draw a few lines first so the AI knows what to paint",
      ja: "AIが描けるように、まずキャンバスに数本線を引いてください",
    }),
    noQuota: t({
      zh: "今天的次数不够了，明天再来吧",
      en: "Not enough touch-ups left today. Come back tomorrow!",
      ja: "本日の残り回数が足りません。また明日お試しください。",
    }),
    busy: t({
      zh: "上一张还在画呢，等它画完再来～",
      en: "Still painting the last one — wait for it to finish~",
      ja: "前のイラストを描いています。終わってからもう一度お試しください。",
    }),
    eta: insert(
      t({
        zh: "大约要 10–20 秒 · 消耗 {{cost}} 次",
        en: "Takes about 10–20 s · uses {{cost}} touch-up",
        ja: "所要時間 約10〜20秒 · {{cost}}回消費",
      })
    ),
    hasArt: t({
      zh: "这只棋子已经有一张 AI 纸片图了，可以在「风格」或套装的棋子格里切换角色 / 自绘 / AI。",
      en: "This piece already has an AI cut-out. Switch between character / mine / AI under “Style” or on the set’s piece tiles.",
      ja: "この駒にはAI紙スタンドがあります。「スタイル」やセット一覧の各マスからキャラ／手描き／AIを切り替えられます。",
    }),
    removeArt: t({
      zh: "删掉 AI 图",
      en: "Delete AI picture",
      ja: "AI画像を削除",
    }),
    result: {
      red: t({ zh: "红方", en: "Red", ja: "赤" }),
      black: t({ zh: "黑方", en: "Black", ja: "黒" }),
      alt: insert(
        t({
          zh: "AI 润色结果 · {{side}}",
          en: "AI touch-up · {{side}}",
          ja: "AI仕上げ結果 · {{side}}",
        })
      ),
      donePair: insert(
        t({
          zh: "「{{piece}}」剪好啦！用上它，红方、黑方的棋子就会变成各自的纸片立牌。",
          en: "Your {{piece}} is cut out! Use it and the Red and Black pieces each become their own paper standee.",
          ja: "「{{piece}}」を切り抜きました！適用すると、赤と黒それぞれの駒がこの紙スタンドになります。",
        })
      ),
      doneOne: insert(
        t({
          zh: "「{{piece}}」剪好啦！用上它，棋子就会变成这张纸片立牌。",
          en: "Your {{piece}} is cut out! Use it and the piece becomes this paper standee.",
          ja: "「{{piece}}」を切り抜きました！適用すると、駒がこの紙スタンドになります。",
        })
      ),
      use: t({ zh: "用这张", en: "Use it", ja: "これを使う" }),
      retry: t({ zh: "再来一张", en: "Try again", ja: "もう一度描く" }),
      retryHint: insert(
        t({
          zh: "再画一对（红黑各一张），消耗 {{cost}} 次",
          en: "Draw another pair (Red and Black), uses {{cost}} touch-up",
          ja: "赤・黒のペアをもう1組描きます（{{cost}}回消費）",
        })
      ),
      dismiss: t({ zh: "不用了", en: "No thanks", ja: "やめておく" }),
    },
  },
} satisfies Dictionary;

export default aiPolishContent;
