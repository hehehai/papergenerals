import { type Dictionary, insert, plural, t } from "intlayer";

/** End-of-game sheet shared by rooms and 人机对战 (result-panel.tsx). */
const resultPanelContent = {
  key: "result-panel",
  content: {
    backToResult: insert(
      t({ zh: "{{verdict}} · 回到成绩单", en: "{{verdict}} · Back to results" })
    ),
    rounds: t({
      zh: plural({
        one: " · 共 {{count}} 回合",
        other: " · 共 {{count}} 回合",
      }),
      en: plural({ one: " · {{count}} round", other: " · {{count}} rounds" }),
    }),
    duration: insert(t({ zh: " · 用时 {{time}}", en: " · {{time}} played" })),
    summary: t({ zh: "本局小结", en: "Game recap" }),
    share: t({ zh: "分享对局", en: "Share game" }),
    shared: t({ zh: "链接已复制 ✓", en: "Link copied ✓" }),
    lobby: t({ zh: "回大厅", en: "Lobby" }),
    peek: t({ zh: "看看棋盘", en: "See the board" }),
    youTag: t({ zh: "（我）", en: " (me)" }),
    won: t({ zh: " · 胜", en: " · won" }),
    drew: t({ zh: " · 和", en: " · draw" }),
    versus: t({ zh: "对", en: "vs" }),
    stats: {
      plies: t({
        zh: plural({ one: "共走 {{count}} 步", other: "共走 {{count}} 步" }),
        en: plural({
          one: "{{count}} move in all",
          other: "{{count}} moves in all",
        }),
      }),
      roundsParen: t({
        zh: plural({ one: "（{{count}} 回合）", other: "（{{count}} 回合）" }),
        en: plural({ one: " ({{count}} round)", other: " ({{count}} rounds)" }),
      }),
      captures: t({ zh: "吃子", en: "Captured" }),
      lost: insert(t({ zh: " · 被吃 {{count}}", en: " · lost {{count}}" })),
      checks: insert(
        t({
          zh: "将军 {{given}} 次 · 被将 {{taken}} 次",
          en: "Checks given {{given}} · received {{taken}}",
        })
      ),
      capturesBoth: insert(
        t({
          zh: "吃子：{{rs}} {{r}} · {{bs}} {{b}}",
          en: "Captures: {{rs}} {{r}} · {{bs}} {{b}}",
        })
      ),
      checksBoth: insert(
        t({
          zh: "将军：{{rs}} {{r}} 次 · {{bs}} {{b}} 次",
          en: "Checks: {{rs}} {{r}} · {{bs}} {{b}}",
        })
      ),
    },
    lastMove: {
      decisive: t({ zh: "制胜一步", en: "Winning move" }),
      last: t({ zh: "最后一步", en: "Last move" }),
    },
  },
} satisfies Dictionary;

export default resultPanelContent;
