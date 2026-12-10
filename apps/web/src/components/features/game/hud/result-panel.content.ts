import { type Dictionary, insert, plural, t } from "intlayer";

/** End-of-game sheet shared by rooms and 人机对战 (result-panel.tsx). */
const resultPanelContent = {
  key: "result-panel",
  content: {
    backToResult: insert(
      t({
        zh: "{{verdict}} · 回到成绩单",
        en: "{{verdict}} · Back to results",
        ja: "{{verdict}} · 結果に戻る",
      })
    ),
    rounds: t({
      zh: plural({
        one: " · 共 {{count}} 回合",
        other: " · 共 {{count}} 回合",
      }),
      en: plural({ one: " · {{count}} round", other: " · {{count}} rounds" }),
      ja: plural({
        one: " · 全 {{count}} ターン",
        other: " · 全 {{count}} ターン",
      }),
    }),
    duration: insert(
      t({
        zh: " · 用时 {{time}}",
        en: " · {{time}} played",
        ja: " · 対局時間 {{time}}",
      })
    ),
    summary: t({ zh: "本局小结", en: "Game recap", ja: "対局のまとめ" }),
    share: t({ zh: "分享对局", en: "Share game", ja: "対局をシェア" }),
    shared: t({
      zh: "链接已复制 ✓",
      en: "Link copied ✓",
      ja: "リンクをコピーしました ✓",
    }),
    lobby: t({ zh: "回大厅", en: "Lobby", ja: "ロビーへ" }),
    peek: t({ zh: "看看棋盘", en: "See the board", ja: "盤面を見る" }),
    youTag: t({ zh: "（我）", en: " (me)", ja: "（自分）" }),
    won: t({ zh: " · 胜", en: " · won", ja: " · 勝" }),
    drew: t({ zh: " · 和", en: " · draw", ja: " · 分" }),
    versus: t({ zh: "对", en: "vs", ja: "対" }),
    stats: {
      plies: t({
        zh: plural({ one: "共走 {{count}} 步", other: "共走 {{count}} 步" }),
        en: plural({
          one: "{{count}} move in all",
          other: "{{count}} moves in all",
        }),
        ja: plural({
          one: "合計 {{count}} 手",
          other: "合計 {{count}} 手",
        }),
      }),
      roundsParen: t({
        zh: plural({ one: "（{{count}} 回合）", other: "（{{count}} 回合）" }),
        en: plural({ one: " ({{count}} round)", other: " ({{count}} rounds)" }),
        ja: plural({
          one: "（{{count}} ターン）",
          other: "（{{count}} ターン）",
        }),
      }),
      captures: t({ zh: "吃子", en: "Captured", ja: "取った駒" }),
      lost: insert(
        t({
          zh: " · 被吃 {{count}}",
          en: " · lost {{count}}",
          ja: " · 取られた駒 {{count}}",
        })
      ),
      checks: insert(
        t({
          zh: "将军 {{given}} 次 · 被将 {{taken}} 次",
          en: "Checks given {{given}} · received {{taken}}",
          ja: "王手 {{given}} 回 · 被王手 {{taken}} 回",
        })
      ),
      capturesBoth: insert(
        t({
          zh: "吃子：{{rs}} {{r}} · {{bs}} {{b}}",
          en: "Captures: {{rs}} {{r}} · {{bs}} {{b}}",
          ja: "駒取り：{{rs}} {{r}} · {{bs}} {{b}}",
        })
      ),
      checksBoth: insert(
        t({
          zh: "将军：{{rs}} {{r}} 次 · {{bs}} {{b}} 次",
          en: "Checks: {{rs}} {{r}} · {{bs}} {{b}}",
          ja: "王手：{{rs}} {{r}} 回 · {{bs}} {{b}} 回",
        })
      ),
    },
    lastMove: {
      decisive: t({ zh: "制胜一步", en: "Winning move", ja: "決め手" }),
      last: t({ zh: "最后一步", en: "Last move", ja: "最後の一手" }),
    },
  },
} satisfies Dictionary;

export default resultPanelContent;
